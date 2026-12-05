import type {
  Analysis,
  Coverage,
  EvidenceItem,
  Finding,
  Manifest,
  Priority,
  Task,
  ToolOutput,
  Verdict,
  VerifiedPage,
  Verification,
} from './model.js';

/** Port of the deep audit's audit-report.mjs `analyze()`; JavaScript truthiness is kept on purpose. */

const CHALLENGE_TITLE = /^(?:just a moment|attention required|access denied)/i;

export const noindex = (page: VerifiedPage): boolean =>
  /(?:^|[\s,;])noindex(?:$|[\s,;])/i.test(`${page.robots || ''},${page.headers?.['x-robots-tag'] || ''}`);

export const isHtml = (page: VerifiedPage): boolean =>
  /text\/html|application\/xhtml/i.test(page.headers?.['content-type'] || '');

export const successfulHtml = (page: VerifiedPage): boolean =>
  page.status !== undefined &&
  page.status >= 200 &&
  page.status < 300 &&
  isHtml(page) &&
  !page.error &&
  !CHALLENGE_TITLE.test(page.title || '');

export function cleanUrl(value: string): string;
export function cleanUrl(value: string | undefined): string | undefined;
export function cleanUrl(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  try {
    const url = new URL(value);
    url.hash = '';
    return url.href;
  } catch {
    return value;
  }
}

export const dedup = <T>(values: readonly T[]): T[] => [...new Set(values)];

const normalizeText = (value: unknown): string =>
  String(value)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\p{P}\p{Z}\p{S}]/gu, '');

type TaskOptions = Partial<Pick<Task, 'confidence' | 'owner' | 'effort'>>;

export interface AnalyzeInput {
  manifest: Manifest;
  evidence: readonly EvidenceItem[];
  verification: Verification;
  /** Scan-phase tool outputs in manifest job order. */
  tools: ReadonlyMap<string, ToolOutput | null>;
}

