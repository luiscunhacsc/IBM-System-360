#!/usr/bin/env node
'use strict';
// Keep a single copy of the processor, operator panel, lessons and both disks.
// Build from the pinned upstream launcher OR refresh the checked-in single file.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.resolve(root,p),'utf8').replace(/\r\n/g,'\n');
const sha = s => createHash('sha256').update(s).digest('hex');
const original = 'ba350366275a09714747d90f5e93e80ce59207efaa4b664974d546cdf6967a14';
const pinnedShell = '5d77081fdb407d9525dec69a4086bce7a3ab57c10d78ca87606379070648ba54';
const dest = path.resolve(root, 'index.html');
const args = process.argv.slice(2);
const check = args.includes('--check');
const rest = args.filter(a => a !== '--check');
assert(!rest.length || (rest.length === 2 && rest[0] === '--from'),
       'Usage: node tools/build.cjs [--check] [--from PATH-TO-s360-cobol.html]');
let page = read(rest.length ? path.resolve(rest[1]) : dest);
const upstream = sha(page) === original;
if (rest.length) assert(upstream, 'The supplied file does not match the pinned upstream launcher.');
const sources = {
  style: read('src/desk.css'),
  markup: read('src/desk.html'),
  jobs: read('src/cobol.js') + '\n' + read('src/jobs.js'),
  desk: read('src/desk.js')
    .replace('__EXAMPLES__', () => quote(require('./catalog.cjs')))
    .replace('__WORKSHOP__', () => quote(read('AI-Workshop.html')))
};
function quote(data) {
  // Avoid closing a script element from inside a program literal.
  return JSON.stringify(data).replace(/</g,'\\u003c');
}
function replaceOnce(oldText, newText) {
  const pos = page.indexOf(oldText);
  assert(pos >= 0 && pos === page.lastIndexOf(oldText), 'Expected one ' + oldText.slice(0,55));
  page = page.slice(0,pos) + newText + page.slice(pos + oldText.length);
}
function slot(name, start, end) {
  const left = name === 'markup' ? '<!-- desk:' + name + ' -->' : '/* desk:' + name + ' */';
  const right = left.replace('desk:', '/desk:');
  if (!upstream) { start = left; end = right; }
  const i = page.indexOf(start), j = page.indexOf(end, i + start.length);
  assert(i >= 0 && j > i && page.lastIndexOf(start) === i, 'Unexpected layout in ' + name);
  page = page.slice(0,i) + left + '\n@@' + name + '@@\n' + right + '\n' +
    page.slice(upstream ? j : j + right.length + 1);
}
if (upstream) {
  replaceOnce('<html lang="en">','<html lang="en-US">');
  replaceOnce('Photoreal IBM 2030 console trainer: operate a System/360 Model 30 step by step.',
    'Run Basic FORTRAN IV and COBOL D on an interactive IBM System/360 Model 30 with DOS/360.');
  replaceOnce("key !== 'dos_cobd'", "key !== 'dos_desk'");
  // The desk can hold COBOL or multi-unit FORTRAN. Do not copy it to the lesson editor.
  replaceOnce("M.deck === 'dos_yours') return;", "M.deck === 'dos_yours' || M.deck === 'dos_desk') return;");
  // Isolate operator drafts from both upstream editions on a shared origin.
  page = page.replaceAll("'cobd-edition-s360-", "'dual-s360-");
}
slot('style','body.cbMode{','</style>');
slot('markup','<nav id="cbSwitch"','<header class="top">');
slot('jobs','// COBOL D workbench.', '// Model 30 trainer application');
slot('desk','// Called from the model\'s normal initialization', '  window.__s360 = { cpu, M, panel, startLesson };');
assert.equal(sha(page), pinnedShell, 'Unexpected changes to the immutable trainer shell. See docs/ENGINE.md.');
for (const [name,text] of Object.entries(sources)) replaceOnce('@@' + name + '@@', text.trimEnd());
if (check) {
  assert(sha(page) === sha(read(dest)), 'Outdated index.html. Run node tools/build.cjs.');
  console.log('PASS  Desk, job adapters, examples, operator panel and disk bundle match the build.');
} else {
  assert(!fs.existsSync(dest) || !fs.lstatSync(dest).isSymbolicLink(), 'Refusing to overwrite a symbolic link.');
  const tmp = dest + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, page, {flag:'wx'});
  fs.renameSync(tmp,dest);
  console.log('Built index.html', sha(page));
}
