import { isUtf8 } from 'node:buffer';
import { decodeBuffer } from 'encoding-sniffer';
import { Agent, type Dispatcher, fetch } from 'undici';
import { guardedConnector } from './ssrf.js';

/** Placeholder identity until the owner provides a name and contact URL. */
export const USER_AGENT = 'AiSeoAudit/1.0';

export interface FetchOptions {
  dispatcher: Dispatcher;
  userAgent?: string;
  timeoutMs?: number;
  /** Cap on the decompressed body; protects against compression bombs. */
  maxBytes?: number;
  /** Decides from the Content-Type whether the body is read at all. */
  wantBody?: (contentType: string) => boolean;
}

export interface FetchResult {
  url: string;
  status?: number;
  finalUrl?: string;
  headers?: Record<string, string>;
  body?: string;
  bytes?: number;
  truncated?: boolean;
  error?: string;
}

export function createDispatcher(): Dispatcher {
  return new Agent({ connect: guardedConnector(), connections: 8 });
}

const charsetOf = (contentType: string): string | undefined =>
  /charset=["']?([^;"'\s]+)/i.exec(contentType)?.[1];

/** Declared encodings win (header, BOM, meta); undeclared bytes are UTF-8 when valid, else windows-1252. */
export function decodeBody(bytes: Buffer, contentType: string): string {
  const transportLayerEncodingLabel = charsetOf(contentType);
  return decodeBuffer(bytes, {
    ...(transportLayerEncodingLabel === undefined ? {} : { transportLayerEncodingLabel }),
    defaultEncoding: isUtf8(bytes) ? 'utf-8' : 'windows-1252',
  });
}

async function readCapped(
  body: ReadableStream<Uint8Array>,
  maxBytes: number,
): Promise<{ bytes: Buffer; truncated: boolean }> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return { bytes: Buffer.concat(chunks), truncated: false };
    if (size + value.byteLength > maxBytes) {
      chunks.push(value.subarray(0, maxBytes - size));
      await reader.cancel();
      return { bytes: Buffer.concat(chunks), truncated: true };
    }
    chunks.push(value);
    size += value.byteLength;
  }
}

export async function fetchResource(url: string, options: FetchOptions): Promise<FetchResult> {
  const { dispatcher, userAgent = USER_AGENT, timeoutMs = 15_000, maxBytes = 5 * 1024 * 1024 } = options;
  const wantBody = options.wantBody ?? (() => true);
  const result: FetchResult = { url };
  try {
    const response = await fetch(url, {
      dispatcher,
      headers: { 'user-agent': userAgent },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const contentType = response.headers.get('content-type') ?? '';
    Object.assign(result, {
      status: response.status,
      finalUrl: response.url,
      headers: Object.fromEntries(response.headers),
    });
    if (response.body === null) return result;
    if (!wantBody(contentType)) {
      await response.body.cancel();
      return result;
    }
    const { bytes, truncated } = await readCapped(response.body, maxBytes);
    const body = decodeBody(bytes, contentType);
    Object.assign(result, { body, bytes: Buffer.byteLength(body), ...(truncated ? { truncated } : {}) });
  } catch (error) {
    result.error = errorMessage(error);
  }
  return result;
}

/** undici wraps network failures in `TypeError('fetch failed')`; the cause says what happened. */
export function errorMessage(error: unknown): string {
  const err = error as Error;
  const cause = err.cause as Error | undefined;
  return cause?.message ? `${err.message}: ${cause.message}` : err.message;
}
