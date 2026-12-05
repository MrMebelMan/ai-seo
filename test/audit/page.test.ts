import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { extractPage } from '../../src/audit/page.js';

const runs = ['suite-2026-12-03T03-22-58-974Z', 'suite-2026-12-03T15-03-32-096Z'];
const runDir = (run: string) =>
  fileURLToPath(new URL(`../fixtures/runs/phi-fiduciaire.ch/${run}`, import.meta.url));

interface SavedPage {
  index: number;
  bytes?: number;
  [key: string]: unknown;
}

describe.each(runs)('extraction parity with verify-suite on %s', (run) => {
  const saved = (
    JSON.parse(readFileSync(`${runDir(run)}/verification.json`, 'utf8')) as { pages: SavedPage[] }
  ).pages;
  const withBodies = saved.filter((p) => existsSync(`${runDir(run)}/verification/${p.index}.body`));

  it('has saved bodies to compare', () => {
    expect(withBodies.length).toBeGreaterThan(10);
  });

  // Saved records come from earlier verifier versions: compare the fields each record has.
  it.each(withBodies.map((p) => [p.index, p] as const))('page %i matches the saved record', (index, page) => {
    const extracted = JSON.parse(
      JSON.stringify(extractPage(readFileSync(`${runDir(run)}/verification/${index}.body`, 'utf8'))),
    ) as Record<string, unknown>;
    const shared = Object.keys(extracted).filter((key) => key in page);
    expect(shared.length).toBeGreaterThan(20);
    for (const key of shared) expect(extracted[key], key).toEqual(page[key]);
  });
});

describe('extractPage edge cases', () => {
  it('reports JSON-LD parse errors, FAQ entities and organizations', () => {
    const page = extractPage(`<html><head>
      <meta http-equiv="Content-Security-Policy" content="default-src 'self'">
      <script type="application/ld+json">{bad json</script>
      <script type="application/ld+json">{"@type":["FAQPage","WebPage"],"mainEntity":{"@type":"Question","name":"Prix ?"}}</script>
      <script type="application/ld+json">{"@type":"FAQPage","mainEntity":"text only"}</script>
      <script type="application/ld+json">{"@type":"FAQPage"}</script>
      <script type="application/ld+json">{"@type":"Organization","name":"A","dateModified":"2026-01-01"}</script>
      <script src="a.js"></script><script src="b.js" type="module"></script><script src="c.js" type="text/javascript"></script>
      <script src="d.js" async></script><script src="e.js" defer></script>
      </head><body><p>Prix ?</p><a href="x+x.j.url+y">bad</a><img src="i.png"></body></html>`);
    expect(page.parseErrors).toHaveLength(1);
    expect(page.hasCspMeta).toBe(true);
    expect(page.faqQuestionsInBody).toEqual([
      { question: 'Prix ?', present: true },
      { question: undefined, present: false },
    ]);
    expect(page.organizations).toEqual([
      { name: 'A', telephone: undefined, address: undefined, sameAs: undefined },
    ]);
    expect(page.dateModified).toEqual(['2026-01-01']);
    expect(page.blockingExternalScripts).toEqual(['a.js', 'c.js']);
    expect(page.malformedAnchorUrls).toEqual(['x+x.j.url+y']);
    expect(page.images).toEqual([{ src: 'i.png' }]);
    expect(page).toMatchObject({
      title: '',
      description: '',
      canonical: '',
      robots: '',
      ogImage: '',
      twitterImage: '',
    });
  });
});
