import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildAnalysis } from '../../src/audit/report.js';

const runs = ['suite-2026-12-03T03-22-58-974Z', 'suite-2026-12-03T15-03-32-096Z'];
const fixture = (path: string) => fileURLToPath(new URL(`../fixtures/${path}`, import.meta.url));
const json = (path: string): unknown => JSON.parse(readFileSync(fixture(path), 'utf8'));

describe.each(runs)('parity with the JS generator on %s', (run) => {
  const analysis = buildAnalysis(fixture(`runs/phi-fiduciaire.ch/${run}`));
  const expected = json(`parity/${run}/report.json`) as Record<string, unknown>;

  it('produces the same tasks in the same order', () => {
    expect(JSON.parse(JSON.stringify(analysis.tasks))).toEqual(json(`parity/${run}/tasks.json`));
  });

  it('produces the same verdicts, coverage and status', () => {
    const actual = JSON.parse(JSON.stringify(analysis)) as Record<string, unknown>;
    for (const key of [
      'verdicts',
      'coverage',
      'status',
      'rawFindingCount',
      'sitemapUrls',
      'target',
      'pages',
    ]) {
      expect(actual[key], key).toEqual(expected[key]);
    }
  });
});
