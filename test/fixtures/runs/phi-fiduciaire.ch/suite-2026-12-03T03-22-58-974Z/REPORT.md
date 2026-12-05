<!-- deterministic-audit-report v1 -->
# https://phi-fiduciaire.ch/: Unified Audit

Generated: 2026-12-03T14:32:11.731Z
Status: **complete-for-declared-scope**. Report generation uses **zero LLM calls**.

## Coverage

- Scanner jobs: 14/14 successful. Failed: none.
- Declared sitemap URLs: 16; independently checked: 16; successful HTML: 16; noindex: 0.
- Verification fetches: 24; unique final destinations: 22.
- Scans: 32.5 seconds. Verification: 20.2 seconds. Final end-to-end duration is recorded in manifest.json and printed by the command.

## Priority Tasks

| ID | Priority | Task | Affected URLs |
| --- | --- | --- | --- |
| META-01 | P2 | Supply missing social preview images | 10 |
| HTML-01 | P2 | Add a main content landmark | 10 |
| SCHEMA-02 | P2 | Review Article markup on utility pages | 3 |
| PERF-01 | P2 | Profile substantial inline CSS and classic scripts | 15 |
| PERF-02 | P3 | Verify reserved space for images without dimensions | 3 |
| UX-01 | P3 | Check heading and fallback on noindex utility pages | 1 |

## Scanner Results

| Job | Exit | Seconds | Raw score |
| --- | --- | --- | --- |
| aiseo-home | 0 | 5.63 | 57 |
| geokit-audit | 0 | 3.77 | 94 |
| geokit-geomark | 0 | 1.22 | not a scoring output |
| claude-rank-geo | 0 | 0.47 | {"geo":36} |
| claude-rank-aeo | 0 | 0.41 | {"aeo":76} |
| claude-rank-citability | 0 | 0.49 | {"citability":44} |
| claude-rank-content | 0 | 0.39 | not a scoring output |
| claude-rank-perf | 0 | 0.44 | {"performance":85} |
| claude-rank-security | 0 | 0.42 | {"security":64} |
| claude-rank-schema | 0 | 0.38 | not a scoring output |
| robots-audit | 0 | 0.17 | not a scoring output |
| ultraship-health | 0 | 0.30 | not a scoring output |
| geo-optimizer | 0 | 15.28 | 74 |
| claude-rank-scan | 0 | 28.25 | {"seo":0} |

Scores are incompatible heuristics, not AI visibility measurements. No averaging or citation-lift promises are made.

## Implementation Backlog

### META-01: Supply missing social preview images

Priority: P2. Confidence: confirmed observation. Owner: WordPress / SEO. Effort: Typically a shared-template change; verify each listed URL.

Configure a suitable default og:image and page-specific overrides; align twitter:image where appropriate.

**Acceptance:** Each affected page emits an absolute image URL that returns HTTP 200 with an image Content-Type. Verify the image and preview, not just tag presence.

**Affected URLs:**
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- https://phi-fiduciaire.ch/services/comptabilite-geneve/
- https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- https://phi-fiduciaire.ch/informations-legales/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- https://phi-fiduciaire.ch/services/

**Evidence:**
- verification.json#/pages/2; verification/1.body: https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- verification.json#/pages/5; verification/5.body: https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- verification.json#/pages/6; verification/7.body: https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- verification.json#/pages/7; verification/8.body: https://phi-fiduciaire.ch/services/comptabilite-geneve/
- verification.json#/pages/8; verification/6.body: https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- verification.json#/pages/9; verification/10.body: https://phi-fiduciaire.ch/informations-legales/
- verification.json#/pages/10; verification/11.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/
- verification.json#/pages/11; verification/9.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- verification.json#/pages/13; verification/13.body: https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- verification.json#/pages/14; verification/15.body: https://phi-fiduciaire.ch/services/

### HTML-01: Add a main content landmark

Priority: P2. Confidence: confirmed observation. Owner: Front-end / accessibility. Effort: Estimate after template review.

Wrap the actual primary page content in one main element or an appropriate main role. Keep shared header, navigation and footer outside it; preserve skip links.

**Acceptance:** Exactly one exposed main landmark and a working skip-link destination; no nested main landmarks.

**Affected URLs:**
- https://phi-fiduciaire.ch/
- https://phi-fiduciaire.ch/faqs/
- https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- https://phi-fiduciaire.ch/services/comptabilite-geneve/
- https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- https://phi-fiduciaire.ch/informations-legales/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- https://phi-fiduciaire.ch/notre-fiduciaire/

