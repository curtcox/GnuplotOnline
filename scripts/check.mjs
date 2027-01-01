import fs from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
for (const dir of ['src','scripts','tests','tests/browser']) for (const file of await fs.readdir(dir)) {
  if (!/\.(js|cjs|mjs)$/.test(file)) continue;
  const result = spawnSync(process.execPath,['--check',dir+'/'+file],{stdio:'inherit'}); if(result.status) process.exit(result.status);
}
for (const file of ['offline-assets.js','service-worker.js']) { const result=spawnSync(process.execPath,['--check',file],{stdio:'inherit'});if(result.status)process.exit(result.status); }
const result=spawnSync(process.execPath,['scripts/update-offline.mjs','--check'],{stdio:'inherit'});if(result.status)process.exit(result.status);

const csp=spawnSync(process.execPath,['scripts/csp.mjs','--check'],{stdio:'inherit'});if(csp.status)process.exit(csp.status);
const gallery=spawnSync(process.execPath,['scripts/render-gallery.mjs','--check'],{stdio:'inherit'});if(gallery.status)process.exit(gallery.status);
const kit=spawnSync(process.execPath,['vendor/fragment-kit-v0.12.1/tools/check.mjs','--config','fragment-kit.config.json'],{stdio:'inherit'});process.exit(kit.status);
