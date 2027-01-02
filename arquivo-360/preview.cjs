#!/usr/bin/env node
// Local exhibition only. Never serve files outside dist or bind to a LAN address.
'use strict';
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const root = path.join(__dirname, 'dist');
const types = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.txt':'text/plain; charset=utf-8',
  '.xml':'application/xml', '.pdf':'application/pdf', '.woff2':'font/woff2',
  '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.webp':'image/webp'
};

function resolve(url) {
  const request = url.split('?')[0];
  const name = request === '/' ? 'index.html' : request.slice(1);
  if (!/^\/(?:assets\/)?[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9]+)?$/.test(request) && request !== '/') return null;
  const file = path.join(root, name.includes('.') ? name : name + '.html');
  const type = types[path.extname(file)];
  if (!type || !fs.existsSync(file) || !fs.lstatSync(file).isFile()) return null;
  const real = fs.realpathSync(file);
  if (!real.startsWith(fs.realpathSync(root) + path.sep)) return null;
  return {file,type};
}
function serve(req,res) {
  if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405, {Allow:'GET, HEAD'});return res.end();}
  const target = resolve(req.url);
  const {file,type} = target || resolve('/404.html');
  res.writeHead(target ? 200 : 404, {'Content-Type':type, 'Content-Length':fs.statSync(file).size,
    'X-Content-Type-Options':'nosniff', 'Cache-Control':'no-store'});
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
}
if (require.main === module) {
  const port = Number(process.argv[2] || 8080);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port');
  http.createServer(serve).listen(port, '127.0.0.1', () => {
    console.log('Arquivo 360: http://127.0.0.1:' + port + '/  (PT)   http://127.0.0.1:' + port + '/en  (EN)');
  });
}
module.exports = {resolve,serve};