**Evidence:**
- verification.json#/pages/0; verification/0.body: https://phi-fiduciaire.ch/
- verification.json#/pages/4; verification/4.body: https://phi-fiduciaire.ch/faqs/
- verification.json#/pages/5; verification/5.body: https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- verification.json#/pages/6; verification/7.body: https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- verification.json#/pages/7; verification/8.body: https://phi-fiduciaire.ch/services/comptabilite-geneve/
- verification.json#/pages/8; verification/6.body: https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- verification.json#/pages/9; verification/10.body: https://phi-fiduciaire.ch/informations-legales/
- verification.json#/pages/11; verification/9.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- verification.json#/pages/13; verification/13.body: https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- verification.json#/pages/16; verification/14.body: https://phi-fiduciaire.ch/notre-fiduciaire/

### SCHEMA-02: Review Article markup on utility pages

Priority: P2. Confidence: Article markup confirmed; appropriateness requires editorial review. Owner: SEO / content. Effort: Estimate after template review.

Review schema defaults against the page purpose. Keep Article on actual editorial guides; use appropriate page/service/collection semantics for utility pages. Verify authors rather than inventing them.

**Acceptance:** Utility pages are not represented as authored articles solely because of plugin defaults; actual editorial attribution matches visible, verified identities.

**Affected URLs:**
- https://phi-fiduciaire.ch/services/
- https://phi-fiduciaire.ch/demande/creation-societe/
- https://phi-fiduciaire.ch/politique-de-cookies/

**Evidence:**
- verification.json#/pages/14; verification/15.body: https://phi-fiduciaire.ch/services/
- verification.json#/pages/15; verification/16.body: https://phi-fiduciaire.ch/demande/creation-societe/
- verification.json#/pages/20; verification/20.body: https://phi-fiduciaire.ch/politique-de-cookies/

### PERF-01: Profile substantial inline CSS and classic scripts

Priority: P2. Confidence: source payload confirmed; user-visible impact unmeasured. Owner: Front-end / performance. Effort: Estimate after template review.

Measure representative pages in a real browser. Identify unused/repeated widget assets and test scoped loading or cacheable styles. Do not indiscriminately defer dependent scripts.

**Acceptance:** Save before/after browser traces and transferred bytes; show improvement without breaking menus, accordions, forms or consent. Source counts alone do not prove a Core Web Vitals failure.

**Affected URLs:**
- https://phi-fiduciaire.ch/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/
- https://phi-fiduciaire.ch/faqs/
- https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- https://phi-fiduciaire.ch/services/comptabilite-geneve/
- https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- https://phi-fiduciaire.ch/informations-legales/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- https://phi-fiduciaire.ch/contact/
- https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- https://phi-fiduciaire.ch/services/
- https://phi-fiduciaire.ch/notre-fiduciaire/

**Evidence:**
- verification.json#/pages/0; verification/0.body: https://phi-fiduciaire.ch/
- verification.json#/pages/1; verification/2.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- verification.json#/pages/2; verification/1.body: https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- verification.json#/pages/3; verification/3.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/
- verification.json#/pages/4; verification/4.body: https://phi-fiduciaire.ch/faqs/
- verification.json#/pages/5; verification/5.body: https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/
- verification.json#/pages/6; verification/7.body: https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/
- verification.json#/pages/7; verification/8.body: https://phi-fiduciaire.ch/services/comptabilite-geneve/
- verification.json#/pages/8; verification/6.body: https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/
- verification.json#/pages/9; verification/10.body: https://phi-fiduciaire.ch/informations-legales/
- verification.json#/pages/11; verification/9.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/
- verification.json#/pages/12; verification/12.body: https://phi-fiduciaire.ch/contact/
- verification.json#/pages/13; verification/13.body: https://phi-fiduciaire.ch/services/gestion-salaires-geneve/
- verification.json#/pages/14; verification/15.body: https://phi-fiduciaire.ch/services/
- verification.json#/pages/16; verification/14.body: https://phi-fiduciaire.ch/notre-fiduciaire/

### PERF-02: Verify reserved space for images without dimensions

Priority: P3. Confidence: missing attributes confirmed; layout impact unmeasured. Owner: Front-end / accessibility. Effort: Estimate after template review.

Check CSS dimensions/aspect ratios first. Where space is not reserved, fix the shared image/icon component. Preserve empty alt for genuinely decorative icons.

**Acceptance:** A browser confirms stable reserved space and correct layout. Missing width/height alone is not proof of layout shift.

**Affected URLs:**
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/

