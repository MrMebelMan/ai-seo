import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { type AllLookup, assertPublicHost } from '../http/ssrf.js';
import { captureEvidence, type Fetcher, verificationUrls, verify } from './collect.js';
import type { Analysis } from './model.js';
import { buildAnalysis } from './report.js';
import { type JobRecord, runJobs, scannerEnv, scannerJobs } from './scanners.js';

/** Port of the deep audit's audit-suite.mjs orchestration for one target. */

export interface AuditDeps {
  /** The llmscan workspace holding the scanner repositories. */
  workspace: string;
  runsDir: string;
  runtimeDir: string;
  fetcher: Fetcher;
  resolveHost?: AllLookup;
  env: NodeJS.ProcessEnv;
  concurrency?: number;
}

export interface AuditResult {
  out: string;
  analysis: Analysis;
  partial: boolean;
}

const SCANNER_REPOS = [
  'claude-rank',
  'aiseo-audit',
  'geokit',
  'robots-txt-audit',
  'ultraship',
  '../geo-optimizer-skill',
];

export function parseTarget(input: string): URL {
  const target = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  if (!/^[a-z0-9.-]+$/i.test(target.hostname)) throw new Error(`Invalid target: ${input}`);
  return target;
}

function repoVersions(workspace: string, env: NodeJS.ProcessEnv): Record<string, string | null> {
  const versions: Record<string, string | null> = {};
  for (const repo of SCANNER_REPOS) {
    const rev = spawnSync('git', ['-C', resolve(workspace, repo), 'rev-parse', 'HEAD'], {
      encoding: 'utf8',
      env,
    });
    versions[repo] = rev.stdout.trim() || null;
  }
  return versions;
}

export async function runAudit(input: string, deps: AuditDeps): Promise<AuditResult> {
  const begun = performance.now();
  const target = parseTarget(input);
  await assertPublicHost(target.hostname, deps.resolveHost);
  const out = join(deps.runsDir, target.hostname, `suite-${new Date().toISOString().replace(/[:.]/g, '-')}`);
  mkdirSync(out, { recursive: true });
  const env = scannerEnv(deps.env, deps.runtimeDir);
  const concurrency = deps.concurrency ?? 3;
  const jobs: JobRecord[] = [];
  const manifest: Record<string, unknown> = {
    target: target.href,
    startedAt: new Date().toISOString(),
    out,
    requestedCrawlLimit: 50,
    processConcurrency: concurrency,
    jobs,
    versions: repoVersions(deps.workspace, env),
  };
  const save = (): void => {
    writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
  };
  save();

  const evidence = captureEvidence(target, out, deps.fetcher);
  const verification = evidence.then(async (entries) => {
    const start = performance.now();
    const record: JobRecord = {
      name: 'verification-run',
      phase: 'verification',
      command: 'in-process',
      args: [],
      startedAt: new Date().toISOString(),
      timeoutMs: 0,
    };
    try {
      await verify(verificationUrls(target, entries), out, deps.fetcher);
      record.exitCode = 0;
    } catch (error) {
      Object.assign(record, { exitCode: 1, error: (error as Error).message });
    }
    record.elapsedMs = Math.round(performance.now() - start);
    jobs.push(record);
    save();
    return record;
  });
  await runJobs(
    scannerJobs(target, deps.workspace),
    { workspace: deps.workspace, out, env },
    concurrency,
    (r) => {
      jobs.push(r);
      save();
    },
  );
  manifest.directFetches = (await evidence).length;
  manifest.scansMs = Math.round(performance.now() - begun);
  manifest.verificationMs = (await verification).elapsedMs;
  const analysis = buildAnalysis(out);
  writeFileSync(join(out, 'analysis.json'), JSON.stringify(analysis, null, 2));
  manifest.finishedAt = new Date().toISOString();
  manifest.totalMs = Math.round(performance.now() - begun);
  save();
  const partial =
    jobs.some((r) => r.exitCode !== 0 || r.validJson === false) || analysis.status === 'partial';
  return { out, analysis, partial };
}
