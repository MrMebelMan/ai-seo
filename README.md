# ai-seo

Batch website audit for about 10,000 Geneva businesses taken from a local.ch export. Every business website that is the company's own gets the full deterministic audit (six scanners, 50-page crawl, verification). A local Qwen model writes 3 quick fixes the client can make alone. Results are stored as JSON and HTML and will become the content of a future public website.

Status: import and URL classification (M1) done and calibrated on the full CSV. The deep audit is ported to TypeScript (M2): report rules, verdicts and page extraction match the JavaScript output on both saved runs; the end-to-end `audit` command still has to be run against a live site on Hades. The precheck stage (one homepage request per website unit: DNS, public-IP check, outcome, company name, phone and UID on the page) runs as leased jobs; outcomes go to the `prechecks` table. Full plan: [docs/plan.md](docs/plan.md). Classification results: [docs/resolve-calibration.md](docs/resolve-calibration.md). Rule checklist awaiting owner review (gate before the 300-site sample): [docs/rule-checklist.md](docs/rule-checklist.md).

## Develop

Node 26 (`.nvmrc`; on NixOS `nix-shell` uses `shell.nix`) and Docker (tests start a real Postgres via testcontainers).

```sh
npm ci
npm run check        # types, lint, format, tests with the 100% coverage gate
npm run build        # dist/
DATABASE_URL=postgres://... node dist/cli.js import <file.csv>
DATABASE_URL=postgres://... node dist/cli.js resolve
DATABASE_URL=postgres://... node dist/cli.js precheck   # one homepage request per website unit
DATABASE_URL=postgres://... node dist/cli.js status
node dist/cli.js audit --report-only test/fixtures/runs/phi-fiduciaire.ch/<run>   # tasks from a saved run
```

| Path                           | Content                                                                           |
| ------------------------------ | --------------------------------------------------------------------------------- |
| `src/`                         | pipeline code (see `src/CLAUDE.md` for the module map)                            |
| `config/hosts.json`            | directory, public-sector, social and map hosts; platform paths; site builders     |
| `config/sources.json`          | expected row/URL/host counts per source file SHA-256                              |
| `test/fixtures/`               | 300-row CSV sample, two saved phi-fiduciaire.ch deep-audit runs, their tasks      |
| `scripts/deploy.sh`, `deploy/` | deployment (see Deploy)                                                           |
| `grafana/`                     | provisioned datasource and progress dashboard                                     |
| `reference/deep-audit/`        | the JavaScript deep audit copied from Hades, porting reference only (not shipped) |

## Deploy

From a workstation with SSH access to Beast (Hades and the Mac are reached through Beast; Beast logs in to Hades with its own key):

```sh
AI_SEO_SSH_KEY=<your-key> scripts/deploy.sh    # on NixOS: nix-shell --run '...'
```

It runs `npm run check`, then:

- rsyncs the repo to Hades `/datapool/llmscan/ai-seo/`;
- copies the source CSV from Beast if it is missing;
- runs `deploy/hades-setup.sh` on Hades;
- installs the model tunnel unit on Beast.

`deploy/hades-setup.sh` is idempotent. It:

- installs Node 26 with nvm (the default alias stays unchanged);
- creates `.env` with random passwords, once;
- starts `ai-seo-pg` (`postgres:18`, `127.0.0.1:5434`) and `ai-seo-grafana` (`grafana/grafana:13.2`, `http://10.250.250.137:3000`, user `admin`, password in `.env`);
- builds the package and migrates the database;
- creates the read-only roles `grafana_reader` (ai-seo-pg) and `ai_seo_reader` (`public.companies` on zefix-pg);
- writes the wrapper `bin/ai-seo` (loads `.env`, runs the CLI).

Model tunnel: the Beast unit `ai-seo-model-tunnel.service` opens a reverse SSH forward, so the Mac's `:8081` appears on Hades as `127.0.0.1:18081`.

Run on Hades:

```sh
/datapool/llmscan/ai-seo/bin/ai-seo import /datapool/llmscan/ai-seo/data/incoming/input-5-12-2026-companies-geneva-canton_unique.csv
/datapool/llmscan/ai-seo/bin/ai-seo resolve
nohup /datapool/llmscan/ai-seo/bin/ai-seo precheck >/datapool/llmscan/ai-seo/data/precheck.log 2>&1 &   # progress in Grafana
/datapool/llmscan/ai-seo/bin/ai-seo status
/datapool/llmscan/ai-seo/bin/ai-seo audit phi-fiduciaire.ch   # one full audit into data/runs/<host>/suite-<time>/
```

Grafana from a workstation: `ssh -i <your-key> -p 2323 -L 3000:10.250.250.137:3000 root@92.107.57.95`, then http://localhost:3000.

