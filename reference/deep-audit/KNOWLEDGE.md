# Unified AI / LLM / GEO Audit Knowledge

Saved 2026-12-03. This is the operational handover for this chat, not a fresh audit. Older recommendations must be read alongside the corrections below.

## Workspace and Storage

Outreach/batch handover 2026-12-05: business goal clarified as a shallow first-reachout assessment to earn client conversations, followed by a separate deep audit for interested clients. Source CSV is on Beast at /mnt/data/theyrule/exports/input-5-12-2026-companies-geneva-canton_unique.csv (existence confirmed; user reports 16,811 rows and 12,853 unique domains; full profiling not yet run). Comprehensive nonbinding proposal: OUTREACH-AUDIT-HANDOVER-PLAN.md. Local inference hardware reported by user: M3 Ultra, 96 GB unified memory. Qwen profile saved at config/qwen.json on Hades and /mnt/data/llm-audit-reports/config/qwen.json on Beast, outside published reports. Base URL http://192.168.1.124:8081/v1, API key placeholder local, model /Users/windy/.lmstudio/models/orcarouter/Qwen4-35B-A3B-abliterated-MLX-43GB. Beast's models endpoint returned that ID. A 64-token inference test truncated without final content; with a 512-token allowance it returned READY/stop in 2.645 seconds, using 44 prompt and 85 completion tokens. Basic connectivity/inference is verified, not audit-report quality or sustained capacity. Test helper: test-qwen-from-beast.mjs. No full dataset scan or automated outreach was started, and Qwen is not yet integrated into audit-suite.mjs.

Historical publication completed 2026-12-04: beast's viewer now lists Phi plus lematin.ch, graph.swiss and heapsoft.ch. The historical entries preserve original content and methodology rather than applying v2 scoring. Le Matin has four exact original assistant report messages from June 20, plus its surviving Claude JSON files in an evidence bundle. Graph and Heapsoft each have the original unified Markdown report, compact matrix and evidence bundle. Graph audit data is July 1; its synthesis document was authored July 14. All eight published original documents and all three downloaded evidence bundles were verified against SHA-256 metadata. The server supports safe historical-document frames and archive downloads. Builder: publish-historical-reports.mjs; primary metadata: reports/DOMAIN.json with kind=historical. The complete chat was not published.

Report v2 update 2026-12-04: audit-insights.mjs now incorporates diagnostic payloads the initial generator omitted. The saved Phi audit contains 39 AISEO factors/23 recommendations, 20 GeoKit rules, 8 GEO foundation categories, 12 robots-policy results and 98 typed schema nodes. Graph/source/author/image/performance/TLS evidence appears in structured viewer sections, not only JSON. Two additional tasks came from existing evidence: Ultraship's saved HTTP 403 versus independent HTTP 200 responses, and Article image references to inline data URIs. There are now 10 grouped tasks, not a claim of ten proven ranking defects. The schema-image task is a compatibility review and the access cause remains unverified. Generated without an LLM; 17 tests passed. The existing raw scan was reused rather than pretending a new live audit ran.

LAN hosting correction 2026-12-04: the viewer now listens on both 192.168.1.114:8889 (beast LAN) and 172.30.40.8:8889 (WireGuard). Local-network users should use http://192.168.1.114:8889/. UFW allows TCP 8889 through eno1 only from 192.168.1.0/24 to 192.168.1.114. The service was restarted and LAN health returned 200. Publish --install now restarts the service after installing changed configuration, and the Node server supports comma-separated bind addresses.

Report hosting update: beast is reachable with `ssh -p 2323 root@172.30.40.8` (no DNS/SSH alias named beast on hades). Read-only viewer: http://172.30.40.8:8889/ and /#phi-fiduciaire.ch. It runs as nobody/nogroup via llm-audit-reports.service, persists across reboot, and reads `/mnt/data/llm-audit-reports/reports` on beast. Do not use beast's `/datapool` as if it were the ZFS mount on hades: it was on beast's root filesystem, which was nearly full. Port 8888 belongs to a loopback Docker listener and was left untouched. Use `node ./publish-reports.mjs` from this workspace to sync stable exports after audits; publishing is currently a separate command, not an automatic stage of audit-suite.mjs.

