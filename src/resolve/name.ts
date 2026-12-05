const LEGAL_FORMS = new Set([
  'sa',
  'sarl',
  'gmbh',
  'ag',
  'snc',
  'cie',
  'scs',
  'sas',
  'ltd',
  'inc',
  'llc',
  'sagl',
]);
/** Generic words that would match unrelated hosts; never used alone as evidence. */
const STOPWORDS = new Set([
  'de',
  'du',
  'des',
  'la',
  'le',
  'les',
  'et',
  'en',
  'au',
  'aux',
  'chez',
  'the',
  'and',
  'of',
  'von',
  'und',
  'der',
  'die',
  'das',
  'geneve',
  'geneva',
  'genf',
  'ginevra',
  'suisse',
  'swiss',
  'switzerland',
  'carouge',
  'lancy',
  'restaurant',
  'cafe',
  'bar',
  'hotel',
  'cabinet',
  'centre',
  'center',
  'salon',
  'atelier',
  'institut',
  'clinique',
  'garage',
  'pharmacie',
  'boulangerie',
  'boucherie',
  'pressing',
  'agence',
  'association',
  'fondation',
  'groupe',
  'group',
  'services',
  'service',
  'immobilier',
  'immobiliere',
  'conseil',
  'consulting',
  'medical',
  'dr',
  'dre',
  'med',
  'coiffure',
  'beauty',
  'studio',
  'ecole',
  'school',
  'avocat',
  'avocats',
  'notaire',
  'fiduciaire',
  'sport',
]);

export function foldText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/s\.?\s?a\.?\s?r\.?\s?l\.?/g, ' sarl ')
    .replace(/&/g, ' ');
}

export function nameTokens(name: string): string[] {
  return foldText(name)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 0 && !LEGAL_FORMS.has(t));
}

/** Host without the public suffix label, split into labels and hyphen parts. */
export function hostParts(host: string): { core: string; parts: string[] } {
  const labels = host.split('.').slice(0, -1);
  const parts = labels.flatMap((l) => l.split('-')).filter((p) => p.length > 0);
  return { core: labels.join('').replace(/-/g, ''), parts };
}

function trigrams(text: string): Set<string> {
  const padded = `  ${text} `;
  const out = new Set<string>();
  for (let i = 0; i + 3 <= padded.length; i++) out.add(padded.slice(i, i + 3));
  return out;
}

/** pg_trgm-style similarity: shared trigrams over the union. */
export function trigramSimilarity(a: string, b: string): number {
  const ta = trigrams(a);
  const tb = trigrams(b);
  let shared = 0;
  for (const t of ta) if (tb.has(t)) shared += 1;
  return shared / (ta.size + tb.size - shared);
}

export interface NameMatch {
  match: boolean;
  reason: 'token' | 'joined_name' | 'trigram' | 'none';
  score: number;
}

export const DEFAULT_TRIGRAM_THRESHOLD = 0.5;

export function matchNameToHost(
  name: string,
  host: string,
  threshold = DEFAULT_TRIGRAM_THRESHOLD,
): NameMatch {
  const tokens = nameTokens(name);
  const { core, parts } = hostParts(host);
  const joined = tokens.join('');
  const score = trigramSimilarity(joined, core);
  const distinctive = tokens.filter((t) => !STOPWORDS.has(t));
  if (distinctive.some((t) => parts.includes(t) || (t.length >= 4 && core.includes(t)))) {
    return { match: true, reason: 'token', score };
  }
  if (joined.length >= 4 && (core.includes(joined) || (core.length >= 4 && joined.includes(core)))) {
    return { match: true, reason: 'joined_name', score };
  }
  if (score >= threshold) return { match: true, reason: 'trigram', score };
  return { match: false, reason: 'none', score };
}
