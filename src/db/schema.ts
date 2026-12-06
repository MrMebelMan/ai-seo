import type { ColumnType, Generated, Insertable, Selectable } from 'kysely';

type Timestamp = ColumnType<Date, Date | string | undefined, Date | string>;

export type JobState = 'pending' | 'leased' | 'done' | 'failed';

export interface SourceImportsTable {
  id: Generated<number>;
  path: string;
  sha256: string;
  bytes: number;
  rows: number;
  urls: number;
  hosts: number;
  parser_version: string;
  imported_at: Timestamp;
}

export interface CompaniesTable {
  id: Generated<number>;
  import_id: number;
  row_id: number;
  name: string;
  categories: string[];
}

export interface UrlsTable {
  id: Generated<number>;
  company_id: number;
  position: number;
  original: string;
  normalized: string | null;
  host: string | null;
  url_class: string | null;
  class_reason: string | null;
}

export interface WebsiteUnitsTable {
  id: Generated<number>;
  host: string;
  start_url: string;
  outcome: string | null;
  outcome_reason: string | null;
}

export interface CompanyUnitsTable {
  company_id: number;
  unit_id: number;
}

export interface JobsTable {
  id: Generated<number>;
  stage: string;
  unit_id: number;
  state: Generated<JobState>;
  attempts: Generated<number>;
  input_hash: string;
  lease_until: Date | null;
  worker: string | null;
  last_error: string | null;
  next_retry_at: Timestamp;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface PrechecksTable {
  unit_id: number;
  outcome: string;
  ips: string[];
  status: number | null;
  final_url: string | null;
  content_type: string | null;
  bytes: number | null;
  title: string | null;
  lang: string | null;
  name_in_page: string | null;
  has_phone: boolean | null;
  uid: string | null;
  error: string | null;
  elapsed_ms: number;
  checked_at: Timestamp;
}

export interface Database {
  source_imports: SourceImportsTable;
  companies: CompaniesTable;
  urls: UrlsTable;
  website_units: WebsiteUnitsTable;
  company_units: CompanyUnitsTable;
  jobs: JobsTable;
  prechecks: PrechecksTable;
}

export type Job = Selectable<JobsTable>;
export type NewCompany = Insertable<CompaniesTable>;
