import { describe, expect, it } from 'vitest';
import { analyze, cleanUrl, noindex, successfulHtml, type AnalyzeInput } from '../../src/audit/analyze.js';
import type { EvidenceItem, Finding, ManifestJob, ToolOutput, VerifiedPage } from '../../src/audit/model.js';

const T = 'https://a.ch/';
const htmlHeaders = { 'content-type': 'text/html; charset=utf-8' };

/** A page that passes every task rule. */
function good(url: string, extra: Partial<VerifiedPage> = {}): VerifiedPage {
  return {
    url,
    finalUrl: url,
    index: 0,
    status: 200,
    headers: { ...htmlHeaders, 'content-security-policy': "default-src 'self'" },
    title: 'A',
    description: 'd',
    canonical: url,
    robots: '',
    h1: ['A'],
    main: 1,
    roleMain: 0,
    ogImage: 'https://a.ch/i.png',
    images: [{ src: 'i.png', width: '1', height: '1' }],
    inlineCssBytes: 0,
    blockingExternalScripts: [],
    hasCspMeta: false,
    ...extra,
  };
}

function input(
  pages: VerifiedPage[],
  opts: {
    evidence?: EvidenceItem[];
    jobs?: ManifestJob[];
    tools?: [string, ToolOutput | null][];
    target?: string;
  } = {},
): AnalyzeInput {
  return {
    manifest: { target: opts.target ?? T, jobs: opts.jobs ?? [{ name: 'scan', phase: 'scan', exitCode: 0 }] },
    evidence: opts.evidence ?? [],
    verification: { pages },
    tools: new Map(opts.tools ?? []),
  };
}

const ids = (i: AnalyzeInput) => analyze(i).tasks.map((t) => t.id);
const sitemap = (...locations: string[]): EvidenceItem => ({
  label: 'sitemap-xml',
  sitemap: { type: 'urlset', locations },
});

describe('helpers', () => {
  it('cleanUrl drops the fragment and keeps unparseable values', () => {
    expect(cleanUrl('https://a.ch/x#top')).toBe('https://a.ch/x');
    expect(cleanUrl('not a url')).toBe('not a url');
    expect(cleanUrl(undefined)).toBeUndefined();
  });

  it('noindex reads meta robots and X-Robots-Tag', () => {
    expect(noindex({ url: T, robots: 'noindex, follow' })).toBe(true);
    expect(noindex({ url: T, headers: { 'x-robots-tag': 'noindex' } })).toBe(true);
    expect(noindex({ url: T, robots: 'noindexed' })).toBe(false);
    expect(noindex({ url: T })).toBe(false);
  });

  it('successfulHtml needs 2xx HTML without error or challenge title', () => {
    expect(successfulHtml(good(T))).toBe(true);
    expect(successfulHtml({ url: T })).toBe(false);
    expect(successfulHtml(good(T, { status: 199 }))).toBe(false);
    expect(successfulHtml(good(T, { status: 301 }))).toBe(false);
    expect(successfulHtml(good(T, { headers: {} }))).toBe(false);
    expect(successfulHtml(good(T, { error: 'x' }))).toBe(false);
    expect(successfulHtml(good(T, { title: 'Just a moment...' }))).toBe(false);
    expect(successfulHtml(good(T, { title: undefined }))).toBe(true);
  });
});

