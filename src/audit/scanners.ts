import { spawn } from 'node:child_process';
import { closeSync, mkdirSync, openSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** Port of the scanner jobs and child-process runner in the deep audit's audit-suite.mjs. */

export interface ScannerJob {
  name: string;
  /** Script under the llmscan workspace, run with this Node; or `command` for other executables. */
  file?: string;
  command?: string;
  args: string[];
  timeoutMs?: number;
  /** Plain-text output (`.txt`) instead of JSON. */
  text?: boolean;
  phase?: 'scan' | 'verification';
}

export interface JobRecord {
  name: string;
  phase: string;
  command: string;
  args: string[];
  startedAt: string;
  timeoutMs: number;
  timedOut?: boolean;
  error?: string;
  exitCode?: number | null;
  signal?: NodeJS.Signals | null;
  elapsedMs?: number;
  validJson?: boolean;
}

export function scannerJobs(target: URL, workspace: string): ScannerJob[] {
  const url = target.href;
  return [
    {
      name: 'claude-rank-scan',
      file: 'claude-rank/bin/claude-rank.mjs',
      args: ['scan', url, '--json', '--pages', '50'],
      timeoutMs: 180_000,
    },
    {
      name: 'geo-optimizer',
      command: resolve(workspace, '../geo-optimizer-skill/.venv/bin/geo'),
      args: ['audit', '--url', url, '--format', 'json'],
      timeoutMs: 90_000,
    },
    {
      name: 'aiseo-home',
      file: 'aiseo-audit/bin/aiseo-audit.js',
      args: [url, '--json', '--timeout', '15000'],
    },
    { name: 'geokit-audit', file: 'geokit/packages/geo-audit/dist/cli.js', args: [url, '--json'] },
    { name: 'geokit-geomark', file: 'geokit/packages/geomark/dist/cli.js', args: [url, '--json'] },
    ...['geo', 'aeo', 'citability', 'content', 'perf', 'security', 'schema'].map((name) => ({
      name: `claude-rank-${name}`,
      file: 'claude-rank/bin/claude-rank.mjs',
      args: [name, url, '--single', '--json'],
    })),
    { name: 'robots-audit', file: 'robots-txt-audit/index.js', args: [url, '--ai'], text: true },
    { name: 'ultraship-health', file: 'ultraship/bin/ultraship.mjs', args: ['health', url], text: true },
  ];
}

const PROVIDER_KEY =
  /^(?:OPENAI|ANTHROPIC|GEMINI|GOOGLE_API|OPENROUTER|PERPLEXITY|MISTRAL|COHERE|DEEPSEEK|GROQ).*KEY$/i;

/** Child environment: private HOME/caches under `runtimeDir`, AI-provider keys removed. */
export function scannerEnv(base: NodeJS.ProcessEnv, runtimeDir: string): NodeJS.ProcessEnv {
  for (const d of ['home', 'tmp', 'cache', 'npm']) mkdirSync(join(runtimeDir, d), { recursive: true });
  const env: NodeJS.ProcessEnv = {
    ...base,
    HOME: join(runtimeDir, 'home'),
    TMPDIR: join(runtimeDir, 'tmp'),
    XDG_CACHE_HOME: join(runtimeDir, 'cache'),
    npm_config_cache: join(runtimeDir, 'npm'),
    PIP_CACHE_DIR: join(runtimeDir, 'cache/pip'),
    PYTHONDONTWRITEBYTECODE: '1',
    NO_COLOR: '1',
  };
  for (const key of Object.keys(env)) if (PROVIDER_KEY.test(key)) Reflect.deleteProperty(env, key);
  return env;
}

export interface RunContext {
  workspace: string;
  out: string;
  env: NodeJS.ProcessEnv;
  /** Grace period between SIGTERM and SIGKILL after a timeout. */
  killGraceMs?: number;
}

export function runJob(
  job: ScannerJob,
  { workspace, out, env, killGraceMs = 3000 }: RunContext,
): Promise<JobRecord> {
  const start = performance.now();
  const command = job.command ?? process.execPath;
  const args = job.file === undefined ? job.args : [join(workspace, job.file), ...job.args];
  const record: JobRecord = {
    name: job.name,
    phase: job.phase ?? 'scan',
    command,
    args,
    startedAt: new Date().toISOString(),
    timeoutMs: job.timeoutMs ?? 60_000,
  };
  const outFile = join(out, job.name + (job.text === true ? '.txt' : '.json'));
  return new Promise((done) => {
    const stdout = openSync(outFile, 'w');
    const stderr = openSync(join(out, `${job.name}.stderr`), 'w');
    const child = spawn(command, args, { cwd: workspace, env, stdio: ['ignore', stdout, stderr] });
    closeSync(stdout);
    closeSync(stderr);
    let force: NodeJS.Timeout | undefined;
    const timer = setTimeout(() => {
      record.timedOut = true;
      child.kill('SIGTERM');
      force = setTimeout(() => child.kill('SIGKILL'), killGraceMs);
    }, record.timeoutMs);
    child.on('error', (error) => {
      record.error = error.message;
    });
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      clearTimeout(force);
      Object.assign(record, { exitCode: code, signal, elapsedMs: Math.round(performance.now() - start) });
      if (job.text !== true) {
        try {
          JSON.parse(readFileSync(outFile, 'utf8'));
          record.validJson = true;
        } catch {
          record.validJson = false;
        }
      }
      done(record);
    });
  });
}

/** Runs jobs `concurrency` at a time; records are returned in completion order, as the JS manifest has them. */
export async function runJobs(
  jobs: readonly ScannerJob[],
  context: RunContext,
  concurrency: number,
  onRecord: (record: JobRecord) => void = () => undefined,
): Promise<JobRecord[]> {
  const records: JobRecord[] = [];
  let cursor = 0;
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      for (let job = jobs[cursor++]; job !== undefined; job = jobs[cursor++]) {
        const record = await runJob(job, context);
        records.push(record);
        onRecord(record);
      }
    }),
  );
  return records;
}
