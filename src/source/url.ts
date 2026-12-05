export type NormalizedUrl =
  | { ok: true; url: string; host: string; hasPath: boolean }
  | { ok: false; reason: 'unparseable' | 'unsupported_scheme' };

const TRACKING_PARAM = /^(utm_[a-z]+|fbclid|gclid)$/i;

export function hostKey(hostname: string): string {
  const lower = hostname.toLowerCase().replace(/\.$/, '');
  return lower.startsWith('www.') ? lower.slice(4) : lower;
}

/** WHATWG URL punycodes the host and rejects empty hosts for http(s); fragment and tracking params are dropped. */
export function normalizeUrl(raw: string): NormalizedUrl {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { ok: false, reason: 'unparseable' };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:')
    return { ok: false, reason: 'unsupported_scheme' };
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (TRACKING_PARAM.test(key)) url.searchParams.delete(key);
  }
  return {
    ok: true,
    url: url.href,
    host: hostKey(url.hostname),
    hasPath: url.pathname !== '/' || url.search !== '',
  };
}
