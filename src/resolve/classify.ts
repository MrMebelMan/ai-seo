import { type HostConfig, isPathNamedBuilder, isPlatformPage, listingKind } from '../config/hosts.js';
import { must } from '../util/must.js';
import { DEFAULT_TRIGRAM_THRESHOLD, matchNameToHost, nameInPath } from './name.js';

export type UrlClass = 'own_site' | 'own_site_candidate' | 'third_party_listing' | 'platform_page';

export interface ResolveCompany {
  companyId: number;
  name: string;
  urls: { urlId: number; url: string; host: string }[];
}

export interface UrlDecision {
  urlId: number;
  companyId: number;
  host: string;
  url: string;
  urlClass: UrlClass;
  reason: string;
}

export interface Unit {
  host: string;
  startUrl: string;
  companyIds: number[];
}

export function isOwn(urlClass: UrlClass): boolean {
  return urlClass === 'own_site' || urlClass === 'own_site_candidate';
}

function pathDepth(url: URL): number {
  return url.pathname.split('/').filter((s) => s.length > 0).length;
}

/** First matching rule wins; see docs/plan.md section 4.B. */
export function classifyAll(
  companies: readonly ResolveCompany[],
  config: HostConfig,
  threshold = DEFAULT_TRIGRAM_THRESHOLD,
): UrlDecision[] {
  const companiesPerHost = new Map<string, Set<number>>();
  for (const c of companies) {
    for (const u of c.urls) {
      const set = companiesPerHost.get(u.host) ?? new Set<number>();
      set.add(c.companyId);
      companiesPerHost.set(u.host, set);
    }
  }
  return companies.flatMap((c) =>
    c.urls.map((u): UrlDecision => {
      const decide = (urlClass: UrlClass, reason: string): UrlDecision => ({
        urlId: u.urlId,
        companyId: c.companyId,
        host: u.host,
        url: u.url,
        urlClass,
        reason,
      });
      const parsed = new URL(u.url);
      const kind = listingKind(config, u.host);
      if (kind !== undefined) return decide('third_party_listing', `host_list:${kind}`);
      if (isPlatformPage(config, u.host, parsed.pathname)) return decide('platform_page', 'platform_path');
      const shared = must(companiesPerHost.get(u.host), u.host).size > 1;
      const name = matchNameToHost(c.name, u.host, { threshold, strict: shared });
      if (name.match) return decide('own_site', `${shared ? 'shared_host_' : ''}name_${name.reason}`);
      if (shared) return decide('third_party_listing', 'shared_host_no_name_match');
      if (!isPathNamedBuilder(config, u.host) && nameInPath(c.name, parsed.pathname)) {
        return decide('third_party_listing', 'name_in_path');
      }
      if (pathDepth(parsed) >= 2) return decide('third_party_listing', 'deep_path_no_name_match');
      return decide('own_site_candidate', 'single_company_host');
    }),
  );
}

/** One unit per own-site host; start URL is the origin of the preferred URL (https, then shortest). */
export function buildUnits(decisions: readonly UrlDecision[]): Unit[] {
  const byHost = new Map<string, UrlDecision[]>();
  for (const d of decisions) {
    if (!isOwn(d.urlClass)) continue;
    byHost.set(d.host, [...(byHost.get(d.host) ?? []), d]);
  }
  return [...byHost.entries()]
    .map(([host, list]) => {
      const [preferred] = [...list].sort(
        (a, b) =>
          Number(b.url.startsWith('https:')) - Number(a.url.startsWith('https:')) ||
          a.url.length - b.url.length ||
          a.url.localeCompare(b.url),
      );
      const startUrl = `${new URL(must(preferred, host).url).origin}/`;
      return { host, startUrl, companyIds: [...new Set(list.map((d) => d.companyId))].sort((a, b) => a - b) };
    })
    .sort((a, b) => a.host.localeCompare(b.host));
}
