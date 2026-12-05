import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInsights, enrichTasks } from './audit-insights.mjs';

export const workspace = path.dirname(fileURLToPath(import.meta.url));
const marker = '<!-- deterministic-audit-report v1 -->';
const noindex = page => /(?:^|[\s,;])noindex(?:$|[\s,;])/i.test(`${page.robots || ''},${page.headers?.['x-robots-tag'] || ''}`);
const html = page => /text\/html|application\/xhtml/i.test(page.headers?.['content-type'] || '');
const successfulHtml = page => page.status >= 200 && page.status < 300 && html(page) && !page.error && !/^(?:just a moment|attention required|access denied)/i.test(page.title || '');
const cleanUrl = value => { try { const u = new URL(value); u.hash = ''; return u.href; } catch { return value; } };
const dedup = values => [...new Set(values)];
const md = value => String(value ?? '').replace(/\|/g, '\\|').replace(/[\r\n]+/g, ' ');
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function analyze({ manifest = {}, evidence = [], verification = {}, tools = {} }) {
  const observed = verification.pages || [];
  const unique = new Map();
  for (const page of observed) {
    const key = cleanUrl(page.finalUrl || page.url);
    if (!unique.has(key) || page.url === page.finalUrl) unique.set(key, page);
  }
  const pages = [...unique.values()];
  const sitemapUrls = dedup(evidence.filter(e => e.sitemap?.type === 'urlset').flatMap(e => e.sitemap.locations || []).map(cleanUrl));
  const sitemapPages = sitemapUrls.map(url => pages.find(p => cleanUrl(p.url) === url || cleanUrl(p.finalUrl) === url)).filter(Boolean);
  const indexable = pages.filter(p => successfulHtml(p) && !noindex(p));
  const tasks = [];
  const add = (id, title, priority, affected, fix, acceptance, options = {}) => {
    if (!affected.length) return;
    tasks.push({ id, title, priority, confidence: 'confirmed observation', owner: 'Web developer / SEO', effort: 'Estimate after template review', affectedUrls: dedup(affected.map(p => p.url)), evidence: affected.map(p => ({ url: p.url, path: `verification.json#/pages/${observed.indexOf(p)}`, source: Number.isInteger(p.index) ? `verification/${p.index}.body` : undefined })), fix, acceptance, ...options });
  };
  add('HTTP-01', 'Repair failed sitemap destinations', 'P1', sitemapPages.filter(p => p.status >= 400), 'Repair the target or replace/remove the outdated sitemap entry; redirect only to a genuinely equivalent page.', 'Every declared canonical destination returns successful content, or the sitemap is deliberately updated.', { confidence: 'confirmed HTTP failure' });
  add('INDEX-01', 'Resolve sitemap entries excluded from indexing', 'P1', sitemapPages.filter(p => successfulHtml(p) && noindex(p)), 'Decide whether each page should rank. Remove accidental noindex, or remove intentionally excluded pages from the sitemap.', 'Sitemap intent and actual robots/X-Robots-Tag directives agree. Do not blanket-enable indexing on forms or policies.');
  add('META-01', 'Supply missing social preview images', 'P2', indexable.filter(p => !p.ogImage), 'Configure a suitable default og:image and page-specific overrides; align twitter:image where appropriate.', 'Each affected page emits an absolute image URL that returns HTTP 200 with an image Content-Type. Verify the image and preview, not just tag presence.', { owner: 'WordPress / SEO', effort: 'Typically a shared-template change; verify each listed URL' });
  add('HTML-01', 'Add a main content landmark', 'P2', indexable.filter(p => p.main === 0 && p.roleMain === 0), 'Wrap the actual primary page content in one main element or an appropriate main role. Keep shared header, navigation and footer outside it; preserve skip links.', 'Exactly one exposed main landmark and a working skip-link destination; no nested main landmarks.', { owner: 'Front-end / accessibility' });
  add('HTML-02', 'Provide a clear primary heading', 'P2', indexable.filter(p => p.h1?.length === 0), 'Add a meaningful visible page heading aligned with the page purpose, without padding content.', 'An accessible primary heading exists and accurately describes the page.');
  add('META-02', 'Set missing canonical URLs', 'P2', indexable.filter(p => !p.canonical), 'Determine the correct indexable URL and configure its canonical tag.', 'One canonical resolves to the intended successful, indexable page; no unintended canonical chains.');
  add('META-03', 'Write missing page descriptions', 'P2', indexable.filter(p => !p.description), 'Write an accurate page-specific description rather than a duplicated generic slogan.', 'Each affected indexable page has a relevant nonempty meta description. No arbitrary character threshold is treated as an indexing rule.');
  add('SCHEMA-01', 'Repair JSON-LD parse errors', 'P1', pages.filter(p => p.parseErrors?.length), 'Correct malformed JSON in the identified source blocks, preserving the true entity data and graph references.', 'Every JSON-LD block parses successfully; validate the intended vocabulary separately.');
  add('SCHEMA-02', 'Review Article markup on utility pages', 'P2', pages.filter(p => p.schemaTypes?.includes('Article') && /^\/(?:services\/?$|demande\/|documents\/|politique-de-cookies|contact\/?$)/.test(new URL(p.url).pathname)), 'Review schema defaults against the page purpose. Keep Article on actual editorial guides; use appropriate page/service/collection semantics for utility pages. Verify authors rather than inventing them.', 'Utility pages are not represented as authored articles solely because of plugin defaults; actual editorial attribution matches visible, verified identities.', { confidence: 'Article markup confirmed; appropriateness requires editorial review', owner: 'SEO / content' });
  add('PERF-01', 'Profile substantial inline CSS and classic scripts', 'P2', indexable.filter(p => p.inlineCssBytes > 100 * 1024 || p.blockingExternalScripts?.length >= 10), 'Measure representative pages in a real browser. Identify unused/repeated widget assets and test scoped loading or cacheable styles. Do not indiscriminately defer dependent scripts.', 'Save before/after browser traces and transferred bytes; show improvement without breaking menus, accordions, forms or consent. Source counts alone do not prove a Core Web Vitals failure.', { confidence: 'source payload confirmed; user-visible impact unmeasured', owner: 'Front-end / performance' });
  add('PERF-02', 'Verify reserved space for images without dimensions', 'P3', indexable.filter(p => p.images?.some(i => !i.width || !i.height)), 'Check CSS dimensions/aspect ratios first. Where space is not reserved, fix the shared image/icon component. Preserve empty alt for genuinely decorative icons.', 'A browser confirms stable reserved space and correct layout. Missing width/height alone is not proof of layout shift.', { confidence: 'missing attributes confirmed; layout impact unmeasured', owner: 'Front-end / accessibility' });
  add('SEC-01', 'Review Content Security Policy hardening', 'P3', pages.filter(p => successfulHtml(p) && !p.headers?.['content-security-policy'] && p.hasCspMeta === false), 'Inventory required scripts and sources; test a policy in Report-Only mode before enforcement. Keep this separate from GEO scoring.', 'Real response headers show the intended policy after staging; forms, consent, analytics and embeds continue to function.', { confidence: 'absence confirmed; exploitability not established', owner: 'Security / hosting' });
  add('UX-01', 'Check heading and fallback on noindex utility pages', 'P3', pages.filter(p => successfulHtml(p) && noindex(p) && p.h1?.length === 0), 'Inspect the rendered utility experience, keyboard flow, labels and non-JavaScript fallback. Preserve intentional noindex directives.', 'The rendered flow has an accessible heading and usable controls. Indexing intent remains deliberate.', { confidence: 'source heading absent; rendered experience untested', owner: 'Forms / accessibility' });

  const extracted = tools['geokit-geomark']?.markdown;
  const normalized = value => String(value).normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\p{S}]/gu, '');
  add('TEXT-01', 'Review FAQ content lost during extraction', 'P3', indexable.filter(p => p.url === manifest.target && p.faqCount > 0 && typeof extracted === 'string' && p.faqQuestionsInBody?.filter(q => normalized(extracted).includes(normalized(q.question))).length === 0), 'Compare the saved FAQ source/JSON-LD with the readability extractor output and the actual accordion DOM. Do not add duplicate schema or fabricate answers just to satisfy an extractor.', 'Questions and answers are available in meaningful HTML and usable in a browser/accessibility tree. Compare a second extractor before changing working content.', { confidence: 'extractor omission confirmed; cause and citation impact untested', owner: 'Content / front-end' });

  const home = pages.find(p => cleanUrl(p.finalUrl || p.url) === cleanUrl(manifest.target)) || pages.find(p => p.url === manifest.target);
  const aux = name => evidence.find(e => e.label === name);
  const verdicts = [];
  const rawFindings = [];
  for (const [source, result] of Object.entries(tools)) for (const finding of result?.findings || []) rawFindings.push({ source, ...finding });
  const groups = new Map();
  for (const finding of rawFindings) {
    const key = [finding.source, finding.rule || finding.id, finding.file || '', finding.message || ''].join('|');
    if (groups.has(key)) { groups.get(key).occurrences++; continue; }
    const record = { ...finding, occurrences: 1, disposition: 'unverified', reason: 'Raw tool observation; no deterministic verifier for this rule yet.' };
    const rule = finding.rule || finding.id || '';
    const page = finding.file ? pages.find(p => cleanUrl(p.url) === cleanUrl(finding.file)) : home;
    const suppress = reason => Object.assign(record, { disposition: 'suppressed', reason });
    const confirm = reason => Object.assign(record, { disposition: 'confirmed', reason });
    if (/missing-robots/.test(rule) && aux('robots-txt')?.status === 200) suppress('robots.txt independently returned 200; inspect the actual policy rather than URL-mode local-file heuristics.');
    else if (/missing-llms/.test(rule) && aux('llms-txt')?.status === 200) suppress('llms.txt independently returned 200.');
    else if (rule === 'schema-invalid' && /Missing @type/.test(finding.message) && page?.schemaTypes?.length && page.parseErrors?.length === 0) suppress('Typed JSON-LD graph nodes parse successfully; absence of @type on an @graph wrapper does not invalidate the entire document.');
    else if (/missing-(?:organization|structured-data)/.test(rule) && page?.schemaTypes?.includes('Organization')) suppress('Organization exists in the parsed JSON-LD graph.');
    else if ((/no-faq|missing-faq/.test(rule)) && page?.schemaTypes?.includes('FAQPage')) suppress('FAQPage exists in the graph/type array. Content/rendering correctness is a separate check.');
    else if (/missing-date-modified/.test(rule) && page?.dateModified?.length) suppress('dateModified is present in a nested JSON-LD node.');
    else if (/no-x-content-type/.test(rule) && page?.headers?.['x-content-type-options']) suppress('X-Content-Type-Options is set as an HTTP header.');
    else if (/no-referrer/.test(rule) && page?.headers?.['referrer-policy']) suppress('Referrer-Policy is set as an HTTP header.');
    else if (/no-permissions/.test(rule) && page?.headers?.['permissions-policy']) suppress('Permissions-Policy is set as an HTTP header.');
    else if (/no-x-frame/.test(rule) && page?.headers?.['x-frame-options']) suppress('X-Frame-Options is set as an HTTP header.');
    else if (rule === 'has-noindex' && page && !sitemapUrls.includes(cleanUrl(page.url))) Object.assign(record, { disposition: 'review-intent', reason: 'Noindex outside the sitemap may be intentional; do not promote it to a critical indexing defect.' });
    else if (rule === 'no-manifest' || /speakable|people-also-ask|no-comparison-tables|missing-content-schema/.test(rule)) Object.assign(record, { disposition: 'optional-context-dependent', reason: 'Not a universal AI-discovery requirement; assess the actual page purpose.' });
    else if (['duplicate-title','duplicate-meta-description','canonical-conflict'].includes(rule)) {
      const peers = rawFindings.filter(f => f.source === finding.source && f.rule === rule && f.message === finding.message);
      const urls = dedup(peers.map(f => f.file).filter(Boolean));
      if (urls.length === 1 && peers.length > 1) suppress('Duplicate records identify the exact same URL, not distinct competing pages.');
    }
    else if (rule === 'missing-main-landmark' && page?.main === 0 && page?.roleMain === 0) confirm('No main element or main role in the independently fetched page.');
    else if (rule === 'missing-og-image' && page && !page.ogImage && successfulHtml(page)) confirm('No og:image in the independently fetched HTML; utility-page priority still depends on indexing intent.');
    else if (rule === 'missing-h1' && page?.h1?.length === 0) confirm('No H1 in source HTML; rendered behavior may differ.');
    if (finding.file?.includes('+x.j.url+')) {
      const parentUrl = finding.file.slice(0, finding.file.indexOf('+x.j.url+'));
      const parent = pages.find(p => cleanUrl(p.url) === cleanUrl(parentUrl));
      if (parent?.scriptContainsMalformedPattern && parent.malformedAnchorUrls?.length === 0) suppress('The literal occurs in JavaScript, not an actual anchor on its parent page. Treat its derived 404/metadata failures as crawler parsing noise.');
    }
    groups.set(key, record);
  }
  verdicts.push(...groups.values());
  const scanJobs = (manifest.jobs || []).filter(j => !j.phase || j.phase === 'scan');
  const failedJobs = scanJobs.filter(j => j.exitCode !== 0 || j.validJson === false || j.error || j.timedOut);
  const homepage = evidence.find(e => e.label === 'homepage');
  const challenged = homepage && (homepage.status === 403 || homepage.status === 429 || (homepage.page?.title && /just a moment|attention required|access denied/i.test(homepage.page.title)));
  const verificationFailed = (manifest.jobs || []).some(j => j.phase === 'verification' && j.exitCode !== 0);
  const coverage = { sitemapUrls: sitemapUrls.length, sitemapVerified: sitemapPages.length, sitemapSuccessful: sitemapPages.filter(successfulHtml).length, sitemapNoindex: sitemapPages.filter(noindex).length, verifiedRequests: observed.length, uniqueDestinations: pages.length, htmlPages: pages.filter(html).length, indexableHtmlPages: indexable.length, failedFetches: pages.filter(p => p.error || p.status >= 400).map(p => ({ url: p.url, status: p.status, error: p.error })), scanJobs: scanJobs.length, successfulJobs: scanJobs.length - failedJobs.length, failedJobs: failedJobs.map(j => j.name), homepageChallengeSuspected: !!challenged, verificationAvailable: observed.length > 0, verificationFailed };
  return { target: manifest.target, coverage, tasks, verdicts, rawFindingCount: rawFindings.length, pages, sitemapUrls, status: failedJobs.length || !observed.length || challenged || verificationFailed || pages.some(p => p.error) || sitemapPages.length < sitemapUrls.length ? 'partial' : 'complete-for-declared-scope' };
}

