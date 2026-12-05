import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  foldText,
  hostParts,
  matchNameToHost,
  nameTokens,
  trigramSimilarity,
} from '../../src/resolve/name.js';

describe('name folding', () => {
  it('drops accents, legal forms and punctuation', () => {
    expect(foldText('Ludothèque Genève')).toBe('ludotheque geneve');
    expect(nameTokens('AKAL FOOD SA')).toEqual(['akal', 'food']);
    expect(nameTokens('Agence 2 Vibes Sàrl')).toEqual(['agence', '2', 'vibes']);
    expect(nameTokens('Dupont & Cie S.à r.l.')).toEqual(['dupont']);
    expect(nameTokens('Müller GmbH')).toEqual(['muller']);
  });

  it('splits hosts into labels without the public suffix', () => {
    expect(hostParts('montre-geneve.ch')).toEqual({ core: 'montregeneve', parts: ['montre', 'geneve'] });
    expect(hostParts('shop.cpc2r.ch')).toEqual({ core: 'shopcpc2r', parts: ['shop', 'cpc2r'] });
  });
});

describe('trigramSimilarity', () => {
  it('is 1 for equal strings and symmetric', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), fc.string({ minLength: 1 }), (a, b) => {
        expect(trigramSimilarity(a, a)).toBe(1);
        expect(trigramSimilarity(a, b)).toBeCloseTo(trigramSimilarity(b, a));
      }),
    );
  });

  it('is low for unrelated strings', () => {
    expect(trigramSimilarity('boulangerie', 'xyzqw')).toBeLessThan(0.1);
  });
});

describe('matchNameToHost', () => {
  it('matches a distinctive token in the host', () => {
    expect(matchNameToHost('100% 2-Roues, CPC2R', 'cpc2r.ch')).toMatchObject({
      match: true,
      reason: 'token',
    });
    expect(matchNameToHost('BCGE I Bernex', 'bcge.ch')).toMatchObject({ match: true, reason: 'token' });
    expect(matchNameToHost('Haldenwang Jérémy', 'haldenwang-avocat.ch')).toMatchObject({ match: true });
  });

  it('matches a name written without spaces in the host', () => {
    expect(matchNameToHost('1204 Legal', '1204legal.ch')).toMatchObject({ match: true, reason: 'token' });
    expect(matchNameToHost('A B C D', 'abcd.ch')).toMatchObject({ match: true, reason: 'joined_name' });
    expect(matchNameToHost('Le Bioclubstore Lancy', 'bioclub.ch')).toMatchObject({
      match: true,
      reason: 'joined_name',
    });
  });

  it('matches by trigram similarity for near spellings', () => {
    expect(matchNameToHost('Kaffeehaus', 'kafehaus.ch')).toMatchObject({
      match: true,
      reason: 'trigram',
    });
  });

  it('does not match on generic words or unrelated hosts', () => {
    expect(matchNameToHost('Restaurant de Genève', 'restaurantsgeneve.ch').reason).not.toBe('token');
    expect(matchNameToHost('Lozeron Clara', '1204legal.ch')).toMatchObject({ match: false, reason: 'none' });
    expect(matchNameToHost('Accueil téléphonique de l’Etat', 'ge.ch')).toMatchObject({ match: false });
    expect(matchNameToHost('AB', 'ab.ch')).toMatchObject({ match: true, reason: 'token' });
  });

  it('uses the threshold given by the caller', () => {
    expect(matchNameToHost('Kaffeehaus', 'kafehaus.ch', 0.99)).toMatchObject({ match: false });
  });
});
