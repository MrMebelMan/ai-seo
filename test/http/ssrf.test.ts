import type { LookupAddress } from 'node:dns';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Agent, fetch } from 'undici';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { guardedConnector, guardedLookup, isPublicAddress, UnsafeTargetError } from '../../src/http/ssrf.js';

describe('isPublicAddress', () => {
  it.each([
    '127.0.0.1',
    '10.250.250.137',
    '192.168.1.124',
    '172.16.0.1',
    '100.64.0.1',
    '169.254.169.254',
    '0.0.0.0',
    '224.0.0.1',
    '255.255.255.255',
    '::1',
    '::',
    'fe80::1',
    'fd00::1',
    '::ffff:127.0.0.1',
    '64:ff9b::7f00:1',
    'not-an-ip',
  ])('rejects %s', (address) => {
    expect(isPublicAddress(address)).toBe(false);
  });

  it.each(['92.107.57.95', '1.1.1.1', '2a00:1450:400a:801::2004', '::ffff:8.8.8.8'])(
    'accepts %s',
    (address) => {
      expect(isPublicAddress(address)).toBe(true);
    },
  );
});

describe('guardedLookup', () => {
  const fake =
    (addresses: LookupAddress[], error: NodeJS.ErrnoException | null = null) =>
    (
      _host: string,
      _options: unknown,
      callback: (e: NodeJS.ErrnoException | null, a: LookupAddress[]) => void,
    ) => {
      callback(error, addresses);
    };
  const call = (resolve: ReturnType<typeof fake>, all?: boolean) =>
    new Promise<unknown[]>((done) => {
      guardedLookup(resolve)('example.ch', all === undefined ? {} : { all }, (...args) => {
        done(args);
      });
    });

  it('returns the first public address, or all of them', async () => {
    const addresses = [
      { address: '1.1.1.1', family: 4 },
      { address: '2a00:1450::1', family: 6 },
    ];
    expect(await call(fake(addresses))).toEqual([null, '1.1.1.1', 4]);
    expect(await call(fake(addresses), true)).toEqual([null, addresses]);
  });

  it('fails when any address is private', async () => {
    const [error] = await call(
      fake([
        { address: '1.1.1.1', family: 4 },
        { address: '10.0.0.1', family: 4 },
      ]),
    );
    expect(error).toBeInstanceOf(UnsafeTargetError);
    expect((error as Error).message).toBe(
      'unsafe_target: example.ch resolves to non-public address 10.0.0.1',
    );
  });

  it('passes resolver errors through and reports empty answers', async () => {
    const failure = Object.assign(new Error('ENOTFOUND'), { code: 'ENOTFOUND' });
    expect((await call(fake([], failure)))[0]).toBe(failure);
    expect((await call(fake([])))[0]).toMatchObject({ code: 'ENOTFOUND' });
  });

  it('uses the system resolver by default', async () => {
    const [error] = await new Promise<unknown[]>((done) => {
      guardedLookup()('localhost', {}, (...args) => {
        done(args);
      });
    });
    expect(error).toBeInstanceOf(UnsafeTargetError);
  });
});

describe('guardedConnector', () => {
  let port = 0;
  const server = createServer((_req, res) => res.end('secret'));
  beforeAll(async () => {
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    port = (server.address() as AddressInfo).port;
  });
  afterAll(() => {
    server.close();
  });

  const tryFetch = async (url: string, connect = guardedConnector()) => {
    const dispatcher = new Agent({ connect });
    try {
      return await fetch(url, { dispatcher }).then(() => 'fetched');
    } catch (error) {
      return String((error as Error).cause);
    } finally {
      await dispatcher.close();
    }
  };

  it('refuses IP literals and names that resolve to private addresses', async () => {
    expect(await tryFetch(`http://127.0.0.1:${port}/`)).toContain('unsafe_target: 127.0.0.1');
    expect(await tryFetch(`http://[::1]:${port}/`)).toContain('unsafe_target: ::1');
    expect(await tryFetch(`http://localhost:${port}/`)).toContain('unsafe_target: localhost');
  });
});
