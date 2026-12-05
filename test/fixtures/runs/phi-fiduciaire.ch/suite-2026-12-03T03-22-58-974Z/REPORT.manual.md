# PHI Fiduciaire: Unified AI / GEO Audit

Target: https://phi-fiduciaire.ch/  
Run: 2026-12-03, server hades  
Workspace: /datapool/llmscan  
Scope: the full previously used six-repository scanner suite, followed by direct verification. Not all 14 installed repositories, and not AI-provider citation testing.

## Executive Result

The site's basic discovery, indexing directives and entity markup are substantially stronger than the worst scanner scores suggest. All 16 URLs in the declared sitemap were independently fetched: all returned HTTP 200, included an H1 and allowed indexing. The homepage already has Organization/AccountingService, WebSite, WebPage/FAQPage, geographic address, telephone, sameAs profiles and modification dates in a JSON-LD graph. Robots, llms.txt and the declared RSS feed work.

The useful work is template consistency, sharing metadata, schema accuracy and measured performance/accessibility improvements. Do not rebuild existing schema or publish arbitrary AI endpoints just to satisfy noisy scoring rules. No verified site-wide indexing blocker was established in this run.

## Measured Runtime and Coverage

- Full scanner suite: **32.501 seconds wall time**, including tool-version inventory and direct endpoint evidence.
- Additional direct verification: **20.215 seconds** for 24 fetches, including all 16 sitemap pages, other linked HTML pages, three PDF destinations, RSS and HTTP-to-HTTPS behavior.
- These total approximately **52.7 seconds of execution**; interactive approvals, inspection and writing this report are additional and not included.
- 14 scanner jobs across six repositories; all exited zero. The 12 JSON-producing jobs returned parseable JSON. Exit zero means execution succeeded, not that every scanner observation is true.
- Claude's crawl reported 20 page records / 124 findings. Its findings reference 19 unique URL strings: one fiscality URL was duplicated, and two URL strings were spurious paths parsed from JavaScript. Its findings cover 15 of the 16 sitemap URLs; direct verification covered the missing legal-form chooser too.
- The three crawler PDF errors are unsupported content-type exclusions, not broken links. Each PDF destination independently returned 200.
- Specialist runs primarily inspect the homepage, not every crawled page. Coverage is not multiplied by counting the same homepage under several commands.

## Tool Results

| Check | Result | Execution time |
| --- | --- | --- |
| GEO Optimizer | 74, good | 15.276 s |
| Claude Rank crawl | 20 records, 124 raw findings, SEO 0 | 28.247 s |
| Claude Rank GEO | 36; 12 raw findings | 0.471 s |
| Claude Rank AEO | 76; 5 raw findings | 0.410 s |
| Claude Rank citability | 44; 2 raw findings | 0.495 s |
| Claude Rank content | No findings on homepage | 0.385 s |
| Claude Rank performance | 85; 2 raw findings | 0.442 s |
| Claude Rank security | 64; 8 raw findings | 0.423 s |
| Claude Rank schema | JSON-LD graph extracted | 0.375 s |
| AISEO | 57/F | 5.632 s |
| GeoKit audit | 94/A | 3.771 s |
| GeoKit Geomark | Readable Markdown and metadata extracted | 1.221 s |
| robots-txt-audit | Completed; direct policy verified below | 0.168 s |
| Ultraship health | Completed; direct homepage also 200 | 0.303 s |

These scores measure incompatible heuristics and must not be averaged or presented as actual AI visibility. The 94/A homepage result does not cover the other page templates. The SEO zero is materially affected by noise, duplicate URL handling and intended noindex utility pages.

## Verified Strengths

