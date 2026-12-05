import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { MULTI_VALUE_SEPARATOR, parseSourceCsv, splitMultiValue } from '../../src/source/csv.js';

const header = 'company_name,categories,website_urls\r\n';

describe('splitMultiValue', () => {
  it('splits on the pipe separator only, keeping commas inside values', () => {
    expect(splitMultiValue('Pressing | Pressing, repassage | repassage')).toEqual([
      'Pressing',
      'Pressing, repassage',
      'repassage',
    ]);
  });

  it('drops empty parts', () => {
    expect(splitMultiValue(' | a |  | ')).toEqual(['a']);
    expect(splitMultiValue('')).toEqual([]);
  });

  it('round-trips any list of non-empty values without the separator', () => {
    const value = fc
      .string({ minLength: 1 })
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.includes('|'));
    fc.assert(
      fc.property(fc.array(value), (values) => {
        expect(splitMultiValue(values.join(MULTI_VALUE_SEPARATOR))).toEqual(values);
      }),
    );
  });
});

describe('parseSourceCsv', () => {
  it('parses quoted cells, CRLF and multi-value columns with 1-based row ids', () => {
    const text =
      header +
      '"100% 2-Roues, CPC2R",Accessoires de Moto | Moto Scooter,http://www.cpc2r.ch\r\n' +
      '1204 Legal,avocats | membres OdA,https://pole-mediation.ch/x | https://www.1204legal.ch/fr\r\n';
    expect(parseSourceCsv(text)).toEqual([
      {
        rowId: 1,
        name: '100% 2-Roues, CPC2R',
        categories: ['Accessoires de Moto', 'Moto Scooter'],
        urls: ['http://www.cpc2r.ch'],
      },
      {
        rowId: 2,
        name: '1204 Legal',
        categories: ['avocats', 'membres OdA'],
        urls: ['https://pole-mediation.ch/x', 'https://www.1204legal.ch/fr'],
      },
    ]);
  });

  it('accepts a BOM and keeps UTF-8 names', () => {
    const rows = parseSourceCsv('﻿' + header + 'Ludothèque Genève,Ludothèque,https://a.ch\r\n');
    expect(rows[0]?.name).toBe('Ludothèque Genève');
  });

  it('rejects an unexpected header', () => {
    expect(() => parseSourceCsv('name,cats,urls\r\na,b,c\r\n')).toThrow('Unexpected CSV header');
  });

  it('rejects rows with the wrong number of fields', () => {
    expect(() => parseSourceCsv(header + 'a,b\r\n')).toThrow();
  });
});

describe('parseSourceCsv on the real 300-row sample', () => {
  it('parses every row with at least one URL', async () => {
    const { readFile } = await import('node:fs/promises');
    const text = await readFile(new URL('../fixtures/source/companies-sample.csv', import.meta.url), 'utf8');
    const rows = parseSourceCsv(text);
    expect(rows).toHaveLength(300);
    expect(rows.every((row) => row.urls.length > 0)).toBe(true);
  });
});
