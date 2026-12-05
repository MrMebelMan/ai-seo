# URL classification on the full source CSV

Source: `input-5-12-2026-companies-geneva-canton_unique.csv`, SHA-256 `14011aff...b4d`. Import counts match the expected ones exactly: 16,811 rows, 24,580 URLs, 12,853 hosts. Import 1.2 s, resolve 8 s (local Postgres).

## Result

| Class                                                          | URLs   | Audited                                      |
| -------------------------------------------------------------- | ------ | -------------------------------------------- |
| `own_site` (name matches host)                                 | 10,991 | yes                                          |
| `own_site_candidate` (only company on the host, no name match) | 1,842  | yes, if the precheck finds identity evidence |
| `third_party_listing`                                          | 11,664 | no                                           |
| `platform_page` (`salonkee.ch/salon/...`, `sites.google.com`)  | 83     | no                                           |

- Website units: 11,108 hosts. 10,525 serve one company, 469 two, 114 three or more (medical centers, law firms, branches of one chain).
- Companies with at least one own site: 11,155. Without: 5,656 (listed in the export, not audited).

Listing reasons: directory host 4,601, shared host without name match 4,949, public sector 1,328, deep path without name match 364, company name in the path of another host 333, social 85, maps 4.

## Rules

First matching rule wins (`src/resolve/classify.ts`):

1. Host or parent domain in `config/hosts.json` `listings`: listing (`google.com`/`google.ch` match exactly, so `sites.google.com` is not caught).
2. Host and path prefix in `platforms`: platform page.
3. Company name matches the host: own site. A distinctive name word (not a generic word like "restaurant", "geneve", "cabinet") found in the host, the name written without spaces found in the host, or trigram similarity at least 0.5.
   On a host shared by several companies, the match must be stronger: the word is a whole DNS label, starts the host, has 6+ characters, or two words match.
4. Host shared by several companies, no match: listing. Practitioners of a medical center or members of a law firm therefore have no own site; the center or firm does.
5. Company name in the URL path of another host (`doulasdefindevie.ch/barbara-frank`): listing, except on site builders whose path carries the site name (`wixsite.com`).
6. Two or more path segments: listing.
7. Otherwise: own-site candidate.

## Hand check

200 random URLs: 5 wrong (2.5%) after the rule refinements, 9 (4.5%) before. 40 more random URLs from the refined rules: 1 wrong.

Remaining error types:

- Acronyms in another language: `abs.ch` for "Banque Alternative Suisse" (listing instead of own site).
- Generic word pairs: "Eglise Catholique Chrétienne" matched `eglisecatholique-ge.ch` (a different church).
- Chain corporate sites: an AXA agency on `axa.ch`, an Optical Center shop on `optical-center.fr`. The business cannot edit that site.
- Candidates on unrelated hosts (`rockenkcor.ch` for "Espace Ville de Genève"); the precheck identity check rejects these.

Public-sector hosts not in `config/hosts.json` (communes with fewer rows in the data) are not caught by rule 1; their own administration rows can still become own sites.
