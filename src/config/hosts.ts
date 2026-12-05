import { readFile } from 'node:fs/promises';
import { z } from 'zod';

const hostConfig = z.strictObject({
  listings: z.array(
    z.strictObject({
      host: z.string().min(1),
      kind: z.enum(['directory', 'public_sector', 'social', 'maps']),
      subdomains: z.boolean().default(true),
    }),
  ),
  platforms: z.array(z.strictObject({ host: z.string().min(1), pathPrefix: z.string().startsWith('/') })),
  /** Site builders whose URL path carries the site name, e.g. <user>.wixsite.com/<site>. */
  builders: z.array(z.string().min(1)).default([]),
});

export type HostConfig = z.output<typeof hostConfig>;
export type ListingKind = HostConfig['listings'][number]['kind'];

export function parseHostConfig(json: unknown): HostConfig {
  return hostConfig.parse(json);
}

export async function loadHostConfig(path: string): Promise<HostConfig> {
  return parseHostConfig(JSON.parse(await readFile(path, 'utf8')));
}

function hostMatches(host: string, listed: string, subdomains: boolean): boolean {
  return host === listed || (subdomains && host.endsWith(`.${listed}`));
}

export function listingKind(config: HostConfig, host: string): ListingKind | undefined {
  return config.listings.find((l) => hostMatches(host, l.host, l.subdomains))?.kind;
}

export function isPlatformPage(config: HostConfig, host: string, pathname: string): boolean {
  return config.platforms.some((p) => p.host === host && pathname.startsWith(p.pathPrefix));
}

export function isPathNamedBuilder(config: HostConfig, host: string): boolean {
  return config.builders.some((b) => hostMatches(host, b, true));
}