- robots.txt returns 200. The wildcard policy excludes wp-admin and allows admin-ajax; it does not block public content. Explicit duplicate AI-bot groups are not necessary to repair access.
- llms.txt returns 200 and links the 16 sitemap pages. Its generated preamble precedes the H1; this is not an indexing emergency.
- sitemap.xml resolves to sitemap_index.xml, which references one page sitemap containing 16 URLs. The redirect is not a missing-sitemap defect.
- Every declared sitemap page returned 200 and allowed indexing. All have one H1 in source HTML.
- Homepage identity markup includes the legal name, physical address, telephone, email and three sameAs links. FAQ markup contains six questions, and dates are present inside the graph.
- Long guides include Person, Article and FAQ schemas. Author markup is not universally absent.
- Homepage content is available in source HTML without JavaScript. No source-level blanket noindex or challenge-page failure was observed.
- The declared `/feed/` endpoint returns 200. Missing `/rss.xml` and `/feed.xml` alternatives are not missing-RSS defects.
- Conditions, service-description and tariff links redirect to PDFs that return 200. Their text, tagging and financial/legal accuracy were not audited.
- HTTP homepage requests end at HTTPS. The homepage response includes HSTS, nosniff, X-Frame-Options, Referrer-Policy and Permissions-Policy.

## Prioritized Implementation Tasks

Priority is relative to this site's verified opportunities, not a claim of production severity. Effort estimates are planning estimates, not measured development time. No site changes were made.

### PHI-01: Fix Social Images Across Page Templates

Priority: P1. Confidence: confirmed. Owner: WordPress / SEO. Estimated effort: 1-3 hours.

Missing og:image on 10 of the 16 sitemap pages. Configure a real default share image in the SEO plugin, then override it where useful. Ensure twitter:image is consistent. This improves share-preview completeness; no guaranteed AI-citation gain is claimed.

Affected paths:

- `/services/`
- `/services/comptabilite-geneve/`
- `/services/fiscalite-tva-geneve/`
- `/services/gestion-salaires-geneve/`
- `/services/domiciliation-entreprise-geneve/`
- `/services/creation-entreprise-geneve/`
- `/services/mandat-administrateur-geneve/`
- `/services/modification-societe-geneve/transformer-sarl-en-sa/`
- `/services/creation-entreprise-geneve/choisir-forme-juridique/`
- `/informations-legales/`

Acceptance: each intended indexable page emits one valid absolute og:image URL; fetch the image and confirm 200 and image Content-Type. Check share previews and source output after cache purge. Evidence: verification.json, matching URLs and ogImage/twitterImage fields.

### PHI-02: Add a Proper Main Landmark to the Shared Templates

Priority: P1. Confidence: confirmed. Owner: WordPress / accessibility. Estimated effort: 1-3 hours.

10 sitemap pages have neither a main element nor role=main. Fix the template around the actual page content, not around the navigation/footer. Preserve the skip-link destination. This is a semantic and accessibility improvement, not proof that existing content is invisible to AI.

Affected paths: `/`, `/faqs/`, `/notre-fiduciaire/`, `/informations-legales/`, and the six service pages for comptabilite, fiscalite-tva, gestion-salaires, domiciliation-entreprise, creation-entreprise and mandat-administrateur under `/services/`.

