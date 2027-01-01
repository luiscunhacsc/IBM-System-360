#!/usr/bin/env node
'use strict';
// Choose a real boundary, compute the answer separately and alternate compilers.
// Both jobs use the same mounted image, with fresh RAM and disk copies each time.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const host = require('../tools/machine.cjs');
const root = path.join(__dirname, '..');
const m = host.open(path.join(root, 'index.html'));
const src = file => fs.readFileSync(path.join(root, 'labs', file), 'utf8');
const before = [host.sha(m.res), host.sha(m.wrk)];
for (const n of [15,16,17]) {
  const sources = {
    cobol: src('21_LOAN.cob').replace('REQUEST-QTY PICTURE 999 VALUE 16.', 'REQUEST-QTY PICTURE 999 VALUE ' + n + '.'),
    fortran: src('LOAN.for').replace('WANTED=16', 'WANTED=' + n)
  };
  const expected = n <= 16 ? [n, 16 - n] : 'HOLD ORDER';
  for (const [language, code] of Object.entries(sources)) {
    const {status} = host.run(m, code, '', language);
    assert(status.ok && status.linked && status.returnedToReader, JSON.stringify(status));
    const match = /^ISSUE +(\d+) LEFT +(\d+)$/.exec(status.result);
    const actual = match ? [Number(match[1]), Number(match[2])] : status.result;
    assert.deepEqual(actual, expected, language + ' request ' + n);
    console.log('PASS', language, n, status.result);
  }
}
assert.deepEqual([host.sha(m.res), host.sha(m.wrk)], before, 'A run modified the source disks');
