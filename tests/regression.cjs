#!/usr/bin/env node
'use strict';
// Run node tests/regression.cjs [original-base-html] from the project root.
// Each job uses fresh copies of the original disks. No files are written.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const machine = require('../tools/machine.cjs');
const {workDrive} = globalThis.CobolD;

function testCards(m) {
  const {make} = globalThis.Model30Jobs;
  const deck = (language, source, data = '') => make(language, source, data, m.EBCDIC, m.DOSJOBS);
  const cobol = deck('cobol', '\uFEFF       identification division.\r\n', 'Coimbra 030\r\n');
  const fortran = deck('fortran', '      stop\r\n      end\r\n', 'Coimbra 030\r\n');
  assert(cobol.deck.every(line => line.length === 80));
  assert(fortran.deck.every(line => line.length === 80));
  assert.equal(cobol.deck.at(-3).trimEnd(), 'Coimbra 030');
  assert.equal(fortran.deck.at(-3).trimEnd(), 'COIMBRA 030');
  assert.equal(cobol.dataCount, 1);
  assert.equal(fortran.dataCount, 1);
  assert.equal(cobol.sourceCount, 1);
  assert.equal(fortran.sourceCount, 2);
  assert.throws(() => deck('fortran', '      STOP'), /separate END/);
  assert.throws(() => deck('fortran', 'STOP\n      END'), /numeric label/);
  assert.throws(() => deck('cobol', 'IDENTIFICATION DIVISION.'), /column 8/);
  assert.throws(() => deck('cobol', '       IDENTIFICATION DIVISION.', '* $$ JOB'), /control cards/);
  assert.throws(() => deck('fortran', '      END', '  /&'), /control cards/);
  assert.throws(() => deck('fortran', '      END', 'COIMBRÁ'), /ASCII/);
  console.log('PASS  Fixed columns, data case, BOM, line endings and invalid card rejection');
}

function testDrive(m) {
  // Use the simulator's DASD commands and finish scheduled I/O immediately.
  // Supply a tiny track so the test reaches its physical end in two reads.
  const d = new m.S360.DASD(0x132, new Uint8Array(m.wrk), 'WRK11A');
  d.cpu = {schedule: (_, finish) => finish()};
  const records = [0, 1, 2].map(rec => ({cyl:0, head:0, rec, klen:0, dlen:8}));
  d.records = () => records;
  const original = d.command;
  const issue = cmd => {
    let response;
    d.command(cmd, [], 8, value => { response = value; });
    assert(response, 'The drive must finish each command');
    return response;
  };
  const read = () => issue(0x12);
  const noRecord = () => {
    assert(read().status & m.S360.US.UC, 'A failed search must raise unit check');
    assert.equal(d.sense6[1], 0x08, 'No record found');
  };

  assert.throws(() => workDrive({addr:0x130}), /132/);
  const restore = workDrive(d);
  try {
    assert.equal(read().data[4], 1, 'READ COUNT skips R0');
    assert.equal(read().data[4], 2);
    assert.equal(read().data[4], 1, 'One wrap returns to the first user record');
    assert.equal(d.stage, 1, 'Head is positioned immediately after the count');
    assert.equal(read().data[4], 2);
    assert.equal(issue(0x03).accepted, 8, 'No-op passes through');
    noRecord();
    assert.equal(issue(0x04).data[1], 0x08, 'Sense passes through');
    noRecord();  // A no-op or sense command cannot restart the search.

    issue(0x1a);  // Read home address and start a fresh search.
    assert.equal(read().data[4], 1);
    records.splice(1);
    d.rewind();
    noRecord();  // There are no user records on a track containing only R0.
  } finally {
    restore();
  }
  assert.equal(d.command, original);
  assert(!Object.hasOwn(d, 'command'), 'Restore the inherited method');
  d.rewind();
  assert.equal(read().data[4], 0, 'Unadapted drive reads R0 again');

  // A preexisting per-drive override must survive installation and removal.
  const sentinel = {};
  const passthrough = function (...args) { assert.equal(this, d); return args; };
  d.command = passthrough;
  const reset = workDrive(d);
  try {
    const sent = [0x92, sentinel, 8, read];
    assert.deepEqual(d.command(...sent), sent);
  } finally {
    reset();
  }
  assert.equal(d.command, passthrough);
  console.log('PASS  WRK11A commands and restoration');
}

