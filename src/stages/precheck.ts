import { lookup as dnsLookup } from 'node:dns';
import * as cheerio from 'cheerio';
import { type Kysely, sql } from 'kysely';
import type { Database, Job } from '../db/schema.js';
import type { FetchResult } from '../http/client.js';
import { KeyedLimiter } from '../http/limiter.js';
import { type AllLookup, isPublicAddress } from '../http/ssrf.js';
import { complete, fail, lease } from '../jobs/queue.js';
import { foldText, nameTokens } from '../resolve/name.js';
import { must } from '../util/must.js';

/** Bump when the precheck logic changes: every unit is checked again. */
export const PRECHECK_VERSION = 'precheck-1';
export const STAGE = 'precheck';

export type Outcome =
  | 'ok'
  | 'dns_fail'
  | 'unsafe_target'
  | 'timeout'
  | 'tls_fail'
  | 'connect_fail'
  | 'http_error'
  | 'non_html'
  | 'redirected_offsite';

export interface PrecheckUnit {
  id: number;
  host: string;
  start_url: string;
  names: string[];
}

export interface PrecheckDeps {
  lookup?: AllLookup;
  fetch: (url: string) => Promise<FetchResult>;
  limiter: KeyedLimiter;
}

export interface PrecheckResult {
  outcome: Outcome;
  ips: string[];
  status: number | null;
  final_url: string | null;
  content_type: string | null;
  bytes: number | null;
  title: string | null;
  lang: string | null;
  name_in_page: string | null;
  has_phone: boolean | null;
  uid: string | null;
  error: string | null;
}

const empty = {
  status: null,
  final_url: null,
  content_type: null,
  bytes: null,
  title: null,
  lang: null,
  name_in_page: null,
  has_phone: null,
  uid: null,
};

const PHONE = /(?:\+|00)41[\s./-]*(?:\(0\)[\s./-]*)?[1-9]\d(?:[\s./-]*\d){7}|\b0[1-9]\d(?:[\s./-]*\d){7}\b/;
const UID = /\bCHE[-\s]?\d{3}[.\s]?\d{3}[.\s]?\d{3}\b/i;