**Evidence:**
- verification.json#/pages/1; verification/2.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/
- verification.json#/pages/2; verification/1.body: https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/
- verification.json#/pages/3; verification/3.body: https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/

### UX-01: Check heading and fallback on noindex utility pages

Priority: P3. Confidence: source heading absent; rendered experience untested. Owner: Forms / accessibility. Effort: Estimate after template review.

Inspect the rendered utility experience, keyboard flow, labels and non-JavaScript fallback. Preserve intentional noindex directives.

**Acceptance:** The rendered flow has an accessible heading and usable controls. Indexing intent remains deliberate.

**Affected URLs:**
- https://phi-fiduciaire.ch/demande/creation-societe/

**Evidence:**
- verification.json#/pages/15; verification/16.body: https://phi-fiduciaire.ch/demande/creation-societe/

## Page Matrix

| URL | HTTP | Index directive | Main | H1 | OG image | Schema types |
| --- | --- | --- | --- | --- | --- | --- |
| https://phi-fiduciaire.ch/ | 200 | no noindex observed | 0 | 1 | yes | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, FAQPage |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | 200 | no noindex observed | 1 | 1 | yes | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, Person, Article, FAQPage, ProfessionalService |
| https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | 200 | no noindex observed | 1 | 1 | - | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, Person, Article, FAQPage, ProfessionalService |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | 200 | no noindex observed | 1 | 1 | yes | Place, AccountingService, Organization, WebSite, ImageObject, WebPage, Person, Article, FAQPage, ProfessionalService |
| https://phi-fiduciaire.ch/faqs/ | 200 | no noindex observed | 0 | 1 | yes | FAQPage |
| https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Service |
| https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Service |
| https://phi-fiduciaire.ch/services/comptabilite-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, FAQPage, Service |
| https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Service |
| https://phi-fiduciaire.ch/informations-legales/ | 200 | no noindex observed | 0 | 1 | - | - |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/choisir-forme-juridique/ | 200 | no noindex observed | 1 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Person, Article |
| https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Service |
| https://phi-fiduciaire.ch/contact/ | 200 | no noindex observed | 1 | 1 | yes | Place, AccountingService, Organization, WebSite, ImageObject, ContactPage |
| https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | 200 | no noindex observed | 0 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Service |
| https://phi-fiduciaire.ch/services/ | 200 | no noindex observed | 1 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Person, Article |
| https://phi-fiduciaire.ch/demande/creation-societe/ | 200 | noindex | 1 | 0 | - | Place, AccountingService, Organization, WebSite, WebPage, Person, Article |
| https://phi-fiduciaire.ch/notre-fiduciaire/ | 200 | no noindex observed | 0 | 1 | yes | Place, AccountingService, Organization, WebSite, ImageObject, AboutPage |
| https://phi-fiduciaire.ch/documents/conditions-generales/ | 200 | noindex | - | - | - | - |
| https://phi-fiduciaire.ch/documents/description-prestations/ | 200 | noindex | - | - | - | - |
| https://phi-fiduciaire.ch/documents/tarifs/ | 200 | noindex | - | - | - | - |
| https://phi-fiduciaire.ch/politique-de-cookies/ | 200 | noindex | 1 | 1 | - | Place, AccountingService, Organization, WebSite, WebPage, Person, Article |
| https://phi-fiduciaire.ch/feed/ | 200 | not assessed | 0 | 0 | - | - |

## Normalized Scanner Findings

153 raw findings before exact duplicate grouping. Independent task rules above can identify issues missed by the scanners.

