'use strict';
// Run the Model 30 headlessly with the same CPU, pack images and job adapter as the desk.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {gunzipSync} = require('node:zlib');
require('../src/cobol.js');
require('../src/jobs.js');
const {CobolD, Model30Jobs} = globalThis;

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const original = 'a721bba85caa140b3d5af9af532892e70358ea9cb80070a994352c05fcea1b8c';
const installed = '5bcb706cfd75b23e42c8b98e7beb605cc104dd1b2ac51b2241ec13a74bf198ed';

// Verify the machine modules and disk images independently of the desk UI.
// Source and data cards are never evaluated as JavaScript.
function open(file) {
  const page = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  function section(start, end) {
    const a = page.indexOf(start), b = page.indexOf(end, a + start.length);
    assert(a >= 0 && b > a, 'Missing trainer component ' + start);
    return page.slice(a, b);
  }
  const src = section('// EBCDIC <-> ASCII', '// Straight-on, resolution-independent') +
    section('// The DOS/360 side', '// Observe the real printer');
  assert.equal(sha(src), 'ba3f02ca9fa13a79f35fe17324bf8da77075cb552794b66de0fe56839ec70b87',
    'Unexpected processor, device or DOS modules in ' + file);
  const ctx = vm.createContext({}, {codeGeneration: {strings: false, wasm: false}});
  vm.runInContext(src, ctx, {timeout: 5000, filename: file});
  function pack(id) {
    const tag = '<script type="text/plain" id=' + id + '>';
    const encoded = section(tag, '</script>').slice(tag.length);
    return gunzipSync(Buffer.from(encoded, 'base64'), {maxOutputLength: 8315392});
  }
  const res = pack('packRes'), wrk = pack('packWrk');
  assert.equal(sha(wrk), '9cde50ee14f82c04c58c79ab1b2f297816b73a3c066500dc164caa204071ef79',
    'Unexpected work disk in ' + file);
  const id = sha(res);
  assert(id === installed || id === original, 'Unexpected system pack in ' + file);
  return {...ctx, ctx, res, wrk, id};
}

function submit(m, deck, adapt = false) {
  const {S360: S, EBCDIC: E, DOSJOBS: D} = m;
  const cpu = new S.CPU(65536);
  const reader = new S.CardReader(0x00C);
  const printer = new S.Printer(0x00E);
  const con = new S.Console1052(0x01F);
  // Start every job with pristine, writable copies of both 2311 packs.
  const sys = new S.DASD(0x130, new Uint8Array(m.res), 'SYSRES');
  const wrk = new S.DASD(0x132, new Uint8Array(m.wrk), 'WRK11A');
  [reader, printer, con, sys, wrk].forEach(dev => cpu.attach(dev));
  const startup = [...D.IPLCMDS, ...D.ASSGNCMDS].map(x => x.c).concat('');
  const images = deck.map(line => Uint8Array.from(E.encode(line.padEnd(80))));
  const transcript = [];
  let line = '', stopped = '';
  let returned = false, requested = false, loaded = false, cancelled = false;
  con.onType = (kind, ch) => {
    if (kind === 'char') line += ch;
    if (kind === 'cr' || kind === 'echo') {
      if (kind === 'echo') line += ch;
      transcript.push(line.trimEnd());
      // Ignore the initial operator request before the job reaches the reader.
      if (loaded && /^0P08A +INTERV REQ SYSRDR=00C/.test(line)) returned = true;
      line = '';
    }
  };

  function stepJob() {
    cpu.run(100000);
    if (cpu.time > 2400e6 || cpu.instrCount > 30000000 || printer.lines.length > 8000)
      throw Error('Job limit reached. Inspect loops, input and operator messages.');
    if (!requested && cpu.time > 2e6) {
      con.request();
      requested = true;
    }
    if (con.proceed && con.readDone) {
      if (startup.length) con.enter(startup.shift());
      else if (!cancelled) {
        con.enter('CANCEL');
        cancelled = true;
      } else throw Error('Further operator input requested.');
    }
    if (!loaded && !startup.length && cpu.time > 40e6) {
      reader.load(images);
      reader.startKey();
      loaded = true;
    }
    return !returned;
  }

  const restore = adapt ? CobolD.workDrive(wrk) : () => {};
  try {
    cpu.ipl(0x130);
    m.ctx.stepJob = stepJob;
    vm.runInContext('while (stepJob()) {}', m.ctx, {timeout: 60000});
  } catch (error) {
    stopped = error.message;
  } finally {
    restore();
    delete m.ctx.stepJob;
  }
  if (line) transcript.push(line);
  const lines = Array.from(printer.lines, row => row.join(''));
  return {lines, transcript, returned, stopped, res: sys.img, instructions: cpu.instrCount};
}

// Retain the original three-argument COBOL helper and accept an optional language.
function run(m, src, data = '', language = 'cobol') {
  const job = Model30Jobs.make(language, src, data, m.EBCDIC, m.DOSJOBS);
  const execution = submit(m, job.deck, language === 'cobol');
  const status = Model30Jobs.inspect(language, job, execution);
  return {...execution, ...job, status: {...status, instructions: execution.instructions, sysresSHA256: m.id}};
}

function save(r, dir) {
  function write(name, text) {
    fs.writeFileSync(path.join(dir, name), text, {flag: 'wx'});
  }
  write('job.jcl', r.deck.join('\r\n') + '\r\n');
  write('printer.txt', r.lines.join('\r\n'));
  write('console.txt', r.transcript.join('\r\n') + '\r\n');
  write('result.txt', r.status.result ? r.status.result.replace(/\n/g, '\r\n') + '\r\n' : '');
  write('status.json', JSON.stringify(r.status, null, 2) + '\n');
}

module.exports = {open, submit, run, save, original, installed, sha};
