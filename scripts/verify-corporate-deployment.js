'use strict';
const {expected,pages,digest}=require('./corporate-assets');
const fs=require('node:fs');const path=require('node:path');
const {setTimeout:sleep}=require('node:timers/promises');
async function verifyLive(){
 const assets=expected();
 for(const base of ['https://rackeltotechnologies.com','https://www.rackeltotechnologies.com']){
  const get=async p=>{const r=await fetch(base+p+'?release='+Date.now(),{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(base+p+' HTTP '+r.status);return r;};
  for(const name of pages.filter(p=>p!=='partner-network')){const r=await get(name==='index'?'/':'/'+name+'.html');const html=await r.text();if(!html.includes('/assets/brand/favicon.ico'))throw Error(base+' missing favicon reference');for(const a of assets)if(!html.includes('/assets/'+a.filename+'"'))throw Error(base+' '+name+' references stale or missing '+a.filename);}
  for(const a of assets){const r=await get('/assets/'+a.filename);const mime=r.headers.get('content-type')||'';if(!mime.includes(a.source.endsWith('.css')?'text/css':'javascript'))throw Error('Incorrect MIME '+a.filename+': '+mime);if(digest(Buffer.from(await r.arrayBuffer()))!==a.hash)throw Error('Asset checksum mismatch: '+a.filename);}
  for(const name of ['favicon.ico','favicon-32x32.png','apple-touch-icon.png','site.webmanifest','icon-192.png','icon-512.png']){const url='/assets/brand/'+name;const r=await get(url);const bytes=Buffer.from(await r.arrayBuffer());if(digest(bytes)!==digest(fs.readFileSync(path.join(__dirname,'../public',url))))throw Error('Brand asset mismatch: '+url);}
  console.log('Verified production HTML, CSS, JavaScript and brand assets: '+base);
 }
}
async function main(){const attempts=process.argv.includes('--retry')?20:1;for(let i=1;i<=attempts;i++){try{await verifyLive();return;}catch(e){console.error('Attempt '+i+'/'+attempts+': '+e.message);if(i===attempts)throw e;await sleep(15000);}}}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={verifyLive};
