import { mkdtemp, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sql } from 'kysely';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { loadSourceFile, storeSourceCopy } from '../../src/source/file.js';
import { countSource, importSource } from '../../src/stages/import.js';
import { parseSourceCsv } from '../../src/source/csv.js';
import { startPostgres, type TestDatabase } from '../helpers/postgres.js';

const samplePath = fileURLToPath(new URL('../fixtures/source/companies-sample.csv', import.meta.url));
let t: TestDatabase;

beforeAll(async () => {
  t = await startPostgres();
}, 120_000);

afterAll(async () => {
  await t.stop();
});

beforeEach(async () => {
  await sql`truncate source_imports, companies, urls restart identity cascade`.execute(t.db);
});

async function tempFile(content: string | Uint8Array): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'ai-seo-test-'));
  const path = join(dir, 'source.csv');
  await writeFile(path, content);
  return path;
}

describe('source file', () => {
  it('hashes the bytes and stores one read-only copy per hash', async () => {
    const path = await tempFile('company_name,categories,website_urls\r\nA,b,https://a.ch\r\n');
    const source = await loadSourceFile(path);
    expect(source.sha256).toMatch(/^[0-9a-f]{64}$/);
    const dir = await mkdtemp(join(tmpdir(), 'ai-seo-store-'));
    const copy = await storeSourceCopy(source, dir);
    expect(copy).toBe(join(dir, `${source.sha256}.csv`));
    expect((await stat(copy)).mode & 0o777).toBe(0o444);
    expect(await storeSourceCopy(source, dir)).toBe(copy);
  });

  it('rejects a stored copy whose content differs from its name', async () => {
    const source = await loadSourceFile(await tempFile('x'));
    const dir = await mkdtemp(join(tmpdir(), 'ai-seo-store-'));
    await writeFile(join(dir, `${source.sha256}.csv`), 'tampered');
    await expect(storeSourceCopy(source, dir)).rejects.toThrow('does not match');
  });

  it('rejects bytes that are not UTF-8', async () => {
    await expect(loadSourceFile(await tempFile(new Uint8Array([0x66, 0xe9, 0x0a])))).rejects.toThrow();
  });
});

describe('countSource', () => {
  it('counts rows, URL values and distinct hosts without www', () => {
    const rows = parseSourceCsv(
      'company_name,categories,website_urls\r\n' +
        'A,x,https://www.a.ch | https://a.ch/contact\r\n' +
        'B,x,https://b.ch | not a url\r\n',
    );
    expect(countSource(rows)).toEqual({ rows: 2, urls: 4, hosts: 2 });
  });
});

describe('importSource', () => {
  it('imports the sample once and reuses it on the second run', async () => {
    const source = await loadSourceFile(samplePath);
    const first = await importSource(t.db, source);
    expect(first.created).toBe(true);
    expect(first.counts.rows).toBe(300);

    const companies = await t.db
      .selectFrom('companies')
      .select(t.db.fn.countAll<string>().as('n'))
      .executeTakeFirstOrThrow();
    const urls = await t.db
      .selectFrom('urls')
      .select(t.db.fn.countAll<string>().as('n'))
      .executeTakeFirstOrThrow();
    expect(Number(companies.n)).toBe(300);
    expect(Number(urls.n)).toBe(first.counts.urls);

    const shared = await t.db
      .selectFrom('urls')
      .innerJoin('companies', 'companies.id', 'urls.company_id')
      .select(['companies.name', 'urls.host'])
      .where('urls.host', '=', '1204legal.ch')
      .orderBy('companies.row_id')
      .execute();
    expect(shared.map((r) => r.name)).toEqual(['1204 Legal', 'Haldenwang Jérémy', 'Lozeron Clara']);

    const second = await importSource(t.db, source, first.counts);
    expect(second).toEqual({ importId: first.importId, counts: first.counts, created: false });
  });

  it('marks unusable URLs as invalid with the reason', async () => {
    const path = await tempFile('company_name,categories,website_urls\r\nA,x,ftp://a.ch | https://a.ch\r\n');
    await importSource(t.db, await loadSourceFile(path));
    const rows = await t.db
      .selectFrom('urls')
      .select(['position', 'url_class', 'class_reason', 'host'])
      .orderBy('position')
      .execute();
    expect(rows).toEqual([
      { position: 0, url_class: 'invalid', class_reason: 'unsupported_scheme', host: null },
      { position: 1, url_class: null, class_reason: null, host: 'a.ch' },
    ]);
  });

  it('writes nothing when counts differ from the expected ones', async () => {
    const source = await loadSourceFile(samplePath);
    await expect(importSource(t.db, source, { rows: 1, urls: 1, hosts: 1 })).rejects.toThrow(
      'differ from expected',
    );
    const imports = await t.db.selectFrom('source_imports').selectAll().execute();
    expect(imports).toEqual([]);
  });
});
