import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  isPathNamedBuilder,
  isPlatformPage,
  listingKind,
  loadHostConfig,
  parseHostConfig,
} from '../../src/config/hosts.js';

const configPath = fileURLToPath(new URL('../../config/hosts.json', import.meta.url));

describe('host config', () => {
  it('loads the shipped config', async () => {
    const config = await loadHostConfig(configPath);
    expect(listingKind(config, 'ge.ch')).toBe('public_sector');
    expect(listingKind(config, 'edu.ge.ch')).toBe('public_sector');
    expect(listingKind(config, 'bonjourgeneve.ch')).toBe('directory');
    expect(listingKind(config, 'yellow.local.ch')).toBe('directory');
    expect(listingKind(config, 'google.com')).toBe('maps');
    expect(listingKind(config, 'sites.google.com')).toBeUndefined();
    expect(listingKind(config, 'notge.ch')).toBeUndefined();
    expect(listingKind(config, '1204legal.ch')).toBeUndefined();
    expect(isPlatformPage(config, 'salonkee.ch', '/salon/19th-avenue-eaux-vives')).toBe(true);
    expect(isPlatformPage(config, 'salonkee.ch', '/')).toBe(false);
    expect(isPlatformPage(config, 'sites.google.com', '/view/a-business')).toBe(true);
    expect(isPathNamedBuilder(config, 'someone.wixsite.com')).toBe(true);
    expect(isPathNamedBuilder(config, 'someone.ch')).toBe(false);
  });

  it('defaults builders to none', () => {
    expect(parseHostConfig({ listings: [], platforms: [] }).builders).toEqual([]);
  });

  it('rejects unknown kinds and fields', () => {
    expect(() => parseHostConfig({ listings: [{ host: 'a.ch', kind: 'other' }], platforms: [] })).toThrow();
    expect(() => parseHostConfig({ listings: [], platforms: [], extra: 1 })).toThrow();
    expect(() => parseHostConfig({ listings: [], platforms: [{ host: 'a.ch', pathPrefix: 'x' }] })).toThrow();
  });
});