describe('task rules', () => {
  it('raises nothing for a clean page and reports complete scope', () => {
    const result = analyze(input([good(T)], { evidence: [sitemap(T)] }));
    expect(result.tasks).toEqual([]);
    expect(result.status).toBe('complete-for-declared-scope');
  });

  it('flags failed and noindex sitemap destinations', () => {
    const pages = [
      good(T),
      good('https://a.ch/gone', { status: 404 }),
      good('https://a.ch/x', { robots: 'noindex' }),
    ];
    expect(ids(input(pages, { evidence: [sitemap(T, 'https://a.ch/gone', 'https://a.ch/x#frag')] }))).toEqual(
      ['HTTP-01', 'INDEX-01'],
    );
  });

  it('matches sitemap entries by final URL', () => {
    const page = good('https://a.ch/old', { finalUrl: 'https://a.ch/new', status: 404 });
    const result = analyze(input([page], { evidence: [sitemap('https://a.ch/new')] }));
    expect(result.coverage.sitemapVerified).toBe(1);
  });

  it('flags missing metadata, landmarks and headings on indexable pages', () => {
    const page = good(T, { ogImage: '', main: 0, roleMain: 0, h1: [], canonical: '', description: '' });
    expect(ids(input([page]))).toEqual(['META-01', 'HTML-01', 'HTML-02', 'META-02', 'META-03']);
  });

  it('flags JSON-LD parse errors and Article markup on utility pages', () => {
    expect(ids(input([good(T, { parseErrors: ['bad'] })]))).toEqual(['SCHEMA-01']);
    expect(ids(input([good('https://a.ch/contact/', { schemaTypes: ['Article'] })]))).toEqual(['SCHEMA-02']);
    expect(ids(input([good('https://a.ch/guide', { schemaTypes: ['Article'] })]))).toEqual([]);
  });

  it('flags heavy pages, images without dimensions and missing CSP', () => {
    expect(ids(input([good(T, { inlineCssBytes: 200 * 1024 })]))).toEqual(['PERF-01']);
    expect(
      ids(input([good(T, { blockingExternalScripts: Array.from({ length: 10 }, (_, i) => `${i}.js`) })])),
    ).toEqual(['PERF-01']);
    expect(ids(input([good(T, { blockingExternalScripts: undefined, images: undefined })]))).toEqual([]);
    expect(ids(input([good(T, { images: [{ src: 'i', width: '1' }] })]))).toEqual(['PERF-02']);
    expect(ids(input([good(T, { headers: htmlHeaders })]))).toEqual(['SEC-01']);
    expect(ids(input([good(T, { headers: htmlHeaders, hasCspMeta: true })]))).toEqual([]);
  });

  it('flags noindex utility pages without heading', () => {
    expect(ids(input([good(T), good('https://a.ch/form', { robots: 'noindex', h1: [] })]))).toEqual([
      'UX-01',
    ]);
  });

  it('flags FAQ questions missing from the Geomark extraction', () => {
    const page = good(T, {
      faqCount: 1,
      faqQuestionsInBody: [{ question: 'Quels tarifs ?', present: true }],
    });
    const geomark = (markdown: unknown): [string, ToolOutput][] => [['geokit-geomark', { markdown }]];
    expect(ids(input([page], { tools: geomark('Other text') }))).toEqual(['TEXT-01']);
    expect(ids(input([page], { tools: geomark('## quels TARIFS') }))).toEqual([]);
    expect(ids(input([page], { tools: geomark(42) }))).toEqual([]);
    expect(ids(input([page]))).toEqual([]);
  });

  it('records evidence paths and omits the body source without an index', () => {
    const page = good(T, { ogImage: '', index: undefined });
    const [task] = analyze(input([page])).tasks;
    expect(task?.evidence).toEqual([{ url: T, path: 'verification.json#/pages/0' }]);
  });
});

describe('page de-duplication', () => {
  it('keeps one page per final URL, preferring the one requested directly', () => {
    const redirected = good('http://a.ch/', { finalUrl: T, index: 1 });
    const direct = good(T, { index: 2 });
    expect(analyze(input([redirected, direct])).pages).toEqual([direct]);
    expect(analyze(input([direct, redirected])).pages).toEqual([direct]);
    const noFinal = { url: 'https://a.ch/err', error: 'timeout' };
    expect(analyze(input([noFinal])).pages).toEqual([noFinal]);
  });
});

