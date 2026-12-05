# config

- `hosts.json`: `listings` (host plus subdomains unless `subdomains: false`; kinds `directory`, `public_sector`, `social`, `maps`), `platforms` (host + path prefix, not audited), `builders` (hosts whose path carries the site name).
  - Only add a host after checking real rows in the source data. Never list a host whose own company appears in the data (e.g. `bazingaparties.ch`, `artpassions.ch` are own sites).
  - Shared own sites (medical centers, law firms, chains) stay off the list; the shared-host rule assigns them by name.
  - After changes, re-run `resolve` on the full CSV and update `docs/resolve-calibration.md`.
- `sources.json`: SHA-256 of a source file mapped to its expected `rows`, `urls`, `hosts`; import fails on a mismatch.