- Server verified with `hostname`: `hades`.
- Working directory: `/datapool/llmscan`. Run every project command with this explicit working directory. Do not store project files in `/root` or `/tmp`, including temporary data. The export helper was moved from `/tmp` into this workspace at the user's request.
- Root filesystem: `/dev/mapper/hades--vg-root`, ext4, 13 GB total; at verification 8.6 GB used and 2.9 GB available. Datapool: ZFS, approximately 24 TB total, 5.3 TB available. These are point-in-time readings.
- Scanner repositories: `/datapool/llmscan/<repo>`.
- Original GEO Optimizer: `/datapool/geo-optimizer-skill`.
- Graph evidence: `/datapool/llmscan/graph-swiss-audits/20260701_160631/`.
- Heapsoft evidence: `/datapool/llmscan/heapsoft-audits/20260714_174123/`.
- Those two evidence folders were moved out of `/root` at the user's explicit request. Old reports and commands retain historical `/root` paths; substitute the current paths when using them.
- Chat export: `/datapool/llmscan/knowledge/chat-20261203/`.
- Historical output placement in `/root` was an assistant decision during ZFS troubleshooting and restrictive sandbox operation, not a requirement of these tools. It is no longer acceptable.
- `/root/.codex` points to `/datapool/root_home_hades/.codex`. The current sandbox fails on that symlink, requiring approved elevated execution even for ordinary commands. This does not justify writing outputs into `/root`.

## Preserved Chat and Commands

The chat export includes `chat-transcript.md`, `chat-records.jsonl`, `commands.md`, `commands.json` and a SHA-256 `manifest.json`. Commands preserve recorded tool inputs, including shell commands embedded in JavaScript orchestration. They are historical evidence, NOT a script to run wholesale. Failed and interrupted commands are included. Internal reasoning and system/developer instructions are excluded. Any records absent from the local session cannot be invented or recovered by this export.

The original per-domain knowledge documents and raw audit files are retained. Their existence does not make every recommendation correct. Historical facts, reported scanner findings, independent verification and untested proposals must stay distinguishable.

## Objective and User Requirements

Extract maximum actionable intelligence from multiple auditors, not a repetitive list of scores. Unite the auditors' useful checks into an evidence-backed scanner and a task backlog. Every accepted issue should identify the affected URLs/templates, direct evidence, likely consequence, concrete fix and acceptance test. Be compact in chat but detailed in saved evidence. Do not claim ten independent auditors when most runs are subcommands of one tool. No data loss; no drive replacement or storage changes without actual justification and permission.

## Repository Inventory

Original requested repositories:

| Repository | Historical status |
| --- | --- |
| https://github.com/Auriti-Labs/geo-optimizer-skill | Separate checkout `/datapool/geo-optimizer-skill`; CLI `.venv/bin/geo`; historically v4.12.0 |
| https://github.com/agencyenterprise/aiseo-audit | Cloned; dependencies/build completed; generated CLI needed |
| https://github.com/glincker/geokit | Cloned and built; geo-audit and geomark CLIs used |
| https://github.com/g-shevchenko/geo-audit | Cloned; Python dependency installation stalled |
| https://github.com/sspoisk/agent-readiness-cli | Clone failed with auth/not-found; not present |
| https://github.com/NickCirv/robots-txt-audit | Cloned and used for robots checks |
| https://github.com/Houseofmvps/claude-rank | Cloned and used; primary crawl plus specialist modules |
| https://github.com/Houseofmvps/ultraship | Cloned; health useful, local SEO scan returned zero files |
| https://github.com/mykpono/ultimate-seo-geo | Cloned; Python dependencies stalled; scripts not comprehensively run |
| https://github.com/jakubsuchy/traceaio | Cloned, dependencies installed; service rather than completed full audit |
| https://github.com/aryamantodkar/oneglanse | Cloned; pnpm dependencies installed; full workflow needs services/provider setup |
| https://github.com/elmohq/elmo | Cloned; Node 24 requirement; upgrade attempt stalled |
| https://github.com/anyin-ai/aperture | Cloned; Python dependency install stalled |
| https://github.com/DVdmitry/aeo-tracker | Cloned; help references aeo-platform/Webappski; API-backed tracking |
| https://github.com/sharozdawa/ai-visibility | Cloned and dependencies installed; full application setup still needed |

