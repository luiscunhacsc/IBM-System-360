// The offline desk and the Node runner submit the same 80-column cards.
// Load cobol.js first. Only the COBOL job needs its temporary WRK11A adapter.
(function (G) {
  'use strict';
  const cobol = G.CobolD;
  function check(ok, message) {
    if (!ok) throw new Error(message);
  }

  function cards(text, label, uppercase, E) {
    const rows = cobol.records(text);
    check(rows.length <= 2000, label + ' exceeds 2,000 cards.');
    return rows.map((row, i) => {
      const where = label + ' card ' + (i + 1) + '. ';
      check(!/[^ -~]/.test(row), where + 'Use plain ASCII and spaces in place of tabs.');
      check(row.length <= 80, where + 'This card exceeds 80 columns.');
      check(!/^ *(?:\/[/*&]|\* *\$\$)/.test(row), where + 'Omit DOS control cards and delimiters.');
      const card = (uppercase ? row.toUpperCase() : row).padEnd(80);
      check(E.decode(E.encode(card)) === card, where + 'Character unavailable on the trainer.');
      return card;
    });
  }

  function fortranDeck(source, data, D) {
    const jobName = 'YOURS';
    const deck = Array.from(D.JOBHEAD(jobName));
    let units = 0, pending = false;
    source.forEach((card, i) => {
      if (!card.trim()) return;
      const label = 'Source card ' + (i + 1) + '. ';
      if (card[0] !== 'C') {
        check(/^[ 0-9]{5}/.test(card), label + 'Use a numeric label or spaces in 1-5. Begin statements in 7.');
        check(/^[ 0-9]*$/.test(card.slice(72)), label + 'Keep statements in 7-72 and numeric tags in 73-80.');
      }
      // A subroutine or function gets a separate compilation before the single link step.
      if (units && !pending) deck.push('/*', '// EXEC FORTRAN');
      deck.push(card);
      pending = true;
      if (/^ {5}[ 0] *END *$/.test(card.slice(0, 72))) {
        units++;
        pending = false;
      }
    });
    check(units && !pending, 'Finish each FORTRAN unit with a separate END. Place comments before END.');
    deck.push(...D.JOBTAIL.slice(0, -1));
    if (data.length) deck.push(...data, '/*');
    deck.push('/&');
    return {deck, units, jobName};
  }

  function make(language, sourceText, dataText, E, D) {
    check(language === 'cobol' || language === 'fortran', 'Choose cobol or fortran.');
    const source = cards(sourceText, 'Source', true, E);
    const data = cards(dataText, 'Data', language === 'fortran', E);
    check(source.some(card => card.trim()), 'The source file is empty.');
    const job = language === 'cobol' ? cobol.deck(source, data, D) : fortranDeck(source, data, D);
    return {...job, deck: job.deck.map(card => card.padEnd(80)), sourceCount: source.length,
      dataCount: data.length};
  }

  function inspectFortran(run, units) {
    const paper = run.lines.map(line => line.trimEnd());
    const start = paper.indexOf('// EXEC');
    const link = paper.indexOf('// EXEC LNKEDT');
    const end = paper.findLastIndex(line => /^EOJ YOURS +\d\d\.\d\d\.\d\d,DURATION /.test(line));
    const header = paper.slice(0, start < 0 ? paper.length : start);
    const compiler = header.find(line => line.includes('360N-FO-451'))?.trim() || '';
    const compiled = header.filter(line => /^ +COMPILATION COMPLETE +AMOUNT OF COMMON /.test(line)).length;
    const diagnostics = header.filter(line => /^ *(?:\d+\) |COMPILATION TERMINATED|\d+ UNRESOLVED ADDRESS)/.test(line));
    const clean = !!compiler && compiled === units && diagnostics.length === 0;
    const linked = link > 0 && start > link && header.some(line => /DISK LINKAGE EDITOR DIAGNOSTIC/.test(line))
      && !header.some(line => /UNRESOLVED ADDRESS/.test(line));
    const complete = clean && linked && end > start && run.returned && run.transcript.includes('EOJ YOURS');
    const rows = complete ? paper.slice(start + 1, end) : [];
    while (rows.length && !rows[0]) rows.shift();
    while (rows.length && !rows.at(-1)) rows.pop();
    return {ok: complete, error: '', clean, compiler, units, compiled, linked,
      returnedToReader: run.returned, diagnostics: diagnostics.map(line => line.trim()), result: rows.join('\n')};
  }

  function inspect(language, job, run) {
    check((language === 'cobol' && job.jobName === 'COBD') || (language === 'fortran' && job.jobName === 'YOURS'),
      'Language and submitted deck do not match.');
    const status = language === 'cobol'
      ? cobol.inspect(run.lines, run.transcript, run.returned, run.stopped)
      : inspectFortran(run, job.units);
    // DOS can still report EOJ for a cancellation. Check both paper devices.
    const failure = run.transcript.find(s => /^(?:CANCEL$|[0-9][A-Z]\d\d[DI] +.*(?:CANCEL|INTERRUPT|NOT FOUND|OUT OF SEQUENCE|ABNORMAL|PROBLEM PROGRAM))/.test(s));
    const runtime = run.lines.find(line => /^ *(?:IJT|IHD)\d{3}[A-Z]\b/.test(line));
    if (runtime) status.diagnostics.push(runtime.trim());
    if (!status.ok || !status.clean || run.stopped || failure || status.diagnostics.length) {
      status.ok = false;
      status.error = run.stopped || status.diagnostics[0] || failure || status.error || 'Job completion could not be verified.';
      status.result = '';
    }
    return {...status, language, jobName: job.jobName, units: job.units,
      sourceCards: job.sourceCount, dataCards: job.dataCount, cards: job.deck.length};
  }

  G.Model30Jobs = {make, inspect};
})(globalThis);
