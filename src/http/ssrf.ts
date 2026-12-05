import { lookup as dnsLookup, type LookupAddress, type LookupAllOptions } from 'node:dns';
import { BlockList, isIP, type LookupFunction } from 'node:net';
import { buildConnector } from 'undici';

/** Special-purpose ranges (IANA registries) that must never be audited. */
const blocked = new BlockList();
for (const [network, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
] as const)
  blocked.addSubnet(network, prefix, 'ipv4');
for (const [network, prefix] of [
  ['::', 128],
  ['::1', 128],
  ['64:ff9b::', 96],
  ['64:ff9b:1::', 48],
  ['100::', 64],
  ['2001::', 23],
  ['2001:db8::', 32],
  ['2002::', 16],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
] as const)
  blocked.addSubnet(network, prefix, 'ipv6');

export class UnsafeTargetError extends Error {
  constructor(host: string, address: string) {
    super(`unsafe_target: ${host} resolves to non-public address ${address}`);
    this.name = 'UnsafeTargetError';
  }
}

export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 0) return false;
  return !blocked.check(address, family === 4 ? 'ipv4' : 'ipv6');
}

export type AllLookup = (
  hostname: string,
  options: LookupAllOptions,
  callback: (error: NodeJS.ErrnoException | null, addresses: LookupAddress[]) => void,
) => void;

/** A `net.connect` lookup that fails when any resolved address is not public. */
export function guardedLookup(resolve: AllLookup = dnsLookup): LookupFunction {
  return (hostname, options, callback) => {
    resolve(hostname, { all: true }, (error, addresses) => {
      if (error) {
        callback(error, []);
        return;
      }
      const unsafe = addresses.find((a) => !isPublicAddress(a.address));
      if (unsafe !== undefined) {
        callback(new UnsafeTargetError(hostname, unsafe.address), []);
        return;
      }
      const [first] = addresses;
      if (options.all === true) callback(null, addresses);
      else if (first === undefined)
        callback(Object.assign(new Error(`ENOTFOUND ${hostname}`), { code: 'ENOTFOUND' }), []);
      else callback(null, first.address, first.family);
    });
  };
}

/** undici connector: IP literals are checked here because `net.connect` skips the lookup for them. */
export function guardedConnector(resolve?: AllLookup): buildConnector.connector {
  const connect = buildConnector({ lookup: guardedLookup(resolve) });
  return (options, callback) => {
    const host = options.hostname.replace(/^\[|\]$/g, '');
    if (isIP(host) !== 0 && !isPublicAddress(host)) {
      callback(new UnsafeTargetError(host, host), null);
      return;
    }
    connect(options, callback);
  };
}

/** Resolves `hostname` once and throws `UnsafeTargetError` unless every address is public. */
export function assertPublicHost(hostname: string, resolve?: AllLookup): Promise<void> {
  const lookup = guardedLookup(resolve);
  return new Promise((done, fail) => {
    lookup(hostname, { all: true }, (error) => {
      if (error) fail(error);
      else done();
    });
  });
}