All 13 directories under llmscan were verified present on 2026-12-03. Installation statuses above are historical, not retested. Historical Node version: 20.19.2. Oneglanse used pnpm 10.16.0. Claude Rank tests historically passed 371/372 with a Lighthouse assertion failing. Installing every repo does not mean every product can run without API keys, databases or browser/provider sessions.

## lematin.ch Historical Findings

GEO Optimizer foundation score 40/100: robots 15/18; llms.txt 0/18; schema 3/16; meta 10/14; content 10/12; signals 3/6; AI discovery 0/6; brand/entity 2/10; negative penalty -3. Trust reported 9/25, grade D.

Reported strengths: citation bots allowed, no detected CDN bot blocking, readable without JavaScript, core title/description/canonical present, clean prompt-injection scan. Main reported gaps: missing llms.txt; weak publisher/website/author schema; missing OG and homepage H1; RSS/discovery/identity signals. News-homepage boilerplate and old World Cup references were noisy extraction findings, not proof the journalism was stale.

Claude Rank crawled 50 pages with 496 findings, broad score 0 and GEO 11. Additional reported issues: ten noindex pages, four canonical conflicts, duplicate metadata, missing canonicals, image attributes and main/H1/OG. Its missing-robots claim was a false positive. Revalidate exclusions and canonicals per page before changing them. Historical temporary outputs may no longer exist: `/tmp/lematin-claude-rank.json`, `/tmp/lematin-claude-rank-geo.json`.

## graph.swiss Historical Audit (2026-07-01)

Evidence directory contains raw bodies/headers, child sitemaps, template summary, tool JSON/errors, compact matrix and a 604-line historical knowledge report.

- Generic curl received Cloudflare 403 challenge pages. Browser-like and spoofed GPTBot user agents fetched real homepage/robots/sitemap responses. No actual browser rendering or verified OpenAI crawler-IP access was established. A spoofed UA is NOT a real GPTBot test.
- Robots allowed wildcard crawling while disallowing `/api`, `/_next`, `/admin`, `/private`. Missing-robots findings from challenge HTML are invalid.
- llms.txt and llms-full.txt returned 404 with the successful-fetch UA.
- Sitemap child counts recorded: pages 12, companies 144, people 215 (371 entries; not independently deduplicated here). Homepage/sitemap hostname redirects were observed. Full AISEO sitemap crawls timed out at 300/360 seconds; empty output is not evidence that the sitemap was broken.
- Hreflang was present in HTTP Link headers (en/de/it/fr/x-default), despite missing HTML alternate links. Do not report it absent based on HTML alone.
- Eight sampled templates had no JSON-LD; Claude's 50-page crawl also reported missing JSON-LD throughout.
- `/en` had title, description, canonical, H1, OG and Twitter metadata. `/en/ai-chat` lacked H1 in sampled source.
- Approximate extracted words: home 84, AI chat 20, companies 242, people 153, pricing 167, trust center 649, sampled company 761, sampled person 188. These are extraction counts, not rendered content or quality judgments.
- Claude crawl: 50 pages, 243 findings, score 26; missing JSON-LD/footer/manifest each 50, long title 44, thin content 38, duplicate description 3, description length 2, duplicate title 2, canonical 2, H1 1, heading 1. Do not promote footer/manifest/word-count heuristics into critical business issues automatically.
- Claude specialist finding counts: GEO 15, AEO 6, citability 6, content 2, performance 4, security 6.
- AISEO homepage 30/F; Geokit 69/C; Geomark 102 words/217 tokens. GEO Optimizer zero was invalid due to challenge detection/fetching.
- Real headers included HSTS, nosniff and X-Frame-Options. Missing corresponding HTML meta tags is not evidence those headers are absent. CSP, Referrer-Policy and Permissions-Policy were absent in sampled responses.
- Performance heuristics reported 29 blocking resources and 69 KB inline content. An SVG-to-modern-format recommendation was not credible without evidence; SVG already is a modern vector format. No field Core Web Vitals were measured.

Priorities to verify and implement: accurate publisher/website/entity schema by template, unambiguous operator identity, useful indexable landing copy, page-specific metadata/canonicals, AI-chat H1 where appropriate, stable sitemap accessibility and extraction. Optional llms conventions must not outrank actual crawl/index/content failures.

## heapsoft.ch Historical Audit (2026-07-14)

