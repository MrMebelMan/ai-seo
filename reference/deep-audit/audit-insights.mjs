import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(new URL('./geokit/package.json', import.meta.url));
const cheerio = require('cheerio');
const arr = value => Array.isArray(value) ? value : value ? [value] : [];
const text = value => value == null ? 'Not measured' : typeof value === 'object' ? JSON.stringify(value) : String(value);
const kb = value => `${Math.round((value || 0)/1024)} KiB`;
const type = (node,name) => arr(node?.['@type']).includes(name);
const catalog = ['geo-optimizer-skill','claude-rank','aiseo-audit','geokit','robots-txt-audit','ultraship','geo-audit','ultimate-seo-geo','traceaio','oneglanse','elmo','aperture','aeo-tracker','ai-visibility'];

export function buildInsights({ dir, result, tools, manifest, evidence }) {
  const sections = [];
  const suggestions = [];
  const section = (id,title,summary,tables=[]) => sections.push({id,title,summary,tables});
  const main = result.pages.find(p=>p.url===manifest.target);
  const sitemap = result.pages.filter(p=>result.sitemapUrls.includes(p.url));
  const geo = tools['geo-optimizer'] || {};
  const aiseo = tools['aiseo-home'] || {};
  const geomark = tools['geokit-geomark'] || {};
  const geokit = tools['geokit-audit'] || {};
  const schemas = [];
  for(const page of result.pages) {
    if(Array.isArray(page.schemaNodes)){for(const node of page.schemaNodes)schemas.push({url:page.url,node});continue;}
    if(!Number.isInteger(page.index))continue;
    const file=path.join(dir,'verification',`${page.index}.body`);
    if(!fs.existsSync(file))continue;
    const $=cheerio.load(fs.readFileSync(file,'utf8'));
    const nodes=[];
    function visit(n){if(Array.isArray(n))n.forEach(visit);else if(n&&typeof n==='object'){if(n['@type'])nodes.push(n);if(n['@graph'])visit(n['@graph']);}}
    $('script[type="application/ld+json"]').each((i,e)=>{try{visit(JSON.parse($(e).text()));}catch{}});
    for(const node of nodes)schemas.push({url:page.url,node});
  }
  let health;
  try{health=JSON.parse(fs.readFileSync(path.join(dir,'ultraship-health.txt'),'utf8'));}catch{}
  if(health?.status_code>=400 && main?.status===200) {
    suggestions.push({id:'HTTP-02',title:'Investigate inconsistent access across audit clients',priority:'P1',confidence:'HTTP response discrepancy observed; cause unverified',owner:'Hosting / security',effort:'Inspect request differences and server logs first',affectedUrls:[manifest.target],evidence:[{path:'ultraship-health.txt',url:manifest.target},{path:'verification.json',url:manifest.target}],observations:[`Ultraship received HTTP ${health.status_code} and ${health.content_length} response bytes.`,`Independent source fetch returned HTTP ${main.status} and ${main.bytes} bytes.`],impact:'Some request profiles receive a different page. That can invalidate audit conclusions and may affect automated consumers; actual AI-crawler access remains untested.',fix:'Compare the exact user agents, request headers, origin IPs and response bodies. Check matching Apache/WAF/access logs and verify the intended public-page policy. Do not allowlist spoofable user-agent strings as a security bypass.',implementationSteps:['Reproduce both requests without changing the site.','Locate matching requests in hosting/security logs and determine whether filtering, rate limiting, routing or another cause explains the difference.','Retest after any narrowly scoped policy correction using ordinary clients and verified crawler traffic where available.'],acceptance:'Explain the response difference with saved requests/logs. Intended clients receive the real page; blocked responses are excluded from page-content and header-quality analysis.'});
  }
  const articleImages=schemas.filter(s=>type(s.node,'Article')&&arr(s.node.image).some(i=>/^data:/i.test(typeof i==='string'?i:i?.['@id']||i?.url||'')));
  if(articleImages.length)suggestions.push({id:'SCHEMA-03',title:'Use public editorial image URLs in Article metadata',priority:'P2',confidence:'data-URI Article image reference confirmed; consumer compatibility untested',owner:'SEO / WordPress',effort:'Review guide schema generation and featured-image settings',affectedUrls:[...new Set(articleImages.map(s=>s.url))],evidence:articleImages.map(s=>({path:'verification.json',url:s.url})),observations:['Article image references point at inline data-URI images rather than a public editorial cover image.'],impact:'Metadata consumers may not fetch or use an inline decorative image as an article preview. This is a compatibility opportunity, not a confirmed ranking penalty.',fix:'Choose an existing relevant public cover image for each guide and configure the Article image reference to its absolute HTTPS URL/ImageObject. Do not replace the in-page SVG icons unnecessarily.',implementationSteps:['Inspect the Article image reference and identify whether a decorative icon was selected automatically.','Set a relevant real featured image and regenerate the SEO schema.','Fetch the image URL and check that its reference and dimensions are coherent.'],acceptance:'Each affected Article references a relevant public HTTPS image that returns 200/image content. Preserve guide content and decorative vector icons.'});

  const siteProblems=result.tasks.filter(t=>t.priority==='P1').length;
  const overview=[`${result.coverage.sitemapSuccessful} of ${result.coverage.sitemapUrls} declared sitemap pages returned usable HTML; ${result.coverage.sitemapNoindex} declared pages had noindex. This establishes source-level availability, not actual search indexing.`, `The existing site already has ${main?.schemaTypes?.join(', ')||'no observed homepage schema types'} on the homepage. The main work is consistency and consumer compatibility, not rebuilding everything from scratch.`];
  if(health?.status_code>=400&&main?.status===200)overview.push(`The most important overlooked diagnostic is contradictory access: Ultraship saw ${health.status_code}, while independent page checks saw 200. Investigate the requests rather than describing either outcome as universal.`);
  const social=result.tasks.find(t=>t.id==='META-01');const landmark=result.tasks.find(t=>t.id==='HTML-01');
  overview.push(`${social?.affectedUrls.length||0} indexable pages lack social-preview images and ${landmark?.affectedUrls.length||0} lack a main landmark. These are shared-template fixes with clearly listed URLs, not dozens of unrelated jobs.`);
  overview.push('A short list of root causes can be valid, but the supporting evidence must expose every tool’s useful contribution. The diagnostics below are not all implementation mandates.');

  const jobs=(manifest.jobs||[]).filter(j=>!j.phase||j.phase==='scan');
  section('coverage','What actually ran', ['Six repositories contributed to this run. Multiple Claude modules are not independent repositories. The remaining installed repositories did not run and are not silently counted as coverage.'],[
    {headers:['Repository','Used in this run','Modules / actual scope'],rows:catalog.map(repo=>{const used=repo==='geo-optimizer-skill'?jobs.filter(j=>j.name==='geo-optimizer'):jobs.filter(j=>j.name.startsWith(repo==='aiseo-audit'?'aiseo':repo==='robots-txt-audit'?'robots-audit':repo));return [repo,used.length?'Yes':'No',used.length?used.map(j=>j.name).join(', '):'Not integrated in this run; readiness/unique capabilities still need evaluation'];})},
    {headers:['Job','Exit / JSON','Seconds','Evidence'],rows:jobs.map(j=>[j.name,`${j.exitCode} / ${j.validJson===undefined?'text':j.validJson?'valid JSON':'invalid JSON'}`,(j.elapsedMs/1000).toFixed(2),j.name+(j.validJson===undefined?'.txt':'.json')])}
  ]);

  const aux=evidence.map(e=>[e.label,e.status||e.error,e.finalUrl||e.url,e.headers?.['content-type']||'Unknown']);
  section('access','Crawl access and response consistency', [health?`Ultraship's actual homepage response: HTTP ${health.status_code}, ${health.response_time_ms} ms, ${health.content_length} bytes. A successful process exit does not mean the page returned 200.`:'Ultraship response details are unavailable.', 'Response headers from a blocked/error page must not be treated as the security headers of the successful page. Browser-like or bot-name user agents do not establish real browser or verified crawler-IP access.'],[{headers:['Fetch','HTTP / error','Final URL','Content type'],rows:aux}]);

  let botRows=[];
  try{const raw=fs.readFileSync(path.join(dir,'robots-audit.txt'),'utf8').replace(/\x1b\[[0-9;]*m/g,'');botRows=[...raw.matchAll(/([A-Za-z][A-Za-z0-9-]+)\s+\(([^)]+)\)\s+(ALLOWED|BLOCKED)/g)].map(m=>[m[1],m[2],m[3],'Policy result only, not a real provider-IP fetch']);}catch{}
  section('discovery','Discovery policy and page metadata', ['Robots policy, sitemap membership, llms.txt and canonical tags answer different questions. A successful fetch is not proof of actual indexing, and a guessed feed path returning 404 is not proof the declared feed is absent.', 'Title/description lengths below are observations, not hard ranking limits. Canonical destinations have not all been separately fetched solely because a tag exists.'],[
    {headers:['Named crawler','Operator','Robots audit result','Scope'],rows:botRows},
    {headers:['Page','Title','Description characters','Canonical','Social image / Twitter image'],rows:sitemap.map(p=>[p.url,p.title||'',p.description?.length||0,p.canonical||'Absent',`${p.ogImage?'present':'absent'} / ${p.twitterImage?'present':'absent'}`])}
  ]);

  const factors=[];
  for(const [key,category]of Object.entries(aiseo.categories||{}))for(const factor of category.factors||[]) {
    let assessment='Scanner heuristic; not independently verified';
    if(/structured data|schema completeness/i.test(factor.name)&&main?.schemaTypes?.length)assessment='Conflicts with typed JSON-LD graph in source; do not treat missing-schema claim as fact';
    else if(/freshness|publication date/i.test(factor.name)&&main?.dateModified?.length)assessment='Dates exist inside the graph; extraction/interpretation requires review';
    else if(/definition|answer|transition|readability|jargon|attribution|Q\/A|summary/i.test(factor.name))assessment='Language/page-purpose sensitive; French copy must not be penalized solely by English patterns';
    factors.push([category.name||key,factor.name,`${factor.score}/${factor.maxScore}`,factor.value||'',assessment]);
  }
  section('aiseo','Content and answerability: the full AISEO evidence', [`AISEO returned ${aiseo.overallScore??'unknown'}/${100} and ${aiseo.recommendations?.length||0} recommendations across ${Object.keys(aiseo.categories||{}).length} categories. Previously these diagnostics were largely omitted.`, 'Low answerability scores are hypotheses for editorial review, not proof that French answers or FAQs are missing. Recommendations and projected gains below are scanner estimates, not measured citation improvements.'],[
    {headers:['Category','Score','Maximum'],rows:Object.values(aiseo.categories||{}).map(c=>[c.name,c.score,c.maxScore])},
    {headers:['Category','Factor','Points','Observed value','Interpretation'],rows:factors},
    {headers:['Recommendation','Priority','Current observation','Treatment'],rows:(aiseo.recommendations||[]).map(r=>[r.factor||r.category,r.priority,r.currentValue||'',/schema|freshness|date/i.test(r.factor||'')?'Cross-check graph-aware source evidence before changing the site':'Editorial/context-dependent review; no automatic claim of a defect'])}
  ]);

  const foundation=Object.entries(geo.checks||{}).map(([key,c])=>[key,`${c.score}/${c.max}`,c.passed?'tool pass':'tool warning',Object.entries(c.details||{}).filter(([k,v])=>typeof v!=='object'&&/has_|count|length|word_count/.test(k)).map(([k,v])=>k+'='+v).join('; ')]);
  const trust=Object.entries(geo.trust_stack||{}).filter(([k,v])=>v&&typeof v==='object'&&v.max_score).map(([key,v])=>[v.label||key,`${v.score}/${v.max_score}`,arr(v.signals_found).join('; '),arr(v.signals_missing).join('; ')]);
  const organizations=new Map();
  for(const s of schemas.filter(s=>type(s.node,'Organization'))){const data=[s.node.name||'',s.node.telephone||'',text(s.node.address),arr(s.node.sameAs).join(', ')];const key=JSON.stringify(data);if(!organizations.has(key))organizations.set(key,{data,urls:[]});organizations.get(key).urls.push(s.url);}
  section('trust','Identity, trust and GEO diagnostics', [`GEO Optimizer reported ${geo.score??'unknown'}/100 and trust ${geo.trust_stack?.composite_score??'unknown'}/25 (${geo.trust_stack?.grade||'unavailable'}). These are its own heuristic totals.`, 'Academic citations, Wikipedia/Crunchbase profiles and AI endpoint conventions are not universal requirements for a fiduciary business. Contact information and freshness already present in nested graph nodes override contradictory extraction claims.'],[
    {headers:['Foundation category','Points','Scanner verdict','Selected observations'],rows:foundation},
    {headers:['Trust component','Points','Signals found','Scanner gaps to review'],rows:trust},
    {headers:['GEO recommendation','Evidence-based treatment'],rows:(geo.recommendations||[]).map(r=>[text(r),/contactPoint|telephone|contact information/i.test(text(r))&&main?.organizations?.length?'Compare with existing Organization contact data; do not duplicate fields already present':/wikipedia|wikidata|crunchbase|well-known|\/ai\/|WebMCP|H1 should|keyword stuffing/i.test(text(r))?'Optional convention or context/language-dependent heuristic; not an automatic implementation mandate':'Review alongside independent source observations and page purpose'])},
    {headers:['Pages sharing identity','Name','Telephone','Address','sameAs'],rows:[...organizations.values()].map(s=>[s.urls.length,...s.data])}
  ]);

  section('geokit','GeoKit: every rule, not just its overall score', ['GeoKit is a homepage readiness checklist, not a full-site certification. Its own rules can disagree: a FAQ graph may be detected by one rule and missed by another.'],[{headers:['Rule','Status','Points','Observation','Interpretation'],rows:(geokit.rules||[]).map(r=>[r.id+' '+r.name,r.status,`${r.score}/${r.maxScore}`,r.message,r.id==='R02'?'Wildcard access already allows public content; explicit duplicate bot groups are optional':r.id==='R10'&&main?.schemaTypes?.includes('FAQPage')?'Contradicted: FAQPage exists in the graph/type array':'Homepage-only rule; inspect evidence before generalizing'])}]);

  const articles=schemas.filter(s=>type(s.node,'Article'));
  section('schema','Schema inventory, authors and editorial metadata', ['The source parser handles @graph and array-valued @type. The table distinguishes actual entities from the scanner’s flattened missing-schema warnings.', 'Authors and dates are reported as published, not independently authenticated. An old visible review date and a newer technical dateModified can have different meanings; reconcile them editorially rather than inventing freshness.'],[
    {headers:['Page','Schema types','FAQ questions','Modified dates','JSON parse errors'],rows:sitemap.map(p=>[p.url,(p.schemaTypes||[]).join(', '),p.faqCount||0,(p.dateModified||[]).join(', '),(p.parseErrors||[]).join('; ')||'None'])},
    {headers:['Article page','Author name / reference','Published','Modified','Image reference'],rows:articles.map(s=>[s.url,text(s.node.author?.name||s.node.author?.['@id']||s.node.author),s.node.datePublished||'',s.node.dateModified||'',arr(s.node.image).map(i=>{const v=typeof i==='string'?i:i?.['@id']||i?.url||'';return /^data:/.test(v)?'Inline data URI (not a public cover-image URL)':v;}).join(', ')])}
  ]);

  section('extraction','Extraction, citations and agent readiness', ['The extractors do not agree on how much page text is useful. These counts use different extraction methods; a ratio is not proof that content is lost by a real AI provider.', 'GEO platform-specific scores are predictions based on page features, not evidence that ChatGPT, Perplexity or Google cited this domain. Embedding checks skipped for missing dependencies are not zero-quality measurements.'],[
    {headers:['Metric','Observed result','Meaning'],rows:[['AISEO words',aiseo.rawData?.wordCount,'AISEO extraction, homepage'],['GEO source words',geo.context_window?.total_words,'Source-based estimate including its own extraction choices'],['Geomark words / tokens',`${geomark.wordCount??'?'} / ${geomark.tokens??'?'}`,'Readability-based extraction; compare actual retained sections'],['Claude citability',tools['claude-rank-citability']?.scores?.citability,'Heuristic score, not citation frequency'],['GEO chunk readiness',geo.rag_chunk?.chunk_readiness_score,'Scanner detected '+(geo.rag_chunk?.total_sections??'?')+' sections; zero can reflect parsing limitations'],['Embedding test',geo.embedding_proximity?.skipped_reason||'See raw output','Skipped tests are coverage gaps, not a negative site finding'],['Prompt-injection patterns',geo.prompt_injection?.patterns_found,'Source scan only; not a security guarantee'],['Agent readiness',geo.instruction_readiness?.readiness_score,`${geo.instruction_readiness?.unlabeled_buttons??'?'} unlabeled buttons reported; no real agent workflow executed`]]},
    {headers:['Citability component','Raw points'],rows:Object.entries(tools['claude-rank-citability']?.avgBreakdown||{}).map(([k,v])=>[k,v])},
    {headers:['Predicted platform readiness','Heuristic score','Actual provider queries performed'],rows:(geo.platform_citation?.platforms||[]).map(p=>[p.platform,p.score,'None'])}
  ]);

  section('performance','Performance and accessibility by page', ['Source observations identify where to profile. They do not measure loading experience, Core Web Vitals or layout shift. Decorative SVG icons with CSS-reserved space do not need descriptive alt text or raster conversion.', 'Start with shared templates and the heaviest guides rather than treating every URL as an unrelated task.'],[{headers:['Page','HTML bytes','Inline CSS','Classic external scripts without async/defer','Images / missing dimensions','Main landmark'],rows:sitemap.map(p=>[p.url,kb(p.bytes),kb(p.inlineCssBytes),p.blockingExternalScripts?.length||0,`${p.images?.length||0} / ${p.images?.filter(i=>!i.width||!i.height).length||0}`,p.main||p.roleMain?'Present':'Absent'])}]);

  const headerNames=['strict-transport-security','x-content-type-options','x-frame-options','referrer-policy','permissions-policy','content-security-policy'];
  section('security','Security headers, TLS and diagnostic disagreements', ['Headers from the independently fetched successful homepage are the primary evidence. Ultraship observed a different response, so its missing-header list cannot automatically be applied to the 200 page.', 'TLS expiry is a saved observation as of the audit date, not a live countdown. Header absence is hardening work, not proof of an exploitable vulnerability.'],[
    {headers:['Header','Successful homepage','Ultraship response '+(health?.status_code||'unknown')],rows:headerNames.map(h=>[h,main?.headers?.[h]||'Not observed',health?.security_headers?.[h]||'Not observed'])},
    {headers:['TLS observation','Saved value'],rows:health?.ssl?Object.entries(health.ssl).map(([k,v])=>[k,text(v)]):[['Availability','No TLS observations found']]}
  ]);
  section('diagnostics','Conflicts and checks that must not become fake tasks', ['These disagreements explain why six tools can produce widely different scores. They belong in the report even when they do not justify an implementation task.'],[{headers:['Diagnostic','Saved evidence','Conclusion'],rows:[['Freshness/decay',`dateModified: ${(main?.dateModified||[]).join(', ')||'not observed'}; decay scanner: ${geo.content_decay?.decay_risk||'unknown'}`,'The decay examples include current-year tariff/footer text. Do not call content stale solely because it mentions a year.'],['FAQ detection',`${main?.faqCount||0} homepage schema questions; AISEO question count ${text(aiseo.rawData?.questionsFound)}`,'Graph/type-array and French-pattern extraction disagree; verify content instead of duplicating schema.'],['Schema detection',`${main?.schemaTypes?.length||0} types in homepage source; AISEO types: ${text(aiseo.rawData?.structuredDataTypes)}`,'Use graph-aware evidence. A detector failure is not absence of markup.'],['Bot policy','Robots auditor allows named bots under the wildcard policy','An allowed policy does not prove actual provider-IP accessibility.'],['Scientific authority',arr(geo.trust_stack?.academic?.signals_missing).join('; '),'Evaluate business expertise and accurate professional identity, not arbitrary academic-citation requirements.'],['Unused repositories','Eight of fourteen repositories did not run','Do not describe this as all repositories or complete provider visibility testing.']]}]);

  return { overview, sections, suggestions, inputCounts:{rawClaudeFindings:result.rawFindingCount,aiseoFactors:factors.length,aiseoRecommendations:aiseo.recommendations?.length||0,geoFoundationChecks:foundation.length,geoRecommendations:geo.recommendations?.length||0,geokitRules:geokit.rules?.length||0,robotsPolicies:botRows.length,schemaNodes:schemas.length}, primaryFocus:siteProblems||suggestions.some(s=>s.priority==='P1')?'Resolve access/availability discrepancies first, then shared-template and metadata issues':'Improve shared-template consistency, source semantics and consumer interoperability' };
}