describe('scanner verdicts', () => {
  const run = (findings: Finding[], pages: VerifiedPage[] = [good(T)], evidence: EvidenceItem[] = []) =>
    analyze(
      input(pages, {
        tools: [
          ['claude-rank-scan', { findings }],
          ['broken', null],
          ['empty', {}],
        ],
        evidence,
      }),
    ).verdicts;
  const verdict = (f: Finding, pages?: VerifiedPage[], evidence?: EvidenceItem[]) => {
    const [v] = run([f], pages, evidence);
    return v?.disposition;
  };

  it('groups identical findings and counts occurrences', () => {
    const f = { rule: 'x', message: 'm', file: T };
    expect(run([f, f, { id: 'x', message: 'm', file: T }])).toMatchObject([
      { occurrences: 3, disposition: 'unverified' },
    ]);
    expect(run([{}])).toMatchObject([{ source: 'claude-rank-scan', disposition: 'unverified' }]);
  });

  it('suppresses claims contradicted by direct evidence', () => {
    const ok = (label: string): EvidenceItem[] => [{ label, status: 200 }];
    expect(verdict({ rule: 'missing-robots-ai-access' }, undefined, ok('robots-txt'))).toBe('suppressed');
    expect(verdict({ rule: 'missing-robots-ai-access' })).toBe('unverified');
    expect(verdict({ rule: 'missing-llms-txt' }, undefined, ok('llms-txt'))).toBe('suppressed');
    expect(verdict({ rule: 'missing-llms-txt' })).toBe('unverified');
    const typed = [
      good(T, { schemaTypes: ['Organization', 'FAQPage'], parseErrors: [], dateModified: ['2026'] }),
    ];
    expect(verdict({ rule: 'schema-invalid', message: 'Missing @type' }, typed)).toBe('suppressed');
    expect(verdict({ rule: 'schema-invalid', message: 'other' }, typed)).toBe('unverified');
    expect(verdict({ rule: 'schema-invalid' }, typed)).toBe('unverified');
    expect(
      verdict({ rule: 'schema-invalid', message: 'Missing @type' }, [good(T, { parseErrors: [] })]),
    ).toBe('unverified');
    expect(
      verdict({ rule: 'schema-invalid', message: 'Missing @type' }, [good(T, { schemaTypes: ['A'] })]),
    ).toBe('unverified');
    expect(verdict({ rule: 'missing-organization' }, typed)).toBe('suppressed');
    expect(verdict({ rule: 'missing-structured-data' }, [good(T)])).toBe('unverified');
    expect(verdict({ rule: 'no-faq-schema' }, typed)).toBe('suppressed');
    expect(verdict({ rule: 'missing-faq' }, [good(T)])).toBe('unverified');
    expect(verdict({ rule: 'missing-date-modified' }, typed)).toBe('suppressed');
    expect(verdict({ rule: 'missing-date-modified' }, [good(T)])).toBe('unverified');
  });

  it('suppresses missing-header claims when the header is set', () => {
    const headers = {
      ...htmlHeaders,
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'same-origin',
      'permissions-policy': 'camera=()',
      'x-frame-options': 'DENY',
    };
    const withHeaders = [good(T, { headers })];
    for (const rule of [
      'no-x-content-type-options',
      'no-referrer-policy',
      'no-permissions-policy',
      'no-x-frame-options',
    ]) {
      expect(verdict({ rule }, withHeaders)).toBe('suppressed');
      expect(verdict({ rule })).toBe('unverified');
    }
  });

  it('classifies noindex and optional conventions', () => {
    expect(verdict({ rule: 'has-noindex' })).toBe('review-intent');
    expect(verdict({ rule: 'has-noindex' }, [good(T)], [sitemap(T)])).toBe('unverified');
    expect(verdict({ rule: 'has-noindex', file: 'https://a.ch/unknown' })).toBe('unverified');
    expect(verdict({ rule: 'no-manifest' })).toBe('optional-context-dependent');
    expect(verdict({ rule: 'missing-speakable' })).toBe('optional-context-dependent');
  });

  it('suppresses duplicate-page claims that name the same URL twice', () => {
    const dup = { rule: 'duplicate-title', message: 'same', file: T };
    expect(run([dup, { ...dup, severity: 'x' }])[0]?.disposition).toBe('suppressed');
    expect(run([dup, { ...dup, file: 'https://a.ch/b' }])[0]?.disposition).toBe('unverified');
    expect(run([{ rule: 'canonical-conflict', message: 'c' }])[0]?.disposition).toBe('unverified');
  });

  it('confirms claims matching the fetched page', () => {
    const bare = [good(T, { main: 0, roleMain: 0, ogImage: '', h1: [] })];
    expect(verdict({ rule: 'missing-main-landmark' }, bare)).toBe('confirmed');
    expect(verdict({ rule: 'missing-main-landmark' })).toBe('unverified');
    expect(verdict({ rule: 'missing-main-landmark' }, [good(T, { main: 0, roleMain: 1 })])).toBe(
      'unverified',
    );
    expect(verdict({ rule: 'missing-og-image' }, bare)).toBe('confirmed');
    expect(verdict({ rule: 'missing-og-image' })).toBe('unverified');
    expect(verdict({ rule: 'missing-og-image' }, [good(T, { ogImage: '', status: 500 })])).toBe('unverified');
    expect(verdict({ rule: 'missing-og-image', file: 'https://a.ch/none' })).toBe('unverified');
    expect(verdict({ rule: 'missing-h1' }, bare)).toBe('confirmed');
    expect(verdict({ rule: 'missing-h1' })).toBe('unverified');
  });

  it('suppresses crawler noise from a JavaScript literal', () => {
    const parent = good(T, { scriptContainsMalformedPattern: true, malformedAnchorUrls: [] });
    const f = { rule: 'http-404', file: `${T}+x.j.url+` };
    expect(verdict(f, [parent])).toBe('suppressed');
    expect(verdict(f, [good(T, { scriptContainsMalformedPattern: true, malformedAnchorUrls: ['x'] })])).toBe(
      'unverified',
    );
    expect(verdict(f)).toBe('unverified');
  });

  it('falls back to the page requested as the target when no final URL matches', () => {
    const home = good(T, { finalUrl: 'https://www.a.ch/', main: 0, roleMain: 0 });
    expect(verdict({ rule: 'missing-main-landmark' }, [home])).toBe('confirmed');
  });
});

