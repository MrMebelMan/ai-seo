import type { Kysely, NotNull } from 'kysely';
import type { HostConfig } from '../config/hosts.js';
import type { Database } from '../db/schema.js';
import { buildUnits, classifyAll, type ResolveCompany, type UrlClass } from '../resolve/classify.js';

export interface ResolveSummary {
  classes: Record<UrlClass, number>;
  units: number;
  companiesWithOwnSite: number;
  companiesWithoutOwnSite: number;
}

export async function loadCompanies(db: Kysely<Database>, importId: number): Promise<ResolveCompany[]> {
  const rows = await db
    .selectFrom('companies')
    .innerJoin('urls', 'urls.company_id', 'companies.id')
    .select([
      'companies.id as companyId',
      'companies.name',
      'urls.id as urlId',
      'urls.normalized',
      'urls.host',
    ])
    .where('companies.import_id', '=', importId)
    .where('urls.normalized', 'is not', null)
    .where('urls.host', 'is not', null)
    .$narrowType<{ normalized: NotNull; host: NotNull }>()
    .orderBy('companies.id')
    .orderBy('urls.position')
    .execute();
  const byId = new Map<number, ResolveCompany>();
  for (const r of rows) {
    const company = byId.get(r.companyId) ?? { companyId: r.companyId, name: r.name, urls: [] };
    company.urls.push({ urlId: r.urlId, url: r.normalized, host: r.host });
    byId.set(r.companyId, company);
  }
  return [...byId.values()];
}

export async function resolveImport(
  db: Kysely<Database>,
  importId: number,
  config: HostConfig,
  threshold?: number,
): Promise<ResolveSummary> {
  const companies = await loadCompanies(db, importId);
  const decisions = classifyAll(companies, config, threshold);
  const units = buildUnits(decisions);

  await db.transaction().execute(async (trx) => {
    for (const d of decisions) {
      await trx
        .updateTable('urls')
        .set({ url_class: d.urlClass, class_reason: d.reason })
        .where('id', '=', d.urlId)
        .execute();
    }
    const companyIds = companies.map((c) => c.companyId);
    if (companyIds.length > 0)
      await trx.deleteFrom('company_units').where('company_id', 'in', companyIds).execute();
    for (const unit of units) {
      const { id } = await trx
        .insertInto('website_units')
        .values({ host: unit.host, start_url: unit.startUrl })
        .onConflict((oc) => oc.column('host').doUpdateSet({ start_url: unit.startUrl }))
        .returning('id')
        .executeTakeFirstOrThrow();
      await trx
        .insertInto('company_units')
        .values(unit.companyIds.map((companyId) => ({ company_id: companyId, unit_id: id })))
        .execute();
    }
  });

  const classes: Record<UrlClass, number> = {
    own_site: 0,
    own_site_candidate: 0,
    third_party_listing: 0,
    platform_page: 0,
  };
  for (const d of decisions) classes[d.urlClass] += 1;
  const withSite = new Set(units.flatMap((u) => u.companyIds)).size;
  return {
    classes,
    units: units.length,
    companiesWithOwnSite: withSite,
    companiesWithoutOwnSite: companies.length - withSite,
  };
}
