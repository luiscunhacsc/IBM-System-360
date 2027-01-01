#!/usr/bin/env node
'use strict';
// Replay the two teaching volumes from their source files and compare the
// printed reports, including leading spaces, with independent course records.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const catalog = require('../tools/catalog.cjs');
const jobs = new Map();
const cards = file => fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n').replace(/\n$/, '');

for (const dir of ['fortran', 'labs']) {
  const folder = path.join(root, dir);
  const answers = JSON.parse(fs.readFileSync(path.join(folder, 'results.json'), 'utf8'));
  const sources = fs.readdirSync(folder).filter(file => /\.(for|cob)$/.test(file)).sort();
  assert.deepEqual(sources, Object.keys(answers).sort(), 'Check test coverage in ' + dir);
  for (const file of sources) {
    const source = path.join(folder, file);
    const language = file.endsWith('.for') ? 'fortran' : 'cobol';
    const name = file.slice(0, -4).replace(/^\d+_/, '');
    const key = language + '/' + name;
    const input = source.slice(0, -4) + '.data.txt';
    const data = fs.existsSync(input) ? input : null;
    const expected = answers[file];
    if (jobs.has(key)) {
      // The two volumes contain the same FORTRAN exercise under different names.
      assert.equal(key, 'fortran/SEATS');
      assert.equal(cards(source), cards(jobs.get(key).source));
      assert.equal(expected, jobs.get(key).expected);
      assert.equal(data, null);
      continue;
    }
    jobs.set(key, {language, name, source, data, expected});
  }
}

for (const [language, count] of [['cobol', 24], ['fortran', 34]]) {
  const group = catalog[language];
  assert.equal(group.length, count);
  assert.equal(group[0].name, 'SEATS', 'Start both languages at the same problem');
  const names = [...jobs.values()].filter(job => job.language === language).map(job => job.name);
  assert.deepEqual(group.map(job => job.name).sort(), names.sort());
  for (const example of group) {
    const key = language + '/' + example.name;
    const job = jobs.get(key);
    assert.deepEqual(Object.keys(example).sort(), ['data', 'hint', 'name', 'source', 'story', 'title']);
    assert.equal(example.source, cards(job.source), key + ' source');
    assert.equal(example.data, job.data ? cards(job.data) : '', key + ' data');
  }
}
assert.equal(jobs.size, 58);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's360-lessons-'));
try {
  for (const [key, {language, source, data, expected}] of jobs) {
    const args = [path.join(root, 'run360.cjs'), language, source];
    if (data) args.push(data);
    const child = spawnSync(process.execPath, args, {cwd: tmp, encoding: 'utf8', timeout: 90000});
    if (child.error) throw child.error;
    assert.equal(child.status, 0, key + '\n' + child.stdout + child.stderr);
    const folder = /^Run folder: (.+)$/m.exec(child.stdout)?.[1];
    assert(folder, key + ' missing run folder');
    const status = JSON.parse(fs.readFileSync(path.join(folder, 'status.json'), 'utf8'));
    assert(status.ok && status.clean && status.linked && status.returnedToReader, key);
    assert.equal(status.language, language, key);
    assert.equal(status.result, expected, key);
    assert.equal(cards(path.join(folder, 'result.txt')), expected, key + ' saved printout');
    console.log('PASS', key);
  }
  console.log('All 58 lessons passed (24 COBOL D and 34 Basic FORTRAN IV).');
} finally {
  fs.rmSync(tmp, {recursive: true, force: true});
}
