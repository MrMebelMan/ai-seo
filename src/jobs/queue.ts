import { type Kysely, sql } from 'kysely';
import type { Database, Job } from '../db/schema.js';

export interface QueueOptions {
  maxAttempts: number;
  leaseMs: number;
  /** Delay before retry n (1-based) is baseRetryMs * 2^(n-1). */
  baseRetryMs: number;
}

export const defaultQueueOptions: QueueOptions = {
  maxAttempts: 3,
  leaseMs: 15 * 60_000,
  baseRetryMs: 60_000,
};

/** Creates the job, or resets it to pending when its input changed; unchanged done jobs stay done. */
export async function enqueue(db: Kysely<Database>, stage: string, unitId: number, inputHash: string) {
  await db
    .insertInto('jobs')
    .values({ stage, unit_id: unitId, input_hash: inputHash })
    .onConflict((oc) =>
      oc
        .columns(['stage', 'unit_id'])
        .doUpdateSet({
          input_hash: inputHash,
          state: 'pending',
          attempts: 0,
          last_error: null,
          lease_until: null,
          worker: null,
          next_retry_at: sql`now()`,
          updated_at: sql`now()`,
        })
        .where('jobs.input_hash', '!=', inputHash),
    )
    .execute();
}

/** Leases up to `limit` due jobs, including leases that expired (crashed workers). */
export async function lease(
  db: Kysely<Database>,
  stage: string,
  worker: string,
  limit: number,
  options: QueueOptions = defaultQueueOptions,
): Promise<Job[]> {
  const result = await sql<Job>`
    update jobs set state = 'leased', worker = ${worker}, attempts = attempts + 1,
      lease_until = now() + ${`${options.leaseMs} milliseconds`}::interval, updated_at = now()
    where id in (
      select id from jobs
      where stage = ${stage}
        and ((state = 'pending' and next_retry_at <= now()) or (state = 'leased' and lease_until < now()))
      order by id
      limit ${limit}
      for update skip locked
    )
    returning *`.execute(db);
  return result.rows;
}

export async function complete(db: Kysely<Database>, jobId: number, worker: string): Promise<boolean> {
  const result = await db
    .updateTable('jobs')
    .set({ state: 'done', lease_until: null, last_error: null, updated_at: sql`now()` })
    .where('id', '=', jobId)
    .where('worker', '=', worker)
    .where('state', '=', 'leased')
    .executeTakeFirst();
  return result.numUpdatedRows === 1n;
}

/** Unit-level failure: retried with backoff until maxAttempts, then marked failed. */
export async function fail(
  db: Kysely<Database>,
  job: Pick<Job, 'id' | 'attempts'>,
  worker: string,
  error: string,
  options: QueueOptions = defaultQueueOptions,
): Promise<'retry' | 'failed'> {
  const final = job.attempts >= options.maxAttempts;
  const delayMs = options.baseRetryMs * 2 ** (job.attempts - 1);
  await db
    .updateTable('jobs')
    .set({
      state: final ? 'failed' : 'pending',
      lease_until: null,
      last_error: error,
      next_retry_at: sql`now() + ${`${delayMs} milliseconds`}::interval`,
      updated_at: sql`now()`,
    })
    .where('id', '=', job.id)
    .where('worker', '=', worker)
    .execute();
  return final ? 'failed' : 'retry';
}

/** Infrastructure failure (tunnel, database, model server): back to pending without using an attempt. */
export async function release(db: Kysely<Database>, jobId: number, worker: string, reason: string) {
  await db
    .updateTable('jobs')
    .set({
      state: 'pending',
      attempts: sql`greatest(attempts - 1, 0)`,
      lease_until: null,
      last_error: reason,
      updated_at: sql`now()`,
    })
    .where('id', '=', jobId)
    .where('worker', '=', worker)
    .execute();
}

export async function stageCounts(db: Kysely<Database>) {
  return db
    .selectFrom('jobs')
    .select(['stage', 'state', db.fn.countAll<string>().as('count')])
    .groupBy(['stage', 'state'])
    .orderBy('stage')
    .orderBy('state')
    .execute();
}
