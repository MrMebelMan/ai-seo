#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const started = performance.now();
const workspace = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(new URL('./geokit/package.json', import.meta.url));
const { getGlobalDispatcher } = require('undici');
const { audit } = await import('./geokit/packages/geo-audit/dist/index.js');
const inputs = process.argv.slice(2);
if (!inputs.length) {
  console.error('Usage: node audit-fast.mjs DOMAIN [DOMAIN ...]');
  process.exitCode = 1;
} else {
  try {
    // Reuse the loaded rules and connection pool across domains, no child CLIs.
    for (const input of inputs) {
      let out;
      const begin = performance.now();
      try {
        const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        out = path.join(workspace, 'runs', url.hostname.replace(/[^a-z0-9.-]/gi, '_'), stamp);
        await mkdir(out, { recursive: true });
        const result = await audit(url.href);
        await writeFile(path.join(out, 'geokit.json'), JSON.stringify(result, null, 2) + '\n');
        const timing = { url: url.href, elapsedMs: Math.round(performance.now() - begin), auditMs: result.duration, score: result.score, grade: result.grade, rules: result.rules.length, scope: 'GeoKit homepage plus robots.txt, sitemap.xml, llms.txt; not a full-site multi-tool audit', out };
        await writeFile(path.join(out, 'timing.json'), JSON.stringify(timing, null, 2) + '\n');
        console.log(JSON.stringify(timing));
      } catch (error) {
        process.exitCode = 1;
        const failure = { input, error: error.message, elapsedMs: Math.round(performance.now() - begin) };
        if (out) await writeFile(path.join(out, 'error.json'), JSON.stringify(failure, null, 2) + '\n');
        console.error(JSON.stringify(failure));
      }
    }
  } finally {
    // Drain completed HTTP work without waiting for idle keep-alive expiry.
    await getGlobalDispatcher().close();
    console.log(JSON.stringify({ totalMs: Math.round(performance.now() - started) }));
  }
}
