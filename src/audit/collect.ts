import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as cheerio from 'cheerio';
import type { FetchResult } from '../http/client.js';
import { must } from '../util/must.js';
import { extractPage } from './page.js';

/** Port of direct evidence capture (audit-suite.mjs) and the verification crawl (verify-suite.mjs). */

export type Fetcher = (
  url: string,
  options?: { userAgent?: string; wantBody?: (contentType: string) => boolean },
) => Promise<FetchResult>;

/** Second homepage fetch with a browser-style UA, to spot UA-dependent blocking. */
export const BROWSER_STYLE_UA = 'Mozilla/5.0 (compatible; AiSeoAudit/1.0)';
const AUX_FILES = ['robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt', 'rss.xml', 'feed.xml'];
const MAX_VERIFIED = 60;

const now = (): number => performance.now();
const writeJson = (file: string, value: unknown): void => {
  writeFileSync(file, JSON.stringify(value, null, 2));
};

async function pool<T>(
  items: readonly T[],
  size: number,
  work: (item: T, index: number) => Promise<void>,
): Promise<void> {
  let cursor = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (cursor < items.length) {
        const index = cursor++;
        await work(must(items[index], 'pool index out of range'), index);
      }
    }),
  );
}

export function capturedPage(body: string): Record<string, unknown> {
  const $ = cheerio.load(body);
  const schemas: Record<string, unknown>[] = [];
  $('script[type="application/ld+json"]').each((index, e) => {
    const raw = $(e).text();
    try {
      schemas.push({ index, data: JSON.parse(raw) as unknown });
    } catch (error) {
      schemas.push({ index, parseError: (error as Error).message, raw });
    }
  });
  const text = $('main').length ? $('main').clone() : $('body').clone();
  text.find('script,style,nav,header,footer,noscript').remove();
  const attr = (e: { attribs: Record<string, string> }, name: string): string | undefined => e.attribs[name];
  return {
    title: $('title').text(),
    description: $('meta[name="description"]').attr('content'),
    canonical: $('link[rel="canonical"]').attr('href'),
    robots: $('meta[name="robots"]').attr('content'),
    language: $('html').attr('lang'),
    h1: $('h1')
      .toArray()
      .map((e) => $(e).text().trim()),
    headings: $('h2,h3')
      .toArray()
      .map((e) => $(e).text().trim()),
    alternates: $('link[hreflang]')
      .toArray()
      .map((e) => ({ language: attr(e, 'hreflang'), href: attr(e, 'href') })),
    og: $('meta[property^="og:"]')
      .toArray()
      .map((e) => ({ name: attr(e, 'property'), content: attr(e, 'content') })),
    schemas,
    mainWords: text.text().trim().split(/\s+/).filter(Boolean).length,
    text: text.text().replace(/\s+/g, ' ').trim(),
    links: $('a[href]')
      .toArray()
      .map((e) => ({ text: $(e).text().trim(), href: attr(e, 'href') })),
    images: $('img')
      .toArray()
      .map((e) => ({
        src: attr(e, 'src'),
        alt: attr(e, 'alt'),
        width: attr(e, 'width'),
        height: attr(e, 'height'),
      })),
  };
}

export function parseSitemap(body: string): { type: 'index' | 'urlset'; locations: string[] } | undefined {
  if (!body.includes('<urlset') && !body.includes('<sitemapindex')) return undefined;
  const $ = cheerio.load(body, { xml: true });
  return {
    type: $('sitemapindex').length ? 'index' : 'urlset',
    locations: $('loc')
      .toArray()
      .map((e) => $(e).text().trim()),
  };
}

export interface EvidenceEntry {
  label: string;
  url: string;
  userAgent?: string;
  status?: number;
  finalUrl?: string;
  headers?: Record<string, string>;
  bytes?: number;
  page?: Record<string, unknown>;
  sitemap?: { type: 'index' | 'urlset'; locations: string[] };
  error?: string;
  elapsedMs?: number;
}

function responseMeta(
  r: FetchResult,
): Pick<FetchResult, 'status' | 'finalUrl' | 'headers' | 'bytes' | 'error'> {
  return {
    ...(r.status === undefined ? {} : { status: r.status }),
    ...(r.finalUrl === undefined ? {} : { finalUrl: r.finalUrl }),
    ...(r.headers === undefined ? {} : { headers: r.headers }),
    ...(r.bytes === undefined ? {} : { bytes: r.bytes }),
    ...(r.error === undefined ? {} : { error: r.error }),
  };
}

