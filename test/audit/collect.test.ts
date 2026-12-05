import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  BROWSER_STYLE_UA,
  captureEvidence,
  capturedPage,
  type EvidenceEntry,
  type Fetcher,
  parseSitemap,
  verificationUrls,
  verify,
} from '../../src/audit/collect.js';
import { buildAnalysis } from '../../src/audit/report.js';
import type { FetchResult } from '../../src/http/client.js';

const runs = ['suite-2026-12-03T03-22-58-974Z', 'suite-2026-12-03T15-03-32-096Z'];
const runDir = (run: string) =>
  fileURLToPath(new URL(`../fixtures/runs/phi-fiduciaire.ch/${run}`, import.meta.url));
const readJson = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));
const plain = (value: unknown): unknown => JSON.parse(JSON.stringify(value));

describe.each(runs)('collection parity with the JS suite on %s', (run) => {
  const dir = runDir(run);
  const evidence = readJson(join(dir, 'direct-evidence.json')) as EvidenceEntry[];
  const entry = (label: string) => evidence.find((e) => e.label === label);

  it('extracts the same homepage record', () => {
    const body = readFileSync(join(dir, 'homepage.body'), 'utf8');
    expect(plain(capturedPage(body))).toEqual(entry('homepage')?.page);
  });

  it('parses the same sitemaps', () => {
    for (const label of ['sitemap-xml', 'sitemap-child-0']) {
      const file = join(dir, `${label}.body`);
      if (existsSync(file)) expect(parseSitemap(readFileSync(file, 'utf8'))).toEqual(entry(label)?.sitemap);
    }
  });
});

it('selects the URLs the current verify-suite selected, in the same order', () => {
  // The earlier run predates the verifier clearing empty fragments (`href="#"`).
  const dir = runDir('suite-2026-12-03T15-03-32-096Z');
  const evidence = readJson(join(dir, 'direct-evidence.json')) as EvidenceEntry[];
  const pages = (readJson(join(dir, 'verification.json')) as { pages: { url: string; index: number }[] })
    .pages;
  const expected = [...pages].sort((a, b) => a.index - b.index).map((p) => p.url);
  expect(verificationUrls(new URL('https://phi-fiduciaire.ch/'), evidence)).toEqual(expected);
});

/** Serves a fake site from a route table; unknown paths are 404 HTML. */
function fakeSite(routes: Record<string, Partial<FetchResult> & { type?: string }>) {
  const calls: { url: string; userAgent?: string }[] = [];
  const fetcher: Fetcher = (url, options = {}) => {
    calls.push({ url, ...(options.userAgent === undefined ? {} : { userAgent: options.userAgent }) });
    const route = routes[url] ?? { status: 404, type: 'text/html', body: '<title>Not found</title>' };
    const { type = 'text/html', ...rest } = route;
    const headers = { 'content-type': type };
    if (route.error !== undefined) return Promise.resolve({ url, error: route.error });
    const wanted = options.wantBody?.(type) ?? true;
    const result: FetchResult = { url, status: 200, finalUrl: url, headers, ...rest };
    if (!wanted) delete result.body;
    if (result.body !== undefined) result.bytes = Buffer.byteLength(result.body);
    return Promise.resolve(result);
  };
  return { fetcher, calls };
}

const T = new URL('https://a.ch/');
const tempDir = () => mkdtempSync(join(tmpdir(), 'ai-seo-collect-'));

