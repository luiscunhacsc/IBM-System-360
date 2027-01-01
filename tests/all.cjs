#!/usr/bin/env node
'use strict';
// Node-only checks. The browser suite is independent and optional.
const {spawnSync} = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
for (const args of [
  ['tools/build.cjs', '--check'],
  ['tests/regression.cjs'],
  ['tests/cli.cjs'],
  ['tests/paired.cjs'],
  ['tests/lessons.cjs']
]) {
  console.log('Running node ' + args.join(' '));
  const result = spawnSync(process.execPath, args, {cwd: root, stdio: 'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log('PASS all Node.js checks');
