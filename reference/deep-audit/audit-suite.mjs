#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { generateReport } from './audit-report.mjs';

const workspace = path.dirname(fileURLToPath(import.meta.url));
process.chdir(workspace);
async function main() {
const begun = performance.now();
const input = process.argv[2];
if (input === '--report-only') {
  const dir = path.resolve(workspace, process.argv[3] || '');
  if (!dir.startsWith(workspace + '/runs/')) throw new Error('Expected a saved run under runs/');
  console.log(JSON.stringify(generateReport(dir)));
  return;
}
if (!input) throw new Error('Usage: node audit-suite.mjs DOMAIN | --report-only RUN_DIRECTORY');
const target = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
if (!['http:', 'https:'].includes(target.protocol) || !/^[a-z0-9.-]+$/i.test(target.hostname)) throw new Error('Invalid target');
const out = path.join(workspace, 'runs', target.hostname, `suite-${new Date().toISOString().replace(/[:.]/g, '-')}`);
fs.mkdirSync(out, { recursive: true });
for (const d of ['home', 'tmp', 'cache', 'npm']) fs.mkdirSync(path.join(workspace, '.runtime', d), { recursive: true });
const env = { ...process.env, HOME: path.join(workspace, '.runtime/home'), TMPDIR: path.join(workspace, '.runtime/tmp'), XDG_CACHE_HOME: path.join(workspace, '.runtime/cache'), npm_config_cache: path.join(workspace, '.runtime/npm'), PIP_CACHE_DIR: path.join(workspace, '.runtime/cache/pip'), PYTHONDONTWRITEBYTECODE: '1', NO_COLOR: '1' };
for (const key of Object.keys(env)) if (/^(?:OPENAI|ANTHROPIC|GEMINI|GOOGLE_API|OPENROUTER|PERPLEXITY|MISTRAL|COHERE|DEEPSEEK|GROQ).*KEY$/i.test(key)) delete env[key];
const jobs = [
  { name: 'claude-rank-scan', file: 'claude-rank/bin/claude-rank.mjs', args: ['scan', target.href, '--json', '--pages', '50'], timeout: 180000 },
  { name: 'geo-optimizer', command: '/datapool/geo-optimizer-skill/.venv/bin/geo', args: ['audit', '--url', target.href, '--format', 'json'], timeout: 90000 },
  { name: 'aiseo-home', file: 'aiseo-audit/bin/aiseo-audit.js', args: [target.href, '--json', '--timeout', '15000'] },
  { name: 'geokit-audit', file: 'geokit/packages/geo-audit/dist/cli.js', args: [target.href, '--json'] },
  { name: 'geokit-geomark', file: 'geokit/packages/geomark/dist/cli.js', args: [target.href, '--json'] },
  ...['geo', 'aeo', 'citability', 'content', 'perf', 'security', 'schema'].map(name => ({ name: `claude-rank-${name}`, file: 'claude-rank/bin/claude-rank.mjs', args: [name, target.href, '--single', '--json'] })),
  { name: 'robots-audit', file: 'robots-txt-audit/index.js', args: [target.href, '--ai'], text: true },
  { name: 'ultraship-health', file: 'ultraship/bin/ultraship.mjs', args: ['health', target.href], text: true },
];
const records = [];
const manifest = { target: target.href, startedAt: new Date().toISOString(), out, requestedCrawlLimit: 50, processConcurrency: 3, jobs: records, versions: {} };
for (const repo of ['claude-rank', 'aiseo-audit', 'geokit', 'robots-txt-audit', 'ultraship', '../geo-optimizer-skill']) {
  const rev = spawnSync('git', ['-C', path.resolve(workspace, repo), 'rev-parse', 'HEAD'], { encoding: 'utf8', env });
  manifest.versions[repo] = rev.stdout?.trim() || null;
}
function saveManifest() { fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2)); }
saveManifest();
async function run(job) {
  const start = performance.now();
  const command = job.command || process.execPath;
  const args = job.file ? [path.join(workspace, job.file), ...job.args] : job.args;
  const record = { name: job.name, phase: job.phase || 'scan', command, args, startedAt: new Date().toISOString(), timeoutMs: job.timeout || 60000 };
  return new Promise(resolve => {
    const stdout = fs.openSync(path.join(out, job.name + (job.text ? '.txt' : '.json')), 'w');
    const stderr = fs.openSync(path.join(out, job.name + '.stderr'), 'w');
    const child = spawn(command, args, { cwd: workspace, env, stdio: ['ignore', stdout, stderr] });
    fs.closeSync(stdout); fs.closeSync(stderr);
    let force;
    const timer = setTimeout(() => { record.timedOut = true; child.kill('SIGTERM'); force = setTimeout(() => child.kill('SIGKILL'), 3000); }, record.timeoutMs);
    child.on('error', error => { record.error = error.message; });
    child.on('close', (code, signal) => {
      clearTimeout(timer); clearTimeout(force);
      Object.assign(record, { exitCode: code, signal, elapsedMs: Math.round(performance.now() - start) });
      if (!job.text) {
        try { JSON.parse(fs.readFileSync(path.join(out, job.name + '.json'), 'utf8')); record.validJson = true; }
        catch { record.validJson = false; }
      }
      records.push(record); saveManifest();
      console.log(`${record.name}: ${record.timedOut ? 'TIMEOUT' : code === 0 ? 'done' : 'FAILED'} (${(record.elapsedMs/1000).toFixed(1)}s)`); resolve(record);
    });
  });
}
const require = createRequire(new URL('./geokit/package.json', import.meta.url));
const cheerio = require('cheerio');
const { getGlobalDispatcher } = require('undici');
const fetches = [];
async function capture(label, url, ua = 'GeoKit/0.1.0 (+https://geo.glincker.com; AI-readiness audit)') {
  const start = performance.now();
  const entry = { label, url, userAgent: ua };
  try {
    const response = await fetch(url, { headers: { 'User-Agent': ua }, signal: AbortSignal.timeout(15000) });
    const body = await response.text();
    Object.assign(entry, { status: response.status, finalUrl: response.url, headers: Object.fromEntries(response.headers), bytes: Buffer.byteLength(body) });
    fs.writeFileSync(path.join(out, label + '.body'), body);
    fs.writeFileSync(path.join(out, label + '.headers.json'), JSON.stringify(entry, null, 2));
    if (response.headers.get('content-type')?.includes('html')) {
      const $ = cheerio.load(body);
      const schemas = [];
      $('script[type="application/ld+json"]').each((i, el) => { const raw = $(el).text(); try { schemas.push({ index: i, data: JSON.parse(raw) }); } catch (e) { schemas.push({ index: i, parseError: e.message, raw }); } });
      const text = $('main').length ? $('main').clone() : $('body').clone();
      text.find('script,style,nav,header,footer,noscript').remove();
      entry.page = { title: $('title').text(), description: $('meta[name="description"]').attr('content'), canonical: $('link[rel="canonical"]').attr('href'), robots: $('meta[name="robots"]').attr('content'), language: $('html').attr('lang'), h1: $('h1').map((i, e) => $(e).text().trim()).get(), headings: $('h2,h3').map((i,e) => $(e).text().trim()).get(), alternates: $('link[hreflang]').map((i,e) => ({ language: $(e).attr('hreflang'), href: $(e).attr('href') })).get(), og: $('meta[property^="og:"]').map((i,e) => ({ name: $(e).attr('property'), content: $(e).attr('content') })).get(), schemas, mainWords: text.text().trim().split(/\s+/).filter(Boolean).length, text: text.text().replace(/\s+/g, ' ').trim(), links: $('a[href]').map((i,e) => ({ text: $(e).text().trim(), href: $(e).attr('href') })).get(), images: $('img').map((i,e) => ({ src: $(e).attr('src'), alt: $(e).attr('alt'), width: $(e).attr('width'), height: $(e).attr('height') })).get() };
    }
    if (body.includes('<urlset') || body.includes('<sitemapindex')) {
      const $ = cheerio.load(body, { xmlMode: true });
      entry.sitemap = { type: $('sitemapindex').length ? 'index' : 'urlset', locations: $('loc').map((i,e) => $(e).text().trim()).get() };
    }
  } catch (error) { entry.error = error.message; }
  entry.elapsedMs = Math.round(performance.now() - start); fetches.push(entry);
  fs.writeFileSync(path.join(out, 'direct-evidence.json'), JSON.stringify(fetches, null, 2));
  return entry;
}
async function directEvidence() {
  const queue = [['homepage', target.href], ...['robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt', 'rss.xml', 'feed.xml'].map(p => [p.replace(/\./g, '-'), new URL('/' + p, target).href])];
  let index = 0;
  await Promise.all(Array.from({ length: 2 }, async () => { while(index < queue.length) { const [label, url] = queue[index++]; await capture(label, url); } }));
  const parent = fetches.find(f => f.label === 'sitemap-xml');
  if (parent?.sitemap?.type === 'index') {
    for (const [i, loc] of parent.sitemap.locations.slice(0,10).entries()) {
      try { if (new URL(loc).hostname.replace(/^www\./,'') === target.hostname.replace(/^www\./,'')) await capture('sitemap-child-' + i, loc); } catch {}
    }
  }
  await capture('homepage-browser-ua', target.href, 'Mozilla/5.0 (compatible; LLMAudit/1.0; site-owner-requested audit)');
  await getGlobalDispatcher().close();
}
const evidence = directEvidence().catch(error => {
  manifest.directEvidenceError = error.message;
});
const verification = evidence.then(() => run({ name: 'verification-run', phase:'verification', file:'verify-suite.mjs', args:[out], text:true, timeout:330000 }));
let cursor = 0;
await Promise.all(Array.from({ length: 3 }, async () => { while (cursor < jobs.length) await run(jobs[cursor++]); }));
await evidence;
manifest.scansMs = Math.round(performance.now() - begun);
manifest.directFetches = fetches.length;
saveManifest();
const verified = await verification;
manifest.verificationMs = verified.elapsedMs;
manifest.pipelineWallMs = Math.round(performance.now() - begun);
saveManifest();
const report = generateReport(out);
manifest.reportMs = report.reportGenerationMs;
manifest.finishedAt = new Date().toISOString();
manifest.totalMs = Math.round(performance.now() - begun);
manifest.pipelineWallMs = manifest.totalMs;
manifest.report = report;
saveManifest();
// Re-render against the final manifest so the JSON report includes end-to-end timing.
generateReport(out);
const partial = records.some(r => r.exitCode !== 0 || r.validJson === false) || report.status === 'partial';
console.log(`\n${partial ? 'PARTIAL AUDIT' : 'AUDIT COMPLETE'}: ${target.hostname}`);
console.log(`End-to-end: ${(manifest.totalMs/1000).toFixed(1)} seconds, including verification and report production.`);
console.log(`Tasks: ${report.tasks}. LLM calls for report production: 0.`);
console.log(`REPORT: ${report.stable}`);
console.log(`HTML: ${report.stable.replace(/\.md$/,'.html')}`);
console.log(`TASKS: ${report.stable.replace(/\.md$/,'.tasks.json')}`);
console.log(`EVIDENCE: ${out}`);
if (partial) process.exitCode = 2;
}
main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