function testCobol(m) {
  const programs = {HELLO:'01_HELLO', SEATS:'02_SEATS', GROSS:'04_GROSS', FUND:'09_FUND', SHIP:'13_SHIP'};
  const answers = require('../labs/results.json');
  const read = name => fs.readFileSync(path.join(__dirname, '../labs', name), 'utf8')
    .replace(/\r\n?/g, '\n');
  const source = name => read(programs[name] + '.cob');
  function check(name, src, data, expected) {
    const r = machine.run(m, src, data);
    const s = r.status;
    assert(s.ok && s.clean && s.linked && s.returnedToReader, name + ' ' + JSON.stringify(s));
    assert.match(s.compiler, /CBDCL3-10/);
    assert.deepEqual(s.diagnostics, []);
    assert(r.lines.some(line => /^IJS705I\s+NO DIAGNOSTICS/.test(line)));
    assert.equal(s.result, expected, name + ' printer output');
    assert.equal(s.dataCards, data ? data.trimEnd().split('\n').length : 0);
    assert(r.deck.every(card => card.length === 80));
    console.log('PASS  COBOL D  ' + name);
  }
  for (const name of Object.keys(programs)) {
    check(name, source(name), name === 'SHIP' ? read('13_SHIP.data.txt') : '',
      answers[programs[name] + '.cob']);
  }
  check('sold out', source('SEATS').replace('VALUE 87.', 'VALUE 120.'), '', 'SEATS LEFT  000');
  check('100 tickets', source('GROSS').replace('VALUE 87.', 'VALUE 100.'), '',
    'TICKET SALES  $  235.00');
  check('empty shipment', source('SHIP'), '', 'CITY      BOOKS\n00 CRATES  00000 BOOKS');
  check('two shipments', source('SHIP'), 'BRAGA   255\nEVORA   156\n',
    'CITY      BOOKS\nBRAGA     255\nEVORA     156\n02 CRATES  00411 BOOKS');

  // The compiler must reject PIC and report the invalid word in its own listing.
  const failed = machine.run(m, source('SEATS').replace(/PICTURE/g, 'PIC'));
  const s = failed.status;
  assert(!s.ok && !s.clean && !s.linked && s.returnedToReader);
  assert.equal(failed.stopped, '');
  assert.equal(s.result, '');
  assert(s.diagnostics.some(line => /IJS194I.*'PIC' IS INVALID/.test(line)));
  assert(failed.lines.some(line => /^IJS706I.*EXECUTION CANCELLED/.test(line)));
  console.log('PASS  COBOL D  expected PIC rejection');
}

const expected = {
  fhello: /^\s*5\s+2\.2361$/m,
  fcircle: /^\s*10\.0\s+62\.8318\s+314\.1589$/m,
  ftemps: /^\s*100\.0\s+212\.0$/m,
  fprimes: /^\s*47$/m,
  foops: /01\) SYNTAX/
};

function fortran(m, job) {
  // Leave the work drive unmodified on the original FORTRAN path.
  const run = machine.submit(m, job.cards);
  assert.equal(run.stopped, '', job.name);
  assert(run.returned && run.transcript.includes('EOJ ' + job.name), job.name);
  const paper = run.lines.map(line => line.trimEnd());
  const compiler = paper.find(line => line.includes('360N-FO-451'));
  assert(compiler, 'Missing IBM FORTRAN compiler banner');
  const complete = paper.some(line => /^\s*COMPILATION COMPLETE\b/.test(line));
  const terminated = paper.some(line => /^\s*COMPILATION TERMINATED\b/.test(line));
  const diagnostics = paper.filter(line => /^\s*\d+\) /.test(line));
  const start = paper.indexOf('// EXEC');
  const end = paper.findLastIndex(line => line.startsWith('EOJ ' + job.name + ' '));
  const result = start < 0 ? [] : paper.slice(start + 1, end);
  if (job.key === 'foops') {
    assert(terminated && !complete && start < 0 && end >= 0);
    assert.match(diagnostics.join('\n'), expected.foops);
  } else {
    const link = paper.indexOf('// EXEC LNKEDT');
    assert(complete && !terminated && link > 0 && start > link && end > start);
    assert.deepEqual(diagnostics, []);
    assert.match(result.join('\n'), expected[job.key], job.name);
  }
  // Compare all result rows, including spacing. DOS timestamps may differ.
  return {compiler, complete, terminated, diagnostics, result};
}

function main() {
  assert(process.argv.length <= 3, 'Usage: node tests/regression.cjs [original-base-html]');
  const current = machine.open(path.join(__dirname, '../index.html'));
  assert.equal(current.id, machine.installed, 'Expected the installed COBOL D system');
  const base = process.argv[2] ? machine.open(process.argv[2]) : null;
  if (base) assert.equal(base.id, machine.original, 'Supply the original trainer as the comparison file');
  testCards(current);
  testDrive(current);
  testCobol(current);
  const jobs = current.DOSJOBS.JOBS;
  assert.deepEqual(Array.from(jobs, j => j.key).sort(), Object.keys(expected).sort());
  for (const job of jobs) {
    const result = fortran(current, job);
    if (base) {
      const prior = base.DOSJOBS.JOBS.find(j => j.key === job.key);
      assert(prior, 'Missing original deck ' + job.key);
      assert.deepEqual(Array.from(job.cards), Array.from(prior.cards));
      assert.deepEqual(result, fortran(base, prior), job.name + ' differs from the original trainer');
    }
    console.log('PASS  FORTRAN  ' + job.name + (base ? ' matches original' : ''));
  }
  console.log('All regression checks passed.');
}

main();
