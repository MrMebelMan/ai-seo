import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { analyze, generateReport, workspace } from './audit-report.mjs';
import { buildInsights } from './audit-insights.mjs';
import vm from 'node:vm';

const target = 'https://example.com/';
const page = (extra = {}) => ({ url:target, finalUrl:target, index:0, status:200, headers:{ 'content-type':'text/html', 'content-security-policy':"default-src 'self'" }, title:'Example', h1:['Example'], main:1, roleMain:0, description:'Example description', canonical:target, ogImage:target+'image.png', images:[], schemaTypes:[], parseErrors:[], ...extra });
const fixture = (extra = {}) => ({ manifest:{target,jobs:[{name:'test',exitCode:0,validJson:true}]}, evidence:[{label:'homepage',status:200,page:{title:'Example'}},{sitemap:{type:'urlset',locations:[target]}}], verification:{pages:[page()]}, tools:{}, ...extra });
test('confirmed template issues become grouped tasks', () => {
  const r=analyze(fixture({verification:{pages:[page({main:0,ogImage:''})]}}));
  assert.deepEqual(r.tasks.map(t=>t.id), ['META-01','HTML-01']);
  assert.equal(r.coverage.sitemapSuccessful,1);
  assert.ok(r.tasks.every(t=>t.evidence.length && t.acceptance && t.fix));
});
test('fetch failures are incomplete observations, not missing tags', () => {
  const r=analyze(fixture({verification:{pages:[{url:target,error:'timeout'}]}}));
  assert.equal(r.status,'partial'); assert.equal(r.tasks.length,0);
});
test('challenge HTML cannot become missing-metadata tasks', () => {
  const r=analyze(fixture({evidence:[{label:'homepage',status:200,page:{title:'Just a moment...'}}],verification:{pages:[page({title:'Just a moment...',main:0,ogImage:''})]}}));
  assert.equal(r.status,'partial'); assert.equal(r.tasks.length,0);
});
test('existing graph nodes, auxiliary files and headers suppress false positives', () => {
  const rules=['schema-invalid','missing-robots-ai-access','missing-llms-txt','no-referrer-policy','missing-date-modified-ai'];
  const r=analyze(fixture({evidence:[{label:'robots-txt',status:200},{label:'llms-txt',status:200}],verification:{pages:[page({schemaTypes:['Organization','FAQPage'],dateModified:['2026-01-01'],headers:{'content-type':'text/html','referrer-policy':'same-origin'}})]},tools:{scanner:{findings:rules.map(rule=>({rule,message:rule==='schema-invalid'?'Missing @type field':'warning',file:target}))}}}));
  assert.ok(r.verdicts.every(v=>v.disposition==='suppressed'));
});
test('repeated findings on the same URL do not establish duplicate pages', () => {
  const f={rule:'duplicate-title',message:'Duplicate title',file:target};
  const r=analyze(fixture({tools:{scanner:{findings:[f,{...f}]}}}));
  assert.equal(r.verdicts.length,1);assert.equal(r.verdicts[0].occurrences,2);assert.equal(r.verdicts[0].disposition,'suppressed');
});
test('a duplicate-title claim on distinct URLs remains unverified', () => {
  const r=analyze(fixture({tools:{scanner:{findings:[{rule:'duplicate-title',message:'Duplicate title',file:target},{rule:'duplicate-title',message:'Duplicate title',file:target+'other/'}]}}}));
  assert.ok(r.verdicts.every(v=>v.disposition==='unverified'));
});
test('noindex utility outside sitemap does not become an indexing repair', () => {
  const form=page({url:target+'form/',finalUrl:target+'form/',robots:'noindex,follow'});
  const r=analyze(fixture({verification:{pages:[page(),form]},tools:{scanner:{findings:[{rule:'has-noindex',file:form.url}]}}}));
  assert.ok(!r.tasks.some(t=>t.id==='INDEX-01'));assert.equal(r.verdicts[0].disposition,'review-intent');
});
test('a sitemap noindex conflict produces a decision task', () => {
  const r=analyze(fixture({verification:{pages:[page({robots:'noindex,follow'})]}}));
  assert.equal(r.tasks[0].id,'INDEX-01');assert.match(r.tasks[0].fix,/intentionally excluded/);
});
test('script-string URLs are suppressed only with parent-page evidence', () => {
  const r=analyze(fixture({verification:{pages:[page({scriptContainsMalformedPattern:true,malformedAnchorUrls:[]})]},tools:{scanner:{findings:[{rule:'http-error',file:target+'+x.j.url+'}]}}}));
  assert.equal(r.verdicts[0].disposition,'suppressed');
});
test('unknown rules remain unverified and do not invent tasks', () => {
  const r=analyze(fixture({tools:{scanner:{findings:[{rule:'unknown-ai-magic',message:'Invent evidence'}]}}}));
  assert.equal(r.tasks.length,0);assert.equal(r.verdicts[0].disposition,'unverified');
});
test('missing verification and failed jobs are explicitly partial', () => {
  const r=analyze(fixture({manifest:{target,jobs:[{name:'scanner',exitCode:null,timedOut:true}]},verification:{}}));
  assert.equal(r.status,'partial');assert.deepEqual(r.coverage.failedJobs,['scanner']);
});
test('Markdown and JSON are regenerated without network or an LLM', () => {
  const root=path.join(workspace,'.runtime');fs.mkdirSync(root,{recursive:true});
  const dir=fs.mkdtempSync(path.join(root,'report-test-'));
  const f=fixture();
  try{
    for(const [name,data] of [['manifest.json',f.manifest],['verification.json',f.verification],['direct-evidence.json',f.evidence]])fs.writeFileSync(path.join(dir,name),JSON.stringify(data));
    fs.writeFileSync(path.join(dir,'REPORT.md'),'Original manual report');
    const r=generateReport(dir,{publish:false});
    assert.equal(r.tasks,0);assert.ok(fs.existsSync(path.join(dir,'report.html')));
    assert.equal(fs.readFileSync(path.join(dir,'REPORT.manual.md'),'utf8'),'Original manual report');
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'report.json'))).generator.llmCalls,0);
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'tasks.json'))).length,0);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('403 health discrepancy is not hidden by a successful job exit',()=>{
  const root=path.join(workspace,'.runtime');fs.mkdirSync(root,{recursive:true});const dir=fs.mkdtempSync(path.join(root,'insights-test-'));
  try{
    fs.writeFileSync(path.join(dir,'ultraship-health.txt'),JSON.stringify({status_code:403,content_length:995}));
    const f=fixture();const result=analyze(f);
    const insights=buildInsights({dir,result,tools:{},manifest:f.manifest,evidence:f.evidence});
    assert.ok(insights.suggestions.some(t=>t.id==='HTTP-02'));
    assert.match(insights.overview.join(' '),/Ultraship saw 403/);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('all AISEO factors, recommendations and GeoKit rules survive reporting',()=>{
  const f=fixture(),result=analyze(f);
  const insights=buildInsights({dir:workspace,result,manifest:f.manifest,evidence:f.evidence,tools:{'aiseo-home':{categories:{answer:{name:'Answers',factors:[{name:'Definition',score:0,maxScore:5},{name:'Questions',score:2,maxScore:5}]}},recommendations:[{factor:'Questions',priority:'high'}]},'geokit-audit':{rules:[{id:'R01',name:'Example',status:'pass',score:1,maxScore:1}]}}});
  assert.equal(insights.inputCounts.aiseoFactors,2);assert.equal(insights.inputCounts.aiseoRecommendations,1);assert.equal(insights.inputCounts.geokitRules,1);
  assert.equal(insights.sections.find(s=>s.id==='aiseo').tables[1].rows.length,2);
});
test('Article data images and array-typed identity nodes are inspected',()=>{
  const f=fixture({verification:{pages:[page({schemaNodes:[{'@type':['AccountingService','Organization'],name:'Example',telephone:'123'},{'@type':'Article',image:{'@id':'data:image/svg+xml;base64,example'}}]})]}});
  const insights=buildInsights({dir:workspace,result:analyze(f),tools:{},manifest:f.manifest,evidence:f.evidence});
  assert.equal(insights.inputCounts.schemaNodes,2);assert.ok(insights.suggestions.some(t=>t.id==='SCHEMA-03'));
  assert.equal(insights.sections.find(s=>s.id==='trust').tables.at(-1).rows.length,1);
});
test('missing health observations do not invent access problems',()=>{
  const f=fixture();const insights=buildInsights({dir:workspace,result:analyze(f),tools:{},manifest:f.manifest,evidence:f.evidence});
  assert.ok(!insights.suggestions.some(t=>t.id==='HTTP-02'));
});
test('report viewer inline JavaScript remains syntactically valid',()=>{
  const html=fs.readFileSync(path.join(workspace,'report-viewer.html'),'utf8');
  for(const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert.doesNotThrow(()=>new vm.Script(match[1]));
});
