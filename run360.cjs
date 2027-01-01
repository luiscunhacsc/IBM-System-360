#!/usr/bin/env node
'use strict';
// Run a COBOL D or Basic FORTRAN IV job using the Model 30 embedded in index.html.
const fs = require('node:fs');
const path = require('node:path');
const help = `Run from the checkout with Node.js 22 or 24. No packages are required.

  node run360.cjs cobol path.cob [data.txt]
  node run360.cjs fortran path.f [data.txt]

Examples
  node run360.cjs cobol labs/13_SHIP.cob labs/13_SHIP.data.txt
  node run360.cjs fortran examples/hello.for

Use plain ASCII, spaces and one card per line. Omit DOS control cards.
Keep COBOL source in columns 8-72 and FORTRAN statements in 7-72.
For multiple FORTRAN units, place the main program first and finish
each unit with its own END. Use READ on unit 1 for FORTRAN data cards.
For COBOL, SYS004 is assigned to the 2540 reader at execution time.

Each submitted job gets a new directory under runs/ in the working
directory. It contains source.cob or source.for, optional data.txt,
job.jcl, printer.txt, console.txt, result.txt and status.json.
Input files can each contain up to 2,000 cards of 80 columns, 1 MiB max.
The host stops after about 30 million instructions, 8,000 printer lines,
2,400 simulated seconds or a 60-second execution timeout.

Exit 0 means the job completed without detected diagnostics. Check the
printed answers separately. Exit 1 means a failed or unverified job.
Exit 2 means invalid input, a setup problem or a file error.`;

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function input(file, label) {
  const stat = fs.statSync(file);
  check(stat.isFile() && stat.size <= 1048576, label + ' must be a regular file of at most 1 MiB.');
  const raw = fs.readFileSync(file);
  return {raw, text: raw.toString('utf8')};
}

function main(args) {
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    console.log(help);
    return 0;
  }
  const [language, srcFile, dataFile] = args;
  check((args.length === 2 || args.length === 3) && ['cobol', 'fortran'].includes(language), help);
  const host = require('./tools/machine.cjs');
  const isCobol = language === 'cobol';
  const source = input(srcFile, 'Source');
  const data = dataFile === undefined ? null : input(dataFile, 'Data');
  const trainer = 'index.html';
  const m = host.open(path.join(__dirname, trainer));
  check(m.id === host.installed, 'Unexpected system pack in ' + trainer);
  const job = globalThis.Model30Jobs.make(language, source.text, data?.text || '', m.EBCDIC, m.DOSJOBS);
  const root = path.resolve('runs');
  fs.mkdirSync(root, {recursive:true, mode:0o700});
  check(fs.lstatSync(root).isDirectory(), 'Expected a local runs directory.');
  const dir = fs.mkdtempSync(path.join(root, language + '-'));
  console.log('Run folder: ' + dir);
  const save = (name, bytes) => fs.writeFileSync(path.join(dir, name), bytes, {flag:'wx'});
  save(isCobol ? 'source.cob' : 'source.for', source.raw);
  if (data) save('data.txt', data.raw);
  // Only the COBOL job needs the WRK11A adapter. Both disks live in RAM.
  const run = host.submit(m, job.deck, isCobol);
  const status = globalThis.Model30Jobs.inspect(language, job, run);
  Object.assign(status, {
    trainer, instructions: run.instructions, sysresSHA256: m.id,
    sourceSHA256: host.sha(source.raw), dataSHA256: data ? host.sha(data.raw) : null,
    deckSHA256: host.sha(job.deck.join('\r\n') + '\r\n')
  });
  host.save({...run, deck: job.deck, status}, dir);
  if (!status.ok) {
    console.error(status.error + '\nInspect printer.txt and console.txt in the run folder.');
    return 1;
  }
  console.log(status.compiler);
  console.log(status.result || '(No program lines on the 1403.)');
  console.log('Normal end of job. Check the printed values.');
  return 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
