import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { gzipSync } from 'node:zlib';
import { Agent } from 'undici';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createDispatcher,
  decodeBody,
  errorMessage,
  fetchResource,
  USER_AGENT,
} from '../../src/http/client.js';

const latin1 = (text: string) => Buffer.from(text, 'latin1');

const routes: Record<string, (req: IncomingMessage, res: ServerResponse) => void> = {
  '/utf8': (_q, r) => {
    r.setHeader('content-type', 'text/html; charset=utf-8');
    r.end('<p>Genève</p>');
  },
  '/latin1-header': (_q, r) => {
    r.setHeader('content-type', 'text/html; charset=ISO-8859-1');
    r.end(latin1('<p>Genève</p>'));
  },
  '/latin1-meta': (_q, r) => {
    r.setHeader('content-type', 'text/html');
    r.end(latin1('<meta charset="windows-1252"><p>Genève</p>'));
  },
  '/latin1-undeclared': (_q, r) => {
    r.setHeader('content-type', 'text/html');
    r.end(latin1('<p>Genève</p>'));
  },
  '/utf8-undeclared': (_q, r) => {
    r.setHeader('content-type', 'text/html');
    r.end('<p>Genève</p>');
  },
  '/gzip': (_q, r) => {
    r.setHeader('content-type', 'text/plain');
    r.setHeader('content-encoding', 'gzip');
    r.end(gzipSync('a'.repeat(100_000)));
  },
  '/redirect': (_q, r) => {
    r.statusCode = 301;
    r.setHeader('location', '/utf8');
    r.end();
  },
  '/ua': (q, r) => r.end(q.headers['user-agent']),
  '/image': (_q, r) => {
    r.setHeader('content-type', 'image/png');
    r.end(Buffer.alloc(1000));
  },
  '/empty': (_q, r) => {
    r.statusCode = 204;
    r.end();
  },
  '/slow': (_q, r) => {
    setTimeout(() => r.end('late'), 500);
  },
};

let base = '';
const server = createServer((req, res) => {
  const route = routes[req.url ?? ''];
  if (route) route(req, res);
  else {
    res.statusCode = 404;
    res.end('missing');
  }
});
const dispatcher = new Agent();

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(async () => {
  await dispatcher.close();
  server.close();
});

const get = (path: string, extra: Partial<Parameters<typeof fetchResource>[1]> = {}) =>
  fetchResource(`${base}${path}`, { dispatcher, ...extra });

describe('fetchResource', () => {
  it.each(['/utf8', '/latin1-header', '/latin1-meta', '/latin1-undeclared', '/utf8-undeclared'])(
    'decodes %s correctly',
    async (path) => {
      expect((await get(path)).body).toContain('Genève');
    },
  );

  it('records status, final URL and headers after redirects', async () => {
    const result = await get('/redirect');
    expect(result).toMatchObject({ url: `${base}/redirect`, status: 200, finalUrl: `${base}/utf8` });
    expect(result.headers?.['content-type']).toBe('text/html; charset=utf-8');
    expect(result.bytes).toBe(Buffer.byteLength('<p>Genève</p>'));
  });

  it('sends the audit User-Agent unless told otherwise', async () => {
    expect((await get('/ua')).body).toBe(USER_AGENT);
    expect((await get('/ua', { userAgent: 'Other/2' })).body).toBe('Other/2');
  });

  it('caps the decompressed body', async () => {
    const result = await get('/gzip', { maxBytes: 1000 });
    expect(result).toMatchObject({ truncated: true, bytes: 1000 });
    expect((await get('/gzip')).truncated).toBeUndefined();
  });

  it('skips unwanted bodies and handles empty responses', async () => {
    const skip = { wantBody: (type: string) => type.includes('html') };
    expect(await get('/image', skip)).not.toHaveProperty('body');
    expect(await get('/empty')).toMatchObject({ status: 204 });
    expect(await get('/empty')).not.toHaveProperty('body');
    expect((await get('/nothing')).status).toBe(404);
  });

  it('reports timeouts and connection failures as errors', async () => {
    expect((await get('/slow', { timeoutMs: 50 })).error).toMatch(/aborted|timeout/i);
    const closed = createServer();
    await new Promise<void>((resolve) => closed.listen(0, '127.0.0.1', resolve));
    const { port } = closed.address() as AddressInfo;
    await new Promise((resolve) => closed.close(resolve));
    const refused = await fetchResource(`http://127.0.0.1:${port}/`, { dispatcher });
    expect(refused.error).toMatch(/^fetch failed: .*ECONNREFUSED/);
  });

  it('refuses private targets with the guarded dispatcher', async () => {
    const guarded = createDispatcher();
    expect((await fetchResource(`${base}/utf8`, { dispatcher: guarded })).error).toContain('unsafe_target');
    await guarded.close();
  });
});

describe('decodeBody and errorMessage', () => {
  it('honours a BOM over the default', () => {
    expect(decodeBody(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('é')]), '')).toBe('é');
  });

  it('adds the cause when there is one', () => {
    expect(errorMessage(new Error('plain'))).toBe('plain');
    expect(errorMessage(new Error('outer', { cause: new Error('inner') }))).toBe('outer: inner');
    expect(errorMessage(new Error('outer', { cause: new Error('') }))).toBe('outer');
  });
});
