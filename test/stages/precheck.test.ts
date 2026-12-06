import { sql } from 'kysely';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { FetchResult } from '../../src/http/client.js';
import { KeyedLimiter } from '../../src/http/limiter.js';
import type { AllLookup } from '../../src/http/ssrf.js';
import {
  enqueuePrechecks,
  fetchErrorOutcome,
  isHtmlType,
  nameInPage,
  pageSignals,
  precheckOutcomes,
  precheckUnit,
  runPrechecks,
  type PrecheckUnit,
} from '../../src/stages/precheck.js';
import { only, startPostgres, type TestDatabase } from '../helpers/postgres.js';

const dns =
  (...addresses: string[]): AllLookup =>
  (_h, _o, cb) => {
    cb(
      null,
      addresses.map((address) => ({ address, family: address.includes(':') ? 6 : 4 })),
    );
  };
const dnsError =
  (code?: string): AllLookup =>
  (_h, _o, cb) => {
    cb(Object.assign(new Error('getaddrinfo failed'), code === undefined ? {} : { code }), []);
  };

const unit: PrecheckUnit = {
  id: 1,
  host: '1204legal.ch',
  start_url: 'https://1204legal.ch/',
  names: ['Nobody Else', '1204 Legal'],
};

const html = (body: string, extra: Partial<FetchResult> = {}): FetchResult => ({
  url: unit.start_url,
  status: 200,
  finalUrl: 'https://www.1204legal.ch/',
  headers: { 'content-type': 'text/html; charset=utf-8' },
  body,
  bytes: body.length,
  ...extra,
});

const check = (result: FetchResult | Error, lookup: AllLookup = dns('1.1.1.1')) =>
  precheckUnit(unit, {
    lookup,
    limiter: new KeyedLimiter(1),
    fetch: () => (result instanceof Error ? Promise.reject(result) : Promise.resolve(result)),
  });

describe('fetchErrorOutcome', () => {
  it('maps undici errors to outcomes', () => {
    expect(fetchErrorOutcome('unsafe_target: a.ch resolves to non-public address 10.0.0.1')).toBe(
      'unsafe_target',
    );
    expect(fetchErrorOutcome('The operation was aborted due to timeout')).toBe('timeout');
    expect(fetchErrorOutcome('fetch failed: getaddrinfo ENOTFOUND www.a.ch')).toBe('dns_fail');
    expect(fetchErrorOutcome('fetch failed: certificate has expired')).toBe('tls_fail');
    expect(fetchErrorOutcome('fetch failed: connect ECONNREFUSED 1.2.3.4:443')).toBe('connect_fail');
  });
});

describe('page signals', () => {
  it('finds names, phones, UIDs, title and lang', () => {
    expect(nameInPage(['Café du Marché SA'], 'Bienvenue au CAFE du marche!')).toBe('Café du Marché SA');
    expect(nameInPage(['A B'], 'a b')).toBeNull();
    expect(nameInPage(['Dupont Immobilier'], 'Dupont')).toBeNull();
    expect(
      pageSignals(
        '<html lang=" fr "><title> 1204 \n Legal </title><body><p>Tél. +41 (0)22 310 12 04</p><p>CHE 123.456.789</p><script>1204 Legal</script></body></html>',
        unit.names,
      ),
    ).toEqual({
      title: '1204 Legal',
      lang: 'fr',
      name_in_page: '1204 Legal',
      has_phone: true,
      uid: 'CHE-123.456.789',
    });
    expect(pageSignals('<a href="tel:0223101204">call</a>', [])).toMatchObject({ has_phone: true });
    expect(pageSignals('<p>022 310 12 04</p>', [])).toMatchObject({ has_phone: true });
    expect(pageSignals('<p>no contact</p>', [])).toEqual({
      title: null,
      lang: null,
      name_in_page: null,
      has_phone: false,
      uid: null,
    });
    expect(isHtmlType('')).toBe(true);
    expect(isHtmlType('application/pdf')).toBe(false);
  });
});

