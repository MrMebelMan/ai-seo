import { execFileSync } from 'node:child_process';
import type { LookupAddress } from 'node:dns';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Fetcher } from '../../src/audit/collect.js';
import { parseTarget, runAudit, type AuditDeps } from '../../src/audit/suite.js';
import { assertPublicHost, UnsafeTargetError } from '../../src/http/ssrf.js';

const publicDns =
  (address = '1.1.1.1') =>
  (_h: string, _o: unknown, cb: (e: null, a: LookupAddress[]) => void) => {
    cb(null, [{ address, family: 4 }]);
  };

const site: Record<string, string> = {
  'https://a.ch/':
    '<html lang="fr"><title>A</title><main><h1>A</h1></main><a href="/contact">Contact</a></html>',
  'https://a.ch/contact': '<title>Contact</title><main><h1>Contact</h1></main>',
};

const fetcher =
  (failOn?: string): Fetcher =>
  (url) => {
    if (url === failOn) return Promise.reject(new Error('disk full'));
    const body = site[url];
    return Promise.resolve(
      body === undefined
        ? { url, status: 404, finalUrl: url, headers: { 'content-type': 'text/plain' }, body: 'missing' }
        : { url, status: 200, finalUrl: url, headers: { 'content-type': 'text/html' }, body },
    );
  };

/** A workspace with every scanner path present: scripts print a minimal valid output. */
function deps(overrides: Partial<AuditDeps> = {}): AuditDeps {
  const root = mkdtempSync(join(tmpdir(), 'ai-seo-suite-'));
  const workspace = join(root, 'llmscan');
  const json = 'console.log(JSON.stringify({ findings: [] }));';
  for (const file of [
    'claude-rank/bin/claude-rank.mjs',
    'aiseo-audit/bin/aiseo-audit.js',
    'geokit/packages/geo-audit/dist/cli.js',
    'geokit/packages/geomark/dist/cli.js',
    'robots-txt-audit/index.js',
    'ultraship/bin/ultraship.mjs',
  ]) {
    mkdirSync(join(workspace, file, '..'), { recursive: true });
    writeFileSync(join(workspace, file), json);
  }
  const geo = join(root, 'geo-optimizer-skill/.venv/bin/geo');
  mkdirSync(join(geo, '..'), { recursive: true });
  writeFileSync(geo, '#!/bin/sh\necho "{}"\n', { mode: 0o755 });
  execFileSync('git', ['init', '-q', join(workspace, 'claude-rank')]);
  execFileSync('git', [
    '-C',
    join(workspace, 'claude-rank'),
    '-c',
    'user.name=t',
    '-c',
    'user.email=t@t',
    'commit',
    '-q',
    '--allow-empty',
    '-m',
    'x',
  ]);
  return {
    workspace,
    runsDir: join(root, 'runs'),
    runtimeDir: join(root, 'runtime'),
    fetcher: fetcher(),
    resolveHost: publicDns(),
    env: { PATH: process.env.PATH },
    ...overrides,
  };
}

describe('parseTarget', () => {
  it('defaults to https and rejects odd host names', () => {
    expect(parseTarget('a.ch').href).toBe('https://a.ch/');
    expect(parseTarget('http://a.ch/x').href).toBe('http://a.ch/x');
    expect(() => parseTarget('https://xn--gnve-bpa.ch_/')).toThrow('Invalid target');
  });
});

describe('assertPublicHost', () => {
  it('rejects private resolutions and passes public ones', async () => {
    await expect(assertPublicHost('a.ch', publicDns('10.0.0.1'))).rejects.toBeInstanceOf(UnsafeTargetError);
    await expect(assertPublicHost('a.ch', publicDns())).resolves.toBeUndefined();
  });
});

describe('runAudit', () => {
  it('writes a complete run folder and analysis', async () => {
    const d = deps();
    const result = await runAudit('a.ch', d);
    expect(result.out.startsWith(join(d.runsDir, 'a.ch', 'suite-'))).toBe(true);
    const manifest = JSON.parse(readFileSync(join(result.out, 'manifest.json'), 'utf8')) as {
      jobs: { name: string; phase: string; exitCode: number }[];
      versions: Record<string, string | null>;
      totalMs: number;
    };
    expect(manifest.jobs).toHaveLength(15);
    expect(manifest.jobs.find((j) => j.phase === 'verification')).toMatchObject({ exitCode: 0 });
    expect(manifest.versions['claude-rank']).toMatch(/^[0-9a-f]{40}$/);
    expect(manifest.versions.ultraship).toBeNull();
    expect(result.analysis.coverage.verifiedRequests).toBe(3);
    expect(result.analysis.coverage.successfulJobs).toBe(14);
    expect(JSON.parse(readFileSync(join(result.out, 'analysis.json'), 'utf8'))).toMatchObject({
      target: 'https://a.ch/',
    });
  });

  it('records a failed verification and marks the audit partial', async () => {
    const result = await runAudit('a.ch', deps({ fetcher: fetcher('https://a.ch/feed/') }));
    expect(result.partial).toBe(true);
    expect(result.analysis.coverage.verificationFailed).toBe(true);
  });

  it('refuses targets that resolve to private addresses before writing anything', async () => {
    const d = deps({ resolveHost: publicDns('127.0.0.1') });
    await expect(runAudit('a.ch', d)).rejects.toBeInstanceOf(UnsafeTargetError);
  });
});
