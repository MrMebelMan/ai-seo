import { parse } from 'csv-parse/sync';
import { z } from 'zod';

export const MULTI_VALUE_SEPARATOR = ' | ';
export const EXPECTED_HEADER = ['company_name', 'categories', 'website_urls'] as const;

const rawRow = z.tuple([z.string(), z.string(), z.string()]);

export interface SourceRow {
  rowId: number;
  name: string;
  categories: string[];
  urls: string[];
}

export function splitMultiValue(cell: string): string[] {
  return cell
    .split(MULTI_VALUE_SEPARATOR)
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
}

/** Row ids are 1-based data row numbers, stable for one file hash. */
export function parseSourceCsv(text: string): SourceRow[] {
  const records: unknown[] = parse(text, { bom: true, relax_column_count: false, skip_empty_lines: true });
  const [header, ...data] = records;
  if (JSON.stringify(header) !== JSON.stringify(EXPECTED_HEADER)) {
    throw new Error(`Unexpected CSV header: ${JSON.stringify(header)}`);
  }
  return data.map((record, index) => {
    const [name, categories, urls] = rawRow.parse(record);
    return {
      rowId: index + 1,
      name: name.trim(),
      categories: splitMultiValue(categories),
      urls: splitMultiValue(urls),
    };
  });
}