## What a report contains

1. Header: business, website, audit date, what was and was not tested (no AI-provider visibility measurement, no browser rendering, no field performance data).
2. Client part: up to 3 quick fixes in the website's own language. Code selects confirmed, client-fixable findings; Qwen only writes the wording; code validates every claim against the stored evidence.
3. Technical part: the complete fix list in English for the colleague who repairs the site (priority, observations, fix, implementation steps, acceptance check, evidence).

No emails are generated or sent. No human review before release: code validators gate publication, and a deterministic fallback text replaces any model output that fails validation.

## Where things are

| What                                   | Where                                                                                                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Source code (this repo)                | Developed and tested on a workstation; shipped to Hades with `scripts/deploy.sh`                                                     |
| Runtime                                | Hades `/datapool/llmscan/ai-seo/` (Postgres and Grafana in Docker, systemd services)                                                 |
| Existing deep audit (JavaScript, kept) | Hades `/datapool/llmscan` (`audit-suite.mjs`, `verify-suite.mjs`, `audit-report.mjs`, `audit-insights.mjs`, `KNOWLEDGE.md`)          |
| Scanner repositories                   | Hades `/datapool/llmscan/<repo>`, plus `/datapool/geo-optimizer-skill`                                                               |
| Input CSV                              | Beast `/mnt/data/theyrule/exports/input-5-12-2026-companies-geneva-canton_unique.csv` (never modified)                               |
| Swiss commercial register copy         | Hades Docker container `zefix-pg`, `127.0.0.1:5433`, database `zefix`, table `public.companies` (Geneva: `register_office_id = 660`) |
| Qwen model server                      | Mac `192.168.1.124:8081` (`mlx_lm.server`, user `windy`), reachable only from Beast                                                  |
| Internal report viewer                 | Beast `http://192.168.1.114:8889/` (LAN and WireGuard only)                                                                          |

Access: SSH to Beast on port 2323 (`92.107.57.95` public, `172.30.40.8` WireGuard), then from Beast `ssh 10.250.250.137` (Hades) or `ssh windy@192.168.1.124` (Mac). Hades cannot reach the Mac directly; the pipeline uses an SSH forward through Beast.

## Decisions

- Full deterministic audit per own website; no shallow pre-scan audit.
- Client part in the website's language, technical part and all code/UI in English.
- robots.txt is not consulted by the crawler; it is recorded as evidence.
- claude-rank's own 50-page crawl is kept: its cross-page checks (duplicate titles and descriptions, canonical conflicts) are not exported. Its findings are confirmed by the verification layer before use.
- TypeScript strict, 100% test coverage (lines, branches, functions, statements), zod at every boundary, Postgres in Docker, Grafana for live progress.
- No external APIs or SaaS at run time: only the audited websites, local databases and the Mac.
- Qwen thinking mode off; quick-fix output capped at about 400 tokens.
- Sender identity in report headers and the crawler User-Agent: placeholders until provided.
- A 300-site test sample runs before the full run; before it, a checklist of every audit rule with its client-fixable flag is reviewed by the project owner.

## Measured facts (2026-12-05)

- CSV: 16,811 rows, 24,580 URLs, 12,853 distinct hosts. Multi-value separator is `" | "`; commas occur inside single values.
- Many URLs are directories or portals, not the business's site (`ge.ch` 334 rows, `espritdegeneve.ch` 292, `bonjourgeneve.ch` 238, `geneve.ch` 183, `restaurantguru.it` 182). 2,680 rows have only URLs on hosts shared by 10+ rows.
- Deep audit of one site: 31.5 s end to end, about 3.7 MB of evidence.
- Qwen: about 44 output tokens/s; time depends on output length, not prompt size. Quick-fix call: 9.3 s, 430 output tokens, valid JSON, identical output at temperature 0. With 4 requests at once (server without `--kv-bits`): 3.7 s per site, about 10 hours of model time for 10,000 sites; one at a time: 10 s per site.

## Gotchas

- The model server must run without `--kv-bits` (that flag disables batching). It runs under `nohup` on the Mac with log `~/mlx-server.log`; after a Mac reboot it has to be started again with the same command (see `docs/plan.md`, section 10).
- Hades cannot reach the Mac directly.
- Beast's disks are 96-98% full: keep data on Hades `/datapool`.
- The existing deep audit identifies itself as GeoKit in its own requests and decodes every page as UTF-8; the TypeScript port fixes both.
- claude-rank's crawler checks only the URL text for private addresses and allows `localhost`; the pipeline checks resolved IPs before auditing a host.
- Zefix name similarity alone never confirms a company's identity; it needs evidence on the site (UID, address or phone).

## Open items

- Rule checklist for the owner before the 300-site sample.
- Sender identity and public hosting of reports: later.
