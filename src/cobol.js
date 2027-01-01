// COBOL D workbench. Use the same card builder and evidence checks in Node and the browser.
(function (G) {
  'use strict';
  function guard(yes, why) { if (!yes) throw new Error(why); }
  function records(text) {
    const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    return normalized.length ? normalized.replace(/\n$/, '').split('\n') : [];
  }

  // jobs.js has already converted these rows to card images and checked the character set.
  function deck(source, data, jobs) {
    const jobName = 'COBD';
    source.forEach((card, i) => {
      const prefix = 'Source card ' + (i + 1) + '. ';
      guard(/^[ A-Z0-9]{6}[ D*/-]/.test(card),
        prefix + 'Start headings in column 8. Leave column 7 blank on ordinary lines.');
      guard(/^[ A-Z0-9]*$/.test(card.slice(72)),
        prefix + 'Keep code in columns 8–72 and use only a sequence tag in 73–80.');
    });
    const deck = [...jobs.JOBHEAD(jobName).slice(0, -2),
      '// OPTION LINK,LIST,ERRS', '// EXEC COBOL', ...source,
      '/*', '// EXEC LNKEDT', "// ASSGN SYS004,X'00C'", '// EXEC', ...data, '/*', '/&'];
    return {deck, units: 1, jobName};
  }

  // IBM A26-5988-2, p. 22. READ COUNT starts at the next address marker.
  // On the 2311, R0 has none. Wrap to the first physical user record on
  // a single-track search. Retain the drive's normal AT_COUNT transition.
  // Only install this adapter on 132 while a COBOL deck is being processed.
  function workDrive(d) {
    guard(d.addr === 0x132, 'Expected the WRK11A drive at 132.');
    const saved = d.command, own = Object.hasOwn(d, 'command');
    let wrapped = false;
    d.command = function(cmd, out, count, done) {
      if (cmd === 0x12) {
        const recs = this.records();
        if (this.recIdx < 0 && recs.length && recs[0].rec === 0) this.recIdx = 0;
        if (this.recIdx + 1 >= recs.length && !wrapped && recs.length > 1) {
          this.recIdx = 0;
          this.stage = 0;
          wrapped = true;
        }
      } else if (cmd !== 0x03 && cmd !== 0x04) {
        wrapped = false;
      }
      return saved.call(this, cmd, out, count, done);
    };
    return () => { if (own) d.command = saved; else delete d.command; };
  }

  function inspect(lines, transcript, returned, stopped = '') {
    const paper = lines.map(s => s.trimEnd());
    const start = paper.indexOf('// EXEC');
    const end = paper.findLastIndex(s => /^EOJ COBD +\d\d\.\d\d\.\d\d,DURATION /.test(s));
    const header = paper.slice(0, start < 0 ? paper.length : start);
    const banner = header.some(s => /LINE NO\..*CBDCL3-10/.test(s));
    const diagnostics = header.filter(s =>
      /^\s*(?:\d+-\s*\d+\s+)?IJS\d{3}I\b/.test(s) && !s.startsWith('IJS705I'));
    const clean = header.some(s => /^IJS705I\s+NO DIAGNOSTICS IN THIS COMPILATION\./.test(s));
    const suspect = header.find(s =>
      /UNRESOLVED ADDRESS|EXECUTION CANCELLED|COMPILATION CANCELLED|NO OBJECT DECK|STATEMENT OUT OF SEQUENCE/.test(s));
    const trouble = transcript.find(s =>
      /^(?:\d[A-Z]\d\d[DI]\s+.*(?:CANCEL|PROBLEM PROGRAM|INTERRUPT|NOT FOUND|REJECT|OUT OF SEQUENCE|ABNORMAL)|\d[A-Z]\d\dD\s|IJS\d{3}I\s)/.test(s));
    const compile = header.indexOf('// EXEC COBOL');
    const link = header.indexOf('// EXEC LNKEDT');
    const linked = compile > 0 && link > compile && header.some(s => /DISK LINKAGE EDITOR DIAGNOSTIC/.test(s))
      && !header.some(s => /UNRESOLVED ADDRESS/.test(s));
    const complete = banner && linked && start > link && end > start && returned && transcript.includes('EOJ COBD');
    const error = stopped || (suspect || trouble || '').trim() || (complete ? '' : 'The job did not complete all checks.');
    const rows = !error ? paper.slice(start + 1, end) : [];
    while (rows.length && !rows[0]) rows.shift();
    while (rows.length && !rows.at(-1)) rows.pop();
    return {ok: !error, error, clean, compiler: banner ? 'IBM DOS/360 COBOL D · CBDCL3-10' : '', linked,
      returnedToReader: !!returned, diagnostics: diagnostics.map(s => s.trim()), result: rows.join('\n')};
  }
  G.CobolD = {deck, workDrive, inspect, records};
})(globalThis);
