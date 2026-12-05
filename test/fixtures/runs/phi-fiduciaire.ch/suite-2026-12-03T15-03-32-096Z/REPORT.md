<!-- deterministic-audit-report v1 -->
# https://phi-fiduciaire.ch/: Unified Audit

Generated: 2026-12-04T04:28:33.313Z
Status: **complete-for-declared-scope**. Report generation uses **zero LLM calls**.

## Coverage

- Scanner jobs: 14/14 successful. Failed: none.
- Declared sitemap URLs: 16; independently checked: 16; successful HTML: 16; noindex: 0.
- Verification fetches: 23; unique final destinations: 22.
- Scans: 18.4 seconds. Verification: 19.6 seconds. Final end-to-end duration is recorded in manifest.json and printed by the command.

## Priority Tasks

| ID | Priority | Task | Affected URLs |
| --- | --- | --- | --- |
| HTTP-02 | P1 | Investigate inconsistent access across audit clients | 1 |
| META-01 | P2 | Supply missing social preview images | 10 |
| HTML-01 | P2 | Add a main content landmark | 10 |
| SCHEMA-02 | P2 | Review Article markup on utility pages | 3 |
| PERF-01 | P2 | Profile substantial inline CSS and classic scripts | 15 |
| SCHEMA-03 | P2 | Use public editorial image URLs in Article metadata | 3 |
| PERF-02 | P3 | Verify reserved space for images without dimensions | 3 |
| SEC-01 | P3 | Review Content Security Policy hardening | 18 |
| UX-01 | P3 | Check heading and fallback on noindex utility pages | 1 |
| TEXT-01 | P3 | Review FAQ content lost during extraction | 1 |

## Scanner Results

| Job | Exit | Seconds | Raw score |
| --- | --- | --- | --- |
| aiseo-home | 0 | 6.22 | 57 |
| geokit-audit | 0 | 4.38 | 94 |
| geokit-geomark | 0 | 1.10 | not a scoring output |
| claude-rank-geo | 0 | 0.39 | {"geo":36} |
| claude-rank-aeo | 0 | 0.40 | {"aeo":76} |
| claude-rank-citability | 0 | 0.48 | {"citability":44} |
| claude-rank-content | 0 | 0.40 | not a scoring output |
| claude-rank-perf | 0 | 0.52 | {"performance":85} |
| claude-rank-security | 0 | 0.45 | {"security":64} |
| claude-rank-schema | 0 | 0.39 | not a scoring output |
| robots-audit | 0 | 0.14 | not a scoring output |
| ultraship-health | 0 | 0.39 | not a scoring output |
| geo-optimizer | 0 | 15.47 | 74 |
| claude-rank-scan | 0 | 17.57 | {"seo":0} |

Scores are incompatible heuristics, not AI visibility measurements. No averaging or citation-lift promises are made.

## Assessment

Resolve access/availability discrepancies first, then shared-template and metadata issues

16 of 16 declared sitemap pages returned usable HTML; 0 declared pages had noindex. This establishes source-level availability, not actual search indexing.

The existing site already has Place, AccountingService, Organization, WebSite, ImageObject, WebPage, FAQPage on the homepage. The main work is consistency and consumer compatibility, not rebuilding everything from scratch.

The most important overlooked diagnostic is contradictory access: Ultraship saw 403, while independent page checks saw 200. Investigate the requests rather than describing either outcome as universal.

10 indexable pages lack social-preview images and 10 lack a main landmark. These are shared-template fixes with clearly listed URLs, not dozens of unrelated jobs.

A short list of root causes can be valid, but the supporting evidence must expose every tool’s useful contribution. The diagnostics below are not all implementation mandates.


## What actually ran

Six repositories contributed to this run. Multiple Claude modules are not independent repositories. The remaining installed repositories did not run and are not silently counted as coverage.

| Repository | Used in this run | Modules / actual scope |
| --- | --- | --- |
| geo-optimizer-skill | Yes | geo-optimizer |
| claude-rank | Yes | claude-rank-geo, claude-rank-aeo, claude-rank-citability, claude-rank-content, claude-rank-perf, claude-rank-security, claude-rank-schema, claude-rank-scan |
| aiseo-audit | Yes | aiseo-home |
| geokit | Yes | geokit-audit, geokit-geomark |
| robots-txt-audit | Yes | robots-audit |
| ultraship | Yes | ultraship-health |
| geo-audit | No | Not integrated in this run; readiness/unique capabilities still need evaluation |
| ultimate-seo-geo | No | Not integrated in this run; readiness/unique capabilities still need evaluation |
| traceaio | No | Not integrated in this run; readiness/unique capabilities still need evaluation |
| oneglanse | No | Not integrated in this run; readiness/unique capabilities still need evaluation |
| elmo | No | Not integrated in this run; readiness/unique capabilities still need evaluation |
| aperture | No | Not integrated in this run; readiness/unique capabilities still need evaluation |
| aeo-tracker | No | Not integrated in this run; readiness/unique capabilities still need evaluation |
| ai-visibility | No | Not integrated in this run; readiness/unique capabilities still need evaluation |

| Job | Exit / JSON | Seconds | Evidence |
| --- | --- | --- | --- |
| aiseo-home | 0 / valid JSON | 6.22 | aiseo-home.json |
| geokit-audit | 0 / valid JSON | 4.38 | geokit-audit.json |
| geokit-geomark | 0 / valid JSON | 1.10 | geokit-geomark.json |
| claude-rank-geo | 0 / valid JSON | 0.39 | claude-rank-geo.json |
| claude-rank-aeo | 0 / valid JSON | 0.40 | claude-rank-aeo.json |
| claude-rank-citability | 0 / valid JSON | 0.48 | claude-rank-citability.json |
| claude-rank-content | 0 / valid JSON | 0.40 | claude-rank-content.json |
| claude-rank-perf | 0 / valid JSON | 0.52 | claude-rank-perf.json |
| claude-rank-security | 0 / valid JSON | 0.45 | claude-rank-security.json |
| claude-rank-schema | 0 / valid JSON | 0.39 | claude-rank-schema.json |
| robots-audit | 0 / text | 0.14 | robots-audit.txt |
| ultraship-health | 0 / text | 0.39 | ultraship-health.txt |
| geo-optimizer | 0 / valid JSON | 15.47 | geo-optimizer.json |
| claude-rank-scan | 0 / valid JSON | 17.57 | claude-rank-scan.json |


## Crawl access and response consistency

Ultraship's actual homepage response: HTTP 403, 88 ms, 995 bytes. A successful process exit does not mean the page returned 200.

Response headers from a blocked/error page must not be treated as the security headers of the successful page. Browser-like or bot-name user agents do not establish real browser or verified crawler-IP access.

| Fetch | HTTP / error | Final URL | Content type |
| --- | --- | --- | --- |
| robots-txt | 200 | https://phi-fiduciaire.ch/robots.txt | text/plain |
| homepage | 200 | https://phi-fiduciaire.ch/ | text/html; charset=UTF-8 |
| sitemap-xml | 200 | https://phi-fiduciaire.ch/sitemap_index.xml | text/xml; charset=UTF-8 |
| llms-txt | 200 | https://phi-fiduciaire.ch/llms.txt | text/plain; charset=utf-8 |
| llms-full-txt | 404 | https://phi-fiduciaire.ch/llms-full.txt | text/html; charset=UTF-8 |
| rss-xml | 404 | https://phi-fiduciaire.ch/rss.xml | text/html; charset=UTF-8 |
| feed-xml | 404 | https://phi-fiduciaire.ch/feed.xml | text/html; charset=UTF-8 |
| sitemap-child-0 | 200 | https://phi-fiduciaire.ch/page-sitemap.xml | text/xml; charset=UTF-8 |
| homepage-browser-ua | 200 | https://phi-fiduciaire.ch/ | text/html; charset=UTF-8 |


## Discovery policy and page metadata

Robots policy, sitemap membership, llms.txt and canonical tags answer different questions. A successful fetch is not proof of actual indexing, and a guessed feed path returning 404 is not proof the declared feed is absent.

Title/description lengths below are observations, not hard ranking limits. Canonical destinations have not all been separately fetched solely because a tag exists.

| Named crawler | Operator | Robots audit result | Scope |
| --- | --- | --- | --- |
| GPTBot | OpenAI | ALLOWED | Policy result only, not a real provider-IP fetch |
| Google-Extended | Google AI | ALLOWED | Policy result only, not a real provider-IP fetch |
| ClaudeBot | Anthropic | ALLOWED | Policy result only, not a real provider-IP fetch |
| CCBot | Common Crawl | ALLOWED | Policy result only, not a real provider-IP fetch |
| Bytespider | TikTok/ByteDance | ALLOWED | Policy result only, not a real provider-IP fetch |
| FacebookBot | Meta | ALLOWED | Policy result only, not a real provider-IP fetch |
| PerplexityBot | Perplexity | ALLOWED | Policy result only, not a real provider-IP fetch |
| YouBot | You.com | ALLOWED | Policy result only, not a real provider-IP fetch |
| Applebot-Extended | Apple AI | ALLOWED | Policy result only, not a real provider-IP fetch |
| Omgili | Webz.io | ALLOWED | Policy result only, not a real provider-IP fetch |
| DiffBot | DiffBot | ALLOWED | Policy result only, not a real provider-IP fetch |
| Amazonbot | Amazon Alexa | ALLOWED | Policy result only, not a real provider-IP fetch |

