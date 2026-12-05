import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sql } from 'kysely';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { loadHostConfig } from '../../src/config/hosts.js';
import { loadSourceFile } from '../../src/source/file.js';
import { importSource } from '../../src/stages/import.js';
import { resolveImport } from '../../src/stages/resolve.js';
import { startPostgres, type TestDatabase } from '../helpers/postgres.js';

const samplePath = fileURLToPath(new URL('../fixtures/source/companies-sample.csv', import.meta.url));
const configPath = fileURLToPath(new URL('../../config/hosts.json', import.meta.url));
let t: TestDatabase;

beforeAll(async () => {
  t = await startPostgres();
}, 120_000);

afterAll(async () => {
  await t.stop();
});

beforeEach(async () => {
  await sql`truncate source_imports, companies, urls, website_units, company_units, jobs restart identity cascade`.execute(
    t.db,
  );
});

async function unitsOf(name: string): Promise<string[]> {
  const rows = await t.db
    .selectFrom('companies')
    .innerJoin('company_units', 'company_units.company_id', 'companies.id')
    .innerJoin('website_units', 'website_units.id', 'company_units.unit_id')
    .select('website_units.host')
    .where('companies.name', '=', name)
    .orderBy('website_units.host')
    .execute();
  return rows.map((r) => r.host);
}

describe('resolveImport on the 300-row sample', () => {
  it('classifies every valid URL, builds units and is rerunnable', async () => {
    const config = await loadHostConfig(configPath);
    const { importId, counts } = await importSource(t.db, await loadSourceFile(samplePath));
    const first = await resolveImport(t.db, importId, config);

    const total = Object.values(first.classes).reduce((a, b) => a + b, 0);
    const unclassified = await t.db.selectFrom('urls').select('id').where('url_class', 'is', null).execute();
    expect(unclassified).toEqual([]);
    expect(total).toBeLessThanOrEqual(counts.urls);
    expect(first.companiesWithOwnSite + first.companiesWithoutOwnSite).toBe(300);

    expect(await unitsOf('1204 Legal')).toEqual(['1204legal.ch']);
    expect(await unitsOf('Lozeron Clara')).toEqual([]);
    expect(await unitsOf('19th Avenue')).not.toContain('salonkee.ch');

    const second = await resolveImport(t.db, importId, config);
    expect(second).toEqual(first);
    const links = await t.db
      .selectFrom('company_units')
      .select(sql<string>`count(distinct company_id)`.as('n'))
      .executeTakeFirstOrThrow();
    expect(Number(links.n)).toBe(first.companiesWithOwnSite);
  });

  it('handles an import without any valid URL', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'ai-seo-test-'));
    const path = join(dir, 'source.csv');
    await writeFile(path, 'company_name,categories,website_urls\r\nA,x,ftp://a.ch\r\n');
    const { importId } = await importSource(t.db, await loadSourceFile(path));
    const summary = await resolveImport(t.db, importId, { listings: [], platforms: [], builders: [] });
    expect(summary).toEqual({
      classes: { own_site: 0, own_site_candidate: 0, third_party_listing: 0, platform_page: 0 },
      units: 0,
      companiesWithOwnSite: 0,
      companiesWithoutOwnSite: 0,
    });
  });
});