describe('precheckUnit', () => {
  it('reports DNS failures and non-public addresses without fetching', async () => {
    expect(await check(new Error('never'), dnsError('ENOTFOUND'))).toMatchObject({
      outcome: 'dns_fail',
      ips: [],
      error: 'ENOTFOUND: getaddrinfo failed',
    });
    expect((await check(new Error('never'), dnsError())).error).toBe('ERROR: getaddrinfo failed');
    expect(await check(new Error('never'), dns('1.1.1.1', '10.0.0.5'))).toMatchObject({
      outcome: 'unsafe_target',
      error: 'resolves to non-public address 10.0.0.5',
    });
  });

  it('classifies fetch results', async () => {
    expect(await check({ url: unit.start_url, error: 'fetch failed: connect ECONNREFUSED' })).toMatchObject({
      outcome: 'connect_fail',
      ips: ['1.1.1.1'],
    });
    expect(await check(html('gone', { status: 404 }))).toMatchObject({ outcome: 'http_error', status: 404 });
    expect(
      await check({ url: unit.start_url, status: 200, headers: { 'content-type': 'application/pdf' } }),
    ).toMatchObject({ outcome: 'non_html', content_type: 'application/pdf' });
    expect(await check(html('<title>1204 Legal</title>'))).toMatchObject({
      outcome: 'ok',
      title: '1204 Legal',
      name_in_page: '1204 Legal',
      final_url: 'https://www.1204legal.ch/',
    });
    expect(await check(html('<title>x</title>', { finalUrl: 'https://other.ch/' }))).toMatchObject({
      outcome: 'redirected_offsite',
    });
    expect(await check({ url: unit.start_url })).toMatchObject({
      outcome: 'ok',
      status: null,
      final_url: null,
      content_type: null,
      bytes: null,
    });
  });

  it('uses the system resolver by default', async () => {
    const result = await precheckUnit(
      { ...unit, host: 'localhost', start_url: 'http://localhost/' },
      { limiter: new KeyedLimiter(1), fetch: () => Promise.reject(new Error('never')) },
    );
    expect(result.outcome).toBe('unsafe_target');
  });
});

describe('precheck stage', () => {
  let t: TestDatabase;

  beforeAll(async () => {
    t = await startPostgres();
  }, 120_000);

  afterAll(async () => {
    await t.stop();
  });

  beforeEach(async () => {
    await sql`truncate source_imports, companies, urls, website_units, company_units, jobs, prechecks restart identity cascade`.execute(
      t.db,
    );
    await t.db
      .insertInto('source_imports')
      .values({ path: 'p', sha256: 's', bytes: 1, rows: 1, urls: 1, hosts: 1, parser_version: 'v' })
      .execute();
    await t.db
      .insertInto('companies')
      .values([
        { import_id: 1, row_id: 1, name: '1204 Legal', categories: [] },
        { import_id: 1, row_id: 2, name: 'Broken SA', categories: [] },
      ])
      .execute();
    await t.db
      .insertInto('website_units')
      .values([
        { host: '1204legal.ch', start_url: 'https://1204legal.ch/' },
        { host: 'broken.ch', start_url: 'https://broken.ch/' },
      ])
      .execute();
    await t.db
      .insertInto('company_units')
      .values([
        { company_id: 1, unit_id: 1 },
        { company_id: 2, unit_id: 2 },
      ])
      .execute();
  });

  const deps = {
    lookup: dns('1.1.1.1'),
    limiter: new KeyedLimiter(2),
    fetch: (url: string) =>
      url.includes('broken')
        ? Promise.reject(new Error('parser crashed'))
        : Promise.resolve(html('<title>1204 Legal</title>')),
  };

  it('queues each unit once, stores results and retries crashed units', async () => {
    expect(await enqueuePrechecks(t.db)).toBe(2);
    expect(await enqueuePrechecks(t.db)).toBe(0);
    expect(await runPrechecks(t.db, deps, { worker: 'w', concurrency: 2 })).toBe(2);

    const row = only(await t.db.selectFrom('prechecks').selectAll().execute());
    expect(row).toMatchObject({ unit_id: 1, outcome: 'ok', ips: ['1.1.1.1'], name_in_page: '1204 Legal' });
    expect(await precheckOutcomes(t.db)).toEqual({ ok: 1 });

    const jobs = await t.db
      .selectFrom('jobs')
      .select(['unit_id', 'state', 'last_error'])
      .orderBy('unit_id')
      .execute();
    expect(jobs).toEqual([
      { unit_id: 1, state: 'done', last_error: null },
      { unit_id: 2, state: 'pending', last_error: 'parser crashed' },
    ]);

    await t.db
      .updateTable('website_units')
      .set({ start_url: 'https://www.1204legal.ch/' })
      .where('id', '=', 1)
      .execute();
    expect(await enqueuePrechecks(t.db)).toBe(1);
    expect(await runPrechecks(t.db, deps, { worker: 'w', concurrency: 1 })).toBe(1);
    expect((await t.db.selectFrom('prechecks').select('unit_id').execute()).length).toBe(1);
  });
});