| Page | Title | Description characters | Canonical | Social image / Twitter image |
| --- | --- | --- | --- | --- |
| https://phi-fiduciaire.ch/ | Fiduciaire Genève \| PME & Indépendants \| PHI Fiduciaire | 139 | https://phi-fiduciaire.ch/ | present / present |
| https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | Transformer une Sàrl en SA à Genève : guide 2026 \| PHI Fiduciaire | 168 | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | absent / absent |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | Créer une Sàrl à Genève (Suisse) : guide complet 2026 \| PHI Fiduciaire | 148 | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | present / present |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | Créer une SA à Genève (Suisse) : guide complet 2026 \| PHI Fiduciaire | 174 | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | present / present |
| https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | Domiciliation Genève \| Siège social RC \| PHI Fiduciaire | 151 | https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | absent / absent |
| https://phi-fiduciaire.ch/faqs/ | Questions fréquentes \| PHI Fiduciaire Genève | 127 | https://phi-fiduciaire.ch/faqs/ | present / present |
| https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | Fiscalité & TVA Genève \| Déclarations PME \| PHI Fiduciaire | 150 | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | absent / absent |
| https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | Mandat d’administrateur Genève \| Représentant suisse \| PHI Fiduciaire | 141 | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | absent / absent |
| https://phi-fiduciaire.ch/services/comptabilite-geneve/ | Comptabilité PME Genève \| Bouclement & TVA \| PHI Fiduciaire | 156 | https://phi-fiduciaire.ch/services/comptabilite-geneve/ | absent / absent |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | Création société Genève \| Sàrl ou SA \| PHI Fiduciaire | 138 | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | absent / absent |
| https://phi-fiduciaire.ch/informations-legales/ | Mentions légales & Confidentialité \| PHI Fiduciaire Genève | 150 | https://phi-fiduciaire.ch/informations-legales/ | absent / absent |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/ | Quelle forme juridique choisir ? Test gratuit Sàrl, SA, raison individuelle \| PHI Fiduciaire | 172 | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/ | absent / absent |
| https://phi-fiduciaire.ch/contact/ | Contact fiduciaire Genève \| RDV & devis \| PHI Fiduciaire | 155 | https://phi-fiduciaire.ch/contact/ | present / present |
| https://phi-fiduciaire.ch/services/ | Services \| PHI Fiduciaire | 111 | https://phi-fiduciaire.ch/services/ | absent / absent |
| https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | Gestion des salaires Genève \| Paie & charges sociales \| PHI Fiduciaire | 146 | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | absent / absent |
| https://phi-fiduciaire.ch/notre-fiduciaire/ | Notre fiduciaire à Genève \| PHI Fiduciaire | 165 | https://phi-fiduciaire.ch/notre-fiduciaire/ | present / present |


## Content and answerability: the full AISEO evidence

AISEO returned 57/100 and 23 recommendations across 7 categories. Previously these diagnostics were largely omitted.

Low answerability scores are hypotheses for editorial review, not proof that French answers or FAQs are missing. Recommendations and projected gains below are scanner estimates, not measured citation improvements.

| Category | Score | Maximum |
| --- | --- | --- |
| Content Extractability | 63 | 72 |
| Content Structure for Reuse | 36 | 64 |
| Answerability | 7 | 64 |
| Entity Clarity | 55 | 60 |
| Grounding Signals | 35 | 60 |
| Authority Context | 35 | 82 |
| Readability for Compression | 29 | 60 |

| Category | Factor | Points | Observed value | Interpretation |
| --- | --- | --- | --- | --- |
| Content Extractability | Fetch Success | 12/12 | HTTP 200 in 352ms | Scanner heuristic; not independently verified |
| Content Extractability | Text Extraction Quality | 8/12 | 2.3% content ratio | Scanner heuristic; not independently verified |
| Content Extractability | Boilerplate Ratio | 9/12 | 31% boilerplate | Scanner heuristic; not independently verified |
| Content Extractability | Word Count Adequacy | 12/12 | 1081 words | Scanner heuristic; not independently verified |
| Content Extractability | AI Crawler Access | 10/10 | All major AI crawlers allowed | Scanner heuristic; not independently verified |
| Content Extractability | LLMs.txt Presence | 4/6 | llms.txt found | Scanner heuristic; not independently verified |
| Content Extractability | Image Accessibility | 8/8 | 5/5 images have alt text, 2 figcaptions | Scanner heuristic; not independently verified |
| Content Structure for Reuse | Heading Hierarchy | 11/11 | 1 H1, 7 H2, 15 H3 | Scanner heuristic; not independently verified |
| Content Structure for Reuse | Lists Presence | 11/11 | 66 list items | Scanner heuristic; not independently verified |
| Content Structure for Reuse | Tables Presence | 0/8 | 0 table(s) | Scanner heuristic; not independently verified |
| Content Structure for Reuse | Paragraph Structure | 7/11 | 51 paragraphs, avg 21 words | Scanner heuristic; not independently verified |
| Content Structure for Reuse | Scannability | 7/11 | No bold text, 0.45 heading ratio | Scanner heuristic; not independently verified |
| Content Structure for Reuse | Section Length | 0/12 | No headed sections found | Scanner heuristic; not independently verified |
| Answerability | Definition Patterns | 0/10 | 0 definition patterns | Language/page-purpose sensitive; French copy must not be penalized solely by English patterns |
| Answerability | Direct Answer Statements | 0/11 | 0 direct statements | Language/page-purpose sensitive; French copy must not be penalized solely by English patterns |
| Answerability | Answer Capsules | 0/13 | No question-framed H2s found | Language/page-purpose sensitive; French copy must not be penalized solely by English patterns |
| Answerability | Step-by-Step Content | 7/10 | 0 step indicators, 2 instruction verbs | Scanner heuristic; not independently verified |
| Answerability | Q/A Patterns | 0/11 | 0 questions, 0 query patterns | Language/page-purpose sensitive; French copy must not be penalized solely by English patterns |
| Answerability | Summary/Conclusion | 0/9 | No summary markers | Language/page-purpose sensitive; French copy must not be penalized solely by English patterns |
| Entity Clarity | Entity Richness | 20/20 | 122 entities (5 people, 44 orgs, 3 places) | Scanner heuristic; not independently verified |
| Entity Clarity | Topic Consistency | 25/25 | 3/5 title keywords align with content topics | Scanner heuristic; not independently verified |
| Entity Clarity | Entity Density | 10/15 | 11.3 entities per 100 words | Scanner heuristic; not independently verified |
| Grounding Signals | External References | 13/13 | 10 external links | Scanner heuristic; not independently verified |
| Grounding Signals | Citation Patterns | 9/13 | 0 citation indicators, 3 quote elements | Scanner heuristic; not independently verified |
| Grounding Signals | Numeric Claims | 13/13 | 1 statistical references, 41 numeric values | Scanner heuristic; not independently verified |
| Grounding Signals | Attribution Indicators | 0/11 | 0 attribution patterns | Language/page-purpose sensitive; French copy must not be penalized solely by English patterns |
| Grounding Signals | Quoted Attribution | 0/10 | 0 attributed quotes | Language/page-purpose sensitive; French copy must not be penalized solely by English patterns |
| Authority Context | Author Attribution | 0/10 | Not found | Language/page-purpose sensitive; French copy must not be penalized solely by English patterns |
| Authority Context | Organization Identity | 10/10 | PHI Fiduciaire | Scanner heuristic; not independently verified |
| Authority Context | Contact/About Links | 10/10 | About + Contact | Scanner heuristic; not independently verified |
| Authority Context | Publication Date | 0/8 | Not found | Dates exist inside the graph; extraction/interpretation requires review |
| Authority Context | Content Freshness | 0/12 | No parseable date found | Dates exist inside the graph; extraction/interpretation requires review |
| Authority Context | Structured Data | 8/12 | No JSON-LD, 4/4 OG tags, canonical | Conflicts with typed JSON-LD graph in source; do not treat missing-schema claim as fact |
| Authority Context | Schema Completeness | 0/10 | No recognized JSON-LD schemas found | Conflicts with typed JSON-LD graph in source; do not treat missing-schema claim as fact |
| Authority Context | Entity Consistency | 7/10 | "PHI Fiduciaire" found in 3/4 surfaces | Scanner heuristic; not independently verified |
| Readability for Compression | Sentence Length | 15/15 | Avg 17 words/sentence | Scanner heuristic; not independently verified |
| Readability for Compression | Readability | 6/15 | Flesch Reading Ease: 48.2 | Language/page-purpose sensitive; French copy must not be penalized solely by English patterns |
| Readability for Compression | Jargon Density | 8/15 | 7.1% complex words | Language/page-purpose sensitive; French copy must not be penalized solely by English patterns |
| Readability for Compression | Transition Usage | 0/15 | 0 transition types found | Language/page-purpose sensitive; French copy must not be penalized solely by English patterns |

