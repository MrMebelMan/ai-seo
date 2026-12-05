# test

- Mirrors `src/` (`test/<dir>/<module>.test.ts`). Every branch of `src/` is covered; a new uncovered branch fails `npm run check`.
- Database tests use `helpers/postgres.ts` `startPostgres()` (one container per file, `beforeAll` timeout 120 s, truncate in `beforeEach`). First run pulls `postgres:18`.
- `only(list)` instead of `list[0]!`: non-null assertions are forbidden by lint.
- Property tests with `fast-check` for parsing and matching invariants.
- Fixtures (`fixtures/`) are read-only copies from Hades/Beast:
  - `source/companies-sample.csv`: 300 rows of the real CSV (edge cases plus seeded random rows);
  - `runs/phi-fiduciaire.ch/`: two saved deep-audit runs for the M2 parity test;
  - `phi-fiduciaire.ch.tasks.json`: tasks the JS deep audit produced for them.
- Assertions use real names and URLs from the data, not invented ones, where the behaviour depends on real data.
