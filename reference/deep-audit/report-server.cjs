const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.resolve(process.env.REPORT_DIR || path.join(__dirname, 'reports'));
const port = Number(process.env.PORT || 8889);
const host = process.env.HOST || '127.0.0.1';
const types = { '.json':'application/json; charset=utf-8', '.md':'text/plain; charset=utf-8', '.html':'text/html; charset=utf-8' };
function list() {
  return fs.readdirSync(root).filter(f => f.endsWith('.json') && !f.endsWith('.tasks.json') && !f.endsWith('.latest.json')).map(f => {
    try { const x = JSON.parse(fs.readFileSync(path.join(root,f),'utf8')); return { domain:f.slice(0,-5),kind:x.kind,target:x.target,status:x.status,tasks:(x.tasks||[]).length,coverage:x.coverage,generatedAt:x.generatedAt,auditDate:x.auditDate,reportDate:x.reportDate,timings:x.timings }; } catch (_) { return null; }
  }).filter(Boolean).sort((a,b) => String(b.generatedAt).localeCompare(String(a.generatedAt)));
}
function handler(req,res) {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end('Read-only viewer'); return; }
  let url;
  try { url = new URL(req.url,'http://viewer'); } catch (_) { res.writeHead(400); res.end('Invalid URL'); return; }
  if (url.pathname === '/health') { res.writeHead(200,{'Content-Type':'application/json'}); res.end(JSON.stringify({ok:true})); return; }
  if (url.pathname === '/api/reports') { try { res.writeHead(200,{'Content-Type':types['.json']}); res.end(JSON.stringify(list())); } catch (_) { res.writeHead(500); res.end('Report index unavailable'); } return; }
  let file;
  if (url.pathname === '/') file = path.join(__dirname,'report-viewer.html');
  else if (url.pathname.startsWith('/files/')) {
    let name;
    try { name = decodeURIComponent(url.pathname.slice(7)); } catch (_) { res.writeHead(400); res.end(); return; }
    if (!/^[a-z0-9][a-z0-9.-]*\.(?:json|md|html|tar\.gz)$/i.test(name) || name.includes('..') || name.endsWith('.latest.json')) { res.writeHead(404); res.end('Not found'); return; }
    file = path.join(root,name);
    if (/\.original-\d+\.html$/.test(name)) {
      res.setHeader('X-Frame-Options','SAMEORIGIN');
      res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; img-src https: data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'");
    }
    if (name.endsWith('.tar.gz')) res.setHeader('Content-Disposition','attachment; filename="'+name+'"');
  } else { res.writeHead(404); res.end('Not found'); return; }
  try {
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || stat.isSymbolicLink()) throw Error('Not a regular report');
    res.writeHead(200,{'Content-Type':file.endsWith('.tar.gz')?'application/gzip':types[path.extname(file)] || 'text/plain; charset=utf-8','Content-Length':stat.size});
    if(req.method === 'HEAD') res.end(); else fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  } catch (_) { res.writeHead(404); res.end('Not found'); }
}
for (const address of host.split(',').map(s => s.trim()).filter(Boolean)) {
  const server = http.createServer(handler);
  server.listen(port,address,() => console.log('Report viewer: http://'+address+':'+port));
  server.on('error',error => { console.error(error.message); process.exitCode=1; });
}