| Recommendation | Priority | Current observation | Treatment |
| --- | --- | --- | --- |
| Answer Capsules | high | No question-framed H2s found | Editorial/context-dependent review; no automatic claim of a defect |
| Attribution Indicators | high | 0 attribution patterns | Editorial/context-dependent review; no automatic claim of a defect |
| Author Attribution | high | Not found | Editorial/context-dependent review; no automatic claim of a defect |
| Content Freshness | high | No parseable date found | Cross-check graph-aware source evidence before changing the site |
| Definition Patterns | high | 0 definition patterns | Editorial/context-dependent review; no automatic claim of a defect |
| Direct Answer Statements | high | 0 direct statements | Editorial/context-dependent review; no automatic claim of a defect |
| Publication Date | high | Not found | Cross-check graph-aware source evidence before changing the site |
| Q/A Patterns | high | 0 questions, 0 query patterns | Editorial/context-dependent review; no automatic claim of a defect |
| Quoted Attribution | high | 0 attributed quotes | Editorial/context-dependent review; no automatic claim of a defect |
| Schema Completeness | high | No recognized JSON-LD schemas found | Cross-check graph-aware source evidence before changing the site |
| Section Length | high | No headed sections found | Editorial/context-dependent review; no automatic claim of a defect |
| Summary/Conclusion | high | No summary markers | Editorial/context-dependent review; no automatic claim of a defect |
| Tables Presence | high | 0 table(s) | Editorial/context-dependent review; no automatic claim of a defect |
| Transition Usage | high | 0 transition types found | Editorial/context-dependent review; no automatic claim of a defect |
| Readability | medium | Flesch Reading Ease: 48.2 | Editorial/context-dependent review; no automatic claim of a defect |
| Citation Patterns | low | 0 citation indicators, 3 quote elements | Editorial/context-dependent review; no automatic claim of a defect |
| Entity Density | low | 11.3 entities per 100 words | Editorial/context-dependent review; no automatic claim of a defect |
| Jargon Density | low | 7.1% complex words | Editorial/context-dependent review; no automatic claim of a defect |
| LLMs.txt Presence | low | llms.txt found | Editorial/context-dependent review; no automatic claim of a defect |
| Paragraph Structure | low | 51 paragraphs, avg 21 words | Editorial/context-dependent review; no automatic claim of a defect |
| Scannability | low | No bold text, 0.45 heading ratio | Editorial/context-dependent review; no automatic claim of a defect |
| Structured Data | low | No JSON-LD, 4/4 OG tags, canonical | Editorial/context-dependent review; no automatic claim of a defect |
| Text Extraction Quality | low | 2.3% content ratio | Editorial/context-dependent review; no automatic claim of a defect |


## Identity, trust and GEO diagnostics

GEO Optimizer reported 74/100 and trust 18/25 (B). These are its own heuristic totals.

Academic citations, Wikipedia/Crunchbase profiles and AI endpoint conventions are not universal requirements for a fiduciary business. Contact information and freshness already present in nested graph nodes override contradictory extraction claims.

| Foundation category | Points | Scanner verdict | Selected observations |
| --- | --- | --- | --- |
| robots_txt | 15/18 | tool pass |  |
| llms_txt | 12/18 | tool pass | has_h1=true; has_description=true; has_sections=true; has_links=true; word_count=566; has_full=false; sections_count=2; links_count=17; has_blockquote=true; has_optional_section=false |
| schema_jsonld | 13/16 | tool pass | has_website=true; has_webapp=false; has_faq=true |
| meta_tags | 14/14 | tool pass | has_title=true; has_description=true; has_canonical=true; has_og_title=true; has_og_description=true; has_og_image=true; description_length=139; title_length=55; has_noai=false |
| content | 12/12 | tool pass | has_h1=true; heading_count=23; has_numbers=true; has_links=true; word_count=1529; numbers_count=15; external_links_count=5; has_heading_hierarchy=true; has_lists_or_tables=true; has_front_loading=true |
| signals | 6/6 | tool pass | has_lang=true; has_rss=true; has_freshness=true |
| ai_discovery | 0/6 | tool warning | has_well_known_ai=false; has_summary=false; has_faq=false; has_service=false; faq_count=0 |
| brand_entity | 5/10 | tool pass | kg_pillar_count=1; has_wikipedia=false; has_wikidata=false; has_linkedin=true; has_crunchbase=false; has_about_link=true; has_contact_info=false; has_geo_schema=false; has_hreflang=true; hreflang_count=2; has_recent_articles=false |

| Trust component | Points | Signals found | Scanner gaps to review |
| --- | --- | --- | --- |
| Technical Trust | 4/5 | HTTPS; HSTS; X-Frame-Options | Content-Security-Policy header missing |
| Identity Trust | 3/5 | Brand name consistent; About page; Organization schema | No contact information in schema; No author attribution found |
| Social Trust | 5/5 | sameAs links (3); Multiple sameAs (3+); KG pillars (1/4); Reviews/testimonials; Social profiles (linkedin.com, facebook.com) |  |
| Academic Trust | 2/5 | Numbers cited (15); External sources (3 non-social links) | No links to authoritative sources (DOI, PubMed, Scholar); No References/Sources section; No original research data patterns |
| Consistency Trust | 4/5 | Brand name consistent across title/H1/schema; No mixed signals; dateModified present | Schema description differs from meta description |

| GEO recommendation | Evidence-based treatment |
| --- | --- |
| H1 should be the first line of llms.txt | Optional convention or context/language-dependent heuristic; not an automatic implementation mandate |
| Add more sameAs links to Knowledge Graph pillars (currently 1/4: Wikipedia, Wikidata, LinkedIn, Crunchbase) | Optional convention or context/language-dependent heuristic; not an automatic implementation mandate |
| Add address, telephone or contactPoint to Organization schema for entity validation | Compare with existing Organization contact data; do not duplicate fields already present |
| Keyword stuffing detected: 'vous' at 2.7% density — diversify vocabulary | Optional convention or context/language-dependent heuristic; not an automatic implementation mandate |
| Create /.well-known/ai.txt to define AI crawler permissions | Optional convention or context/language-dependent heuristic; not an automatic implementation mandate |
| Create /ai/summary.json with site name and description for AI engines | Optional convention or context/language-dependent heuristic; not an automatic implementation mandate |
| Create /ai/faq.json with structured FAQ for AI search visibility | Optional convention or context/language-dependent heuristic; not an automatic implementation mandate |
| Create /ai/service.json to describe service capabilities for AI | Optional convention or context/language-dependent heuristic; not an automatic implementation mandate |
| Add descriptive labels to forms (label, aria-label) to make them usable by AI agents | Review alongside independent source observations and page purpose |
| Consider adding WebMCP toolname/tooldescription attributes to interactive elements for Chrome AI agent support | Optional convention or context/language-dependent heuristic; not an automatic implementation mandate |

| Pages sharing identity | Name | Telephone | Address | sameAs |
| --- | --- | --- | --- | --- |
| 16 | PHI Fiduciaire | +41774303693 | {"@type":"PostalAddress","streetAddress":"Rue de Malatrex 38","addressLocality":"Genève","addressRegion":"Genève","postalCode":"1201","addressCountry":"CH"} | https://www.facebook.com/phiadmin/, https://www.linkedin.com/company/phi-fiduciaire-s%C3%A0rl/, https://maps.google.com/?cid=3062222191625880894 |


## GeoKit: every rule, not just its overall score

GeoKit is a homepage readiness checklist, not a full-site certification. Its own rules can disagree: a FAQ graph may be detected by one rule and missed by another.

| Rule | Status | Points | Observation | Interpretation |
| --- | --- | --- | --- | --- |
| R01 llms.txt Exists | pass | 10/10 | /llms.txt found with valid markdown structure | Homepage-only rule; inspect evidence before generalizing |
| R02 robots.txt AI Crawler Rules | warn | 5/10 | robots.txt exists but has no AI-specific crawler rules | Wildcard access already allows public content; explicit duplicate bot groups are optional |
| R03 Sitemap.xml Exists | pass | 10/10 | Valid XML sitemap found | Homepage-only rule; inspect evidence before generalizing |
| R18 RSS/Atom Feed Detection | pass | 5/5 | Feed link(s) found: RSS (2) | Homepage-only rule; inspect evidence before generalizing |
| R19 llms.txt Content Quality | pass | 5/5 | High-quality llms.txt (5/5 signals): H1 heading, sufficient length, contains links, multiple sections, descriptive content | Homepage-only rule; inspect evidence before generalizing |
| R04 JSON-LD Schema.org Markup | pass | 10/10 | JSON-LD found: Organization, WebSite, WebPage, FAQPage | Homepage-only rule; inspect evidence before generalizing |
| R05 OpenGraph Tags | pass | 10/10 | All 4 core OpenGraph tags present | Homepage-only rule; inspect evidence before generalizing |
| R06 Meta Description | pass | 5/5 | Meta description present (139 chars) | Homepage-only rule; inspect evidence before generalizing |
| R07 Canonical URL | pass | 5/5 | Canonical URL present | Homepage-only rule; inspect evidence before generalizing |
| R17 Identity Schema Detection | pass | 5/5 | Identity schema found: Organization | Homepage-only rule; inspect evidence before generalizing |
| R08 Heading Hierarchy | pass | 10/10 | Proper heading hierarchy (23 headings) | Homepage-only rule; inspect evidence before generalizing |
| R09 Content Accessibility (SSR) | pass | 10/10 | Good server-rendered content (8225 chars) | Homepage-only rule; inspect evidence before generalizing |
| R10 FAQ Content Detection | warn | 2/5 | FAQ content detected but no FAQPage schema markup | Contradicted: FAQPage exists in the graph/type array |
| R13 Language Tag | pass | 3/3 | Valid lang attribute: "fr-FR" | Homepage-only rule; inspect evidence before generalizing |
| R15 Image Alt Text Coverage | pass | 5/5 | 5 of 5 images have alt text (100%) | Homepage-only rule; inspect evidence before generalizing |
| R16 Semantic HTML | pass | 5/5 | Good use of semantic HTML: footer, header, nav, section | Homepage-only rule; inspect evidence before generalizing |
| R11 Response Time | pass | 10/10 | Fast TTFB: 133ms | Homepage-only rule; inspect evidence before generalizing |
| R12 Content-Type & Encoding | pass | 5/5 | Proper content-type with compression | Homepage-only rule; inspect evidence before generalizing |
| R14 HTTPS Enforcement | pass | 3/3 | Page is served over HTTPS | Homepage-only rule; inspect evidence before generalizing |
| R20 Mobile Viewport Meta Tag | pass | 3/3 | Viewport meta tag properly configured | Homepage-only rule; inspect evidence before generalizing |