const formatUid = (match: string): string => {
  const d = match.replace(/\D/g, '');
  return `CHE-${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
};

export const isHtmlType = (contentType: string): boolean => contentType === '' || /html/i.test(contentType);

const bareHost = (host: string): string => host.toLowerCase().replace(/^www\./, '');

export function fetchErrorOutcome(error: string): Outcome {
  if (error.includes('unsafe_target')) return 'unsafe_target';
  if (/timeout|aborted/i.test(error)) return 'timeout';
  if (/ENOTFOUND|EAI_AGAIN|ENODATA/.test(error)) return 'dns_fail';
  if (/cert|ssl|tls|self[- ]signed|unable to verify/i.test(error)) return 'tls_fail';
  return 'connect_fail';
}

/** The first company name whose significant tokens all appear as words in the page text. */
export function nameInPage(names: readonly string[], text: string): string | null {
  const words = new Set(foldText(text).split(/[^a-z0-9]+/));
  for (const name of names) {
    const tokens = nameTokens(name).filter((t) => t.length >= 3);
    if (tokens.length > 0 && tokens.every((t) => words.has(t))) return name;
  }
  return null;
}

export function pageSignals(body: string, names: readonly string[]) {
  const $ = cheerio.load(body);
  const title = $('title').first().text().trim().replace(/\s+/g, ' ');
  const lang = $('html').attr('lang')?.trim() ?? '';
  const telLinks = $('a[href^="tel:"]').length > 0;
  $('script, style, noscript, template').remove();
  // A trailing space per element keeps adjacent elements from merging into one word.
  $('body *').append(' ');
  const text = `${title} ${$('body').text()}`.replace(/\s+/g, ' ');
  const uid = UID.exec(text);
  return {
    title: title || null,
    lang: lang || null,
    name_in_page: nameInPage(names, text),
    has_phone: telLinks || PHONE.test(text),
    uid: uid ? formatUid(uid[0]) : null,
  };
}

function resolveAll(host: string, lookup: AllLookup): Promise<{ ips: string[]; error?: string }> {
  return new Promise((done) => {
    lookup(host, { all: true }, (error, addresses) => {
      if (error) done({ ips: [], error: `${error.code ?? 'ERROR'}: ${error.message}` });
      else done({ ips: [...new Set(addresses.map((a) => a.address))] });
    });
  });
}

/** One homepage request: does the site answer with HTML on its own host, and does it name the company. */
export async function precheckUnit(unit: PrecheckUnit, deps: PrecheckDeps): Promise<PrecheckResult> {
  const { ips, error: dnsError } = await resolveAll(unit.host, deps.lookup ?? dnsLookup);
  if (dnsError !== undefined) return { outcome: 'dns_fail', ips, ...empty, error: dnsError };
  const unsafe = ips.find((ip) => !isPublicAddress(ip));
  if (unsafe !== undefined)
    return { outcome: 'unsafe_target', ips, ...empty, error: `resolves to non-public address ${unsafe}` };

  const res = await deps.limiter.run(
    ips.map((ip) => `ip:${ip}`),
    () => deps.fetch(unit.start_url),
  );
  if (res.error !== undefined)
    return { outcome: fetchErrorOutcome(res.error), ips, ...empty, error: res.error };
  const contentType = res.headers?.['content-type'] ?? '';
  const base = {
    ...empty,
    ips,
    status: res.status ?? null,
    final_url: res.finalUrl ?? null,
    content_type: contentType || null,
    bytes: res.bytes ?? null,
    error: null,
  };
  const status = res.status ?? 0;
  if (status >= 400) return { ...base, outcome: 'http_error' };
  if (!isHtmlType(contentType)) return { ...base, outcome: 'non_html' };
  const signals = pageSignals(res.body ?? '', unit.names);
  const finalHost = new URL(res.finalUrl ?? unit.start_url).hostname;
  const outcome = bareHost(finalHost) === bareHost(unit.host) ? 'ok' : 'redirected_offsite';
  return { ...base, ...signals, outcome };
}

/** Creates a precheck job per website unit; units whose start URL changed are checked again. */
export async function enqueuePrechecks(db: Kysely<Database>): Promise<number> {
  const result = await db
    .insertInto('jobs')
    .columns(['stage', 'unit_id', 'input_hash'])
    .expression(
      db
        .selectFrom('website_units')
        .select([
          sql.lit(STAGE).as('stage'),
          'id',
          sql<string>`md5(${PRECHECK_VERSION} || ' ' || start_url)`.as('input_hash'),
        ]),
    )
    .onConflict((oc) =>
      oc
        .columns(['stage', 'unit_id'])
        .doUpdateSet({
          input_hash: (eb) => eb.ref('excluded.input_hash'),
          state: 'pending',
          attempts: 0,
          last_error: null,
          lease_until: null,
          worker: null,
          next_retry_at: sql`now()`,
          updated_at: sql`now()`,
        })
        .whereRef('jobs.input_hash', '<>', 'excluded.input_hash'),
    )
    .executeTakeFirst();
  return Number(must(result.numInsertedOrUpdatedRows, 'insert returned no row count'));
}

async function loadUnit(db: Kysely<Database>, unitId: number): Promise<PrecheckUnit> {
  const unit = await db
    .selectFrom('website_units')
    .select(['id', 'host', 'start_url'])
    .where('id', '=', unitId)
    .executeTakeFirstOrThrow();
  const names = await db
    .selectFrom('company_units')
    .innerJoin('companies', 'companies.id', 'company_units.company_id')
    .select('companies.name')
    .where('company_units.unit_id', '=', unitId)
    .orderBy('companies.id')
    .execute();
  return { ...unit, names: names.map((n) => n.name) };
}

async function processJob(db: Kysely<Database>, job: Job, worker: string, deps: PrecheckDeps) {
  const started = performance.now();
  try {
    const result = await precheckUnit(await loadUnit(db, job.unit_id), deps);
    const row = { unit_id: job.unit_id, ...result, elapsed_ms: Math.round(performance.now() - started) };
    await db
      .insertInto('prechecks')
      .values(row)
      .onConflict((oc) => oc.column('unit_id').doUpdateSet({ ...row, checked_at: sql`now()` }))
      .execute();
    await complete(db, job.id, worker);
  } catch (error) {
    await fail(db, job, worker, (error as Error).message);
  }
}

export interface RunOptions {
  worker: string;
  concurrency: number;
}

/** Works through due precheck jobs with `concurrency` parallel requests; returns how many were processed. */
export async function runPrechecks(
  db: Kysely<Database>,
  deps: PrecheckDeps,
  options: RunOptions,
): Promise<number> {
  let processed = 0;
  const loop = async (): Promise<void> => {
    for (;;) {
      const [job] = await lease(db, STAGE, options.worker, 1);
      if (job === undefined) return;
      await processJob(db, job, options.worker, deps);
      processed += 1;
    }
  };
  await Promise.all(Array.from({ length: options.concurrency }, loop));
  return processed;
}

export async function precheckOutcomes(db: Kysely<Database>): Promise<Record<string, number>> {
  const rows = await db
    .selectFrom('prechecks')
    .select(['outcome', db.fn.countAll<string>().as('count')])
    .groupBy('outcome')
    .orderBy('outcome')
    .execute();
  return Object.fromEntries(rows.map((r) => [r.outcome, Number(r.count)]));
}