Acceptance: exactly one exposed main landmark per affected page; no nested main elements; skip link targets it; header/navigation/footer remain outside it. Evidence: verification.json fields main, roleMain, hasContentTarget; source HTML in verification/*.body.

### PHI-03: Correct Generic Article and Author Defaults

Priority: P1. Confidence: confirmed markup, editorial appropriateness requires owner review. Owner: SEO / content. Estimated effort: 2-4 hours.

The generic `/services/` directory, the creation request form and cookie-policy page emit Article markup. The services-directory author is a WordPress-account-style value rather than a useful public professional identity. This is a more credible entity-quality issue than claims that all schema is missing.

Change the SEO-plugin defaults by page type. Keep Article on genuine editorial guides. Use appropriate WebPage/collection/contact/service semantics for utility pages, based on their real function. For actual guides, publish only verified staff identities and credentials and link them to a useful professional profile. Do not invent certifications or authors to improve a score.

Acceptance: source JSON-LD describes each page's actual purpose; utility forms/cookie pages are not presented as authored articles solely because of global defaults; editorial author names match visible real-world attribution. Evidence: verification/*.body and claude-rank-schema.json. Also review the legal-form chooser, which currently emits Article despite its interactive-tool role.

### PHI-04: Measure and Reduce Repeated Inline CSS / Script Work

Priority: P2. Confidence: confirmed source payload; user-visible impact unmeasured. Owner: front-end / WordPress. Estimated effort: half a day for profiling, implementation after results.

The homepage contains 163,140 bytes of inline style content; the Sarl guide contains 289,419 bytes. Direct parsing finds 13 external classic scripts without async/defer on the homepage, whereas Claude's broader heuristic reports 26 blocking scripts. Presence in source is not a measured rendering delay, especially for footer scripts.

Profile representative mobile pages. Identify unused Elementor/pro-elements/widget CSS and JavaScript, and load assets only where required. Consider external cacheable CSS for genuinely repeated blocks while preserving critical styles. Do not indiscriminately async/defer dependency chains.

Acceptance: save before/after browser performance traces and transferred-byte/resource counts; demonstrate reduced cost without broken menus, FAQ accordions, calculator/form behavior or consent controls. No Core Web Vitals failure has been established by this run. Evidence: verification.json inlineCssBytes and blockingExternalScripts; claude-rank-perf.json.

### PHI-05: Verify Size Reservation for Repeated Guide Icons

Priority: P2. Confidence: missing attributes confirmed; layout shift unmeasured. Owner: front-end. Estimated effort: 1-3 hours after browser inspection.

The Sarl guide has 44 images without width/height; the SA guide also 44; the transformation guide 115. Sampled missing-dimension images are decorative inline data-URI SVG icons, not necessarily unoptimized photographs. Empty alt is appropriate for genuinely decorative icons.

Check whether CSS already reserves their aspect ratio and dimensions. Where it does not, supply dimensions or aspect-ratio in the shared icon component. Avoid adding redundant descriptive alt text or converting vectors to raster images just to satisfy a tool.

Acceptance: representative icons retain stable reserved space during loading, with correct appearance at mobile/desktop sizes; confirm via browser layout-shift observations. Evidence: verification.json images arrays and raw guide HTML. Missing attributes alone do not establish a CLS regression.

### PHI-06: Add CSP as a Separate Security Hardening Task

Priority: P2, separate from GEO. Confidence: absent on sampled homepage response. Owner: security / hosting. Effort: depends on the script/third-party inventory.

The sampled homepage has no Content-Security-Policy header or meta policy. Other headers incorrectly reported missing by Claude are already set. Inventory required sources, then test a policy in Report-Only mode before enforcement. Do not paste a permissive unsafe-inline/unsafe-eval template and call it secure.

Acceptance: inspect real response headers, review violations and test forms, consent, analytics, embeds and widgets before enforcement. Evidence: direct-evidence.json homepage headers and verification source. This audit did not establish an exploitable vulnerability.

### PHI-07: Improve the Noindex Request Form Without Indexing It

Priority: P2. Confidence: source lacks H1; actual rendered behavior untested. Owner: forms / accessibility. Estimated effort: 1-2 hours for inspection and a small fix.

`/demande/creation-societe/` is noindex,nofollow and has no H1 in initial HTML. The body is mostly shell/consent copy, with the form loaded by the site's forms script. The noindex directive may be intentional and is not a critical SEO defect. Do not remove it automatically.

Verify the rendered form has an accessible page heading, labeled controls, usable keyboard flow and an understandable fallback when JavaScript fails. No form was submitted in this audit.

Acceptance: a browser confirms the intended form experience and one accessible heading; exclusion from indexing remains aligned with owner intent. Evidence: verification source and page metadata. This task is about conversion/accessibility, not making every utility URL rank.

### PHI-08: Make Extraction-Friendly FAQs an Evidence-Based Content Test

Priority: P3 / editorial experiment. Confidence: extractor behavior confirmed; citation benefit unknown. Owner: content / front-end.

The homepage has six FAQ entries in structured data and question text in source HTML, yet Geomark's readability output drops most FAQ details. AISEO's English-pattern checks also miss French answer structures. This warrants testing the actual accordion DOM and extraction, not adding duplicate FAQ schema or rewriting all headings into English-style questions.

Acceptance: check that questions and answers are available as meaningful HTML and usable in a browser/accessibility tree; compare more than one extractor. Improve missing or genuinely confusing answers only from approved business facts. Existing FAQ punctuation differences are not proof that content is absent. Evidence: geokit-geomark.json, homepage.body and verification.json.

## Findings Rejected or Downgraded

| Scanner observation | Evidence-based disposition |
| --- | --- |
| Missing robots.txt / llms.txt | False: both return 200. URL-mode specialist file checks do not reliably model fetched auxiliary files. |
| Invalid JSON-LD because top-level @type is absent | False as a blanket finding: the document uses @context plus @graph, with typed graph nodes. JSON parsing succeeds. Full vocabulary validation is still a separate check. |
| No Organization/contact/geographic details or modification date | False on homepage: these exist inside nested and array-typed graph nodes. |
| No FAQPage | False on homepage and multiple other pages. Homepage type is an array containing WebPage and FAQPage. GeoKit's rules themselves disagree about this. |
| Need Article/speakable/author on homepage | Not a universal requirement for a commercial homepage. Use page-appropriate markup, not score-driven additions. |
| Need explicit bot groups | Wildcard robots access already allows public pages. No access repair established. |
| Two broken +x.j.url+ URLs | No actual anchor with that value was found on either guide. The literal occurs in JavaScript source. Treat as crawler parsing noise unless browser-generated links prove otherwise. |
| Duplicate fiscality title/description/canonical | The findings identify the exact same URL twice. Not evidence of two distinct competing pages. |
| Noindex request form and cookie policy are critical | Likely intentional exclusions; neither appears in the 16-entry sitemap. Preserve intent unless the owner says otherwise. |
| Missing rss.xml/feed.xml | Declared feed is /feed/, verified 200. No need to create every guessed feed path. |
| Three broken PDF links | Verified 200 application/pdf destinations; crawler only handles HTML. |
| Missing nosniff/referrer/permissions/frame policies | Real response headers contain these. Meta-only findings are invalid. |
| Seven broken links according to GEO Optimizer | Not accepted as seven confirmed site defects. All directly tested same-origin navigation/PDF destinations returned 200; external destinations were not comprehensively checked. |
| Keyword stuffing: French word vous | Language-insensitive stop-word heuristic, not useful evidence of keyword manipulation. |
| Missing .well-known/ai.txt, /ai/*.json, llms-full.txt | Optional tool conventions, not established prerequisites for discovery or citations. |
| Missing web manifest across 20 records | Not a high-priority requirement for this fiduciary website. |
| 60-character title and 160-character description thresholds | Editorial review at most. Fixed character cutoffs are not hard indexing rules. |
| Arbitrary numeric citation-lift claims | Not established by these scans; excluded from expected-impact estimates. |

## Coverage Limits

No authenticated search-console data, real AI-provider query/citation tests, verified crawler-IP access, full rendered-browser audit, field Core Web Vitals, form submission, legal/tax accuracy review or complete external-link validation was performed. PDF availability was tested; PDF content and accessibility were not. Browser-like UA fetching is not browser rendering. Schema parsing and graph inspection are not equivalent to full standards validation. Robots policy was examined; actual AI-provider behavior was not measured.

Do not describe this as every installed repository running. It is the complete previously used deterministic suite with independent sitemap verification. Other installed applications may require credentials, databases or setup.

## Evidence and Reproduction

- `manifest.json`: exact commands, versions, exit codes and timings.
- `direct-evidence.json`: endpoint statuses, headers, sitemap inventory and homepage extraction.
- `verification.json`: 24 direct verification requests and page-level observations.
- `verification/*.body`: saved source responses for page-level verification.
- Individual `*.json`, `*.txt` and `*.stderr`: all tool outputs, retained unchanged.
- `homepage.body`, `robots-txt.body`, `llms-txt.body`, sitemap bodies and per-endpoint header JSON: raw endpoint evidence.

From `/datapool/llmscan`:

```bash
node ./audit-suite.mjs phi-fiduciaire.ch
node ./verify-suite.mjs runs/phi-fiduciaire.ch/<new-suite-directory>
```

The runner uses three concurrent scanner processes, bounded timeouts, and project-local HOME/cache/temp directories. It does not install dependencies, call paid AI services, submit forms or modify the audited site. This report's verification and interpretation remain necessary; raw suite output is not automatically a validated task list.