## Schema inventory, authors and editorial metadata

The source parser handles @graph and array-valued @type. The table distinguishes actual entities from the scanner’s flattened missing-schema warnings.

Authors and dates are reported as published, not independently authenticated. An old visible review date and a newer technical dateModified can have different meanings; reconcile them editorially rather than inventing freshness.

| Page | Schema types | FAQ questions | Modified dates | JSON parse errors |
| --- | --- | --- | --- | --- |
| https://phi-fiduciaire.ch/ | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, FAQPage | 6 | 2026-11-17T22:00:10+00:00 | None |
| https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, Person, Article, FAQPage, ProfessionalService | 15 | 2026-11-17T21:04:31+00:00, 2026-11-17T21:04:31+00:00, 2026-10-15 | None |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, Person, Article, FAQPage, ProfessionalService | 11 | 2026-11-17T21:04:26+00:00, 2026-11-17T21:04:26+00:00 | None |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, Person, Article, FAQPage, ProfessionalService | 11 | 2026-11-17T21:04:30+00:00, 2026-11-17T21:04:30+00:00 | None |
| https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | Place, AccountingService, Organization, WebSite, WebPage, Service | 0 | 2026-11-17T21:04:35+00:00 | None |
| https://phi-fiduciaire.ch/faqs/ | FAQPage | 15 |  | None |
| https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | Place, AccountingService, Organization, WebSite, WebPage, Service | 0 | 2026-11-17T21:04:37+00:00 | None |
| https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | Place, AccountingService, Organization, WebSite, WebPage, Service | 0 | 2026-11-17T20:49:57+00:00 | None |
| https://phi-fiduciaire.ch/services/comptabilite-geneve/ | Place, AccountingService, Organization, WebSite, WebPage, FAQPage, Service | 7 | 2026-11-17T22:01:27+00:00 | None |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | Place, AccountingService, Organization, WebSite, WebPage, Service | 0 | 2026-11-17T20:49:59+00:00 | None |
| https://phi-fiduciaire.ch/informations-legales/ |  | 0 |  | None |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/ | Place, AccountingService, Organization, WebSite, WebPage, Person, Article | 0 | 2026-10-26T20:58:04+00:00, 2026-10-26T20:58:04+00:00 | None |
| https://phi-fiduciaire.ch/contact/ | Place, AccountingService, Organization, WebSite, ImageObject, ContactPage | 0 | 2026-11-08T22:34:57+00:00 | None |
| https://phi-fiduciaire.ch/services/ | Place, AccountingService, Organization, WebSite, WebPage, Person, Article | 0 | 2026-11-17T21:14:33+00:00, 2026-11-17T21:14:33+00:00 | None |
| https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | Place, AccountingService, Organization, WebSite, WebPage, Service | 0 | 2026-11-17T20:49:53+00:00 | None |
| https://phi-fiduciaire.ch/notre-fiduciaire/ | Place, AccountingService, Organization, WebSite, ImageObject, AboutPage | 0 | 2026-11-17T20:52:26+00:00 | None |

| Article page | Author name / reference | Published | Modified | Image reference |
| --- | --- | --- | --- | --- |
| https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | Marcela | 2026-10-30T16:30:24+00:00 | 2026-11-17T21:04:31+00:00 | Inline data URI (not a public cover-image URL) |
| https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | PHI Fiduciaire Sàrl |  | 2026-10-15 |  |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | Marcela | 2026-11-03T06:29:20+00:00 | 2026-11-17T21:04:26+00:00 | Inline data URI (not a public cover-image URL) |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | Marcela | 2026-10-30T16:26:34+00:00 | 2026-11-17T21:04:30+00:00 | Inline data URI (not a public cover-image URL) |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/ | Marcela | 2026-10-26T20:52:42+00:00 | 2026-10-26T20:58:04+00:00 |  |
| https://phi-fiduciaire.ch/services/ | Phi@2026. | 2026-03-10T20:45:15+00:00 | 2026-11-17T21:14:33+00:00 |  |
| https://phi-fiduciaire.ch/demande/creation-societe/ | Marcela | 2026-10-26T20:52:42+00:00 | 2026-10-26T20:58:04+00:00 |  |
| https://phi-fiduciaire.ch/politique-de-cookies/ | Marcela | 2026-11-03T05:46:59+00:00 | 2026-11-07T20:29:27+00:00 |  |


## Extraction, citations and agent readiness

The extractors do not agree on how much page text is useful. These counts use different extraction methods; a ratio is not proof that content is lost by a real AI provider.

GEO platform-specific scores are predictions based on page features, not evidence that ChatGPT, Perplexity or Google cited this domain. Embedding checks skipped for missing dependencies are not zero-quality measurements.

| Metric | Observed result | Meaning |
| --- | --- | --- |
| AISEO words | 1081 | AISEO extraction, homepage |
| GEO source words | 1520 | Source-based estimate including its own extraction choices |
| Geomark words / tokens | 306 / 456 | Readability-based extraction; compare actual retained sections |
| Claude citability | 44 | Heuristic score, not citation frequency |
| GEO chunk readiness | 0 | Scanner detected 0 sections; zero can reflect parsing limitations |
| Embedding test | sentence-transformers not installed (pip install geo-optimizer-skill[embedding]) | Skipped tests are coverage gaps, not a negative site finding |
| Prompt-injection patterns | 0 | Source scan only; not a security guarantee |
| Agent readiness | 84 | 4 unlabeled buttons reported; no real agent workflow executed |

| Citability component | Raw points |
| --- | --- |
| statisticDensity | 6 |
| frontLoading | 9 |
| sourceCitations | 5 |
| expertAttribution | 3 |
| definitionClarity | 0 |
| schemaCompleteness | 6 |
| contentStructure | 15 |

| Predicted platform readiness | Heuristic score | Actual provider queries performed |
| --- | --- | --- |
| chatgpt | 80 | None |
| perplexity | 95 | None |
| google_ai | 90 | None |


## Performance and accessibility by page

Source observations identify where to profile. They do not measure loading experience, Core Web Vitals or layout shift. Decorative SVG icons with CSS-reserved space do not need descriptive alt text or raster conversion.

Start with shared templates and the heaviest guides rather than treating every URL as an unrelated task.

| Page | HTML bytes | Inline CSS | Classic external scripts without async/defer | Images / missing dimensions | Main landmark |
| --- | --- | --- | --- | --- | --- |
| https://phi-fiduciaire.ch/ | 287 KiB | 160 KiB | 13 | 5 / 0 | Absent |
| https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | 544 KiB | 188 KiB | 13 | 119 / 115 | Present |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | 605 KiB | 282 KiB | 13 | 50 / 44 | Present |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | 606 KiB | 282 KiB | 13 | 50 / 44 | Present |
| https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | 321 KiB | 173 KiB | 13 | 4 / 0 | Absent |
| https://phi-fiduciaire.ch/faqs/ | 205 KiB | 89 KiB | 12 | 4 / 0 | Absent |
| https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | 322 KiB | 171 KiB | 13 | 4 / 0 | Absent |
| https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | 320 KiB | 175 KiB | 13 | 4 / 0 | Absent |
| https://phi-fiduciaire.ch/services/comptabilite-geneve/ | 317 KiB | 174 KiB | 13 | 4 / 0 | Absent |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | 323 KiB | 174 KiB | 13 | 4 / 0 | Absent |
| https://phi-fiduciaire.ch/informations-legales/ | 181 KiB | 92 KiB | 12 | 4 / 0 | Absent |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/ | 36 KiB | 4 KiB | 3 | 1 / 0 | Present |
| https://phi-fiduciaire.ch/contact/ | 168 KiB | 89 KiB | 13 | 4 / 0 | Present |
| https://phi-fiduciaire.ch/services/ | 212 KiB | 121 KiB | 14 | 4 / 0 | Present |
| https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | 328 KiB | 181 KiB | 13 | 4 / 0 | Absent |
| https://phi-fiduciaire.ch/notre-fiduciaire/ | 330 KiB | 191 KiB | 13 | 6 / 0 | Absent |


## Security headers, TLS and diagnostic disagreements

Headers from the independently fetched successful homepage are the primary evidence. Ultraship observed a different response, so its missing-header list cannot automatically be applied to the 200 page.

