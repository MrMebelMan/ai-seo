# src

| Module            | Role                                                                                                                                                                                                        |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cli.ts`          | entry point: wires env (`DATABASE_URL`, `AI_SEO_CONFIG_DIR`, `AI_SEO_DATA_DIR`) into `cli/run.ts`                                                                                                           |
| `cli/run.ts`      | commands; all dependencies injected (`CliDeps`) so tests drive it directly                                                                                                                                  |
| `db/`             | Kysely schema types, migrations (`kysely/migration`), connection                                                                                                                                            |
| `jobs/queue.ts`   | per-stage job leases: `enqueue` (reset only on input change), `lease` (skip locked, reclaims expired leases), `complete`, `fail` (backoff, max attempts), `release` (infrastructure error, no attempt used) |
| `source/`         | CSV parsing (`"                                                                                                                                                                                             | "` separator), URL normalization, source file hashing and read-only copy |
| `config/hosts.ts` | loader and matchers for `config/hosts.json`                                                                                                                                                                 |
| `resolve/`        | name-to-host matching and the URL classification rules (`docs/resolve-calibration.md`)                                                                                                                      |
| `stages/`         | one module per pipeline stage, each idempotent and rerunnable                                                                                                                                               |
| `util/must.ts`    | throw on `undefined` instead of an untestable fallback                                                                                                                                                      |

- Stages write through Kysely only; raw `sql` only where Kysely cannot express it (queue lease).
- Pure logic (classification, matching) stays free of I/O so it is tested without a database.
- Kysely `NotNull` + `$narrowType` after `is not null` filters instead of `??` fallbacks.
