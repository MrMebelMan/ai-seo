import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const workspace = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(process.argv[2] || '');
if (!dir.startsWith(workspace + '/runs/')) throw Error('Expected a run directory beneath the workspace');
const require = createRequire(new URL('./geokit/package.json', import.meta.url));
const $html = require('cheerio');
const { getGlobalDispatcher } = require('undici');
const evidence = JSON.parse(fs.readFileSync(path.join(dir, 'direct-evidence.json')));
const target = new URL(JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'))).target);
const urls = new Set(evidence.filter(x => x.sitemap?.type === 'urlset').flatMap(x => x.sitemap.locations));
const root = evidence.find(x => x.label === 'homepage');
for (const l of root?.page?.links || []) {
  try { const u = new URL(l.href, target); if(u.origin === target.origin && !u.hash && /^https?:$/.test(u.protocol)) { u.search=''; u.hash=''; urls.add(u.href); } } catch {}
}
for(const u of [new URL('/feed/',target).href, new URL('http://' + target.hostname + '/').href])urls.add(u);
const results = [];
const started = performance.now();
let cursor = 0;
const list = [...urls].slice(0,60);
fs.mkdirSync(path.join(dir,'verification'),{recursive:true});
async function inspect(url,index) {
  const item = {url,index};
  try {
    const response = await fetch(url,{signal:AbortSignal.timeout(15000),headers:{'User-Agent':'GeoKit/0.1.0 (+https://geo.glincker.com; AI-readiness audit)'}});
    Object.assign(item,{status:response.status,finalUrl:response.url,headers:Object.fromEntries(response.headers)});
    if(!response.headers.get('content-type')?.includes('html')) { await response.body?.cancel(); results.push(item); return; }
    const body=await response.text();
    fs.writeFileSync(path.join(dir,'verification',index+'.body'),body);
    item.bytes=Buffer.byteLength(body);
    const $=$html.load(body);
    item.hasCspMeta = $('meta[http-equiv]').toArray().some(e => ($(e).attr('http-equiv') || '').toLowerCase() === 'content-security-policy');
    const schemas=[];const parseErrors=[];
    function visit(value) {
      if(Array.isArray(value)){for(const v of value)visit(v);return;}
      if(value&&typeof value==='object') {if(value['@type'])schemas.push(value);if(value['@graph'])visit(value['@graph']);}
    }
    $('script[type="application/ld+json"]').each((i,e)=>{try{visit(JSON.parse($(e).text()));}catch(error){parseErrors.push(error.message);}});
    item.schemaNodes = schemas;
    const types=schemas.flatMap(s=>Array.isArray(s['@type'])?s['@type']:[s['@type']]);
    const faq=schemas.filter(s=>(Array.isArray(s['@type'])?s['@type']:[s['@type']]).includes('FAQPage')).flatMap(s=>s.mainEntity||[]);
    const visible=$('body').clone();visible.find('script,style,noscript').remove();
    const bodyText=visible.text().replace(/\s+/g,' ').trim();
    Object.assign(item,{title:$('title').text(),description:$('meta[name="description"]').attr('content')||'',canonical:$('link[rel="canonical"]').attr('href')||'',robots:$('meta[name="robots"]').attr('content')||'',h1:$('h1').map((i,e)=>$(e).text().trim()).get(),main:$('main').length,roleMain:$('[role="main"]').length,hasContentTarget:$('#content').length>0,schemaTypes:[...new Set(types)],parseErrors,faqCount:faq.length,faqQuestionsInBody:faq.map(q=>({question:q.name,present:bodyText.includes(String(q.name).replace(/\s+/g,' ').trim())})),ogImage:$('meta[property="og:image"]').attr('content')||'',twitterImage:$('meta[name="twitter:image"]').attr('content')||'',dateModified:schemas.map(s=>s.dateModified).filter(Boolean),organizations:schemas.filter(s=>(Array.isArray(s['@type'])?s['@type']:[s['@type']]).includes('Organization')).map(s=>({name:s.name,telephone:s.telephone,address:s.address,sameAs:s.sameAs})),images:$('img').map((i,e)=>({src:$(e).attr('src'),alt:$(e).attr('alt'),width:$(e).attr('width'),height:$(e).attr('height')})).get(),inlineCssBytes:$('style').toArray().reduce((n,e)=>n+Buffer.byteLength($(e).text()),0),blockingExternalScripts:$('script[src]').filter((i,e)=>!$(e).attr('async')&&!Object.hasOwn(e.attribs,'async')&&!Object.hasOwn(e.attribs,'defer')&&(!$(e).attr('type')||/javascript|ecmascript/.test($(e).attr('type')))).map((i,e)=>$(e).attr('src')).get(),scripts:$('script').map((i,e)=>({type:$(e).attr('type')||'',src:$(e).attr('src')||'',bytes:Buffer.byteLength($(e).text()),async:Object.hasOwn(e.attribs,'async'),defer:Object.hasOwn(e.attribs,'defer')})).get(),malformedAnchorUrls:$('a[href]').map((i,e)=>$(e).attr('href')).get().filter(h=>h.includes('+x.j.url+')),scriptContainsMalformedPattern:$('script').toArray().some(e=>$(e).text().includes('+x.j.url+')),bodyText});
  }catch(error){item.error=error.message;}
  results.push(item);
  fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify({elapsedMs:Math.round(performance.now()-started),requested:list.length,pages:results},null,2));
}
try{await Promise.all(Array.from({length:3},async()=>{while(cursor<list.length){const i=cursor++;await inspect(list[i],i);}}));}finally{await getGlobalDispatcher().close();}
fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify({elapsedMs:Math.round(performance.now()-started),requested:list.length,pages:results},null,2));
for(const r of results.sort((a,b)=>a.index-b.index)) console.log(JSON.stringify({url:r.url,status:r.status,final:r.finalUrl,error:r.error,title:r.title,og:!!r.ogImage,h1:r.h1?.length,main:r.main,roleMain:r.roleMain,robots:r.robots,types:r.schemaTypes,faq:r.faqCount,images:r.images?.length,imagesWithoutDimensions:r.images?.filter(i=>!i.width||!i.height).length,malformedAnchors:r.malformedAnchorUrls?.length,scriptContainsMalformedPattern:r.scriptContainsMalformedPattern}));
console.log(JSON.stringify({out:dir,elapsedMs:Math.round(performance.now()-started),requests:results.length}));