TLS expiry is a saved observation as of the audit date, not a live countdown. Header absence is hardening work, not proof of an exploitable vulnerability.

| Header | Successful homepage | Ultraship response 403 |
| --- | --- | --- |
| strict-transport-security | max-age=16000000 | max-age=16000000 |
| x-content-type-options | nosniff | Not observed |
| x-frame-options | SAMEORIGIN | Not observed |
| referrer-policy | strict-origin-when-cross-origin | Not observed |
| permissions-policy | camera=(), microphone=(), geolocation=(), payment=(), usb=() | Not observed |
| content-security-policy | Not observed | Not observed |

| TLS observation | Saved value |
| --- | --- |
| valid | true |
| expires | Apr 24 23:59:59 2027 GMT |
| days_until_expiry | 142 |
| issuer | Sectigo Limited |
| subject | phi-fiduciaire.ch |
| warning | Not measured |


## Conflicts and checks that must not become fake tasks

These disagreements explain why six tools can produce widely different scores. They belong in the report even when they do not justify an implementation task.

| Diagnostic | Saved evidence | Conclusion |
| --- | --- | --- |
| Freshness/decay | dateModified: 2026-11-17T22:00:10+00:00; decay scanner: medium | The decay examples include current-year tariff/footer text. Do not call content stale solely because it mentions a year. |
| FAQ detection | 6 homepage schema questions; AISEO question count [] | Graph/type-array and French-pattern extraction disagree; verify content instead of duplicating schema. |
| Schema detection | 7 types in homepage source; AISEO types: [] | Use graph-aware evidence. A detector failure is not absence of markup. |
| Bot policy | Robots auditor allows named bots under the wildcard policy | An allowed policy does not prove actual provider-IP accessibility. |
| Scientific authority | No links to authoritative sources (DOI, PubMed, Scholar); No References/Sources section; No original research data patterns | Evaluate business expertise and accurate professional identity, not arbitrary academic-citation requirements. |
| Unused repositories | Eight of fourteen repositories did not run | Do not describe this as all repositories or complete provider visibility testing. |


## Implementation Backlog

### HTTP-02: Investigate inconsistent access across audit clients

Priority: P1. Confidence: HTTP response discrepancy observed; cause unverified. Owner: Hosting / security. Effort: Inspect request differences and server logs first.

**Why this matters:** Some request profiles receive a different page. That can invalidate audit conclusions and may affect automated consumers; actual AI-crawler access remains untested.

**Observed evidence:**
- Ultraship received HTTP 403 and 995 response bytes.
- Independent source fetch returned HTTP 200 and 294181 bytes.

**Implementation:**
1. Reproduce both requests without changing the site.
2. Locate matching requests in hosting/security logs and determine whether filtering, rate limiting, routing or another cause explains the difference.
3. Retest after any narrowly scoped policy correction using ordinary clients and verified crawler traffic where available.

**Acceptance:** Explain the response difference with saved requests/logs. Intended clients receive the real page; blocked responses are excluded from page-content and header-quality analysis.

**Affected URLs:**
- https://phi-fiduciaire.ch/

**Evidence:**
- ultraship-health.txt: https://phi-fiduciaire.ch/
- verification.json: https://phi-fiduciaire.ch/

### META-01: Supply missing social preview images

Priority: P2. Confidence: confirmed observation. Owner: WordPress / SEO. Effort: Typically a shared-template change; verify each listed URL.

**Why this matters:** Shared service links can lack a controlled visual preview, reducing clarity when users share them. Not a proven AI-ranking factor.

**Observed evidence:**
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/: og:image absent; title: Transformer une Sàrl en SA à Genève : guide 2026 | PHI Fiduciaire
- https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/: og:image absent; title: Domiciliation Genève | Siège social RC | PHI Fiduciaire
- https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/: og:image absent; title: Fiscalité & TVA Genève | Déclarations PME | PHI Fiduciaire
- https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/: og:image absent; title: Mandat d’administrateur Genève | Représentant suisse | PHI Fiduciaire
- https://phi-fiduciaire.ch/services/comptabilite-geneve/: og:image absent; title: Comptabilité PME Genève | Bouclement & TVA | PHI Fiduciaire
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/: og:image absent; title: Création société Genève | Sàrl ou SA | PHI Fiduciaire
- https://phi-fiduciaire.ch/informations-legales/: og:image absent; title: Mentions légales & Confidentialité | PHI Fiduciaire Genève
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/: og:image absent; title: Quelle forme juridique choisir ? Test gratuit Sàrl, SA, raison individuelle | PHI Fiduciaire
- https://phi-fiduciaire.ch/services/: og:image absent; title: Services | PHI Fiduciaire
- https://phi-fiduciaire.ch/services/gestion-salaires-geneve/: og:image absent; title: Gestion des salaires Genève | Paie & charges sociales | PHI Fiduciaire

**Implementation:**
1. Work on the shared component/template where possible, using the affected URL list as regression coverage.
2. Configure a suitable default og:image and page-specific overrides; align twitter:image where appropriate.
3. Re-fetch the affected pages, verify the acceptance criteria and preserve the before/after evidence.

**Acceptance:** Each affected page emits an absolute image URL that returns HTTP 200 with an image Content-Type. Verify the image and preview, not just tag presence.

**Affected URLs:**
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- https://phi-fiduciaire.ch/services/comptabilite-geneve/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- https://phi-fiduciaire.ch/informations-legales/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/
- https://phi-fiduciaire.ch/services/
- https://phi-fiduciaire.ch/services/gestion-salaires-geneve/

**Evidence:**
- verification.json#/pages/1; verification/1.body: https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- verification.json#/pages/4; verification/5.body: https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- verification.json#/pages/6; verification/6.body: https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- verification.json#/pages/7; verification/7.body: https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- verification.json#/pages/8; verification/8.body: https://phi-fiduciaire.ch/services/comptabilite-geneve/
- verification.json#/pages/9; verification/9.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- verification.json#/pages/10; verification/10.body: https://phi-fiduciaire.ch/informations-legales/
- verification.json#/pages/11; verification/11.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/
- verification.json#/pages/13; verification/15.body: https://phi-fiduciaire.ch/services/
- verification.json#/pages/14; verification/13.body: https://phi-fiduciaire.ch/services/gestion-salaires-geneve/

### HTML-01: Add a main content landmark

Priority: P2. Confidence: confirmed observation. Owner: Front-end / accessibility. Effort: Estimate after template review.

**Why this matters:** Visitors using landmark navigation lack a clear primary-content target; extraction semantics are also less explicit.

**Observed evidence:**
- https://phi-fiduciaire.ch/: main=0, roleMain=0, skip target=absent
- https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/: main=0, roleMain=0, skip target=absent
- https://phi-fiduciaire.ch/faqs/: main=0, roleMain=0, skip target=absent
- https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/: main=0, roleMain=0, skip target=absent
- https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/: main=0, roleMain=0, skip target=absent
- https://phi-fiduciaire.ch/services/comptabilite-geneve/: main=0, roleMain=0, skip target=absent
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/: main=0, roleMain=0, skip target=absent
- https://phi-fiduciaire.ch/informations-legales/: main=0, roleMain=0, skip target=absent
- https://phi-fiduciaire.ch/services/gestion-salaires-geneve/: main=0, roleMain=0, skip target=absent
- https://phi-fiduciaire.ch/notre-fiduciaire/: main=0, roleMain=0, skip target=absent

**Implementation:**
1. Work on the shared component/template where possible, using the affected URL list as regression coverage.
2. Wrap the actual primary page content in one main element or an appropriate main role. Keep shared header, navigation and footer outside it; preserve skip links.
3. Re-fetch the affected pages, verify the acceptance criteria and preserve the before/after evidence.

**Acceptance:** Exactly one exposed main landmark and a working skip-link destination; no nested main landmarks.

**Affected URLs:**
- https://phi-fiduciaire.ch/
- https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- https://phi-fiduciaire.ch/faqs/
- https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- https://phi-fiduciaire.ch/services/comptabilite-geneve/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- https://phi-fiduciaire.ch/informations-legales/
- https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- https://phi-fiduciaire.ch/notre-fiduciaire/

**Evidence:**
- verification.json#/pages/0; verification/0.body: https://phi-fiduciaire.ch/
- verification.json#/pages/4; verification/5.body: https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- verification.json#/pages/5; verification/4.body: https://phi-fiduciaire.ch/faqs/
- verification.json#/pages/6; verification/6.body: https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- verification.json#/pages/7; verification/7.body: https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- verification.json#/pages/8; verification/8.body: https://phi-fiduciaire.ch/services/comptabilite-geneve/
- verification.json#/pages/9; verification/9.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- verification.json#/pages/10; verification/10.body: https://phi-fiduciaire.ch/informations-legales/
- verification.json#/pages/14; verification/13.body: https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- verification.json#/pages/15; verification/14.body: https://phi-fiduciaire.ch/notre-fiduciaire/

### SCHEMA-02: Review Article markup on utility pages

Priority: P2. Confidence: Article markup confirmed; appropriateness requires editorial review. Owner: SEO / content. Effort: Estimate after template review.

**Why this matters:** Consumers may receive a misleading content/entity description. Correct the source semantics rather than chasing a scanner score.

