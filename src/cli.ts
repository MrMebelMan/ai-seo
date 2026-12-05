#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import { run } from './cli/run.js';
import { createDb } from './db/connect.js';
import { must } from './util/must.js';

const root = fileURLToPath(new URL('..', import.meta.url));

process.exitCode = await run(process.argv.slice(2), {
  db: () => createDb(must(process.env.DATABASE_URL, 'DATABASE_URL is not set')),
  out: (line) => {
    process.stdout.write(`${line}\n`);
  },
  configDir: process.env.AI_SEO_CONFIG_DIR ?? `${root}config`,
  dataDir: process.env.AI_SEO_DATA_DIR ?? `${root}data`,
});