describe('coverage and status', () => {
  it('marks failed jobs, challenges, failed verification and errors as partial', () => {
    const jobs: ManifestJob[] = [
      { name: 'ok', exitCode: 0 },
      { name: 'null-exit', phase: 'scan', exitCode: null },
      { name: 'bad-json', exitCode: 0, validJson: false },
      { name: 'error', exitCode: 0, error: 'spawn' },
      { name: 'timeout', exitCode: 0, timedOut: true },
      { name: 'verify', phase: 'verification', exitCode: 1 },
    ];
    const result = analyze(input([good(T)], { jobs }));
    expect(result.coverage).toMatchObject({
      scanJobs: 5,
      successfulJobs: 1,
      failedJobs: ['null-exit', 'bad-json', 'error', 'timeout'],
      verificationFailed: true,
    });
    expect(result.status).toBe('partial');
  });

  it('detects challenged homepages', () => {
    const home = (extra: Partial<EvidenceItem>): EvidenceItem[] => [{ label: 'homepage', ...extra }];
    const challenged = (e: EvidenceItem[]) =>
      analyze(input([good(T)], { evidence: e })).coverage.homepageChallengeSuspected;
    expect(challenged(home({ status: 403 }))).toBe(true);
    expect(challenged(home({ status: 429 }))).toBe(true);
    expect(challenged(home({ status: 200, page: { title: 'Attention Required! | Cloudflare' } }))).toBe(true);
    expect(challenged(home({ status: 200, page: { title: 'Home' } }))).toBe(false);
    expect(challenged(home({ status: 200, page: {} }))).toBe(false);
    expect(challenged(home({ status: 200 }))).toBe(false);
    expect(analyze(input([good(T)], { evidence: home({ status: 403 }) })).status).toBe('partial');
  });

  it('lists failed fetches and treats missing verification or sitemap gaps as partial', () => {
    const result = analyze(
      input([good(T), { url: 'https://a.ch/x', error: 'timeout' }, good('https://a.ch/y', { status: 500 })]),
    );
    expect(result.coverage.failedFetches).toEqual([
      { url: 'https://a.ch/x', error: 'timeout' },
      { url: 'https://a.ch/y', status: 500 },
    ]);
    expect(result.status).toBe('partial');
    expect(analyze(input([])).status).toBe('partial');
    expect(analyze(input([good(T)], { evidence: [sitemap('https://a.ch/unverified')] })).status).toBe(
      'partial',
    );
    expect(
      analyze(input([good(T)], { evidence: [{ label: 'sitemap-xml', sitemap: { type: 'sitemapindex' } }] }))
        .status,
    ).toBe('complete-for-declared-scope');
    expect(
      analyze(input([good(T)], { evidence: [{ label: 'x', sitemap: { type: 'urlset' } }] })).sitemapUrls,
    ).toEqual([]);
  });
});
