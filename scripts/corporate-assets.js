'use strict';
// One editable CSS and one editable JS source; generated immutable deployment copies.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const brandHead = "<link rel=\"icon\" href=\"/assets/brand/favicon.ico\" sizes=\"any\"><link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"/assets/brand/favicon-32x32.png\"><link rel=\"apple-touch-icon\" href=\"/assets/brand/apple-touch-icon.png\"><link rel=\"manifest\" href=\"/assets/brand/site.webmanifest\"><meta name=\"theme-color\" content=\"#102d43\">";
const rootDefault = path.join(__dirname, '..', 'public');
const sources = ['corporate.css', 'site.js'];
const pages = ['index','services','about','partner-network','contact','privacy','terms','cookies','legal'];
const legacy = ['industries','onsite-field-services','hardware-support','data-center-network','infrastructure-deployment','network-connectivity','enterprise-deployment','workplace-services','rollouts-imac','retail-distributed','managed-field-operations'];
const canonical = bytes => Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
function expected(root = rootDefault) {
  return sources.map(source => {
    const bytes = canonical(fs.readFileSync(path.join(root,'assets',source)));
    const hash = digest(bytes), ext = path.extname(source);
    return {source, bytes, hash, filename: path.basename(source,ext)+'.'+hash.slice(0,12)+ext};
  });
}
function entries(root = rootDefault) {
  return [...pages,...legacy].map(name=>name+'.html').filter(name=>fs.existsSync(path.join(root,name)));
}
function referencePattern(source) {
  const ext = path.extname(source), stem = path.basename(source,ext);
  return new RegExp('/assets/'+stem+'(?:\\.[0-9a-f]{12})?\\'+ext+'(?:\\?[^"\\s]*)?(?=")','g');
}
function verify(root = rootDefault) {
  const records = expected(root);
  for (const record of records) {
    const file = path.join(root,'assets',record.filename);
    if (!fs.existsSync(file) || !fs.readFileSync(file).equals(record.bytes)) throw Error('Missing or inconsistent public asset: '+record.filename);
  }
  for (const name of entries(root)) {
    const html = fs.readFileSync(path.join(root,name),'utf8');
    for (const record of records) {
      const required = record.source === 'corporate.css' || pages.includes(name.slice(0,-5));
      const matches = html.match(referencePattern(record.source)) || [];
      if (required && (matches.length !== 1 || matches[0] !== '/assets/'+record.filename)) throw Error('Invalid public asset reference in '+name+': '+record.source);
      if (!required && matches.length) throw Error('Unexpected public script in '+name);
    }
  }
  return records;
}
function generate(root = rootDefault) {
  const records = expected(root);
  for (const record of records) fs.writeFileSync(path.join(root,'assets',record.filename),record.bytes);
  for (const name of entries(root)) {
    const file = path.join(root,name);
    let html = fs.readFileSync(file,'utf8');
    if (!html.includes('/assets/brand/favicon.ico')) html = html.replace('</head>',brandHead+'</head>');
    for (const record of records) html = html.replace(referencePattern(record.source),'/assets/'+record.filename);
    fs.writeFileSync(file,html);
  }
  return verify(root);
}
if(require.main===module) {
  const records=process.argv.includes('--verify')?verify():generate();
  console.log('Verified corporate release: '+records.map(r=>r.filename).join(', '));
}
module.exports={generate,verify,expected,pages,legacy,entries,digest};
