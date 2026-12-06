import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sql } from 'kysely';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { run, type CliDeps } from '../../src/cli/run.js';
import { createDb } from '../../src/db/connect.js';
import { startPostgres, type TestDatabase } from '../helpers/postgres.js';

const samplePath = fileURLToPath(new URL('../fixtures/source/companies-sample.csv', import.meta.url));
const configDir = fileURLToPath(new URL('../../config', import.meta.url));
let t: TestDatabase;

beforeAll(async () => {
  t = await startPostgres();
}, 120_000);

afterAll(async () => {
  await t.stop();
});

beforeEach(async () => {
  await sql`truncate source_imports, companies, urls, website_units, company_units, jobs restart identity cascade`.execute(
    t.db,
  );
});

async function cli(argv: string[], overrides: Partial<CliDeps> = {}) {
  const lines: string[] = [];
  const code = await run(argv, {
    db: () => createDb(t.url, 2),
    out: (line) => lines.push(line),
    configDir,
    dataDir: await mkdtemp(join(tmpdir(), 'ai-seo-data-')),
    audit: () => {
      throw new Error('audit dependencies not expected in this test');
    },
    precheckFetch: (url) =>
      Promise.resolve({
        url,
        status: 200,
        finalUrl: url,
        headers: { 'content-type': 'text/html' },
        body: '<title>x</title>',
      }),
    worker: 'test',
    ...overrides,
  });
  return { code, output: lines.join('\n') };
}

describe('cli run', () => {
  it('prints usage for missing or unknown commands and a missing file', async () => {
    expect(await cli([])).toMatchObject({ code: 2, output: expect.stringContaining('Usage') as unknown });
    expect((await cli(['nope'])).code).toBe(2);
    expect((await cli(['import'])).code).toBe(2);
  });

  it('migrates', async () => {
    expect(await cli(['migrate'])).toEqual({ code: 0, output: 'migrations up to date' });
  });

  it('imports, reports a repeat import, resolves and shows status', async () => {
    const first = await cli(['import', samplePath]);
    expect(first.code).toBe(0);
    expect(first.output).toMatch(/^imported #1 [0-9a-f]{64} .*no expected counts/);
    expect((await cli(['import', samplePath])).output).toMatch(/^already imported #1/);

    const resolved = await cli(['resolve']);
    expect(JSON.parse(resolved.output)).toMatchObject({ importId: 1 });
    expect(JSON.parse((await cli(['resolve', '--import', '1'])).output)).toEqual(JSON.parse(resolved.output));

    await t.db.insertInto('jobs').values({ stage: 'precheck', unit_id: 1, input_hash: 'h' }).execute();
    expect(await cli(['status'])).toEqual({ code: 0, output: 'precheck\tpending\t1' });
  });

  it('verifies counts when the hash is known', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'ai-seo-config-'));
    const csv = join(dir, 'a.csv');
    await writeFile(csv, 'company_name,categories,website_urls\r\nA,x,https://a.ch\r\n');
    const { createHash } = await import('node:crypto');
    const sha = createHash('sha256')
      .update('company_name,categories,website_urls\r\nA,x,https://a.ch\r\n')
      .digest('hex');
    await writeFile(join(dir, 'sources.json'), JSON.stringify({ [sha]: { rows: 1, urls: 1, hosts: 1 } }));
    expect((await cli(['import', csv], { configDir: dir })).output).toMatch(/counts verified/);
  });

  it('runs the precheck on every unit and prints the outcomes', async () => {
    expect(JSON.parse((await cli(['precheck'])).output)).toEqual({ queued: 0, processed: 0, outcomes: {} });
    await cli(['import', samplePath]);
    await cli(['resolve']);
    const { code, output } = await cli(['precheck', '--concurrency', '4', '--per-ip', '1'], {
      lookup: (_h, _o, cb) => {
        cb(null, [{ address: '1.1.1.1', family: 4 }]);
      },
    });
    const units = await t.db.selectFrom('website_units').select('id').execute();
    expect(code).toBe(0);
    expect(JSON.parse(output)).toEqual({
      queued: units.length,
      processed: units.length,
      outcomes: { ok: units.length },
    });
  });

  it('fails resolve without an import', async () => {
    await expect(cli(['resolve'])).rejects.toThrow('No import yet');
  });
});

