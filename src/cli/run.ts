import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import type { Kysely } from 'kysely';
import { z } from 'zod';
import { buildAnalysis } from '../audit/report.js';
import { type AuditDeps, runAudit } from '../audit/suite.js';
import { loadHostConfig } from '../config/hosts.js';
import { migrateToLatest } from '../db/migrations.js';
import type { Database } from '../db/schema.js';
import { stageCounts } from '../jobs/queue.js';
import { loadSourceFile, storeSourceCopy } from '../source/file.js';
import { importSource } from '../stages/import.js';
import type { FetchResult } from '../http/client.js';
import { KeyedLimiter } from '../http/limiter.js';
import type { AllLookup } from '../http/ssrf.js';
import { enqueuePrechecks, precheckOutcomes, runPrechecks } from '../stages/precheck.js';
import { resolveImport } from '../stages/resolve.js';

export interface CliDeps {
  db: () => Kysely<Database>;
  out: (line: string) => void;
  configDir: string;
  dataDir: string;
  audit: () => AuditDeps;
  /** Homepage fetch for the precheck stage. */
  precheckFetch: (url: string) => Promise<FetchResult>;
  lookup?: AllLookup;
  worker: string;
}

const expectedCounts = z.record(
  z.string(),
  z.strictObject({ rows: z.number().int(), urls: z.number().int(), hosts: z.number().int() }),
);

const USAGE = `Usage: ai-seo <command>
  migrate                  apply database migrations
  import <file.csv>        store a read-only copy and import it (once per file hash)
  resolve [--import <id>]  classify URLs and build website units (default: latest import)
  precheck [--concurrency <n>] [--per-ip <n>]
                           queue and run one homepage check per website unit (defaults 32, 2)
  status                   job counts per stage and state
  audit <url>              full deterministic audit of one site into data/runs/<host>/suite-<time>/
  audit --report-only <dir>  rebuild tasks and verdicts from a saved run folder`;

async function latestImportId(db: Kysely<Database>): Promise<number> {
  const row = await db
    .selectFrom('source_imports')
    .select('id')
    .orderBy('id', 'desc')
    .limit(1)
    .executeTakeFirstOrThrow(() => new Error('No import yet: run `ai-seo import <file.csv>` first'));
  return row.id;
}

const summary = (out: string, analysis: ReturnType<typeof buildAnalysis>): string =>
  JSON.stringify(
    {
      out,
      status: analysis.status,
      tasks: analysis.tasks.map((t) => `${t.priority} ${t.id} ${t.title}`),
      verdicts: analysis.verdicts.length,
      coverage: analysis.coverage,
    },
    null,
    2,
  );

async function audit(arg: string | undefined, reportOnly: boolean, deps: CliDeps): Promise<number> {
  if (arg === undefined) {
    deps.out(USAGE);
    return 2;
  }
  if (reportOnly) {
    deps.out(summary(arg, buildAnalysis(arg)));
    return 0;
  }
  const result = await runAudit(arg, deps.audit());
  deps.out(summary(result.out, result.analysis));
  return 0;
}

export async function run(argv: readonly string[], deps: CliDeps): Promise<number> {
  const { positionals, values } = parseArgs({
    args: [...argv],
    allowPositionals: true,
    options: {
      import: { type: 'string' },
      'report-only': { type: 'boolean' },
      concurrency: { type: 'string', default: '32' },
      'per-ip': { type: 'string', default: '2' },
    },
  });
  const [command, ...rest] = positionals;
  if (command === 'audit') return audit(rest[0], values['report-only'] === true, deps);
  if (command === undefined || !['migrate', 'import', 'resolve', 'precheck', 'status'].includes(command)) {
    deps.out(USAGE);
    return 2;
  }
  const db = deps.db();
  try {
    await migrateToLatest(db);
    if (command === 'import') {
      const [path] = rest;
      if (path === undefined) {
        deps.out(USAGE);
        return 2;
      }
      const source = await loadSourceFile(path);
      const copy = await storeSourceCopy(source, `${deps.dataDir}/source`);
      const expected = expectedCounts.parse(
        JSON.parse(await readFile(`${deps.configDir}/sources.json`, 'utf8')),
      )[source.sha256];
      const result = await importSource(db, { ...source, path: copy }, expected);
      deps.out(
        `${result.created ? 'imported' : 'already imported'} #${result.importId} ${source.sha256} ${JSON.stringify(result.counts)}${expected === undefined ? ' (no expected counts for this hash)' : ' (counts verified)'}`,
      );
    } else if (command === 'resolve') {
      const importId = values.import === undefined ? await latestImportId(db) : Number(values.import);
      const summary = await resolveImport(db, importId, await loadHostConfig(`${deps.configDir}/hosts.json`));
      deps.out(JSON.stringify({ importId, ...summary }, null, 2));
    } else if (command === 'precheck') {
      const queued = await enqueuePrechecks(db);
      const processed = await runPrechecks(
        db,
        {
          fetch: deps.precheckFetch,
          limiter: new KeyedLimiter(Number(values['per-ip'])),
          ...(deps.lookup === undefined ? {} : { lookup: deps.lookup }),
        },
        { worker: deps.worker, concurrency: Number(values.concurrency) },
      );
      deps.out(JSON.stringify({ queued, processed, outcomes: await precheckOutcomes(db) }, null, 2));
    } else if (command === 'status') {
      for (const r of await stageCounts(db)) deps.out(`${r.stage}\t${r.state}\t${r.count}`);
    } else {
      deps.out('migrations up to date');
    }
    return 0;
  } finally {
    await db.destroy();
  }
}
