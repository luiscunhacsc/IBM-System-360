'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const {resolve,serve} = require('./preview.cjs');
const files = require('./files.json');
for (const [file, hash] of Object.entries(files)) {
  const route=resolve('/'+file);
  assert(route, 'Missing route: '+file);
  const data=fs.readFileSync(route.file);
  assert.equal(crypto.createHash('sha256').update(data).digest('hex'),hash,file);
  if(file.endsWith('.html')) {
    for(const [,asset] of data.toString().matchAll(/(?:src|href)="([^"]+)"/g)) {
      if(/^(?:https?:|data:|#|mailto:)/.test(asset) || asset==='assets/') continue;
      const url=new URL(asset,'http://127.0.0.1/');
      assert(resolve(url.pathname),file+' → '+asset);
    }
  }
}
for(const p of ['/', '/en','/modelo','/model-30','/programar-ibm-360','/programming-ibm-360','/sessao','/idioma.js?v=9']) {
  assert(resolve(p),p);
}
for (const p of ['/../README.md','/assets/../../index.html','/.git/config','/preview.cjs','/missing','/%2e%2e/foo']) assert.equal(resolve(p),null);
for(const [url,method,expected] of [['/en','HEAD',200],['/no-such-page','HEAD',404],['/','POST',405]]) {
  let status;
  serve({url,method},{writeHead(n){status=n},end(){}});
  assert.equal(status,expected);
}
for (const p of ['/', '/en']) {
  const html=fs.readFileSync(resolve(p).file,'utf8');
  assert.match(html,/id="toHome"/);
  assert.match(html,/id="archiveLinks"/);
  assert.match(html,/data-desk="console"/);
  assert(!html.includes('href="https://luiscunhacsc.github.io/IBM-System-360/'));
}
console.log('PASS: '+Object.keys(files).length+' exhibition files, internal HTML links, clean URLs and console navigation markup.');