| Source / Rule | URL | Disposition | Reason |
| --- | --- | --- | --- |
| claude-rank-geo / missing-robots-ai-access (1) | https://phi-fiduciaire.ch/ | suppressed | robots.txt independently returned 200; inspect the actual policy rather than URL-mode local-file heuristics. |
| claude-rank-geo / missing-llms-txt (1) | https://phi-fiduciaire.ch/ | suppressed | llms.txt independently returned 200. |
| claude-rank-geo / missing-author-schema (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / missing-main-for-ai (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / no-question-headers (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / no-definition-patterns (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / no-comparison-tables (1) | https://phi-fiduciaire.ch/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-geo / missing-breadcrumb-schema (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / no-faq-section (1) | https://phi-fiduciaire.ch/ | suppressed | FAQPage exists in the graph/type array. Content/rendering correctness is a separate check. |
| claude-rank-geo / missing-date-modified-ai (1) | https://phi-fiduciaire.ch/ | suppressed | dateModified is present in a nested JSON-LD node. |
| claude-rank-geo / no-credentials (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-geo / no-about-author-link (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-aeo / no-snippet-answers (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-aeo / missing-speakable-schema (1) | https://phi-fiduciaire.ch/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-aeo / missing-content-schema (1) | https://phi-fiduciaire.ch/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-aeo / no-people-also-ask-patterns (1) | https://phi-fiduciaire.ch/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-aeo / missing-llms-txt-aeo (1) | https://phi-fiduciaire.ch/ | suppressed | llms.txt independently returned 200. |
| claude-rank-citability / weak-expert-signals (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-citability / no-definitions (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-perf / excessive-blocking-scripts (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-perf / large-inline-css (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-security / no-https-redirect-hint (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-security / no-csp-meta (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-security / no-x-content-type-meta (1) | https://phi-fiduciaire.ch/ | suppressed | X-Content-Type-Options is set as an HTTP header. |
| claude-rank-security / no-referrer-policy (1) | https://phi-fiduciaire.ch/ | suppressed | Referrer-Policy is set as an HTTP header. |
| claude-rank-security / external-scripts-no-integrity (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-security / no-permissions-policy (1) | https://phi-fiduciaire.ch/ | suppressed | Permissions-Policy is set as an HTTP header. |
| claude-rank-security / external-links-no-noopener (1) | https://phi-fiduciaire.ch/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-security / no-x-frame-meta (1) | https://phi-fiduciaire.ch/ | suppressed | X-Frame-Options is set as an HTTP header. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/ | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/contact/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/contact/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/ | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/comptabilite-geneve/ | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/comptabilite-geneve/ | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/comptabilite-geneve/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/comptabilite-geneve/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/comptabilite-geneve/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-og-image (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / title-too-long (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/gestion-salaires-geneve/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/domiciliation-entreprise-geneve/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / title-too-long (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / images-missing-dimensions (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / title-too-long (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/mandat-administrateur-geneve/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / title-too-long (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / meta-description-too-long (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / images-missing-dimensions (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / schema-invalid (2) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/modification-societe-geneve/transformer-sarl-en-sa/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / has-noindex (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | review-intent | Noindex outside the sitemap may be intentional; do not promote it to a critical indexing defect. |
| claude-rank-scan / missing-meta-description (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-h1 (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | confirmed | No H1 in source HTML; rendered behavior may differ. |
| claude-rank-scan / thin-content (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-og-description (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-canonical (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-nav-landmark (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-footer-landmark (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/demande/creation-societe/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / title-too-long (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / meta-description-too-long (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / images-missing-dimensions (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / meta-description-too-long (1) | https://phi-fiduciaire.ch/notre-fiduciaire/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/notre-fiduciaire/ | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/notre-fiduciaire/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/notre-fiduciaire/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / skipped-heading-level (1) | https://phi-fiduciaire.ch/informations-legales/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/informations-legales/ | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / missing-json-ld (1) | https://phi-fiduciaire.ch/informations-legales/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/informations-legales/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/informations-legales/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/faqs/ | confirmed | No main element or main role in the independently fetched page. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/faqs/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / has-noindex (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | review-intent | Noindex outside the sitemap may be intentional; do not promote it to a critical indexing defect. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | confirmed | No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent. |
| claude-rank-scan / missing-canonical (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | suppressed | Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | unverified | Raw tool observation; no deterministic verifier for this rule yet. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/politique-de-cookies/ | optional-context-dependent | Not a universal AI-discovery requirement; assess the actual page purpose. |
| claude-rank-scan / http-error (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / has-noindex (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-meta-description (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-h1 (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-og-description (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-canonical (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-nav-landmark (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / http-error (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / has-noindex (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-meta-description (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-h1 (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-og-description (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-og-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-canonical (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-main-landmark (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / schema-invalid (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-twitter-image (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / missing-nav-landmark (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / no-manifest (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / duplicate-title (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | suppressed | Duplicate records identify the exact same URL, not distinct competing pages. |
| claude-rank-scan / duplicate-title (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sarl/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / duplicate-title (1) | https://phi-fiduciaire.ch/services/creation-entreprise-geneve/creer-sa/+x.j.url+ | suppressed | The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise. |
| claude-rank-scan / duplicate-meta-description (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | suppressed | Duplicate records identify the exact same URL, not distinct competing pages. |
| claude-rank-scan / canonical-conflict (2) | https://phi-fiduciaire.ch/services/fiscalite-tva-geneve/ | suppressed | Duplicate records identify the exact same URL, not distinct competing pages. |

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
