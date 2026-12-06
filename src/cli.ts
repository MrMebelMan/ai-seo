#!/usr/bin/env node
import { hostname } from 'node:os';
import { fileURLToPath } from 'node:url';
import { auditDeps, precheckFetcher } from './cli/audit-deps.js';
import { run } from './cli/run.js';
import { createDb } from './db/connect.js';
import { createDispatcher } from './http/client.js';
import { must } from './util/must.js';

const root = fileURLToPath(new URL('..', import.meta.url));

const dataDir = process.env.AI_SEO_DATA_DIR ?? `${root}data`;
const dispatcher = createDispatcher();

process.exitCode = await run(process.argv.slice(2), {
  db: () => createDb(must(process.env.DATABASE_URL, 'DATABASE_URL is not set')),
  out: (line) => {
    process.stdout.write(`${line}\n`);
  },
  configDir: process.env.AI_SEO_CONFIG_DIR ?? `${root}config`,
  dataDir,
  audit: () => auditDeps(process.env, dataDir, dispatcher),
  precheckFetch: precheckFetcher(dispatcher),
  worker: `${hostname()}:${String(process.pid)}`,
});
await dispatcher.close();
