import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { runJob, runJobs, scannerEnv, scannerJobs, type RunContext } from '../../src/audit/scanners.js';

function workspace(): RunContext {
  const dir = mkdtempSync(join(tmpdir(), 'ai-seo-scan-'));
  const scripts: Record<string, string> = {
    'ok.mjs': 'console.log(JSON.stringify({ findings: [{ rule: "r" }], args: process.argv.slice(2) }));',
    'bad.mjs': 'console.log("not json"); console.error("oops"); process.exit(3);',
    'text.mjs': 'console.log("plain report");',
    'stubborn.mjs': 'process.on("SIGTERM", () => {}); setInterval(() => {}, 1000);',
    'env.mjs': 'console.log(JSON.stringify(process.env));',
  };
  for (const [name, code] of Object.entries(scripts)) writeFileSync(join(dir, name), code);
  return { workspace: dir, out: dir, env: process.env, killGraceMs: 50 };
}

describe('scannerJobs', () => {
  it('lists the fourteen scanners of the JS suite with workspace-relative paths', () => {
    const jobs = scannerJobs(new URL('https://a.ch/'), '/datapool/llmscan');
    expect(jobs).toHaveLength(14);
    expect(jobs.find((j) => j.name === 'geo-optimizer')?.command).toBe(
      '/datapool/geo-optimizer-skill/.venv/bin/geo',
    );
    expect(jobs.filter((j) => j.text === true).map((j) => j.name)).toEqual([
      'robots-audit',
      'ultraship-health',
    ]);
    expect(jobs[0]?.args).toEqual(['scan', 'https://a.ch/', '--json', '--pages', '50']);
  });
});

describe('scannerEnv', () => {
  it('isolates HOME and caches and strips AI-provider keys', () => {
    const runtime = mkdtempSync(join(tmpdir(), 'ai-seo-rt-'));
    const env = scannerEnv(
      { PATH: '/bin', OPENAI_API_KEY: 'x', anthropic_key: 'y', GITHUB_TOKEN: 'z' },
      runtime,
    );
    expect(env).toMatchObject({
      PATH: '/bin',
      HOME: join(runtime, 'home'),
      NO_COLOR: '1',
      GITHUB_TOKEN: 'z',
    });
    expect(env).not.toHaveProperty('OPENAI_API_KEY');
    expect(env).not.toHaveProperty('anthropic_key');
  });
});

describe('runJob', () => {
  it('writes stdout and stderr and validates JSON', async () => {
    const ctx = workspace();
    const ok = await runJob({ name: 'ok', file: 'ok.mjs', args: ['--json'] }, ctx);
    expect(ok).toMatchObject({
      name: 'ok',
      phase: 'scan',
      exitCode: 0,
      signal: null,
      validJson: true,
      timeoutMs: 60_000,
    });
    expect(JSON.parse(readFileSync(join(ctx.out, 'ok.json'), 'utf8'))).toMatchObject({ args: ['--json'] });

    const bad = await runJob({ name: 'bad', file: 'bad.mjs', args: [] }, ctx);
    expect(bad).toMatchObject({ exitCode: 3, validJson: false });
    expect(readFileSync(join(ctx.out, 'bad.stderr'), 'utf8')).toBe('oops\n');
  });

  it('writes text jobs to .txt without JSON validation', async () => {
    const ctx = workspace();
    const record = await runJob(
      { name: 'report', file: 'text.mjs', args: [], text: true, phase: 'verification' },
      ctx,
    );
    expect(record).toMatchObject({ phase: 'verification', exitCode: 0 });
    expect(record).not.toHaveProperty('validJson');
    expect(readFileSync(join(ctx.out, 'report.txt'), 'utf8')).toBe('plain report\n');
  });

  it('kills jobs that ignore SIGTERM after the timeout', async () => {
    const ctx = workspace();
    const record = await runJob({ name: 'slow', file: 'stubborn.mjs', args: [], timeoutMs: 300 }, ctx);
    expect(record).toMatchObject({ timedOut: true, exitCode: null, signal: 'SIGKILL' });
  });

  it('records spawn failures', async () => {
    const ctx = workspace();
    const record = await runJob(
      { name: 'missing', command: join(ctx.workspace, 'no-such-binary'), args: [] },
      ctx,
    );
    expect(record.error).toContain('ENOENT');
  });

  it('passes the given environment to the child', async () => {
    const ctx = { ...workspace(), env: { PATH: process.env.PATH, MARKER: 'm' } };
    await runJob({ name: 'env', file: 'env.mjs', args: [] }, ctx);
    expect(JSON.parse(readFileSync(join(ctx.out, 'env.json'), 'utf8'))).toMatchObject({ MARKER: 'm' });
  });
});

describe('runJobs', () => {
  it('runs every job with bounded concurrency and reports each record', async () => {
    const ctx = workspace();
    const seen: string[] = [];
    const jobs = ['a', 'b', 'c'].map((name) => ({ name, file: 'ok.mjs', args: [] }));
    const records = await runJobs(jobs, ctx, 2, (r) => seen.push(r.name));
    expect(records.map((r) => r.name).sort()).toEqual(['a', 'b', 'c']);
    expect(seen.sort()).toEqual(['a', 'b', 'c']);
    expect(await runJobs([{ name: 'd', file: 'ok.mjs', args: [] }], ctx, 1)).toHaveLength(1);
  });
});
