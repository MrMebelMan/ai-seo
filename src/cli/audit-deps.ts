import type { Dispatcher } from 'undici';
import type { AuditDeps } from '../audit/suite.js';
import { type FetchResult, fetchResource } from '../http/client.js';
import { isHtmlType } from '../stages/precheck.js';

export function auditDeps(env: NodeJS.ProcessEnv, dataDir: string, dispatcher: Dispatcher): AuditDeps {
  return {
    workspace: env.AI_SEO_LLMSCAN_DIR ?? '/datapool/llmscan',
    runsDir: `${dataDir}/runs`,
    runtimeDir: `${dataDir}/runtime`,
    fetcher: (url, options) => fetchResource(url, { dispatcher, ...options }),
    env,
  };
}

/** Homepage fetch for the precheck: HTML bodies only, at most 2 MiB. */
export function precheckFetcher(dispatcher: Dispatcher): (url: string) => Promise<FetchResult> {
  return (url) => fetchResource(url, { dispatcher, maxBytes: 2 * 1024 * 1024, wantBody: isHtmlType });
}
