import { sql } from 'kysely';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { migrateToLatest, migrations } from '../../src/db/migrations.js';
import {
  complete,
  enqueue,
  fail,
  lease,
  release,
  stageCounts,
  type QueueOptions,
} from '../../src/jobs/queue.js';
import { only, startPostgres, type TestDatabase } from '../helpers/postgres.js';

let t: TestDatabase;
const fast: QueueOptions = { maxAttempts: 2, leaseMs: 60_000, baseRetryMs: 0 };

async function unit(host: string): Promise<number> {
  const row = await t.db
    .insertInto('website_units')
    .values({ host, start_url: `https://${host}/` })
    .returning('id')
    .executeTakeFirstOrThrow();
  return row.id;
}

beforeAll(async () => {
  t = await startPostgres();
}, 120_000);

afterAll(async () => {
  await t.stop();
});

beforeEach(async () => {
  await sql`truncate jobs, company_units, website_units restart identity cascade`.execute(t.db);
});

describe('migrations', () => {
  it('are idempotent', async () => {
    expect(await migrateToLatest(t.db)).toEqual([]);
  });
});

describe('job queue', () => {
  it('leases pending jobs once and completes them', async () => {
    const a = await unit('a.ch');
    const b = await unit('b.ch');
    await enqueue(t.db, 'audit', a, 'h1');
    await enqueue(t.db, 'audit', b, 'h1');

    const first = await lease(t.db, 'audit', 'w1', 1, fast);
    const second = await lease(t.db, 'audit', 'w2', 5, fast);
    expect(first.map((j) => j.unit_id)).toEqual([a]);
    expect(second.map((j) => j.unit_id)).toEqual([b]);
    expect(await lease(t.db, 'audit', 'w3', 5, fast)).toEqual([]);

    expect(await complete(t.db, only(first).id, 'w1')).toBe(true);
    expect(await complete(t.db, only(first).id, 'w1')).toBe(false);
    expect(await complete(t.db, only(second).id, 'someone-else')).toBe(false);
  });

  it('keeps done jobs done for the same input and resets them when the input changes', async () => {
    const a = await unit('a.ch');
    await enqueue(t.db, 'audit', a, 'h1');
    const job = only(await lease(t.db, 'audit', 'w1', 1, fast));
    await complete(t.db, job.id, 'w1');

    await enqueue(t.db, 'audit', a, 'h1');
    expect(await lease(t.db, 'audit', 'w1', 1, fast)).toEqual([]);

    await enqueue(t.db, 'audit', a, 'h2');
    const again = only(await lease(t.db, 'audit', 'w1', 1, fast));
    expect(again).toMatchObject({ input_hash: 'h2', attempts: 1 });
  });

  it('retries failures until maxAttempts, then marks them failed', async () => {
    const a = await unit('a.ch');
    await enqueue(t.db, 'audit', a, 'h1');
    const one = only(await lease(t.db, 'audit', 'w1', 1, fast));
    expect(await fail(t.db, one, 'w1', 'boom', fast)).toBe('retry');
    const two = only(await lease(t.db, 'audit', 'w1', 1, fast));
    expect(two.attempts).toBe(2);
    expect(await fail(t.db, two, 'w1', 'boom again', fast)).toBe('failed');
    expect(await lease(t.db, 'audit', 'w1', 1, fast)).toEqual([]);
    const row = await t.db.selectFrom('jobs').selectAll().executeTakeFirstOrThrow();
    expect(row).toMatchObject({ state: 'failed', last_error: 'boom again' });
  });

  it('delays retries with backoff', async () => {
    const a = await unit('a.ch');
    await enqueue(t.db, 'audit', a, 'h1');
    const one = only(await lease(t.db, 'audit', 'w1', 1, fast));
    await fail(t.db, one, 'w1', 'boom', { ...fast, baseRetryMs: 3_600_000 });
    expect(await lease(t.db, 'audit', 'w1', 1, fast)).toEqual([]);
  });

  it('reclaims expired leases from crashed workers', async () => {
    const a = await unit('a.ch');
    await enqueue(t.db, 'audit', a, 'h1');
    await lease(t.db, 'audit', 'crashed', 1, { ...fast, leaseMs: -1000 });
    const reclaimed = only(await lease(t.db, 'audit', 'w2', 1, fast));
    expect(reclaimed).toMatchObject({ worker: 'w2', attempts: 2 });
  });

  it('releases jobs on infrastructure errors without using an attempt', async () => {
    const a = await unit('a.ch');
    await enqueue(t.db, 'audit', a, 'h1');
    const one = only(await lease(t.db, 'audit', 'w1', 1, fast));
    await release(t.db, one.id, 'w1', 'tunnel down');
    const again = only(await lease(t.db, 'audit', 'w1', 1, fast));
    expect(again).toMatchObject({ attempts: 1, last_error: 'tunnel down' });
  });

  it('uses the default options when none are given', async () => {
    const a = await unit('a.ch');
    await enqueue(t.db, 'audit', a, 'h1');
    const one = only(await lease(t.db, 'audit', 'w1', 1));
    expect(await fail(t.db, one, 'w1', 'boom')).toBe('retry');
  });

  it('counts jobs per stage and state', async () => {
    const a = await unit('a.ch');
    const b = await unit('b.ch');
    await enqueue(t.db, 'audit', a, 'h');
    await enqueue(t.db, 'audit', b, 'h');
    await enqueue(t.db, 'precheck', a, 'h');
    const job = only(await lease(t.db, 'audit', 'w1', 1, fast));
    await complete(t.db, job.id, 'w1');
    expect(await stageCounts(t.db)).toEqual([
      { stage: 'audit', state: 'done', count: '1' },
      { stage: 'audit', state: 'pending', count: '1' },
      { stage: 'precheck', state: 'pending', count: '1' },
    ]);
  });
});

describe('migration failures', () => {
  it('reports a failing migration with its cause', async () => {
    const broken = {
      getMigrations: () =>
        Promise.resolve({
          ...migrations,
          '999_broken': { up: () => Promise.reject(new Error('bad sql')) },
        }),
    };
    await expect(migrateToLatest(t.db, broken)).rejects.toMatchObject({
      message: 'Migration failed',
      cause: { message: 'bad sql' },
    });
  });

  it('reports a provider that cannot load migrations', async () => {
    const unreadable = { getMigrations: () => Promise.reject(new Error('no files')) };
    await expect(migrateToLatest(t.db, unreadable)).rejects.toThrow('Migration failed');
  });
});
