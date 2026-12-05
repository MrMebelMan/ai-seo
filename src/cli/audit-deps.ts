import type { Dispatcher } from 'undici';
import type { AuditDeps } from '../audit/suite.js';
import { fetchResource } from '../http/client.js';

export function auditDeps(env: NodeJS.ProcessEnv, dataDir: string, dispatcher: Dispatcher): AuditDeps {
  return {
    workspace: env.AI_SEO_LLMSCAN_DIR ?? '/datapool/llmscan',
    runsDir: `${dataDir}/runs`,
    runtimeDir: `${dataDir}/runtime`,
    fetcher: (url, options) => fetchResource(url, { dispatcher, ...options }),
    env,
  };
}
