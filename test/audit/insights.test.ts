import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { analyze } from '../../src/audit/analyze.js';
import {
  buildSuggestions,
  collectSchemaNodes,
  collectSchemas,
  enrichTasks,
  schemaNodesFromHtml,
} from '../../src/audit/insights.js';
import type { Task, VerifiedPage } from '../../src/audit/model.js';
import { buildAnalysis, parseTool } from '../../src/audit/report.js';

const T = 'https://a.ch/';

describe('schema collection', () => {
  it('collects typed nodes from arrays and @graph', () => {
    const nodes = collectSchemaNodes([
      { '@graph': [{ '@type': 'Organization' }, { name: 'untyped' }] },
      'x',
      null,
    ]);
    expect(nodes).toEqual([{ '@type': 'Organization' }]);
  });

  it('parses JSON-LD scripts and skips malformed ones', () => {
    const html =
      '<script type="application/ld+json">{"@type":"Article"}</script><script type="application/ld+json">{bad</script>';
    expect(schemaNodesFromHtml(html)).toEqual([{ '@type': 'Article' }]);
  });

  it('prefers verified schema nodes, falls back to saved bodies, skips pages without either', () => {
    const pages: VerifiedPage[] = [
      { url: 'https://a.ch/1', schemaNodes: [{ '@type': 'A' }, 'not an object'] },
      { url: 'https://a.ch/2', index: 2 },
      { url: 'https://a.ch/3', index: 3 },
      { url: 'https://a.ch/4' },
    ];
    const bodies = new Map([[2, '<script type="application/ld+json">{"@type":"B"}</script>']]);
    expect(collectSchemas(pages, (i) => bodies.get(i))).toEqual([
      { url: 'https://a.ch/1', node: { '@type': 'A' } },
      { url: 'https://a.ch/2', node: { '@type': 'B' } },
    ]);
  });
});

describe('suggestions', () => {
  const analysisOf = (pages: VerifiedPage[]) =>
    analyze({ manifest: { target: T, jobs: [] }, evidence: [], verification: { pages }, tools: new Map() });
  const ids = (
    pages: VerifiedPage[],
    health?: { status_code?: number; content_length?: number },
    schemas = [],
  ) =>
    buildSuggestions({ analysis: analysisOf(pages), manifest: { target: T, jobs: [] }, health, schemas }).map(
      (t) => t.id,
    );

  it('reports inconsistent access only when Ultraship failed but the page loaded', () => {
    const page = { url: T, status: 200, bytes: 10 };
    expect(ids([page], { status_code: 403, content_length: 5 })).toEqual(['HTTP-02']);
    expect(ids([page], { status_code: 200 })).toEqual([]);
    expect(ids([page], {})).toEqual([]);
    expect(ids([page])).toEqual([]);
    expect(ids([{ url: T, status: 500 }], { status_code: 403 })).toEqual([]);
  });

  it('reports Article images given as data URIs', () => {
    const run = (image: unknown, type: unknown = 'Article') =>
      buildSuggestions({
        analysis: analysisOf([]),
        manifest: { target: T, jobs: [] },
        health: undefined,
        schemas: [{ url: T, node: { '@type': type, image } }],
      }).map((t) => t.id);
    expect(run('data:image/svg+xml;base64,AA')).toEqual(['SCHEMA-03']);
    expect(run({ '@id': 'data:image/png;base64,AA' })).toEqual(['SCHEMA-03']);
    expect(run({ '@id': '', url: 'data:image/png;base64,AA' })).toEqual(['SCHEMA-03']);
    expect(run([{ url: 'https://a.ch/i.png' }, 7])).toEqual([]);
    expect(run({ url: 42 })).toEqual([]);
    expect(run(undefined)).toEqual([]);
    expect(run('data:x', ['WebPage', 'Article'])).toEqual(['SCHEMA-03']);
    expect(run('data:x', 'WebPage')).toEqual([]);
  });
});

