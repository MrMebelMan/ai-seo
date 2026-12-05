import * as cheerio from 'cheerio';
import { collectSchemaNodes } from './insights.js';

/** Port of the HTML extraction in the deep audit's verify-suite.mjs `inspect()`. */

const asTypes = (node: Record<string, unknown>): unknown[] =>
  Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
const byteLength = (text: string): number => Buffer.byteLength(text);

export interface ExtractedPage {
  bytes: number;
  hasCspMeta: boolean;
  schemaNodes: Record<string, unknown>[];
  title: string;
  description: string;
  canonical: string;
  robots: string;
  h1: string[];
  main: number;
  roleMain: number;
  hasContentTarget: boolean;
  schemaTypes: unknown[];
  parseErrors: string[];
  faqCount: number;
  faqQuestionsInBody: { question: unknown; present: boolean }[];
  ogImage: string;
  twitterImage: string;
  dateModified: unknown[];
  organizations: { name: unknown; telephone: unknown; address: unknown; sameAs: unknown }[];
  images: { src?: string; alt?: string; width?: string; height?: string }[];
  inlineCssBytes: number;
  blockingExternalScripts: string[];
  scripts: { type: string; src: string; bytes: number; async: boolean; defer: boolean }[];
  malformedAnchorUrls: string[];
  scriptContainsMalformedPattern: boolean;
  bodyText: string;
}

const optionalAttrs = (
  e: { attribs: Record<string, string> },
  names: readonly string[],
): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const name of names) {
    const value = e.attribs[name];
    if (value !== undefined) out[name] = value;
  }
  return out;
};

export function extractPage(body: string): ExtractedPage {
  const $ = cheerio.load(body);
  const schemas: Record<string, unknown>[] = [];
  const parseErrors: string[] = [];
  $('script[type="application/ld+json"]').each((_, e) => {
    try {
      collectSchemaNodes(JSON.parse($(e).text()), schemas);
    } catch (error) {
      parseErrors.push((error as Error).message);
    }
  });
  const types = schemas.flatMap(asTypes);
  const faq = schemas
    .filter((s) => asTypes(s).includes('FAQPage'))
    .flatMap((s) => {
      const entity = s.mainEntity;
      return Array.isArray(entity) ? (entity as unknown[]) : entity ? [entity] : [];
    });
  const visible = $('body').clone();
  visible.find('script,style,noscript').remove();
  const bodyText = visible.text().replace(/\s+/g, ' ').trim();
  const name = (q: unknown): unknown =>
    typeof q === 'object' && q !== null ? (q as { name?: unknown }).name : undefined;
  return {
    bytes: byteLength(body),
    hasCspMeta: $('meta[http-equiv]')
      .toArray()
      .some((e) => String(e.attribs['http-equiv']).toLowerCase() === 'content-security-policy'),
    schemaNodes: schemas,
    title: $('title').text(),
    description: $('meta[name="description"]').attr('content') || '',
    canonical: $('link[rel="canonical"]').attr('href') || '',
    robots: $('meta[name="robots"]').attr('content') || '',
    h1: $('h1')
      .toArray()
      .map((e) => $(e).text().trim()),
    main: $('main').length,
    roleMain: $('[role="main"]').length,
    hasContentTarget: $('#content').length > 0,
    schemaTypes: [...new Set(types)],
    parseErrors,
    faqCount: faq.length,
    faqQuestionsInBody: faq.map((q) => ({
      question: name(q),
      present: bodyText.includes(String(name(q)).replace(/\s+/g, ' ').trim()),
    })),
    ogImage: $('meta[property="og:image"]').attr('content') || '',
    twitterImage: $('meta[name="twitter:image"]').attr('content') || '',
    dateModified: schemas.map((s) => s.dateModified).filter(Boolean),
    organizations: schemas
      .filter((s) => asTypes(s).includes('Organization'))
      .map((s) => ({ name: s.name, telephone: s.telephone, address: s.address, sameAs: s.sameAs })),
    images: $('img')
      .toArray()
      .map((e) => optionalAttrs(e, ['src', 'alt', 'width', 'height'])),
    inlineCssBytes: $('style')
      .toArray()
      .reduce((n, e) => n + byteLength($(e).text()), 0),
    blockingExternalScripts: $('script[src]')
      .toArray()
      .filter((e) => {
        const type = e.attribs.type;
        return (
          !Object.hasOwn(e.attribs, 'async') &&
          !Object.hasOwn(e.attribs, 'defer') &&
          (!type || /javascript|ecmascript/.test(type))
        );
      })
      .map((e) => String(e.attribs.src)),
    scripts: $('script')
      .toArray()
      .map((e) => ({
        type: e.attribs.type || '',
        src: e.attribs.src || '',
        bytes: byteLength($(e).text()),
        async: Object.hasOwn(e.attribs, 'async'),
        defer: Object.hasOwn(e.attribs, 'defer'),
      })),
    malformedAnchorUrls: $('a[href]')
      .toArray()
      .map((e) => String(e.attribs.href))
      .filter((h) => h.includes('+x.j.url+')),
    scriptContainsMalformedPattern: $('script')
      .toArray()
      .some((e) => $(e).text().includes('+x.j.url+')),
    bodyText,
  };
}
