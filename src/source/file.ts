import { createHash } from 'node:crypto';
import { chmod, copyFile, mkdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

export interface SourceFile {
  path: string;
  text: string;
  sha256: string;
  bytes: number;
}

export async function loadSourceFile(path: string): Promise<SourceFile> {
  const buffer = await readFile(path);
  return {
    path,
    text: new TextDecoder('utf-8', { fatal: true }).decode(buffer),
    sha256: createHash('sha256').update(buffer).digest('hex'),
    bytes: buffer.length,
  };
}

/** Copies the source to `<dir>/<sha256>.csv`, read-only; an existing copy with the same hash is kept. */
export async function storeSourceCopy(source: SourceFile, dir: string): Promise<string> {
  await mkdir(dir, { recursive: true });
  const target = join(dir, `${source.sha256}.csv`);
  const existing = await stat(target).catch(() => undefined);
  if (existing === undefined) {
    await copyFile(source.path, target);
    await chmod(target, 0o444);
  }
  const copy = await loadSourceFile(target);
  if (copy.sha256 !== source.sha256) throw new Error(`Stored copy ${target} does not match the source hash`);
  return target;
}