**Observed evidence:**
- https://phi-fiduciaire.ch/services/: Article is published on a utility/template page
- https://phi-fiduciaire.ch/demande/creation-societe/: Article is published on a utility/template page
- https://phi-fiduciaire.ch/politique-de-cookies/: Article is published on a utility/template page

**Implementation:**
1. Work on the shared component/template where possible, using the affected URL list as regression coverage.
2. Review schema defaults against the page purpose. Keep Article on actual editorial guides; use appropriate page/service/collection semantics for utility pages. Verify authors rather than inventing them.
3. Re-fetch the affected pages, verify the acceptance criteria and preserve the before/after evidence.

**Acceptance:** Utility pages are not represented as authored articles solely because of plugin defaults; actual editorial attribution matches visible, verified identities.

**Affected URLs:**
- https://phi-fiduciaire.ch/services/
- https://phi-fiduciaire.ch/demande/creation-societe/
- https://phi-fiduciaire.ch/politique-de-cookies/

**Evidence:**
- verification.json#/pages/13; verification/15.body: https://phi-fiduciaire.ch/services/
- verification.json#/pages/18; verification/16.body: https://phi-fiduciaire.ch/demande/creation-societe/
- verification.json#/pages/21; verification/20.body: https://phi-fiduciaire.ch/politique-de-cookies/

### PERF-01: Profile substantial inline CSS and classic scripts

Priority: P2. Confidence: source payload confirmed; user-visible impact unmeasured. Owner: Front-end / performance. Effort: Estimate after template review.

**Why this matters:** Potential maintenance/loading or layout cost. The source measurements tell the team where to profile, not how many milliseconds will be saved.

**Observed evidence:**
- https://phi-fiduciaire.ch/: 160 KiB inline CSS; 13 classic external scripts without async/defer
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/: 188 KiB inline CSS; 13 classic external scripts without async/defer
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/: 282 KiB inline CSS; 13 classic external scripts without async/defer
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/: 282 KiB inline CSS; 13 classic external scripts without async/defer
- https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/: 173 KiB inline CSS; 13 classic external scripts without async/defer
- https://phi-fiduciaire.ch/faqs/: 89 KiB inline CSS; 12 classic external scripts without async/defer
- https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/: 171 KiB inline CSS; 13 classic external scripts without async/defer
- https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/: 175 KiB inline CSS; 13 classic external scripts without async/defer
- https://phi-fiduciaire.ch/services/comptabilite-geneve/: 174 KiB inline CSS; 13 classic external scripts without async/defer
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/: 174 KiB inline CSS; 13 classic external scripts without async/defer
- https://phi-fiduciaire.ch/informations-legales/: 92 KiB inline CSS; 12 classic external scripts without async/defer
- https://phi-fiduciaire.ch/contact/: 89 KiB inline CSS; 13 classic external scripts without async/defer
- https://phi-fiduciaire.ch/services/: 121 KiB inline CSS; 14 classic external scripts without async/defer
- https://phi-fiduciaire.ch/services/gestion-salaires-geneve/: 181 KiB inline CSS; 13 classic external scripts without async/defer
- https://phi-fiduciaire.ch/notre-fiduciaire/: 191 KiB inline CSS; 13 classic external scripts without async/defer

**Implementation:**
1. Work on the shared component/template where possible, using the affected URL list as regression coverage.
2. Measure representative pages in a real browser. Identify unused/repeated widget assets and test scoped loading or cacheable styles. Do not indiscriminately defer dependent scripts.
3. Re-fetch the affected pages, verify the acceptance criteria and preserve the before/after evidence.

**Acceptance:** Save before/after browser traces and transferred bytes; show improvement without breaking menus, accordions, forms or consent. Source counts alone do not prove a Core Web Vitals failure.

**Affected URLs:**
- https://phi-fiduciaire.ch/
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/
- https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- https://phi-fiduciaire.ch/faqs/
- https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- https://phi-fiduciaire.ch/services/comptabilite-geneve/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- https://phi-fiduciaire.ch/informations-legales/
- https://phi-fiduciaire.ch/contact/
- https://phi-fiduciaire.ch/services/
- https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- https://phi-fiduciaire.ch/notre-fiduciaire/

**Evidence:**
- verification.json#/pages/0; verification/0.body: https://phi-fiduciaire.ch/
- verification.json#/pages/1; verification/1.body: https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- verification.json#/pages/2; verification/2.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- verification.json#/pages/3; verification/3.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/
- verification.json#/pages/4; verification/5.body: https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- verification.json#/pages/5; verification/4.body: https://phi-fiduciaire.ch/faqs/
- verification.json#/pages/6; verification/6.body: https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- verification.json#/pages/7; verification/7.body: https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- verification.json#/pages/8; verification/8.body: https://phi-fiduciaire.ch/services/comptabilite-geneve/
- verification.json#/pages/9; verification/9.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- verification.json#/pages/10; verification/10.body: https://phi-fiduciaire.ch/informations-legales/
- verification.json#/pages/12; verification/12.body: https://phi-fiduciaire.ch/contact/
- verification.json#/pages/13; verification/15.body: https://phi-fiduciaire.ch/services/
- verification.json#/pages/14; verification/13.body: https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- verification.json#/pages/15; verification/14.body: https://phi-fiduciaire.ch/notre-fiduciaire/

### SCHEMA-03: Use public editorial image URLs in Article metadata

Priority: P2. Confidence: data-URI Article image reference confirmed; consumer compatibility untested. Owner: SEO / WordPress. Effort: Review guide schema generation and featured-image settings.

**Why this matters:** Metadata consumers may not fetch or use an inline decorative image as an article preview. This is a compatibility opportunity, not a confirmed ranking penalty.

**Observed evidence:**
- Article image references point at inline data-URI images rather than a public editorial cover image.

**Implementation:**
1. Inspect the Article image reference and identify whether a decorative icon was selected automatically.
2. Set a relevant real featured image and regenerate the SEO schema.
3. Fetch the image URL and check that its reference and dimensions are coherent.

**Acceptance:** Each affected Article references a relevant public HTTPS image that returns 200/image content. Preserve guide content and decorative vector icons.

**Affected URLs:**
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/

**Evidence:**
- verification.json: https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- verification.json: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- verification.json: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/

### PERF-02: Verify reserved space for images without dimensions

Priority: P3. Confidence: missing attributes confirmed; layout impact unmeasured. Owner: Front-end / accessibility. Effort: Estimate after template review.

**Why this matters:** Potential maintenance/loading or layout cost. The source measurements tell the team where to profile, not how many milliseconds will be saved.

**Observed evidence:**
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/: 115 images without dimensions of 119
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/: 44 images without dimensions of 50
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/: 44 images without dimensions of 50

**Implementation:**
1. Work on the shared component/template where possible, using the affected URL list as regression coverage.
2. Check CSS dimensions/aspect ratios first. Where space is not reserved, fix the shared image/icon component. Preserve empty alt for genuinely decorative icons.
3. Re-fetch the affected pages, verify the acceptance criteria and preserve the before/after evidence.

**Acceptance:** A browser confirms stable reserved space and correct layout. Missing width/height alone is not proof of layout shift.

**Affected URLs:**
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/

**Evidence:**
- verification.json#/pages/1; verification/1.body: https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- verification.json#/pages/2; verification/2.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- verification.json#/pages/3; verification/3.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/

### SEC-01: Review Content Security Policy hardening

Priority: P3. Confidence: absence confirmed; exploitability not established. Owner: Security / hosting. Effort: Estimate after template review.

**Why this matters:** Improve the observed user/consumer behavior; no traffic or citation lift is assumed.

**Observed evidence:**
- https://phi-fiduciaire.ch/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/faqs/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/services/comptabilite-geneve/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/informations-legales/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/contact/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/services/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/services/gestion-salaires-geneve/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/notre-fiduciaire/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/demande/creation-societe/: no enforcement CSP header or meta observed
- https://phi-fiduciaire.ch/politique-de-cookies/: no enforcement CSP header or meta observed

**Implementation:**
1. Work on the shared component/template where possible, using the affected URL list as regression coverage.
2. Inventory required scripts and sources; test a policy in Report-Only mode before enforcement. Keep this separate from GEO scoring.
3. Re-fetch the affected pages, verify the acceptance criteria and preserve the before/after evidence.

**Acceptance:** Real response headers show the intended policy after staging; forms, consent, analytics and embeds continue to function.

**Affected URLs:**
- https://phi-fiduciaire.ch/
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/
- https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- https://phi-fiduciaire.ch/faqs/
- https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- https://phi-fiduciaire.ch/services/comptabilite-geneve/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- https://phi-fiduciaire.ch/informations-legales/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/
- https://phi-fiduciaire.ch/contact/
- https://phi-fiduciaire.ch/services/
- https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- https://phi-fiduciaire.ch/notre-fiduciaire/
- https://phi-fiduciaire.ch/demande/creation-societe/
- https://phi-fiduciaire.ch/politique-de-cookies/