- Evidence directory contains crawl and specialist JSON/errors, raw endpoint headers/bodies, Geokit results, compact matrix and the historical report.
- Claude crawl reached 9 pages, 53 findings (1 critical, 6 high, 34 medium, 12 low), broad score zero. Requested page limit 50 does NOT mean 50 pages were reached.
- Claude GEO 31/13 findings, AEO 76/5, citability 46/3, content 3, performance 73/5, security 69/7; schema output also saved.
- AISEO 51/F (its projected 61 is a model estimate, not achieved). Geokit 89/B; category points 30/40 discoverability, 30/35 structured, 38/38 content, 21/21 technical. Geomark 499 words/849 tokens and detected JSON-LD.
- Root redirected 307 to `/en`, then 200. Sampled hosting headers indicated Vercel/Next.js, not Cloudflare. GEO Optimizer's WAF/zero score appeared to be a detector false positive, not established bot blocking.
- robots.txt 200; wildcard allowed plus specific crawler rules. llms.txt 200, approximately 2167 bytes. llms-full.txt 404, despite an earlier incorrect assertion that it existed. rss.xml/feed.xml also 404 HTML responses.
- sitemap.xml 200 XML. A prior report said 16 entries; independently parse before treating that count as verified crawl coverage.
- llms.txt described HeapSoft GmbH in Duedingen, Switzerland, and React/Next/TypeScript/Supabase/SvelteKit/AI/MCP services. These are site assertions, not independent company verification. Its anchor/blog/imprint links still need full validation.
- Sitemap had dates for 2025 blog content and April 2026 homepage entries. Dates alone do not establish content staleness or freshness quality.

This was a multi-check audit, not comprehensive full-site or AI-provider visibility testing. Remaining gaps: full sitemap coverage and exclusions, internal link graph, rendered browser checks, measured performance, schema semantics, llms link validation, language/localization/canonical consistency, independent brand/entity verification and real provider answer/citation testing.

## Corrections and Evidence Rules

1. Never average incompatible tool scores or equate them to actual AI visibility, revenue or citation probability.
2. Different Claude subcommands are modules of one tool, not independent auditors.
3. A challenge page, timeout, failure or missing dependency is an inconclusive check, not a failed website requirement.
4. llms.txt/llms-full.txt are optional conventions, not proven universal crawler requirements or guaranteed ranking improvements.
5. Wildcard robots Allow already permits matching crawlers unless a more specific applicable group changes access. Do not add duplicate bot rules merely for scanner points.
6. Never bypass security using a spoofable UA allowlist. Test verified bot/network policy separately.
7. JSON-LD must describe real visible entities/content. Do not invent FAQ, authors, dates, statistics, nationality, publisher identity or SearchAction routes. Prior example Graph operator `Nerturbo AG` was not verified.
8. Article schema is for actual editorial articles; a utility/search page does not require a fictional author to pass a scanner. Describing a listed company must not imply the directory owns it.
9. Do not pad every page to arbitrary 500/700-word thresholds. Assess user need, unique information and answerability.
10. Hreflang and security headers need HTTP-level inspection as well as DOM/source checks.
11. Do not blindly ship sample CSP with unsafe-inline/unsafe-eval or broad HTTPS allowances. Inventory application needs and test policy safely.
12. Missing web manifests, boilerplate footers and RSS may be low priority or irrelevant depending on the site.
13. Separate source HTML, extracted text, rendered DOM and actual crawler observations. A browser user-agent request is not a browser session.
14. Historical reports contain overconfident statements. Raw evidence and these corrections take precedence; recheck live behavior before executing changes.

## Unified Scanner Design (Not Implemented)

UPDATE 2026-12-03: a bounded first implementation now exists. `node ./audit-suite.mjs DOMAIN` runs the previously usable six-repository suite, overlaps independent verification after endpoint discovery, normalizes findings with fixed rules, produces actionable tasks and writes Markdown/HTML/JSON reports without an LLM. Stable outputs are `reports/DOMAIN.md`, `.html`, `.json`, `.tasks.json`; raw evidence remains in `runs/DOMAIN/suite-TIMESTAMP/`. `node ./audit-suite.mjs --report-only RUN_DIRECTORY` regenerates reports offline. The implementation is in audit-suite.mjs, verify-suite.mjs and audit-report.mjs; regression tests are in audit-report.test.mjs (12 passed). A full live phi-fiduciaire.ch execution including verification and report production took 31.5 seconds and produced 8 tasks. This is measured command wall time, unlike the earlier 32.5-second scanner-only figure; interactive assistant turnaround had been much longer. Unknown findings remain unverified rather than receiving invented fixes. The broader architecture below remains a roadmap, not a claim that every installed service is integrated.

