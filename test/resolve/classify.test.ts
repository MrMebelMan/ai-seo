import { describe, expect, it } from 'vitest';
import { parseHostConfig } from '../../src/config/hosts.js';
import { buildUnits, classifyAll, isOwn, type ResolveCompany } from '../../src/resolve/classify.js';

const config = parseHostConfig({
  listings: [{ host: 'ge.ch', kind: 'public_sector' }],
  platforms: [{ host: 'salonkee.ch', pathPrefix: '/salon/' }],
  builders: ['wixsite.com'],
});

let nextUrlId = 1;
function company(companyId: number, name: string, ...urls: string[]): ResolveCompany {
  return {
    companyId,
    name,
    urls: urls.map((url) => ({ urlId: nextUrlId++, url, host: new URL(url).hostname.replace(/^www\./, '') })),
  };
}

function classes(companies: ResolveCompany[]) {
  return classifyAll(companies, config).map((d) => [d.companyId, d.host, d.urlClass, d.reason]);
}

describe('classifyAll', () => {
  it('applies the rules in order', () => {
    expect(
      classes([
        company(1, 'Office cantonal', 'https://www.ge.ch/office'),
        company(2, '19th Avenue', 'https://salonkee.ch/salon/19th-avenue'),
        company(3, '1204 Legal', 'https://www.1204legal.ch/fr'),
        company(4, 'Lozeron Clara', 'https://www.1204legal.ch/fr/equipe'),
        company(5, 'Jane Doer', 'https://pole-mediation.ch/mediateurs/team'),
        company(6, 'Atelier Rose', 'https://xyz-creations.ch/'),
        company(7, 'Atelier Rose', 'https://salonkee.ch/'),
      ]),
    ).toEqual([
      [1, 'ge.ch', 'third_party_listing', 'host_list:public_sector'],
      [2, 'salonkee.ch', 'platform_page', 'platform_path'],
      [3, '1204legal.ch', 'own_site', 'shared_host_name_token'],
      [4, '1204legal.ch', 'third_party_listing', 'shared_host_no_name_match'],
      [5, 'pole-mediation.ch', 'third_party_listing', 'deep_path_no_name_match'],
      [6, 'xyz-creations.ch', 'own_site_candidate', 'single_company_host'],
      [7, 'salonkee.ch', 'third_party_listing', 'shared_host_no_name_match'],
    ]);
  });

  it('treats a page named after the company on another host as a listing, except on site builders', () => {
    expect(
      classes([
        company(1, 'Frank Barbara', 'https://doulasdefindevie.ch/barbara-frank'),
        company(2, 'Belle et Naturelle', 'https://delgadocatarina.wixsite.com/belleetnaturelle'),
      ]),
    ).toEqual([
      [1, 'doulasdefindevie.ch', 'third_party_listing', 'name_in_path'],
      [2, 'delgadocatarina.wixsite.com', 'own_site_candidate', 'single_company_host'],
    ]);
  });

  it('needs strong evidence on shared hosts', () => {
    expect(
      classes([
        company(1, 'CAP - Podothérapie', 'https://www.cap-audition.ch'),
        company(2, 'CAP Audition', 'https://www.cap-audition.ch'),
      ]),
    ).toEqual([
      [1, 'cap-audition.ch', 'third_party_listing', 'shared_host_no_name_match'],
      [2, 'cap-audition.ch', 'own_site', 'shared_host_name_token'],
    ]);
  });

  it('confirms a single-company host by name', () => {
    expect(classes([company(1, 'CPC2R', 'http://www.cpc2r.ch/a/b')])).toEqual([
      [1, 'cpc2r.ch', 'own_site', 'name_token'],
    ]);
  });
});

describe('buildUnits', () => {
  it('makes one unit per own host with all its companies and an https origin as start', () => {
    const decisions = classifyAll(
      [
        company(1, '1204 Legal', 'http://www.1204legal.ch/fr', 'https://www.1204legal.ch/fr/contact'),
        company(2, 'Legal 1204 team', 'https://1204legal.ch/'),
        company(3, 'Lozeron Clara', 'https://www.1204legal.ch/fr/equipe'),
        company(4, 'Atelier Rose', 'http://xyz-creations.ch/', 'https://www.ge.ch/x'),
      ],
      config,
    );
    expect(buildUnits(decisions)).toEqual([
      { host: '1204legal.ch', startUrl: 'https://1204legal.ch/', companyIds: [1, 2] },
      { host: 'xyz-creations.ch', startUrl: 'http://xyz-creations.ch/', companyIds: [4] },
    ]);
  });

  it('breaks ties between equally long https URLs alphabetically', () => {
    const units = buildUnits([
      { urlId: 1, companyId: 1, host: 'a.ch', url: 'https://b.a.ch/', urlClass: 'own_site', reason: '' },
      { urlId: 2, companyId: 1, host: 'a.ch', url: 'https://a.a.ch/', urlClass: 'own_site', reason: '' },
    ]);
    expect(units[0]?.startUrl).toBe('https://a.a.ch/');
  });

  it('treats only own classes as own', () => {
    expect(isOwn('own_site_candidate')).toBe(true);
    expect(isOwn('platform_page')).toBe(false);
  });
});
