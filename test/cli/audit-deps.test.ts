import { describe, expect, it } from 'vitest';
import { auditDeps, precheckFetcher } from '../../src/cli/audit-deps.js';
import { createDispatcher } from '../../src/http/client.js';

describe('auditDeps', () => {
  it('defaults the workspace and fetches through the guarded dispatcher', async () => {
    const dispatcher = createDispatcher();
    const deps = auditDeps({}, '/data', dispatcher);
    expect(deps).toMatchObject({
      workspace: '/datapool/llmscan',
      runsDir: '/data/runs',
      runtimeDir: '/data/runtime',
    });
    expect((await deps.fetcher('http://127.0.0.1:8080/')).error).toContain('unsafe_target');
    expect(auditDeps({ AI_SEO_LLMSCAN_DIR: '/w' }, '/data', dispatcher).workspace).toBe('/w');
    await dispatcher.close();
  });

  it('builds the precheck fetcher on the guarded dispatcher', async () => {
    const dispatcher = createDispatcher();
    expect((await precheckFetcher(dispatcher)('http://127.0.0.1:8080/')).error).toContain('unsafe_target');
    await dispatcher.close();
  });
});
