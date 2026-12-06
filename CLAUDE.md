# ai-seo

Batch audit of Geneva business websites: import a local.ch CSV, classify URLs into website units, full deterministic audit per own site, 3 client quick fixes written by a local Qwen, JSON + HTML reports. Plan and milestones: `docs/plan.md`. Overview for people: `README.md`.

## Commands

- `npm run check`: tsc, eslint, shellcheck, prettier, vitest with 100% coverage. Must pass before every commit.
- `npm run build`, then `node dist/cli.js <migrate|import|resolve|precheck|status>` with `DATABASE_URL` set; `audit <url>` and `audit --report-only <run-dir>` need no database (`AI_SEO_LLMSCAN_DIR` = scanner workspace, default `/datapool/llmscan`).
- On NixOS run everything inside `nix-shell` (Node 26, shellcheck, rsync from `shell.nix`). Tests need Docker (testcontainers `postgres:18`).
- Deploy: `AI_SEO_SSH_KEY=<key> scripts/deploy.sh` (the owner runs it). Hades is reached only as `ssh <beast> ssh 10.250.250.137`: Hades does not accept workstation keys.

## Rules

- TypeScript strict, no `any`, no non-null assertions, no coverage-ignore comments, no lint suppressions. Unreachable fallbacks are replaced by `must()` (`src/util/must.ts`) or type narrowing, not excluded.
- zod at every boundary (files, config, tool output, model output).
- Commit regularly in logical units; one-line conventional messages, no co-author or generated-by lines.
- Never write to the source CSV, `zefix-pg` or Hades/Beast/Mac outside the deploy script; reading for fixtures is fine.
- Code, comments, docs and UI in English; client-facing report text in the website's language.
- Keep `README.md`, `docs/plan.md` and the nested `CLAUDE.md` files current when behaviour changes.
- Job stage names are `precheck`, `audit`, `quickwins`, `render`: the Grafana "Pipeline status" panel reads them.