describe('cli audit', () => {
  const run1 = fileURLToPath(
    new URL('../fixtures/runs/phi-fiduciaire.ch/suite-2026-12-03T15-03-32-096Z', import.meta.url),
  );

  it('rebuilds tasks from a saved run without touching the database', async () => {
    const { code, output } = await cli(['audit', '--report-only', run1], {
      db: () => {
        throw new Error('no database for audit');
      },
    });
    expect(code).toBe(0);
    const parsed = JSON.parse(output) as { status: string; tasks: string[] };
    expect(parsed.status).toBe('complete-for-declared-scope');
    expect(parsed.tasks[0]).toMatch(/^P1 /);
  });

  it('prints usage without a target and runs an audit with injected dependencies', async () => {
    expect((await cli(['audit'])).code).toBe(2);
    const dataDir = await mkdtemp(join(tmpdir(), 'ai-seo-audit-'));
    const { code, output } = await cli(['audit', 'a.ch'], {
      audit: () => ({
        workspace: join(dataDir, 'empty-workspace'),
        runsDir: join(dataDir, 'runs'),
        runtimeDir: join(dataDir, 'runtime'),
        env: { PATH: process.env.PATH },
        resolveHost: (_h, _o, cb) => {
          cb(null, [{ address: '1.1.1.1', family: 4 }]);
        },
        fetcher: (url) => Promise.resolve({ url, error: 'offline' }),
      }),
    });
    expect(code).toBe(0);
    expect(JSON.parse(output)).toMatchObject({ status: 'partial', coverage: { successfulJobs: 0 } });
  });
});

describe('cli entry point', () => {
  it('runs with DATABASE_URL and default directories', async () => {
    vi.resetModules();
    vi.stubEnv('DATABASE_URL', t.url);
    vi.stubEnv('AI_SEO_CONFIG_DIR', undefined);
    vi.stubEnv('AI_SEO_DATA_DIR', undefined);
    const argv = process.argv;
    const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
    process.argv = ['node', 'cli', 'migrate'];
    try {
      await import('../../src/cli.js');
      expect(process.exitCode).toBe(0);
      expect(write).toHaveBeenCalledWith('migrations up to date\n');
    } finally {
      process.argv = argv;
      process.exitCode = 0;
      write.mockRestore();
      vi.unstubAllEnvs();
    }
  });

  it('honours directory overrides', async () => {
    vi.resetModules();
    vi.stubEnv('AI_SEO_CONFIG_DIR', configDir);
    vi.stubEnv('AI_SEO_DATA_DIR', await mkdtemp(join(tmpdir(), 'ai-seo-data-')));
    const argv = process.argv;
    const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
    process.argv = ['node', 'cli'];
    try {
      await import('../../src/cli.js');
      expect(process.exitCode).toBe(2);
    } finally {
      process.argv = argv;
      process.exitCode = 0;
      write.mockRestore();
      vi.unstubAllEnvs();
    }
  });

  it('wires real audit dependencies and refuses a local target', async () => {
    vi.resetModules();
    vi.stubEnv('AI_SEO_DATA_DIR', await mkdtemp(join(tmpdir(), 'ai-seo-data-')));
    const argv = process.argv;
    process.argv = ['node', 'cli', 'audit', 'localhost'];
    try {
      await expect(import('../../src/cli.js')).rejects.toThrow('unsafe_target: localhost');
    } finally {
      process.argv = argv;
      process.exitCode = 0;
      vi.unstubAllEnvs();
    }
  });
});
