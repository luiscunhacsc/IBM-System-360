#!/usr/bin/env node
'use strict';
// Run node tests/cli.cjs. All job folders live in a temporary directory.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const lab = name => path.join(root, 'labs', name);
const digest = value => createHash('sha256').update(value).digest('hex');
const folders = new Set();
const host = require('../tools/machine.cjs');
const trainer = host.open(path.join(root, 'index.html'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'run360-test-'));
function fixture(name, text) {
  const file = path.join(tmp, name);
  fs.writeFileSync(file, text, {flag:'wx'});
  return file;
}

function run(exitCode, language, source, data) {
  const args = [path.join(root, 'run360.cjs'), language, source];
  if (data) args.push(data);
  const child = spawnSync(process.execPath, args, {cwd:tmp, encoding:'utf8', timeout:90000});
  if (child.error) throw child.error;
  assert.equal(child.status, exitCode, child.stdout + child.stderr);
  const match = /^Run folder: (.+)$/m.exec(child.stdout);
  if (exitCode === 2) {
    assert(!match && child.stderr.trim(), 'Expected rejection before submission');
    return child.stderr;
  }
  assert(match, 'Missing run folder');
  const dir = match[1];
  assert.equal(path.dirname(dir), path.join(tmp, 'runs'));
  assert(!folders.has(dir), 'Run folder was reused');
  folders.add(dir);
  const read = file => fs.readFileSync(path.join(dir, file));
  const status = JSON.parse(read('status.json'));
  assert.equal(status.ok, exitCode === 0);
  assert.equal(status.language, language);
  assert.equal(status.trainer, 'index.html');
  assert.equal(status.sysresSHA256, host.installed);
  assert.equal(status.jobName, language === 'cobol' ? 'COBD' : 'YOURS');
  const raw = read(language === 'cobol' ? 'source.cob' : 'source.for');
  assert.deepEqual(raw, fs.readFileSync(source));
  assert.equal(status.sourceSHA256, digest(raw));
  if (data) {
    assert.deepEqual(read('data.txt'), fs.readFileSync(data));
    assert.equal(status.dataSHA256, digest(read('data.txt')));
  } else assert.equal(status.dataSHA256, null);
  const deck = read('job.jcl');
  assert.equal(status.deckSHA256, digest(deck));
  assert.equal(deck.length, 82 * status.cards);
  assert(deck.toString().trimEnd().endsWith('/&'));
  assert(deck.toString().startsWith('// JOB ' + status.jobName));
  const adapter = globalThis.Model30Jobs;
  const rebuilt = adapter.make(language, raw.toString(), data ? read('data.txt').toString() : '',
    trainer.EBCDIC, trainer.DOSJOBS);
  assert.equal(deck.toString(), rebuilt.deck.join('\r\n') + '\r\n');
  assert(read('printer.txt').length > 0 && read('console.txt').length > 0);
  assert.equal(read('result.txt').toString().replace(/\r\n/g, '\n').replace(/\n$/, ''), status.result);
  if (exitCode) {
    assert(status.error && !status.result);
  } else {
    assert(status.clean && status.linked && status.returnedToReader);
    assert.deepEqual(status.diagnostics, []);
  }
  return status;
}

try {
  const ship = lab('13_SHIP.cob');
  const hello = path.join(root, 'examples/hello.for');
  assert.match(run(0, 'cobol', ship, lab('13_SHIP.data.txt')).result, /03 CRATES  00127 BOOKS$/);
  assert.match(run(0, 'cobol', ship).result, /00 CRATES  00000 BOOKS$/);
  assert.equal(run(0, 'fortran', hello).result, 'HELLO WORLD');
  const math = fixture('two units.f', `      READ (1,10) I,J
   10 FORMAT (2I4)
      CALL MULT(I,J,K)
      WRITE (3,20) K
   20 FORMAT (1X,I5)
      STOP
      END
      SUBROUTINE MULT(I,J,K)
      K=I*J
      RETURN
      END
`);
  const product = run(0, 'fortran', math, fixture('input data.txt', '   3  14\r\n'));
  assert.equal(product.units, 2);
  assert.equal(product.compiled, 2);
  assert.equal(product.result.trim(), '42');
  console.log('PASS  Both languages, real card input, EOF and an external subroutine');

  const pic = fs.readFileSync(lab('02_SEATS.cob'), 'utf8').replace(/PICTURE/g, 'PIC');
  const failed = run(1, 'cobol', fixture('bad.cob', pic));
  assert(failed.diagnostics.some(line => /IJS194I.*PIC/.test(line)));
  const bad = fixture('bad.for', '      WRITE (3,10)\n   10 FORMAT (14H HELLO WORLD)\n      STOP\n      END\n');
  assert.match(run(1, 'fortran', bad).error, /SYNTAX/);
  const div = fixture('zero.f', '      K=0\n      I=2/K\n      STOP\n      END\n');
  assert.match(run(1, 'fortran', div).error, /IJT225I/);
  console.log('PASS  Compiler diagnostics and a run-time error');

  for (const [language, source] of [['cobol', ship], ['fortran', hello]]) {
    const control = fixture(language + '.txt', ' // EXEC LNKEDT\n');
    assert.match(run(2, language, control), /control cards/);
    assert.match(run(2, language, source, control), /control cards/);
    const wide = fixture(language + '-wide.txt', '0'.repeat(81));
    assert.match(run(2, language, source, wide), /80 columns/);
    const tabs = fixture(language + '-tabs.txt', 'A\tB');
    assert.match(run(2, language, source, tabs), /tabs/);
    const tooMany = fixture(language + '-size.txt', 'A\n'.repeat(2001));
    assert.match(run(2, language, source, tooMany), /2,000 cards/);
    const empty = fixture(language + '-empty.txt', ' \r\n  \r\n');
    assert.match(run(2, language, empty), /empty/);
  }
  assert.equal(fs.readdirSync(path.join(tmp, 'runs')).length, folders.size);
  console.log('PASS  Rejected control cards, oversized decks, tabs and empty sources before submission');
} finally {
  fs.rmSync(tmp, {recursive:true, force:true});
}