**Evidence:**
- verification.json#/pages/0; verification/0.body: https://phi-fiduciaire.ch/
- verification.json#/pages/1; verification/1.body: https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- verification.json#/pages/2; verification/2.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- verification.json#/pages/3; verification/3.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/
- verification.json#/pages/4; verification/5.body: https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- verification.json#/pages/5; verification/4.body: https://phi-fiduciaire.ch/faqs/
- verification.json#/pages/6; verification/6.body: https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- verification.json#/pages/7; verification/7.body: https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- verification.json#/pages/8; verification/8.body: https://phi-fiduciaire.ch/services/comptabilite-geneve/
- verification.json#/pages/9; verification/9.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- verification.json#/pages/10; verification/10.body: https://phi-fiduciaire.ch/informations-legales/
- verification.json#/pages/11; verification/11.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/
- verification.json#/pages/12; verification/12.body: https://phi-fiduciaire.ch/contact/
- verification.json#/pages/13; verification/15.body: https://phi-fiduciaire.ch/services/
- verification.json#/pages/14; verification/13.body: https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- verification.json#/pages/15; verification/14.body: https://phi-fiduciaire.ch/notre-fiduciaire/
- verification.json#/pages/18; verification/16.body: https://phi-fiduciaire.ch/demande/creation-societe/
- verification.json#/pages/21; verification/20.body: https://phi-fiduciaire.ch/politique-de-cookies/

### UX-01: Check heading and fallback on noindex utility pages

Priority: P3. Confidence: source heading absent; rendered experience untested. Owner: Forms / accessibility. Effort: Estimate after template review.

**Why this matters:** Improve the observed user/consumer behavior; no traffic or citation lift is assumed.

**Observed evidence:**
- https://phi-fiduciaire.ch/demande/creation-societe/: nofollow, noindex; source H1 count 0

**Implementation:**
1. Work on the shared component/template where possible, using the affected URL list as regression coverage.
2. Inspect the rendered utility experience, keyboard flow, labels and non-JavaScript fallback. Preserve intentional noindex directives.
3. Re-fetch the affected pages, verify the acceptance criteria and preserve the before/after evidence.

**Acceptance:** The rendered flow has an accessible heading and usable controls. Indexing intent remains deliberate.

**Affected URLs:**
- https://phi-fiduciaire.ch/demande/creation-societe/

**Evidence:**
- verification.json#/pages/18; verification/16.body: https://phi-fiduciaire.ch/demande/creation-societe/

### TEXT-01: Review FAQ content lost during extraction

Priority: P3. Confidence: extractor omission confirmed; cause and citation impact untested. Owner: Content / front-end. Effort: Estimate after template review.

**Why this matters:** Improve the observed user/consumer behavior; no traffic or citation lift is assumed.

**Observed evidence:**
- https://phi-fiduciaire.ch/: 6 FAQ questions in source schema; no question retained in Geomark extraction

**Implementation:**
1. Work on the shared component/template where possible, using the affected URL list as regression coverage.
2. Compare the saved FAQ source/JSON-LD with the readability extractor output and the actual accordion DOM. Do not add duplicate schema or fabricate answers just to satisfy an extractor.
3. Re-fetch the affected pages, verify the acceptance criteria and preserve the before/after evidence.

**Acceptance:** Questions and answers are available in meaningful HTML and usable in a browser/accessibility tree. Compare a second extractor before changing working content.

**Affected URLs:**
- https://phi-fiduciaire.ch/

**Evidence:**
- verification.json#/pages/0; verification/0.body: https://phi-fiduciaire.ch/

## Page Matrix

| URL | HTTP | Index directive | Main | H1 | OG image | Schema types |
| --- | --- | --- | --- | --- | --- | --- |
| https://phi-fiduciaire.ch/ | 200 | no noindex observed | 0 | 1 | yes | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, FAQPage |
| https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | 200 | no noindex observed | 1 | 1 | - | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, Person, Article, FAQPage, ProfessionalService |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | 200 | no noindex observed | 1 | 1 | yes | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, Person, Article, FAQPage, ProfessionalService |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | 200 | no noindex observed | 1 | 1 | yes | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, Person, Article, FAQPage, ProfessionalService |
| https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Service |
| https://phi-fiduciaire.ch/faqs/ | 200 | no noindex observed | 0 | 1 | yes | FAQPage |
| https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Service |
| https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Service |
| https://phi-fiduciaire.ch/services/comptabilite-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, FAQPage, Service |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Service |
| https://phi-fiduciaire.ch/informations-legales/ | 200 | no noindex observed | 0 | 1 | - | - |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/ | 200 | no noindex observed | 1 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Person, Article |
| https://phi-fiduciaire.ch/contact/ | 200 | no noindex observed | 1 | 1 | yes | Place, AccountingService, Organization, WebSite, ImageObject, ContactPage |
| https://phi-fiduciaire.ch/services/ | 200 | no noindex observed | 1 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Person, Article |
| https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Service |
| https://phi-fiduciaire.ch/notre-fiduciaire/ | 200 | no noindex observed | 0 | 1 | yes | Place, AccountingService, Organization, WebSite, ImageObject, AboutPage |
| https://phi-fiduciaire.ch/documents/conditions-generales/ | 200 | noindex | - | - | - | - |
| https://phi-fiduciaire.ch/documents/description-prestations/ | 200 | noindex | - | - | - | - |
| https://phi-fiduciaire.ch/demande/creation-societe/ | 200 | noindex | 1 | 0 | - | Place, AccountingService, Organization, WebSite, WebPage, Person, Article |
| https://phi-fiduciaire.ch/documents/tarifs/ | 200 | noindex | - | - | - | - |
| https://phi-fiduciaire.ch/feed/ | 200 | not assessed | - | - | - | - |
| https://phi-fiduciaire.ch/politique-de-cookies/ | 200 | noindex | 1 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Person, Article |

## Normalized Scanner Findings

153 raw findings before exact duplicate grouping. Raw observations are scanner claims, not automatically accepted facts. Independent task rules above can identify issues missed by the scanners.