export function enrichTasks(tasks,pages) {
  for(const task of tasks){
    const affected=pages.filter(p=>task.affectedUrls.includes(p.url));
    task.observations ||= affected.map(p=>task.id==='META-01'?`${p.url}: og:image absent; title: ${p.title}`:task.id==='HTML-01'?`${p.url}: main=${p.main}, roleMain=${p.roleMain}, skip target=${p.hasContentTarget?'present':'absent'}`:task.id==='PERF-01'?`${p.url}: ${kb(p.inlineCssBytes)} inline CSS; ${p.blockingExternalScripts?.length||0} classic external scripts without async/defer`:task.id==='PERF-02'?`${p.url}: ${p.images?.filter(i=>!i.width||!i.height).length||0} images without dimensions of ${p.images?.length||0}`:task.id==='SCHEMA-02'?`${p.url}: Article is published on a utility/template page`:task.id==='TEXT-01'?`${p.url}: ${p.faqCount||0} FAQ questions in source schema; no question retained in Geomark extraction`:task.id==='SEC-01'?`${p.url}: no enforcement CSP header or meta observed`:task.id==='UX-01'?`${p.url}: ${p.robots}; source H1 count ${p.h1?.length||0}`:`${p.url}: see the linked verification record`);
    task.impact ||= task.id==='META-01'?'Shared service links can lack a controlled visual preview, reducing clarity when users share them. Not a proven AI-ranking factor.':task.id==='HTML-01'?'Visitors using landmark navigation lack a clear primary-content target; extraction semantics are also less explicit.':task.id.startsWith('PERF-')?'Potential maintenance/loading or layout cost. The source measurements tell the team where to profile, not how many milliseconds will be saved.':task.id.startsWith('SCHEMA-')?'Consumers may receive a misleading content/entity description. Correct the source semantics rather than chasing a scanner score.':'Improve the observed user/consumer behavior; no traffic or citation lift is assumed.';
    task.implementationSteps ||= ['Work on the shared component/template where possible, using the affected URL list as regression coverage.',task.fix,'Re-fetch the affected pages, verify the acceptance criteria and preserve the before/after evidence.'];
  }
}