export function generateReport(dir, { publish = true } = {}) {
  const begun = performance.now();
  const read = (name, fallback) => { try { return JSON.parse(fs.readFileSync(path.join(dir,name),'utf8')); } catch { return fallback; } };
  const manifest = read('manifest.json', {});
  const tools = {};
  for (const job of manifest.jobs || []) if (!job.phase || job.phase === 'scan') tools[job.name] = read(job.name + '.json', null);
  const verification = read('verification.json', {});
  const evidence = read('direct-evidence.json', []);
  const result = analyze({ manifest, tools, verification, evidence });
  result.insights = buildInsights({ dir,result,tools,manifest,evidence });
  result.tasks.push(...result.insights.suggestions);
  result.tasks.sort((a,b)=>a.priority.localeCompare(b.priority));
  enrichTasks(result.tasks,result.pages);
  result.generatedAt = new Date().toISOString();
  result.generator = { version: 2, llmCalls: 0, method: 'fixed rules over saved tool output and independently fetched evidence; full source diagnostics and contradiction review' };
  result.timings = { scansMs: manifest.scansMs ?? manifest.totalMs, verificationMs: manifest.verificationMs ?? verification.elapsedMs, commandWallMs: manifest.pipelineWallMs ?? null };
  const lines = [marker, `# ${md(result.target)}: Unified Audit`, '', `Generated: ${result.generatedAt}`, `Status: **${result.status}**. Report generation uses **zero LLM calls**.`, '', '## Coverage', '', `- Scanner jobs: ${result.coverage.successfulJobs}/${result.coverage.scanJobs} successful. Failed: ${result.coverage.failedJobs.join(', ') || 'none'}.`, `- Declared sitemap URLs: ${result.coverage.sitemapUrls}; independently checked: ${result.coverage.sitemapVerified}; successful HTML: ${result.coverage.sitemapSuccessful}; noindex: ${result.coverage.sitemapNoindex}.`, `- Verification fetches: ${result.coverage.verifiedRequests}; unique final destinations: ${result.coverage.uniqueDestinations}.`, `- Scans: ${((result.timings.scansMs || 0)/1000).toFixed(1)} seconds. Verification: ${((result.timings.verificationMs || 0)/1000).toFixed(1)} seconds. Final end-to-end duration is recorded in manifest.json and printed by the command.`, '', '## Priority Tasks', '', '| ID | Priority | Task | Affected URLs |', '| --- | --- | --- | --- |', ...result.tasks.map(t => `| ${t.id} | ${t.priority} | ${md(t.title)} | ${t.affectedUrls.length} |`), ...(result.tasks.length ? [] : ['No tasks were confirmed by the implemented verification rules. This is not proof of an issue-free website.']), '', '## Scanner Results', '', '| Job | Exit | Seconds | Raw score |', '| --- | --- | --- | --- |'];
  for (const job of (manifest.jobs || []).filter(j => !j.phase || j.phase === 'scan')) {
    const tool = tools[job.name];
    const score = tool?.overallScore ?? tool?.score ?? (tool?.scores ? JSON.stringify(tool.scores) : 'not a scoring output');
    lines.push(`| ${md(job.name)} | ${job.exitCode ?? 'failed'}${job.timedOut ? ' timeout' : ''} | ${((job.elapsedMs || 0)/1000).toFixed(2)} | ${md(score)} |`);
  }
  lines.push('', 'Scores are incompatible heuristics, not AI visibility measurements. No averaging or citation-lift promises are made.', '', '## Assessment', '', result.insights.primaryFocus, '', ...result.insights.overview.flatMap(p=>[p,'']));
  for(const section of result.insights.sections){
    lines.push('',`## ${section.title}`,'',...section.summary.flatMap(p=>[p,'']));
    for(const table of section.tables)lines.push('| '+table.headers.map(md).join(' | ')+' |','| '+table.headers.map(()=> '---').join(' | ')+' |',...table.rows.map(row=>'| '+row.map(md).join(' | ')+' |'),'');
  }
  lines.push('', '## Implementation Backlog');
  for (const task of result.tasks) lines.push('', `### ${task.id}: ${task.title}`, '', `Priority: ${task.priority}. Confidence: ${task.confidence}. Owner: ${task.owner}. Effort: ${task.effort}.`, '', '**Why this matters:** '+task.impact, '', '**Observed evidence:**',...task.observations.map(o=>'- '+o),'', '**Implementation:**',...task.implementationSteps.map((s,i)=>(i+1)+'. '+s), '', '**Acceptance:** ' + task.acceptance, '', '**Affected URLs:**', ...task.affectedUrls.map(u => '- ' + u), '', '**Evidence:**', ...task.evidence.map(e => `- ${e.path}${e.source ? '; ' + e.source : ''}: ${e.url}`));
  lines.push('', '## Page Matrix', '', '| URL | HTTP | Index directive | Main | H1 | OG image | Schema types |', '| --- | --- | --- | --- | --- | --- | --- |');
  for (const page of result.pages) lines.push(`| ${md(page.url)} | ${page.status || page.error || 'unknown'} | ${noindex(page) ? 'noindex' : successfulHtml(page) ? 'no noindex observed' : 'not assessed'} | ${page.main ?? '-'} | ${page.h1?.length ?? '-'} | ${page.ogImage ? 'yes' : '-'} | ${md(page.schemaTypes?.join(', ') || '-')} |`);
  lines.push('', '## Normalized Scanner Findings', '', `${result.rawFindingCount} raw findings before exact duplicate grouping. Raw observations are scanner claims, not automatically accepted facts. Independent task rules above can identify issues missed by the scanners.`, '', '| Source / Rule | URL | Raw observation | Disposition | Reason |', '| --- | --- | --- | --- | --- |');
  for (const v of result.verdicts) lines.push(`| ${md(v.source)} / ${md(v.rule || v.id)} (${v.occurrences}) | ${md(v.file || result.target)} | ${md(v.message)} | ${v.disposition} | ${md(v.reason)} |`);
  lines.push('', '## Limits and Unchecked Work', '', '- This is the previously usable six-repository deterministic suite, not all installed applications or every possible check.', '- No real AI-provider answer/citation queries, credentialed analytics, browser rendering, field Core Web Vitals, form submission or legal/financial accuracy review.', '- A fetch error, challenge or timeout is inconclusive, never evidence of a missing website feature.', '- JSON-LD graph parsing does not establish full vocabulary validity or consistency with visible content.', '- Browser-like user agents are not browser rendering or verified AI-crawler IPs.', '- Optional endpoints (llms-full.txt, /ai/*.json, .well-known/ai.txt), duplicate explicit bot groups and web manifests are not treated as universal requirements.', '- Missing image attributes and large source assets are profiling opportunities, not measured layout or performance failures.', '- Rules without a deterministic verifier stay unverified. Language-sensitive answerability/readability scores are not converted into mandatory copy changes.', '- Child-sitemap discovery is capped at ten children and one level. Verification is capped at 60 URLs; the scanner crawl requests at most 50 page records. Declared counts do not imply unlimited coverage.', '', '## Evidence', '', '- manifest.json: commands, tool revisions, exits, phases and wall-clock timings.', '- tasks.json: actionable task objects and acceptance criteria.', '- report.json: coverage, verdicts and observations used by this generator.', '- direct-evidence.json, verification.json, verification/*.body: independently collected evidence.', '- Per-tool JSON/text/stderr files: unchanged raw output.', '', 'Generated by audit-report.mjs, without an LLM.');
  const report = lines.join('\n') + '\n';
  const reportPath = path.join(dir, 'REPORT.md');
  if (fs.existsSync(reportPath) && !fs.readFileSync(reportPath,'utf8').startsWith(marker)) {
    const backup = path.join(dir, 'REPORT.manual.md');
    if (!fs.existsSync(backup)) fs.copyFileSync(reportPath, backup);
  }
  fs.writeFileSync(reportPath, report);
  fs.writeFileSync(path.join(dir,'tasks.json'), JSON.stringify(result.tasks,null,2) + '\n');
  result.reportGenerationMs = Math.round(performance.now() - begun);
  fs.writeFileSync(path.join(dir,'report.json'), JSON.stringify(result,null,2) + '\n');
  fs.writeFileSync(path.join(dir,'report.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Domain Audit</title><style>body{font:15px/1.55 system-ui;max-width:1100px;margin:40px auto;padding:0 20px}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style><pre>${escapeHtml(report)}</pre></html>`);
  let stable;
  if (publish && result.target) {
    const name = new URL(result.target).hostname.replace(/[^a-z0-9.-]/gi,'_');
    const reports = path.join(workspace,'reports');
    fs.mkdirSync(reports,{recursive:true});
    for (const [src,suffix] of [['REPORT.md','.md'],['report.html','.html'],['report.json','.json'],['tasks.json','.tasks.json']]) fs.copyFileSync(path.join(dir,src),path.join(reports,name+suffix));
    stable = path.join(reports,name+'.md');
    fs.writeFileSync(path.join(reports,name+'.latest.json'), JSON.stringify({ run:dir,report:stable,generatedAt:result.generatedAt },null,2));
  }
  return { report:reportPath, stable, tasks:result.tasks.length, status:result.status, reportGenerationMs:result.reportGenerationMs };
}
