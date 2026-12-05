import { describe, expect, it } from 'vitest';
import { must } from '../../src/util/must.js';

describe('must', () => {
  it('returns defined values, including falsy ones', () => {
    expect(must(0, 'x')).toBe(0);
    expect(must('', 'x')).toBe('');
  });

  it('throws on undefined', () => {
    expect(() => must<number>(undefined, 'missing company')).toThrow('missing company');
  });
});
