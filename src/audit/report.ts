import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { analyze } from './analyze.js';
import { buildSuggestions, collectSchemas, enrichTasks } from './insights.js';
import {
  type Analysis,
  evidenceItem,
  manifest as manifestSchema,
  type ToolOutput,
  toolOutput,
  ultrashipHealth,
  verification as verificationSchema,
} from './model.js';

/** Missing or unparseable files read as undefined, as in the JS generator. */
function readJson(dir: string, name: string): unknown {
  try {
    return JSON.parse(readFileSync(join(dir, name), 'utf8'));
  } catch {
    return undefined;
  }
}

/** Non-object outputs (lists, text) carry no generic findings. */
export function parseTool(raw: unknown): ToolOutput | null {
  const parsed = toolOutput.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export function buildAnalysis(dir: string): Analysis {
  const manifest = manifestSchema.parse(readJson(dir, 'manifest.json') ?? {});
  const tools = new Map<string, ToolOutput | null>();
  for (const job of manifest.jobs) {
    if (!job.phase || job.phase === 'scan') tools.set(job.name, parseTool(readJson(dir, `${job.name}.json`)));
  }
  const verification = verificationSchema.parse(readJson(dir, 'verification.json') ?? {});
  const evidence = evidenceItem.array().parse(readJson(dir, 'direct-evidence.json') ?? []);
  const health = ultrashipHealth.safeParse(readJson(dir, 'ultraship-health.txt'));

  const analysis = analyze({ manifest, evidence, verification, tools });
  const schemas = collectSchemas(analysis.pages, (index) => {
    const file = join(dir, 'verification', `${index}.body`);
    return existsSync(file) ? readFileSync(file, 'utf8') : undefined;
  });
  analysis.tasks.push(
    ...buildSuggestions({ analysis, manifest, health: health.success ? health.data : undefined, schemas }),
  );
  analysis.tasks.sort((a, b) => a.priority.localeCompare(b.priority));
  enrichTasks(analysis.tasks, analysis.pages);
  return analysis;
}
