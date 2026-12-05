import * as cheerio from 'cheerio';
import type { Analysis, Manifest, Task, UltrashipHealth, VerifiedPage } from './model.js';

/** Port of the task-producing parts of the deep audit's audit-insights.mjs. */

export interface SchemaNode {
  url: string;
  node: Record<string, unknown>;
}

const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : value ? [value] : []);
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const hasType = (node: Record<string, unknown>, name: string): boolean =>
  asArray(node['@type']).includes(name);
const kb = (value: number | undefined): string => `${Math.round((value || 0) / 1024)} KiB`;

/** Typed JSON-LD nodes, descending into arrays and @graph. */
export function collectSchemaNodes(
  value: unknown,
  out: Record<string, unknown>[] = [],
): Record<string, unknown>[] {
  if (Array.isArray(value)) for (const v of value) collectSchemaNodes(v, out);
  else if (isRecord(value)) {
    if (value['@type']) out.push(value);
    if (value['@graph']) collectSchemaNodes(value['@graph'], out);
  }
  return out;
}

export function schemaNodesFromHtml(html: string): Record<string, unknown>[] {
  const $ = cheerio.load(html);
  const nodes: Record<string, unknown>[] = [];
  $('script[type="application/ld+json"]').each((_, e) => {
    try {
      collectSchemaNodes(JSON.parse($(e).text()), nodes);
    } catch {
      // Parse errors are reported per page by the verifier (`parseErrors`).
    }
  });
  return nodes;
}

/** `readBody(index)` returns a saved verification body, or undefined when none exists. */
export function collectSchemas(
  pages: readonly VerifiedPage[],
  readBody: (index: number) => string | undefined,
): SchemaNode[] {
  const schemas: SchemaNode[] = [];
  for (const page of pages) {
    if (page.schemaNodes !== undefined) {
      for (const node of page.schemaNodes) if (isRecord(node)) schemas.push({ url: page.url, node });
      continue;
    }
    if (page.index === undefined) continue;
    const body = readBody(page.index);
    if (body === undefined) continue;
    for (const node of schemaNodesFromHtml(body)) schemas.push({ url: page.url, node });
  }
  return schemas;
}

const imageRef = (i: unknown): string => {
  if (typeof i === 'string') return i;
  if (!isRecord(i)) return '';
  const id = i['@id'];
  const url = i.url;
  return typeof id === 'string' && id ? id : typeof url === 'string' ? url : '';
};

export interface SuggestionInput {
  analysis: Analysis;
  manifest: Manifest;
  health: UltrashipHealth | undefined;
  schemas: readonly SchemaNode[];
}

export function buildSuggestions({ analysis, manifest, health, schemas }: SuggestionInput): Task[] {
  const suggestions: Task[] = [];
  const main = analysis.pages.find((p) => p.url === manifest.target);
  if (health?.status_code !== undefined && health.status_code >= 400 && main?.status === 200) {
    suggestions.push({
      id: 'HTTP-02',
      title: 'Investigate inconsistent access across audit clients',
      priority: 'P1',
      confidence: 'HTTP response discrepancy observed; cause unverified',
      owner: 'Hosting / security',
      effort: 'Inspect request differences and server logs first',
      affectedUrls: [manifest.target],
      evidence: [
        { path: 'ultraship-health.txt', url: manifest.target },
        { path: 'verification.json', url: manifest.target },
      ],
      observations: [
        `Ultraship received HTTP ${health.status_code} and ${String(health.content_length)} response bytes.`,
        `Independent source fetch returned HTTP ${main.status} and ${String(main.bytes)} bytes.`,
      ],
      impact:
        'Some request profiles receive a different page. That can invalidate audit conclusions and may affect automated consumers; actual AI-crawler access remains untested.',
      fix: 'Compare the exact user agents, request headers, origin IPs and response bodies. Check matching Apache/WAF/access logs and verify the intended public-page policy. Do not allowlist spoofable user-agent strings as a security bypass.',
      implementationSteps: [
        'Reproduce both requests without changing the site.',
        'Locate matching requests in hosting/security logs and determine whether filtering, rate limiting, routing or another cause explains the difference.',
        'Retest after any narrowly scoped policy correction using ordinary clients and verified crawler traffic where available.',
      ],
      acceptance:
        'Explain the response difference with saved requests/logs. Intended clients receive the real page; blocked responses are excluded from page-content and header-quality analysis.',
    });
  }
  const articleImages = schemas.filter(
    (s) => hasType(s.node, 'Article') && asArray(s.node.image).some((i) => /^data:/i.test(imageRef(i))),
  );
  if (articleImages.length > 0) {
    suggestions.push({
      id: 'SCHEMA-03',
      title: 'Use public editorial image URLs in Article metadata',
      priority: 'P2',
      confidence: 'data-URI Article image reference confirmed; consumer compatibility untested',
      owner: 'SEO / WordPress',
      effort: 'Review guide schema generation and featured-image settings',
      affectedUrls: [...new Set(articleImages.map((s) => s.url))],
      evidence: articleImages.map((s) => ({ path: 'verification.json', url: s.url })),
      observations: [
        'Article image references point at inline data-URI images rather than a public editorial cover image.',
      ],
      impact:
        'Metadata consumers may not fetch or use an inline decorative image as an article preview. This is a compatibility opportunity, not a confirmed ranking penalty.',
      fix: 'Choose an existing relevant public cover image for each guide and configure the Article image reference to its absolute HTTPS URL/ImageObject. Do not replace the in-page SVG icons unnecessarily.',
      implementationSteps: [
        'Inspect the Article image reference and identify whether a decorative icon was selected automatically.',
        'Set a relevant real featured image and regenerate the SEO schema.',
        'Fetch the image URL and check that its reference and dimensions are coherent.',
      ],
      acceptance:
        'Each affected Article references a relevant public HTTPS image that returns 200/image content. Preserve guide content and decorative vector icons.',
    });
  }
  return suggestions;
}