Pipeline: collect evidence -> execute tool adapters -> normalize -> independently verify -> deduplicate and suppress noise -> generate tasks -> JSON/Markdown reports.

Store per-run target, date, tool versions/commit IDs, environment, exact commands, exit status, duration, timeout, requested/reached pages, URL sampling method and reasons for skipped checks. Per fetch store URL, redirect chain, status, content type, UA, headers, body hash, timings and source/render mode. Preserve raw artifacts.

Normalize each finding with ID, URL/template, category, page type, observation, evidence path and excerpt, source tool/rule, severity, confidence, verification status and scope. Deduplicate the same root cause across tools and pages. Explicitly label confirmed, likely, inconclusive and not-applicable. Do not turn missing API credentials into a site defect.

Each generated task needs: title, business/user consequence, affected URLs/templates and count, evidence, exact proposed change, owner/discipline, dependencies, estimated effort, risk, priority rationale and executable acceptance criteria. Rank by impact, confidence, reach and effort, with capped/log-scaled reach so duplicated low-value template findings do not swamp everything else.

Outputs: executive summary, coverage/limitations matrix, verified findings, grouped implementation backlog, per-template evidence, raw JSON and reproducible recheck commands. Compare only like-for-like tool/version/config baselines. Measure whether fixes actually changed observable behavior; distinguish this from unproven provider citation lift.

Next implementation work: establish URL inventory and page-type sampling; build reliable fetch/challenge detection; wrap working CLIs; normalize and verify known noisy rules; produce task objects with acceptance checks; then add rendered browser and provider visibility integrations explicitly rather than pretending they already ran.

## Command Index

`knowledge/chat-20261203/commands.md` and `.json` are the original recorded calls, including clone/install/build/audit/network/ZFS diagnostics. They preserve historical paths and mistakes. Check local `--help` before rerunning CLI examples; do not automatically run historical storage commands.

Known CLI locations:

```text
/datapool/geo-optimizer-skill/.venv/bin/geo
/datapool/llmscan/claude-rank/bin/claude-rank.mjs
/datapool/llmscan/aiseo-audit/bin/aiseo-audit.js
/datapool/llmscan/geokit/packages/geo-audit/dist/cli.js
/datapool/llmscan/geokit/packages/geomark/dist/cli.js
/datapool/llmscan/robots-txt-audit/index.js
/datapool/llmscan/ultraship/bin/ultraship.mjs
```

Historical command shapes, NOT rerun during this handover:

```bash
cd /datapool/llmscan
/datapool/geo-optimizer-skill/.venv/bin/geo audit --url https://graph.swiss --format json
node claude-rank/bin/claude-rank.mjs scan https://graph.swiss --json --pages 50
node claude-rank/bin/claude-rank.mjs geo https://graph.swiss --single --json
node geokit/packages/geo-audit/dist/cli.js https://graph.swiss/en --json
node geokit/packages/geomark/dist/cli.js https://graph.swiss/en --json
node robots-txt-audit/index.js https://graph.swiss --ai
node ultraship/bin/ultraship.mjs health https://graph.swiss
```

## ZFS Incident Context (Historical Only)

In June 2026 datapool became degraded/unresponsive. sde had 99 read errors; SMART passed with no reported pending/bad sectors, alongside command timeouts. sdf had 11 historical read errors. A `zpool clear datapool sde` was run, followed by automatic resilver. Recorded completion June 21 17:00:04: 140 GB in 40m55s, zero errors. July 1 status was ONLINE with no known data errors, sdf retaining 11 reads. These are historical records, NOT a current health check and NOT grounds to replace a drive. Scrub validates allocated data/checksums; resilver restores redundancy after device/state changes. Neither should be started casually during production just to satisfy an audit workflow. Preserve data, diagnose before intervention, and do not redirect scanner work into unrelated storage maintenance.
