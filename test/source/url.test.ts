import { describe, expect, it } from 'vitest';
import { hostKey, normalizeUrl } from '../../src/source/url.js';

describe('hostKey', () => {
  it('lowercases, strips www. and a trailing dot', () => {
    expect(hostKey('WWW.Example.CH.')).toBe('example.ch');
    expect(hostKey('shop.example.ch')).toBe('shop.example.ch');
  });
});

describe('normalizeUrl', () => {
  it('keeps path and query, drops fragment and tracking parameters', () => {
    expect(normalizeUrl(' https://www.1204legal.ch/fr?utm_source=x&page=2&fbclid=y#top ')).toEqual({
      ok: true,
      url: 'https://www.1204legal.ch/fr?page=2',
      host: '1204legal.ch',
      hasPath: true,
    });
  });

  it('treats a bare origin as having no path', () => {
    expect(normalizeUrl('http://montre-geneve.ch')).toEqual({
      ok: true,
      url: 'http://montre-geneve.ch/',
      host: 'montre-geneve.ch',
      hasPath: false,
    });
  });

  it('counts a query on the root as a path', () => {
    expect(normalizeUrl('https://a.ch/?id=1')).toMatchObject({ ok: true, hasPath: true });
  });

  it('punycodes IDN hosts', () => {
    expect(normalizeUrl('https://dentiste-genève.ch/')).toMatchObject({
      ok: true,
      host: 'xn--dentiste-genve-6jb.ch',
    });
  });

  it('keeps URLs with commas in the path', () => {
    expect(
      normalizeUrl('https://www.forum1203.ch/Ludotheque-de-Saint-Jean-horaires,1886.html'),
    ).toMatchObject({
      ok: true,
      host: 'forum1203.ch',
    });
  });

  it('reports why a value is unusable', () => {
    expect(normalizeUrl('not a url')).toEqual({ ok: false, reason: 'unparseable' });
    expect(normalizeUrl('ftp://a.ch/x')).toEqual({ ok: false, reason: 'unsupported_scheme' });
    expect(normalizeUrl('http://')).toEqual({ ok: false, reason: 'unparseable' });
    expect(normalizeUrl('file:///etc/passwd')).toEqual({ ok: false, reason: 'unsupported_scheme' });
  });
});