describe('captureEvidence', () => {
  it('captures the homepage, auxiliary files and same-host sitemap children', async () => {
    const out = tempDir();
    const { fetcher, calls } = fakeSite({
      'https://a.ch/': { body: '<html lang="fr"><title>A</title><a href="/contact">C</a></html>' },
      'https://a.ch/robots.txt': { type: 'text/plain', body: 'User-agent: *' },
      'https://a.ch/sitemap.xml': {
        type: 'application/xml',
        body: '<sitemapindex><sitemap><loc>https://www.a.ch/s1.xml</loc></sitemap><sitemap><loc>https://other.ch/s.xml</loc></sitemap><sitemap><loc>not a url</loc></sitemap></sitemapindex>',
      },
      'https://www.a.ch/s1.xml': {
        type: 'application/xml',
        body: '<urlset><url><loc>https://a.ch/x</loc></url></urlset>',
      },
      'https://a.ch/llms.txt': { error: 'fetch failed: timeout' },
    });
    const evidence = await captureEvidence(T, out, fetcher);
    const labels = evidence.map((e) => e.label);
    expect(labels).toContain('sitemap-child-0');
    expect(labels).not.toContain('sitemap-child-1');
    expect(labels.at(-1)).toBe('homepage-browser-ua');
    expect(calls.at(-1)).toEqual({ url: 'https://a.ch/', userAgent: BROWSER_STYLE_UA });
    const by = (label: string) => evidence.find((e) => e.label === label);
    expect(by('homepage')?.page).toMatchObject({ title: 'A', language: 'fr' });
    expect(by('robots-txt')).not.toHaveProperty('page');
    expect(by('sitemap-xml')?.sitemap?.type).toBe('index');
    expect(by('sitemap-child-0')?.sitemap).toEqual({ type: 'urlset', locations: ['https://a.ch/x'] });
    expect(by('llms-txt')).toMatchObject({ error: 'fetch failed: timeout' });
    expect(existsSync(join(out, 'llms-txt.body'))).toBe(false);
    expect(readFileSync(join(out, 'robots-txt.body'), 'utf8')).toBe('User-agent: *');
    expect(readJson(join(out, 'direct-evidence.json')) as unknown[]).toHaveLength(evidence.length);
  });

  it('skips sitemap children without an index and records bodiless responses', async () => {
    const out = tempDir();
    const { fetcher } = fakeSite({ 'https://a.ch/sitemap.xml': { status: 204 } });
    const evidence = await captureEvidence(T, out, fetcher);
    expect(evidence.filter((e) => e.label.startsWith('sitemap-child'))).toEqual([]);
    expect(evidence.find((e) => e.label === 'sitemap-xml')).toMatchObject({ status: 204 });
  });
});

describe('capturedPage and parseSitemap', () => {
  it('records JSON-LD parse errors and prefers main for the text', () => {
    const page = capturedPage(
      '<body><nav>menu</nav><main><h1>T</h1><p>one two</p><script type="application/ld+json">{x</script></main><footer>f</footer></body>',
    );
    // cheerio joins adjacent elements without a space, as in the JS suite.
    expect(page).toMatchObject({ mainWords: 2, text: 'Tone two' });
    expect(page.schemas).toEqual([expect.objectContaining({ index: 0, raw: '{x' })]);
  });

  it('ignores bodies that are not sitemaps', () => {
    expect(parseSitemap('User-agent: *')).toBeUndefined();
  });
});

describe('verificationUrls', () => {
  it('keeps same-origin links without query, adds /feed/ and the http homepage, caps at 60', () => {
    const links = [
      { href: '/a?x=1' },
      { href: 'https://other.ch/' },
      { href: '/b#top' },
      { href: '#' },
      { href: 'mailto:x@a.ch' },
      { href: 'http://[bad' },
      { text: 'no href' },
    ];
    const evidence: EvidenceEntry[] = [{ label: 'homepage', url: T.href, page: { links } }];
    expect(verificationUrls(T, evidence)).toEqual([
      'https://a.ch/a',
      'https://a.ch/',
      'https://a.ch/feed/',
      'http://a.ch/',
    ]);
    const many: EvidenceEntry[] = [
      {
        label: 'sitemap-xml',
        url: '',
        sitemap: { type: 'urlset', locations: Array.from({ length: 70 }, (_, i) => `https://a.ch/${i}`) },
      },
      { label: 'homepage', url: T.href, page: { links: 'not a list' } },
    ];
    expect(verificationUrls(T, many)).toHaveLength(60);
  });
});

describe('verify', () => {
  it('fetches each URL, saves HTML bodies and writes a loadable run folder', async () => {
    const out = tempDir();
    const { fetcher } = fakeSite({
      'https://a.ch/': { body: '<title>Home</title><main><h1>A</h1></main>' },
      'https://a.ch/logo.png': { type: 'image/png', body: 'binary' },
      'https://a.ch/down': { error: 'fetch failed: ECONNRESET' },
    });
    const records = await verify(
      ['https://a.ch/', 'https://a.ch/logo.png', 'https://a.ch/down'],
      out,
      fetcher,
    );
    const byUrl = (url: string) => records.find((r) => r.url === url);
    expect(byUrl('https://a.ch/')).toMatchObject({ index: 0, status: 200, title: 'Home', main: 1 });
    expect(byUrl('https://a.ch/logo.png')).not.toHaveProperty('title');
    expect(byUrl('https://a.ch/down')).toMatchObject({ error: 'fetch failed: ECONNRESET' });
    expect(existsSync(join(out, 'verification', '0.body'))).toBe(true);
    expect(existsSync(join(out, 'verification', '1.body'))).toBe(false);
    expect((readJson(join(out, 'verification.json')) as { requested: number }).requested).toBe(3);

    const { writeFileSync } = await import('node:fs');
    writeFileSync(join(out, 'manifest.json'), JSON.stringify({ target: T.href, jobs: [] }));
    expect(buildAnalysis(out).coverage.verifiedRequests).toBe(3);
  });
});