function observation(taskId: string, p: VerifiedPage): string {
  const missingDims = p.images?.filter((i) => !i.width || !i.height).length || 0;
  switch (taskId) {
    case 'META-01':
      return `${p.url}: og:image absent; title: ${String(p.title)}`;
    case 'HTML-01':
      return `${p.url}: main=${String(p.main)}, roleMain=${String(p.roleMain)}, skip target=${p.hasContentTarget ? 'present' : 'absent'}`;
    case 'PERF-01':
      return `${p.url}: ${kb(p.inlineCssBytes)} inline CSS; ${p.blockingExternalScripts?.length || 0} classic external scripts without async/defer`;
    case 'PERF-02':
      return `${p.url}: ${missingDims} images without dimensions of ${p.images?.length || 0}`;
    case 'SCHEMA-02':
      return `${p.url}: Article is published on a utility/template page`;
    case 'TEXT-01':
      return `${p.url}: ${p.faqCount || 0} FAQ questions in source schema; no question retained in Geomark extraction`;
    case 'SEC-01':
      return `${p.url}: no enforcement CSP header or meta observed`;
    case 'UX-01':
      return `${p.url}: ${String(p.robots)}; source H1 count ${p.h1?.length || 0}`;
    default:
      return `${p.url}: see the linked verification record`;
  }
}

function impact(taskId: string): string {
  if (taskId === 'META-01')
    return 'Shared service links can lack a controlled visual preview, reducing clarity when users share them. Not a proven AI-ranking factor.';
  if (taskId === 'HTML-01')
    return 'Visitors using landmark navigation lack a clear primary-content target; extraction semantics are also less explicit.';
  if (taskId.startsWith('PERF-'))
    return 'Potential maintenance/loading or layout cost. The source measurements tell the team where to profile, not how many milliseconds will be saved.';
  if (taskId.startsWith('SCHEMA-'))
    return 'Consumers may receive a misleading content/entity description. Correct the source semantics rather than chasing a scanner score.';
  return 'Improve the observed user/consumer behavior; no traffic or citation lift is assumed.';
}

/** Fills observations, impact and steps where a task does not carry its own. */
export function enrichTasks(tasks: Task[], pages: readonly VerifiedPage[]): void {
  for (const task of tasks) {
    const affected = pages.filter((p) => task.affectedUrls.includes(p.url));
    task.observations ??= affected.map((p) => observation(task.id, p));
    task.impact ??= impact(task.id);
    task.implementationSteps ??= [
      'Work on the shared component/template where possible, using the affected URL list as regression coverage.',
      task.fix,
      'Re-fetch the affected pages, verify the acceptance criteria and preserve the before/after evidence.',
    ];
  }
}