| Source / Rule | URL | Raw observation | Disposition | Reason |
| --- | --- | --- | --- | --- |
| claude-rank-geo / missing-robots-ai-access (1) | https://phi-fiduciaire.ch/ | No robots.txt found — AI crawlers have no explicit access rules | suppressed | robots.txt independently returned 200; inspect the actual policy rather than URL-mode local-file heuristics. |
| claude-rank-geo / missing-llms-txt (1) | https://phi-fiduciaire.ch/ | No llms.txt file found — AI systems cannot discover a human-readable content map | suppressed | llms.txt independently returned 200. |
| claude-rank-geo / missing-author-schema (1) | https://phi-fiduciaire.ch/ | No Person/Author schema found — AI systems favor content with identified authors (E-E-A-T signal) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / missing-main-for-ai (1) | https://phi-fiduciaire.ch/ | No <main> element found — AI crawlers use landmark elements to identify primary content | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / no-question-headers (1) | https://phi-fiduciaire.ch/ | None of the 7 H2 headings use question format — AI engines prefer "What/How/Why" style headers | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / no-definition-patterns (1) | https://phi-fiduciaire.ch/ | No definition patterns found ("[X] is a/an/the...") — definitional content is highly cited by AI engines | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / no-comparison-tables (1) | https://phi-fiduciaire.ch/ | No <table> elements found — comparison tables are highly cited by AI search engines | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-geo / missing-breadcrumb-schema (1) | https://phi-fiduciaire.ch/ | No BreadcrumbList schema found — breadcrumbs help AI engines understand site structure | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / no-faq-section (1) | https://phi-fiduciaire.ch/ | No FAQ-pattern content detected (question headings with answer text) — FAQs are heavily cited by AI engines | suppressed | FAQPage exists in the graph/type array. Content/rendering correctness is a separate check. |
| claude-rank-geo / missing-date-modified-ai (1) | https://phi-fiduciaire.ch/ | No pages have dateModified metadata — AI engines prefer fresh, recently updated content for citations | suppressed | dateModified is present in a nested JSON-LD node. |
| claude-rank-geo / no-credentials (1) | https://phi-fiduciaire.ch/ | No author credentials found — no job titles, certifications, or experience signals detected (E-E-A-T) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / no-about-author-link (1) | https://phi-fiduciaire.ch/ | No link to an about, team, or author page found — limits authoritativeness signals (E-E-A-T) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-aeo / no-snippet-answers (1) | https://phi-fiduciaire.ch/ | 1 page(s) have no concise answer blocks after question H2s. | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-aeo / missing-speakable-schema (1) | https://phi-fiduciaire.ch/ | No speakable schema found in any JSON-LD across all pages. | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-aeo / missing-content-schema (1) | https://phi-fiduciaire.ch/ | No Article, BlogPosting, or NewsArticle schema found on any page. | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-aeo / no-people-also-ask-patterns (1) | https://phi-fiduciaire.ch/ | Only 0 question-format heading(s) found across all pages (need ≥3 for PAA coverage). | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-aeo / missing-llms-txt-aeo (1) | https://phi-fiduciaire.ch/ | No llms.txt file found in root or public/ directory. | suppressed | llms.txt independently returned 200. |
| claude-rank-citability / weak-expert-signals (1) | https://phi-fiduciaire.ch/ | Weak expert attribution — add Person schema, author bios, quotes with attribution for up to 32% visibility boost | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-citability / no-definitions (1) | https://phi-fiduciaire.ch/ | Few definition patterns — add "X is..." and "X refers to..." statements for AI extraction | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-perf / excessive-blocking-scripts (1) | https://phi-fiduciaire.ch/ | 26 render-blocking scripts on a single page — add async/defer to prevent slow first paint | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-perf / large-inline-css (1) | https://phi-fiduciaire.ch/ | 161KB of inline CSS — extract to external stylesheet for caching | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-security / no-https-redirect-hint (1) | https://phi-fiduciaire.ch/ | No <meta http-equiv="Content-Security-Policy" content="upgrade-insecure-requests"> found — browsers will not auto-upgrade http:// sub-resource requests to https://. Set via server headers or meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-security / no-csp-meta (1) | https://phi-fiduciaire.ch/ | No Content-Security-Policy meta tag found — CSP prevents XSS and data injection attacks. Set via server headers or meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-security / no-x-content-type-meta (1) | https://phi-fiduciaire.ch/ | No X-Content-Type-Options meta tag found — without "nosniff", browsers may MIME-sniff responses, enabling XSS vectors. Set via server headers or meta tag | suppressed | X-Content-Type-Options is set as an HTTP header. |
| claude-rank-security / no-referrer-policy (1) | https://phi-fiduciaire.ch/ | No referrer policy found — browser sends full referrer URL by default, potentially leaking page paths to third parties. Add <meta name="referrer" content="strict-origin-when-cross-origin"> or set via server headers | suppressed | Referrer-Policy is set as an HTTP header. |
| claude-rank-security / external-scripts-no-integrity (1) | https://phi-fiduciaire.ch/ | External <script> tags loaded without integrity attribute (Subresource Integrity) — vulnerable to supply-chain attacks if the CDN is compromised | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-security / no-permissions-policy (1) | https://phi-fiduciaire.ch/ | No Permissions-Policy or Feature-Policy meta tag found — browser APIs (camera, microphone, geolocation) are not explicitly restricted. Set via server headers or meta tag | suppressed | Permissions-Policy is set as an HTTP header. |
| claude-rank-security / external-links-no-noopener (1) | https://phi-fiduciaire.ch/ | Links with target="_blank" missing rel="noopener" — the opened page can access window.opener, enabling phishing via reverse tabnabbing | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-security / no-x-frame-meta (1) | https://phi-fiduciaire.ch/ | No X-Frame-Options meta tag found — page can be embedded in iframes on any domain, enabling clickjacking. Set via server headers or meta tag | suppressed | X-Frame-Options is set as an HTTP header. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/ | Page is missing a <main> landmark element | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/contact/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/contact/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/comptabilite-geneve/ | Page is missing og:image Open Graph tag | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/comptabilite-geneve/ | Page is missing a <main> landmark element | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/comptabilite-geneve/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/comptabilite-geneve/ | Page is missing twitter:image meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/comptabilite-geneve/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/ | Page is missing og:image Open Graph tag | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/ | Page is missing twitter:image meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | Page is missing og:image Open Graph tag | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | Page is missing a <main> landmark element | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | Page is missing twitter:image meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / title-too-long (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | Title is 70 chars (max recommended: 60) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | Page is missing og:image Open Graph tag | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | Page is missing a <main> landmark element | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | Page is missing twitter:image meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-og-image (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | Page is missing og:image Open Graph tag | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | Page is missing a <main> landmark element | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | Page is missing twitter:image meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / title-too-long (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | Title is 69 chars (max recommended: 60) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | Page is missing og:image Open Graph tag | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | Page is missing a <main> landmark element | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | Page is missing twitter:image meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | Page is missing og:image Open Graph tag | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | Page is missing a <main> landmark element | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | Page is missing twitter:image meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / title-too-long (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | Title is 70 chars (max recommended: 60) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / images-missing-dimensions (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | 44 image(s) missing width/height attributes | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / title-too-long (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | Title is 65 chars (max recommended: 60) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / meta-description-too-long (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | Meta description is 168 chars (max recommended: 160) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | Page is missing og:image Open Graph tag | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / images-missing-dimensions (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | 115 image(s) missing width/height attributes | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / schema-invalid (2) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | Page is missing twitter:image meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / title-too-long (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | Title is 68 chars (max recommended: 60) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / meta-description-too-long (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | Meta description is 174 chars (max recommended: 160) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / images-missing-dimensions (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | 44 image(s) missing width/height attributes | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / has-noindex (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | Page has noindex directive — will be excluded from search engines | review-intent | Noindex outside the sitemap may be intentional; do not promote it to a critical indexing defect. |
| claude-rank-scan / missing-meta-description (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | Page is missing a meta description | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-h1 (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | Page has no <h1> heading | confirmed | No H1 in source HTML; rendered behavior may differ. |
| claude-rank-scan / thin-content (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | Page has only 226 words (minimum recommended: 300) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-og-description (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | Page is missing og:description Open Graph tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | Page is missing og:image Open Graph tag | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-canonical (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | Page is missing a canonical link tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | Page is missing twitter:image meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-nav-landmark (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | Page is missing a <nav> landmark element | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-footer-landmark (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | Page is missing a <footer> landmark element | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / skipped-heading-level (1) | https://phi-fiduciaire.ch/informations-legales/ | Heading level skipped: h1 → h3 | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/informations-legales/ | Page is missing a <main> landmark element | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / missing-json-ld (1) | https://phi-fiduciaire.ch/informations-legales/ | Page has no JSON-LD structured data | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/informations-legales/ | Page is missing twitter:image meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/informations-legales/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/faqs/ | Page is missing a <main> landmark element | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/faqs/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / meta-description-too-long (1) | https://phi-fiduciaire.ch/notre-fiduciaire/ | Meta description is 165 chars (max recommended: 160) | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/notre-fiduciaire/ | Page is missing a <main> landmark element | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/notre-fiduciaire/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/notre-fiduciaire/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / has-noindex (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | Page has noindex directive — will be excluded from search engines | review-intent | Noindex outside the sitemap may be intentional; do not promote it to a critical indexing defect. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | Page is missing og:image Open Graph tag | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-canonical (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | Page is missing a canonical link tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | JSON-LD unknown schema has issues: Missing @type field | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | Page is missing twitter:image meta tag | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | Page is missing a web app manifest link | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / http-error (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | HTTP 404 error response | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / has-noindex (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | Page has noindex directive — will be excluded from search engines | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-meta-description (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | Page is missing a meta description | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-h1 (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | Page has no <h1> heading | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-og-description (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | Page is missing og:description Open Graph tag | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | Page is missing og:image Open Graph tag | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-canonical (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | Page is missing a canonical link tag | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | Page is missing a <main> landmark element | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | JSON-LD unknown schema has issues: Missing @type field | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | Page is missing twitter:image meta tag | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-nav-landmark (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | Page is missing a <nav> landmark element | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | Page is missing a web app manifest link | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / http-error (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | HTTP 404 error response | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / has-noindex (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | Page has noindex directive — will be excluded from search engines | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-meta-description (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | Page is missing a meta description | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-h1 (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | Page has no <h1> heading | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-og-description (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | Page is missing og:description Open Graph tag | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | Page is missing og:image Open Graph tag | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-canonical (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | Page is missing a canonical link tag | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | Page is missing a <main> landmark element | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | JSON-LD unknown schema has issues: Missing @type field | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | Page is missing twitter:image meta tag | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-nav-landmark (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | Page is missing a <nav> landmark element | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | Page is missing a web app manifest link | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / duplicate-title (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | Duplicate title "fiscalité & tva genève \| déclarations pme \| phi fiduciaire" shared across 2 pages | suppressed | Duplicate records identify the exact same URL, not distinct competing pages. |
| claude-rank-scan / duplicate-title (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | Duplicate title "page not found \| phi fiduciaire" shared across 2 pages | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / duplicate-title (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | Duplicate title "page not found \| phi fiduciaire" shared across 2 pages | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / duplicate-meta-description (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | Duplicate meta description shared across 2 pages | suppressed | Duplicate records identify the exact same URL, not distinct competing pages. |
| claude-rank-scan / canonical-conflict (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | Multiple pages share canonical URL "https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/" | suppressed | Duplicate records identify the exact same URL, not distinct competing pages. |

## Limits and Unchecked Work

- This is the previously usable six-repository deterministic suite, not all installed applications or every possible check.
- No real AI-provider answer/citation queries, credentialed analytics, browser rendering, field Core Web Vitals, form submission or legal/financial accuracy review.
- A fetch error, challenge or timeout is inconclusive, never evidence of a missing website feature.
- JSON-LD graph parsing does not establish full vocabulary validity or consistency with visible content.
- Browser-like user agents are not browser rendering or verified AI-crawler IPs.
- Optional endpoints (llms-full.txt, /ai/*.json, .well-known/ai.txt), duplicate explicit bot groups and web manifests are not treated as universal requirements.
- Missing image attributes and large source assets are profiling opportunities, not measured layout or performance failures.
- Rules without a deterministic verifier stay unverified. Language-sensitive answerability/readability scores are not converted into mandatory copy changes.
- Child-sitemap discovery is capped at ten children and one level. Verification is capped at 60 URLs; the scanner crawl requests at most 50 page records. Declared counts do not imply unlimited coverage.

## Evidence

- manifest.json: commands, tool revisions, exits, phases and wall-clock timings.
- tasks.json: actionable task objects and acceptance criteria.
- report.json: coverage, verdicts and observations used by this generator.
- direct-evidence.json, verification.json, verification/*.body: independently collected evidence.
- Per-tool JSON/text/stderr files: unchanged raw output.

Generated by audit-report.mjs, without an LLM.