describe('enrichTasks', () => {
  const page: VerifiedPage = {
    url: T,
    title: 'Home',
    main: 0,
    roleMain: 0,
    hasContentTarget: true,
    inlineCssBytes: 2048,
    blockingExternalScripts: ['a.js'],
    images: [{ src: 'a' }, { src: 'b', width: '1', height: '1' }],
    faqCount: 2,
    robots: 'noindex',
    h1: [],
  };
  const task = (id: string, extra: Partial<Task> = {}): Task => ({
    id,
    title: id,
    priority: 'P2',
    confidence: '',
    owner: '',
    effort: '',
    affectedUrls: [T],
    evidence: [],
    fix: 'Fix it.',
    acceptance: '',
    ...extra,
  });

  it('writes rule-specific observations and impact', () => {
    const tasks = [
      'META-01',
      'HTML-01',
      'PERF-01',
      'PERF-02',
      'SCHEMA-02',
      'TEXT-01',
      'SEC-01',
      'UX-01',
      'META-02',
    ].map((id) => task(id));
    enrichTasks(tasks, [page, { url: 'https://a.ch/other' }]);
    expect(tasks.map((t) => t.observations?.[0])).toEqual([
      'https://a.ch/: og:image absent; title: Home',
      'https://a.ch/: main=0, roleMain=0, skip target=present',
      'https://a.ch/: 2 KiB inline CSS; 1 classic external scripts without async/defer',
      'https://a.ch/: 1 images without dimensions of 2',
      'https://a.ch/: Article is published on a utility/template page',
      'https://a.ch/: 2 FAQ questions in source schema; no question retained in Geomark extraction',
      'https://a.ch/: no enforcement CSP header or meta observed',
      'https://a.ch/: noindex; source H1 count 0',
      'https://a.ch/: see the linked verification record',
    ]);
    expect(tasks.map((t) => t.impact?.slice(0, 20))).toEqual([
      'Shared service links',
      'Visitors using landm',
      'Potential maintenanc',
      'Potential maintenanc',
      'Consumers may receiv',
      'Improve the observed',
      'Improve the observed',
      'Improve the observed',
      'Improve the observed',
    ]);
    expect(tasks[0]?.implementationSteps?.[1]).toBe('Fix it.');
  });

  it('uses zero defaults for missing page data and keeps existing text', () => {
    const tasks = [
      task('PERF-01'),
      task('PERF-02'),
      task('TEXT-01'),
      task('UX-01'),
      task('HTML-01', { impact: 'kept' }),
    ];
    enrichTasks(tasks, [{ url: T }]);
    expect(tasks.map((t) => t.observations?.[0])).toEqual([
      'https://a.ch/: 0 KiB inline CSS; 0 classic external scripts without async/defer',
      'https://a.ch/: 0 images without dimensions of 0',
      'https://a.ch/: 0 FAQ questions in source schema; no question retained in Geomark extraction',
      'https://a.ch/: undefined; source H1 count 0',
      'https://a.ch/: main=undefined, roleMain=undefined, skip target=absent',
    ]);
    expect(tasks[4]?.impact).toBe('kept');
  });
});

describe('run folder loading', () => {
  it('treats non-object tool output as having no findings', () => {
    expect(parseTool([1, 2])).toBeNull();
    expect(parseTool(undefined)).toBeNull();
    expect(parseTool({ findings: [{ rule: 'r' }] })).toEqual({ findings: [{ rule: 'r' }] });
  });

  it('builds an analysis from a minimal folder with missing files', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ai-seo-run-'));
    writeFileSync(
      join(dir, 'manifest.json'),
      JSON.stringify({
        target: T,
        jobs: [
          { name: 'tool', exitCode: 0 },
          { name: 'later', phase: 'verification', exitCode: 0 },
        ],
      }),
    );
    writeFileSync(join(dir, 'tool.json'), JSON.stringify({ findings: [{ rule: 'missing-h1' }] }));
    mkdirSync(join(dir, 'verification'));
    writeFileSync(
      join(dir, 'verification.json'),
      JSON.stringify({
        pages: [
          { url: T, index: 0, status: 200 },
          { url: 'https://a.ch/x', index: 1 },
        ],
      }),
    );
    writeFileSync(
      join(dir, 'verification', '0.body'),
      '<script type="application/ld+json">{"@type":"Article","image":"data:x"}</script>',
    );
    writeFileSync(join(dir, 'ultraship-health.txt'), 'not json');
    const analysis = buildAnalysis(dir);
    expect(analysis.tasks.map((t) => t.id)).toEqual(['SCHEMA-03']);
    expect(analysis.verdicts).toHaveLength(1);
  });

  it('reports partial scope for a folder without verification', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ai-seo-run-'));
    writeFileSync(
      join(dir, 'manifest.json'),
      JSON.stringify({ target: T, jobs: [{ name: 'tool', phase: 'scan', exitCode: 0 }] }),
    );
    expect(buildAnalysis(dir)).toMatchObject({ status: 'partial', pages: [], tasks: [] });
  });

  it('rejects a folder without a manifest target', () => {
    expect(() => buildAnalysis(mkdtempSync(join(tmpdir(), 'ai-seo-run-')))).toThrow();
  });
});
