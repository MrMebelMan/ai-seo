import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import type { Kysely } from 'kysely';
import { z } from 'zod';
import { loadHostConfig } from '../config/hosts.js';
import { migrateToLatest } from '../db/migrations.js';
import type { Database } from '../db/schema.js';
import { stageCounts } from '../jobs/queue.js';
import { loadSourceFile, storeSourceCopy } from '../source/file.js';
import { importSource } from '../stages/import.js';
import { resolveImport } from '../stages/resolve.js';

export interface CliDeps {
  db: () => Kysely<Database>;
  out: (line: string) => void;
  configDir: string;
  dataDir: string;
}

const expectedCounts = z.record(
  z.string(),
  z.strictObject({ rows: z.number().int(), urls: z.number().int(), hosts: z.number().int() }),
);

const USAGE = `Usage: ai-seo <command>
  migrate                  apply database migrations
  import <file.csv>        store a read-only copy and import it (once per file hash)
  resolve [--import <id>]  classify URLs and build website units (default: latest import)
  status                   job counts per stage and state`;

async function latestImportId(db: Kysely<Database>): Promise<number> {
  const row = await db
    .selectFrom('source_imports')
    .select('id')
    .orderBy('id', 'desc')
    .limit(1)
    .executeTakeFirstOrThrow(() => new Error('No import yet: run `ai-seo import <file.csv>` first'));
  return row.id;
}

export async function run(argv: readonly string[], deps: CliDeps): Promise<number> {
  const { positionals, values } = parseArgs({
    args: [...argv],
    allowPositionals: true,
    options: { import: { type: 'string' } },
  });
  const [command, ...rest] = positionals;
  if (command === undefined || !['migrate', 'import', 'resolve', 'status'].includes(command)) {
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
