import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const workspace = path.dirname(fileURLToPath(import.meta.url));
const remote = 'root@172.30.40.8';
const destination = '/mnt/data/llm-audit-reports';
const sshArgs = ['-p','2323','-o','BatchMode=yes','-o','ConnectTimeout=8',remote];
function ssh(command, input) {
  const result = spawnSync('ssh',[...sshArgs,command],{cwd:workspace,input,encoding:input ? undefined : 'utf8',timeout:30000,maxBuffer:4*1024*1024});
  if(result.status!==0)throw Error(String(result.stderr || result.error || 'SSH failed'));
  if(result.stdout?.length)console.log(String(result.stdout).trim());
  return result;
}
const check=spawnSync(process.execPath,['--check',path.join(workspace,'report-server.cjs')],{encoding:'utf8'});
if(check.status!==0)throw Error(check.stderr);
ssh('mkdir -p '+destination+'/reports');
const tar=spawnSync('tar',['-C',workspace,'-cf','-','report-server.cjs','report-viewer.html','llm-audit-reports.service','reports'],{maxBuffer:64*1024*1024});
if(tar.status!==0)throw Error(String(tar.stderr||tar.error));
ssh('tar -xf - -C '+destination,tar.stdout);
ssh('chmod -R a+rX '+destination);
if(process.argv.includes('--install')) {
  ssh('install -m 0644 '+destination+'/llm-audit-reports.service /etc/systemd/system/llm-audit-reports.service');
  ssh('systemctl daemon-reload');
  ssh('systemctl enable llm-audit-reports.service');
  ssh('systemctl restart llm-audit-reports.service');
} else if(process.argv.includes('--restart')) {
  ssh('systemctl restart llm-audit-reports.service');
}
ssh('systemctl is-active llm-audit-reports.service');
console.log('Published: http://192.168.1.114:8889/ (LAN); http://172.30.40.8:8889/ (WireGuard)');