const bareHost = (host: string): string => host.replace(/^www\./, '');

export async function captureEvidence(target: URL, out: string, fetcher: Fetcher): Promise<EvidenceEntry[]> {
  const fetches: EvidenceEntry[] = [];
  const capture = async (label: string, url: string, userAgent?: string): Promise<void> => {
    const start = now();
    const result = await fetcher(url, userAgent === undefined ? {} : { userAgent });
    const { body } = result;
    const entry: EvidenceEntry = {
      label,
      url,
      ...(userAgent === undefined ? {} : { userAgent }),
      ...responseMeta(result),
    };
    if (body !== undefined && result.error === undefined) {
      writeFileSync(join(out, `${label}.body`), body);
      writeJson(join(out, `${label}.headers.json`), entry);
      if (result.headers?.['content-type']?.includes('html') === true) entry.page = capturedPage(body);
      const sitemap = parseSitemap(body);
      if (sitemap !== undefined) entry.sitemap = sitemap;
    }
    entry.elapsedMs = Math.round(now() - start);
    fetches.push(entry);
    writeJson(join(out, 'direct-evidence.json'), fetches);
  };
  const queue: [string, string][] = [
    ['homepage', target.href],
    ...AUX_FILES.map((p): [string, string] => [p.replace(/\./g, '-'), new URL(`/${p}`, target).href]),
  ];
  await pool(queue, 2, ([label, url]) => capture(label, url));
  const parent = fetches.find((f) => f.label === 'sitemap-xml');
  if (parent?.sitemap?.type === 'index') {
    for (const [i, loc] of parent.sitemap.locations.slice(0, 10).entries()) {
      if (URL.canParse(loc) && bareHost(new URL(loc).hostname) === bareHost(target.hostname))
        await capture(`sitemap-child-${i}`, loc);
    }
  }
  await capture('homepage-browser-ua', target.href, BROWSER_STYLE_UA);
  return fetches;
}

/** Sitemap URLs, same-origin homepage links (query dropped), /feed/ and the http homepage; first 60. */
export function verificationUrls(target: URL, evidence: readonly EvidenceEntry[]): string[] {
  const urls = new Set(evidence.flatMap((e) => (e.sitemap?.type === 'urlset' ? e.sitemap.locations : [])));
  const links = evidence.find((e) => e.label === 'homepage')?.page?.links;
  for (const link of Array.isArray(links) ? (links as { href?: unknown }[]) : []) {
    if (typeof link.href !== 'string' || !URL.canParse(link.href, target)) continue;
    const u = new URL(link.href, target);
    if (u.origin === target.origin && !u.hash && /^https?:$/.test(u.protocol)) {
      u.search = '';
      u.hash = '';
      urls.add(u.href);
    }
  }
  urls.add(new URL('/feed/', target).href);
  urls.add(`http://${target.hostname}/`);
  return [...urls].slice(0, MAX_VERIFIED);
}

export interface VerifiedRecord {
  url: string;
  index: number;
  status?: number;
  finalUrl?: string;
  headers?: Record<string, string>;
  error?: string;
  [field: string]: unknown;
}

export async function verify(
  urls: readonly string[],
  out: string,
  fetcher: Fetcher,
): Promise<VerifiedRecord[]> {
  const started = now();
  const results: VerifiedRecord[] = [];
  const dir = join(out, 'verification');
  mkdirSync(dir, { recursive: true });
  const save = (): void => {
    writeJson(join(out, 'verification.json'), {
      elapsedMs: Math.round(now() - started),
      requested: urls.length,
      pages: results,
    });
  };
  await pool(urls, 3, async (url, index) => {
    const result = await fetcher(url, { wantBody: (type) => type.includes('html') });
    const { body } = result;
    const item: VerifiedRecord = { url, index, ...responseMeta(result) };
    if (body !== undefined && result.error === undefined) {
      writeFileSync(join(dir, `${index}.body`), body);
      Object.assign(item, extractPage(body));
    }
    results.push(item);
    save();
  });
  save();
  return results;
}