export function analyze({ manifest, evidence, verification, tools }: AnalyzeInput): Analysis {
  const observed = verification.pages;
  const unique = new Map<string, VerifiedPage>();
  for (const page of observed) {
    const key = cleanUrl(page.finalUrl || page.url);
    if (!unique.has(key) || page.url === page.finalUrl) unique.set(key, page);
  }
  const pages = [...unique.values()];
  const sitemapUrls = dedup(
    evidence
      .flatMap((e) => (e.sitemap?.type === 'urlset' ? (e.sitemap.locations ?? []) : []))
      .map((u) => cleanUrl(u)),
  );
  const sitemapPages = sitemapUrls.flatMap((url) => {
    const page = pages.find((p) => cleanUrl(p.url) === url || cleanUrl(p.finalUrl) === url);
    return page === undefined ? [] : [page];
  });
  const indexable = pages.filter((p) => successfulHtml(p) && !noindex(p));
  const tasks: Task[] = [];
  const add = (
    id: string,
    title: string,
    priority: Priority,
    affected: readonly VerifiedPage[],
    fix: string,
    acceptance: string,
    options: TaskOptions = {},
  ): void => {
    if (affected.length === 0) return;
    tasks.push({
      id,
      title,
      priority,
      confidence: 'confirmed observation',
      owner: 'Web developer / SEO',
      effort: 'Estimate after template review',
      affectedUrls: dedup(affected.map((p) => p.url)),
      evidence: affected.map((p) => ({
        url: p.url,
        path: `verification.json#/pages/${observed.indexOf(p)}`,
        ...(p.index === undefined ? {} : { source: `verification/${p.index}.body` }),
      })),
      fix,
      acceptance,
      ...options,
    });
  };
  const gt = (value: number | undefined, limit: number): boolean => value !== undefined && value > limit;

  add(
    'HTTP-01',
    'Repair failed sitemap destinations',
    'P1',
    sitemapPages.filter((p) => gt(p.status, 399)),
    'Repair the target or replace/remove the outdated sitemap entry; redirect only to a genuinely equivalent page.',
    'Every declared canonical destination returns successful content, or the sitemap is deliberately updated.',
    { confidence: 'confirmed HTTP failure' },
  );
  add(
    'INDEX-01',
    'Resolve sitemap entries excluded from indexing',
    'P1',
    sitemapPages.filter((p) => successfulHtml(p) && noindex(p)),
    'Decide whether each page should rank. Remove accidental noindex, or remove intentionally excluded pages from the sitemap.',
    'Sitemap intent and actual robots/X-Robots-Tag directives agree. Do not blanket-enable indexing on forms or policies.',
  );
  add(
    'META-01',
    'Supply missing social preview images',
    'P2',
    indexable.filter((p) => !p.ogImage),
    'Configure a suitable default og:image and page-specific overrides; align twitter:image where appropriate.',
    'Each affected page emits an absolute image URL that returns HTTP 200 with an image Content-Type. Verify the image and preview, not just tag presence.',
    { owner: 'WordPress / SEO', effort: 'Typically a shared-template change; verify each listed URL' },
  );
  add(
    'HTML-01',
    'Add a main content landmark',
    'P2',
    indexable.filter((p) => p.main === 0 && p.roleMain === 0),
    'Wrap the actual primary page content in one main element or an appropriate main role. Keep shared header, navigation and footer outside it; preserve skip links.',
    'Exactly one exposed main landmark and a working skip-link destination; no nested main landmarks.',
    { owner: 'Front-end / accessibility' },
  );
  add(
    'HTML-02',
    'Provide a clear primary heading',
    'P2',
    indexable.filter((p) => p.h1?.length === 0),
    'Add a meaningful visible page heading aligned with the page purpose, without padding content.',
    'An accessible primary heading exists and accurately describes the page.',
  );
  add(
    'META-02',
    'Set missing canonical URLs',
    'P2',
    indexable.filter((p) => !p.canonical),
    'Determine the correct indexable URL and configure its canonical tag.',
    'One canonical resolves to the intended successful, indexable page; no unintended canonical chains.',
  );
  add(
    'META-03',
    'Write missing page descriptions',
    'P2',
    indexable.filter((p) => !p.description),
    'Write an accurate page-specific description rather than a duplicated generic slogan.',
    'Each affected indexable page has a relevant nonempty meta description. No arbitrary character threshold is treated as an indexing rule.',
  );
  add(
    'SCHEMA-01',
    'Repair JSON-LD parse errors',
    'P1',
    pages.filter((p) => (p.parseErrors?.length ?? 0) > 0),
    'Correct malformed JSON in the identified source blocks, preserving the true entity data and graph references.',
    'Every JSON-LD block parses successfully; validate the intended vocabulary separately.',
  );
  add(
    'SCHEMA-02',
    'Review Article markup on utility pages',
    'P2',
    pages.filter(
      (p) =>
        p.schemaTypes?.includes('Article') === true &&
        /^\/(?:services\/?$|demande\/|documents\/|politique-de-cookies|contact\/?$)/.test(
          new URL(p.url).pathname,
        ),
    ),
    'Review schema defaults against the page purpose. Keep Article on actual editorial guides; use appropriate page/service/collection semantics for utility pages. Verify authors rather than inventing them.',
    'Utility pages are not represented as authored articles solely because of plugin defaults; actual editorial attribution matches visible, verified identities.',
    {
      confidence: 'Article markup confirmed; appropriateness requires editorial review',
      owner: 'SEO / content',
    },
  );
  add(
    'PERF-01',
    'Profile substantial inline CSS and classic scripts',
    'P2',
    indexable.filter(
      (p) => gt(p.inlineCssBytes, 100 * 1024) || (p.blockingExternalScripts?.length ?? 0) >= 10,
    ),
    'Measure representative pages in a real browser. Identify unused/repeated widget assets and test scoped loading or cacheable styles. Do not indiscriminately defer dependent scripts.',
    'Save before/after browser traces and transferred bytes; show improvement without breaking menus, accordions, forms or consent. Source counts alone do not prove a Core Web Vitals failure.',
    {
      confidence: 'source payload confirmed; user-visible impact unmeasured',
      owner: 'Front-end / performance',
    },
  );
  add(
    'PERF-02',
    'Verify reserved space for images without dimensions',
    'P3',
    indexable.filter((p) => p.images?.some((i) => !i.width || !i.height) === true),
    'Check CSS dimensions/aspect ratios first. Where space is not reserved, fix the shared image/icon component. Preserve empty alt for genuinely decorative icons.',
    'A browser confirms stable reserved space and correct layout. Missing width/height alone is not proof of layout shift.',
    {
      confidence: 'missing attributes confirmed; layout impact unmeasured',
      owner: 'Front-end / accessibility',
    },
  );
  add(
    'SEC-01',
    'Review Content Security Policy hardening',
    'P3',
    pages.filter(
      (p) => successfulHtml(p) && !p.headers?.['content-security-policy'] && p.hasCspMeta === false,
    ),
    'Inventory required scripts and sources; test a policy in Report-Only mode before enforcement. Keep this separate from GEO scoring.',
    'Real response headers show the intended policy after staging; forms, consent, analytics and embeds continue to function.',
    { confidence: 'absence confirmed; exploitability not established', owner: 'Security / hosting' },
  );
  add(
    'UX-01',
    'Check heading and fallback on noindex utility pages',
    'P3',
    pages.filter((p) => successfulHtml(p) && noindex(p) && p.h1?.length === 0),
    'Inspect the rendered utility experience, keyboard flow, labels and non-JavaScript fallback. Preserve intentional noindex directives.',
    'The rendered flow has an accessible heading and usable controls. Indexing intent remains deliberate.',
    { confidence: 'source heading absent; rendered experience untested', owner: 'Forms / accessibility' },
  );

  const extracted = tools.get('geokit-geomark')?.markdown;
  add(
    'TEXT-01',
    'Review FAQ content lost during extraction',
    'P3',
    indexable.filter(
      (p) =>
        p.url === manifest.target &&
        gt(p.faqCount, 0) &&
        typeof extracted === 'string' &&
        p.faqQuestionsInBody?.filter((q) => normalizeText(extracted).includes(normalizeText(q.question)))
          .length === 0,
    ),
    'Compare the saved FAQ source/JSON-LD with the readability extractor output and the actual accordion DOM. Do not add duplicate schema or fabricate answers just to satisfy an extractor.',
    'Questions and answers are available in meaningful HTML and usable in a browser/accessibility tree. Compare a second extractor before changing working content.',
    {
      confidence: 'extractor omission confirmed; cause and citation impact untested',
      owner: 'Content / front-end',
    },
  );

  const home =
    pages.find((p) => cleanUrl(p.finalUrl || p.url) === cleanUrl(manifest.target)) ??
    pages.find((p) => p.url === manifest.target);
  const aux = (label: string): EvidenceItem | undefined => evidence.find((e) => e.label === label);
  const rawFindings: (Finding & { source: string })[] = [];
  for (const [source, result] of tools)
    for (const f of result?.findings ?? []) rawFindings.push({ source, ...f });

  const groups = new Map<string, Verdict>();
  for (const f of rawFindings) {
    const key = [f.source, f.rule || f.id, f.file || '', f.message || ''].join('|');
    const existing = groups.get(key);
    if (existing !== undefined) {
      existing.occurrences += 1;
      continue;
    }
    const record: Verdict = {
      ...f,
      occurrences: 1,
      disposition: 'unverified',
      reason: 'Raw tool observation; no deterministic verifier for this rule yet.',
    };
    const rule = f.rule || f.id || '';
    const file = f.file;
    const page = file ? pages.find((p) => cleanUrl(p.url) === cleanUrl(file)) : home;
    const suppress = (reason: string): void => {
      Object.assign(record, { disposition: 'suppressed', reason });
    };
    const confirm = (reason: string): void => {
      Object.assign(record, { disposition: 'confirmed', reason });
    };
    if (rule.includes('missing-robots') && aux('robots-txt')?.status === 200)
      suppress(
        'robots.txt independently returned 200; inspect the actual policy rather than URL-mode local-file heuristics.',
      );
    else if (rule.includes('missing-llms') && aux('llms-txt')?.status === 200)
      suppress('llms.txt independently returned 200.');
    else if (
      rule === 'schema-invalid' &&
      (f.message ?? '').includes('Missing @type') &&
      (page?.schemaTypes?.length ?? 0) > 0 &&
      page?.parseErrors?.length === 0
    )
      suppress(
        'Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document.',
      );
    else if (
      /missing-(?:organization|structured-data)/.test(rule) &&
      page?.schemaTypes?.includes('Organization') === true
    )
      suppress('Organization exists in the parsed JSON-LD graph.');
    else if (/no-faq|missing-faq/.test(rule) && page?.schemaTypes?.includes('FAQPage') === true)
      suppress('FAQPage exists in the graph/type array. Content/rendering correctness is a separate check.');
    else if (rule.includes('missing-date-modified') && (page?.dateModified?.length ?? 0) > 0)
      suppress('dateModified is present in a nested JSON-LD node.');
    else if (rule.includes('no-x-content-type') && page?.headers?.['x-content-type-options'])
      suppress('X-Content-Type-Options is set as an HTTP header.');
    else if (rule.includes('no-referrer') && page?.headers?.['referrer-policy'])
      suppress('Referrer-Policy is set as an HTTP header.');
    else if (rule.includes('no-permissions') && page?.headers?.['permissions-policy'])
      suppress('Permissions-Policy is set as an HTTP header.');
    else if (rule.includes('no-x-frame') && page?.headers?.['x-frame-options'])
      suppress('X-Frame-Options is set as an HTTP header.');
    else if (rule === 'has-noindex' && page !== undefined && !sitemapUrls.includes(cleanUrl(page.url)))
      Object.assign(record, {
        disposition: 'review-intent',
        reason:
          'Noindex outside the sitemap may be intentional; do not promote it to a critical indexing defect.',
      });
    else if (
      rule === 'no-manifest' ||
      /speakable|people-also-ask|no-comparison-tables|missing-content-schema/.test(rule)
    )
      Object.assign(record, {
        disposition: 'optional-context-dependent',
        reason: 'Not a universal AI-discovery requirement; assess the actual page purpose.',
      });
    else if (['duplicate-title', 'duplicate-meta-description', 'canonical-conflict'].includes(rule)) {
      const peers = rawFindings.filter(
        (p) => p.source === f.source && p.rule === rule && p.message === f.message,
      );
      const urls = dedup(peers.flatMap((p) => (p.file ? [p.file] : [])));
      if (urls.length === 1 && peers.length > 1)
        suppress('Duplicate records identify the exact same URL, not distinct competing pages.');
    } else if (rule === 'missing-main-landmark' && page?.main === 0 && page.roleMain === 0)
      confirm('No main element or main role in the independently fetched page.');
    else if (rule === 'missing-og-image' && page !== undefined && !page.ogImage && successfulHtml(page))
      confirm(
        'No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent.',
      );
    else if (rule === 'missing-h1' && page?.h1?.length === 0)
      confirm('No H1 in source HTML; rendered behavior may differ.');
    if (file?.includes('+x.j.url+') === true) {
      const parentUrl = file.slice(0, file.indexOf('+x.j.url+'));
      const parent = pages.find((p) => cleanUrl(p.url) === cleanUrl(parentUrl));
      if (parent?.scriptContainsMalformedPattern === true && parent.malformedAnchorUrls?.length === 0)
        suppress(
          'The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise.',
        );
    }
    groups.set(key, record);
  }

  const scanJobs = manifest.jobs.filter((j) => !j.phase || j.phase === 'scan');
  const failedJobs = scanJobs.filter(
    (j) => j.exitCode !== 0 || j.validJson === false || !!j.error || j.timedOut === true,
  );
  const homepage = aux('homepage');
  const challenged =
    homepage !== undefined &&
    (homepage.status === 403 ||
      homepage.status === 429 ||
      (!!homepage.page?.title &&
        /just a moment|attention required|access denied/i.test(homepage.page.title)));
  const verificationFailed = manifest.jobs.some((j) => j.phase === 'verification' && j.exitCode !== 0);
  const coverage: Coverage = {
    sitemapUrls: sitemapUrls.length,
    sitemapVerified: sitemapPages.length,
    sitemapSuccessful: sitemapPages.filter(successfulHtml).length,
    sitemapNoindex: sitemapPages.filter(noindex).length,
    verifiedRequests: observed.length,
    uniqueDestinations: pages.length,
    htmlPages: pages.filter(isHtml).length,
    indexableHtmlPages: indexable.length,
    failedFetches: pages
      .filter((p) => !!p.error || gt(p.status, 399))
      .map((p) => ({
        url: p.url,
        ...(p.status === undefined ? {} : { status: p.status }),
        ...(p.error === undefined ? {} : { error: p.error }),
      })),
    scanJobs: scanJobs.length,
    successfulJobs: scanJobs.length - failedJobs.length,
    failedJobs: failedJobs.map((j) => j.name),
    homepageChallengeSuspected: challenged,
    verificationAvailable: observed.length > 0,
    verificationFailed,
  };
  const partial =
    failedJobs.length > 0 ||
    observed.length === 0 ||
    challenged ||
    verificationFailed ||
    pages.some((p) => !!p.error) ||
    sitemapPages.length < sitemapUrls.length;
  return {
    target: manifest.target,
    coverage,
    tasks,
    verdicts: [...groups.values()],
    rawFindingCount: rawFindings.length,
    pages,
    sitemapUrls,
    status: partial ? 'partial' : 'complete-for-declared-scope',
  };
}
