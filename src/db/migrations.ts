import { type Kysely, sql } from 'kysely';
import { type Migration, type MigrationProvider, Migrator } from 'kysely/migration';

const initial: Migration = {
  async up(db: Kysely<unknown>) {
    await db.schema
      .createTable('source_imports')
      .addColumn('id', 'serial', (c) => c.primaryKey())
      .addColumn('path', 'text', (c) => c.notNull())
      .addColumn('sha256', 'text', (c) => c.notNull().unique())
      .addColumn('bytes', 'integer', (c) => c.notNull())
      .addColumn('rows', 'integer', (c) => c.notNull())
      .addColumn('urls', 'integer', (c) => c.notNull())
      .addColumn('hosts', 'integer', (c) => c.notNull())
      .addColumn('parser_version', 'text', (c) => c.notNull())
      .addColumn('imported_at', 'timestamptz', (c) => c.notNull().defaultTo(sql`now()`))
      .execute();
    await db.schema
      .createTable('companies')
      .addColumn('id', 'serial', (c) => c.primaryKey())
      .addColumn('import_id', 'integer', (c) => c.notNull().references('source_imports.id'))
      .addColumn('row_id', 'integer', (c) => c.notNull())
      .addColumn('name', 'text', (c) => c.notNull())
      .addColumn('categories', sql`text[]`, (c) => c.notNull())
      .addUniqueConstraint('companies_import_row', ['import_id', 'row_id'])
      .execute();
    await db.schema
      .createTable('urls')
      .addColumn('id', 'serial', (c) => c.primaryKey())
      .addColumn('company_id', 'integer', (c) => c.notNull().references('companies.id'))
      .addColumn('position', 'integer', (c) => c.notNull())
      .addColumn('original', 'text', (c) => c.notNull())
      .addColumn('normalized', 'text')
      .addColumn('host', 'text')
      .addColumn('url_class', 'text')
      .addColumn('class_reason', 'text')
      .addUniqueConstraint('urls_company_position', ['company_id', 'position'])
      .execute();
    await db.schema.createIndex('urls_host').on('urls').column('host').execute();
    await db.schema
      .createTable('website_units')
      .addColumn('id', 'serial', (c) => c.primaryKey())
      .addColumn('host', 'text', (c) => c.notNull().unique())
      .addColumn('start_url', 'text', (c) => c.notNull())
      .addColumn('outcome', 'text')
      .addColumn('outcome_reason', 'text')
      .execute();
    await db.schema
      .createTable('company_units')
      .addColumn('company_id', 'integer', (c) => c.notNull().references('companies.id'))
      .addColumn('unit_id', 'integer', (c) => c.notNull().references('website_units.id'))
      .addPrimaryKeyConstraint('company_units_pk', ['company_id', 'unit_id'])
      .execute();
    await db.schema
      .createTable('jobs')
      .addColumn('id', 'serial', (c) => c.primaryKey())
      .addColumn('stage', 'text', (c) => c.notNull())
      .addColumn('unit_id', 'integer', (c) => c.notNull().references('website_units.id'))
      .addColumn('state', 'text', (c) => c.notNull().defaultTo('pending'))
      .addColumn('attempts', 'integer', (c) => c.notNull().defaultTo(0))
      .addColumn('input_hash', 'text', (c) => c.notNull())
      .addColumn('lease_until', 'timestamptz')
      .addColumn('worker', 'text')
      .addColumn('last_error', 'text')
      .addColumn('next_retry_at', 'timestamptz', (c) => c.notNull().defaultTo(sql`now()`))
      .addColumn('created_at', 'timestamptz', (c) => c.notNull().defaultTo(sql`now()`))
      .addColumn('updated_at', 'timestamptz', (c) => c.notNull().defaultTo(sql`now()`))
      .addUniqueConstraint('jobs_stage_unit', ['stage', 'unit_id'])
      .addCheckConstraint('jobs_state', sql`state in ('pending', 'leased', 'done', 'failed')`)
      .execute();
    await db.schema
      .createIndex('jobs_pick')
      .on('jobs')
      .columns(['stage', 'state', 'next_retry_at'])
      .execute();
  },
};

const prechecks: Migration = {
  async up(db: Kysely<unknown>) {
    await db.schema
      .createTable('prechecks')
      .addColumn('unit_id', 'integer', (c) => c.primaryKey().references('website_units.id'))
      .addColumn('outcome', 'text', (c) => c.notNull())
      .addColumn('ips', sql`text[]`, (c) => c.notNull())
      .addColumn('status', 'integer')
      .addColumn('final_url', 'text')
      .addColumn('content_type', 'text')
      .addColumn('bytes', 'integer')
      .addColumn('title', 'text')
      .addColumn('lang', 'text')
      .addColumn('name_in_page', 'text')
      .addColumn('has_phone', 'boolean')
      .addColumn('uid', 'text')
      .addColumn('error', 'text')
      .addColumn('elapsed_ms', 'integer', (c) => c.notNull())
      .addColumn('checked_at', 'timestamptz', (c) => c.notNull().defaultTo(sql`now()`))
      .execute();
  },
};

export const migrations: Record<string, Migration> = { '001_initial': initial, '002_prechecks': prechecks };

export const defaultProvider: MigrationProvider = { getMigrations: () => Promise.resolve(migrations) };

/** Applies all pending migrations; throws with the failing migration's error as cause. */
export async function migrateToLatest<DB>(
  db: Kysely<DB>,
  provider: MigrationProvider = defaultProvider,
): Promise<string[]> {
  const { error, results } = await new Migrator({ db, provider }).migrateToLatest();
  if (error !== undefined || results === undefined) throw new Error('Migration failed', { cause: error });
  return results.map((r) => r.migrationName);
}
