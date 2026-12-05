import type { Kysely } from 'kysely';
import type { Database } from '../db/schema.js';
import { parseSourceCsv, type SourceRow } from '../source/csv.js';
import type { SourceFile } from '../source/file.js';
import { normalizeUrl } from '../source/url.js';
import { must } from '../util/must.js';

export const PARSER_VERSION = '1';
const BATCH = 1000;

export interface ImportCounts {
  rows: number;
  urls: number;
  hosts: number;
}

export interface ImportResult {
  importId: number;
  counts: ImportCounts;
  created: boolean;
}

export function countSource(rows: readonly SourceRow[]): ImportCounts {
  const hosts = new Set<string>();
  let urls = 0;
  for (const row of rows) {
    for (const raw of row.urls) {
      urls += 1;
      const n = normalizeUrl(raw);
      if (n.ok) hosts.add(n.host);
    }
  }
  return { rows: rows.length, urls, hosts: hosts.size };
}

function chunks<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/** Imports a source file once per hash; fails before writing when counts differ from `expected`. */
export async function importSource(
  db: Kysely<Database>,
  source: SourceFile,
  expected?: ImportCounts,
): Promise<ImportResult> {
  const rows = parseSourceCsv(source.text);
  const counts = countSource(rows);
  if (expected !== undefined && JSON.stringify(counts) !== JSON.stringify(expected)) {
    throw new Error(
      `Source counts ${JSON.stringify(counts)} differ from expected ${JSON.stringify(expected)}`,
    );
  }
  const existing = await db
    .selectFrom('source_imports')
    .select('id')
    .where('sha256', '=', source.sha256)
    .executeTakeFirst();
  if (existing !== undefined) return { importId: existing.id, counts, created: false };

  const importId = await db.transaction().execute(async (trx) => {
    const { id } = await trx
      .insertInto('source_imports')
      .values({
        path: source.path,
        sha256: source.sha256,
        bytes: source.bytes,
        ...counts,
        parser_version: PARSER_VERSION,
      })
      .returning('id')
      .executeTakeFirstOrThrow();
    for (const batch of chunks(rows, BATCH)) {
      const companies = await trx
        .insertInto('companies')
        .values(
          batch.map((r) => ({ import_id: id, row_id: r.rowId, name: r.name, categories: r.categories })),
        )
        .returning(['id', 'row_id'])
        .execute();
      const companyId = new Map(companies.map((c) => [c.row_id, c.id]));
      const urls = batch.flatMap((r) =>
        r.urls.map((original, position) => {
          const n = normalizeUrl(original);
          return {
            company_id: must(companyId.get(r.rowId), `No company id for row ${r.rowId}`),
            position,
            original,
            normalized: n.ok ? n.url : null,
            host: n.ok ? n.host : null,
            url_class: n.ok ? null : 'invalid',
            class_reason: n.ok ? null : n.reason,
          };
        }),
      );
      await trx.insertInto('urls').values(urls).execute();
    }
    return id;
  });
  return { importId, counts, created: true };
}
