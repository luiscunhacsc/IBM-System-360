// Runs inside the Model 30 application. Both languages use the console's CPU and peripherals.
const cbDesk = (() => {
  const ui = id => document.getElementById('cb' + id);
  const text = (id, value) => { ui(id).textContent = value; };
  const library = __EXAMPLES__;
  const draft = JSON.parse(JSON.stringify(library));
  // The disks can finish mounting before the operator opens either editor.
  const workspace = {cobol: {index: 0, files: {}}, fortran: {index: 0, files: {}}};
  const buttons = {cobol: ui('DeskBtn'), fortran: ui('FortranBtn'), console: ui('MachineBtn')};
  const source = ui('Source'), data = ui('Data'), select = ui('Sample'), paper = ui('Print');
  const stages = $$('#cbDesk .cbStage span');
  const tabs = $$('#cbDesk [data-cb]');
  const names = {result: 'result', printer: '1403 listing', console: '1052 log', job: 'deck'};
  const downloads = {result: 'result.txt', printer: 'printer.txt', console: 'console.txt', job: 'job.jcl'};
  const labels = {result: 'Program output after // EXEC', printer: 'Listing, link map and output',
    console: 'DOS messages and operator replies', job: '80 columns per card'};
  let lang = 'cobol', active = null, snapshot = null, opening = false;
  const state = () => workspace[lang];
  const current = () => draft[lang][state().index];
  const isCobol = () => lang === 'cobol';
  const ext = () => isCobol() ? '.cob' : '.for';
  const compiler = () => isCobol() ? 'COBOL' : 'FORTRAN';
  function setStatus(label, note, level = 'ready') {
    text('Lamp', label);
    text('Message', note);
    ui('Lamp').dataset.state = ui('Message').dataset.state = level;
  }
  function progress(n, complete = false) {
    stages.forEach((s,i) => {
      s.classList.toggle('on', i < n || complete);
      s.classList.toggle('current', i === n && !complete);
    });
  }
  function position() {
    const pos = el => el.value.slice(0,el.selectionStart).split('\n');
    const a = pos(source), b = pos(data);
    text('Count', CobolD.records(source.value).length + ' cards  ·  Row ' + a.length +
       '  ·  Column ' + (a.at(-1).length + 1));
    text('DataCount', CobolD.records(data.value).length + ' records  ·  Column ' +
       (b.at(-1).length + 1) + (isCobol() ? '  ·  SYS004 / 2540R' : '  ·  Unit 1 / 2540R'));
  }
  function present(key, scroll = true) {
    const s = state();
    s.tab = key;
    for (const b of tabs) b.setAttribute('aria-pressed', String(b.dataset.cb === key));
    const value = s.files[key];
    paper.dataset.tab = key;
    paper.dataset.empty = String(!value);
    paper.textContent = value === undefined ? (active ? 'Waiting for the machine…' : 'No job submitted.') :
      (value ? value.replace(/\f/g,'').replace(/ +$/gm,'') : (key === 'result' ? 'No output to display.' : ''));
    if (scroll) { paper.scrollTop = 0; paper.scrollLeft = 0; }
    text('Export', 'Save ' + names[key]);
    ui('Export').disabled = value === undefined || !!active;
    ui('Status').disabled = !s.files.status;
    text('What', labels[key]);
  }
  function lock() {
    const busy = !!active || opening;
    for (const b of Object.values(buttons)) b.disabled = busy;
    for (const id of ['Sample','Reset','Open','OpenData','File','DataFile','AI']) ui(id).disabled = busy;
    ui('Reset').disabled = busy || !!current().custom;
    ui('Run').disabled = busy || !snapshot;
    source.readOnly = data.readOnly = busy;
    ui('Stop').disabled = !active;
  }
  function showReport() {
    const {rec,tab} = state();
    progress(rec?.ok ? 4 : -1, !!rec?.ok);
    if (!rec) {
      if (snapshot) setStatus('Ready', 'Run this deck to start DOS, compile the source, link the program and print the result.');
      else if ($('#packNote').classList.contains('err')) {
        setStatus('Disk error', 'Open this file in a current desktop browser with gzip decompression.', 'fail');
      }
    } else if (rec.ok) {
      setStatus('Job complete', rec.compiler + '  ·  ' + rec.cards + ' cards  ·  No diagnostics.');
    } else {
      const clue = rec.diagnostics.find(s => s.includes("'PIC'")) || rec.error;
      setStatus('Check job', clue + (/'PIC'/.test(clue) ? '  Use PICTURE in full.' : ''), 'fail');
    }
    present(tab || 'result');
    if (tab === 'printer' && rec?.diagnostics.length) {
      const idx = state().files.printer.split('\n').findIndex(l => l.includes(rec.diagnostics[0]));
      paper.scrollTop = Math.max(0,idx - 3) * 22;
    }
  }
  function clearRun() {
    Object.assign(state(), {files: {}, rec: null, tab: 'result'});
    showReport();
    position();
  }
  function edit() {
    current().source = source.value;
    current().data = data.value;
    clearRun();
  }
  function displayDraft() {
    const d = current();
    select.value = String(state().index);
    source.value = d.source;
    data.value = d.data;
    source.setSelectionRange(0,0);
    data.setSelectionRange(0,0);
    source.scrollTop = data.scrollTop = source.scrollLeft = data.scrollLeft = ui('Scale').scrollLeft = 0;
    text('Story',d.story);
    text('Try',d.hint);
    position();
    lock();
    if (state().files) showReport();
    else clearRun();
  }
  function options() {
    select.replaceChildren();
    draft[lang].forEach((d,i) => select.add(new Option(d.name + '   /   ' + d.title, i)));
  }
  function view(next) {
    if (active || opening || !Object.hasOwn(buttons,next)) return;
    const desk = next !== 'console';
    document.body.classList.toggle('cbMode', desk);
    for (const [k,b] of Object.entries(buttons)) b.setAttribute('aria-pressed',String(k === next));
    if (desk) {
      lang = next;
      ui('Desk').dataset.language = lang;
      text('Run','Run ' + compiler());
      text('Open','Open ' + ext());
      text('Save','Save ' + ext());
      ui('File').accept = (isCobol() ? '.cob,.cbl' : '.for,.f,.f77') + ',.txt,text/plain';
      source.setAttribute('aria-label',compiler() + ' source');
      data.placeholder = 'Optional · Try ' + (isCobol() ? 'SHIP' : 'SHOW') + ' for a data deck.';
      ui('CobTips').hidden = !isCobol();
      ui('ForTips').hidden = isCobol();
      text('System','DOS/360 26.2  ·  ' + (isCobol() ? '360N-CB-452' : '360N-FO-451') + '  ·  64 KB');
      options();
      displayDraft();
    } else {
      renderPrinter();
      renderTyper();
      window.dispatchEvent(new Event('resize'));
    }
    window.scrollTo(0,0);
  }
  for (const [name,button] of Object.entries(buttons)) button.onclick = () => {
    view(name);
    try { history.replaceState(null,'','#' + name); } catch { /* Optional on file URLs. */ }
  };
  select.onchange = () => {
    state().index = Number(select.value);
    state().files = null;
    displayDraft();
  };
  ui('Reset').onclick = () => {
    const d = current(), original = library[lang][state().index];
    if (!original) return;
    if ((d.source !== original.source || d.data !== original.data) &&
      !confirm('Discard the changes to this example?')) return;
    Object.assign(d,original);
    state().files = null;
    displayDraft();
  };
  for (const el of [source,data]) {
    el.oninput = edit;
    for (const key of ['click','keyup','select','focus','selectionchange']) el.addEventListener(key,position);
  }
  source.onscroll = () => { ui('Scale').scrollLeft = source.scrollLeft; };
  for (const b of tabs) b.onclick = () => present(b.dataset.cb);
  const save = (name,s) => downloadText(name,s.replace(/\r?\n/g,'\r\n').replace(/([^\n])$/,'$1\r\n'));
  ui('Save').onclick = () => save(current().name + ext(), source.value);
  ui('SaveData').onclick = () => save(current().name + '.data.txt',data.value);
  ui('Export').onclick = () => save(downloads[state().tab],state().files[state().tab]);
  ui('Status').onclick = () => save('status.json',state().files.status);
  for (const [button,file] of [['Open','File'],['OpenData','DataFile']]) {
    ui(button).onclick = () => ui(file).click();
    ui(file).onchange = async () => {
      const f = ui(file).files[0];
      ui(file).value = '';
      if (!f || active || opening) return;
      opening = true;
      lock();
      try {
        if (f.size > 1048576) throw Error('Choose a text file of at most 1 MiB.');
        const contents = (await f.text()).replace(/\r\n?/g, '\n');
        if (file === 'File') {
          const drafts = draft[lang];
          let idx = drafts.findIndex(d => d.custom);
          const name = f.name.replace(/\.[^.]+$/,'').replace(/[^\w-]/g,'_').slice(0,38) || 'MYJOB';
          if (idx < 0) idx = drafts.length;
          else if (!confirm('Replace the imported source and data for ' + compiler() + '?')) return;
          drafts[idx] = {custom:true, name, title:'Imported', source:contents, data:'',
            story:'Your source file', hint:'If this program reads cards, load the matching data file before running.'};
          state().index = idx;
          state().files = null;
          options();
          displayDraft();
        } else {
          data.value = contents;
          edit();
        }
      } catch (e) { setStatus('File error',e.message,'fail'); }
      finally { opening = false; lock(); }
    };
  }

  // The worksheet stays local and has separate drafts. Never insert an editor's contents into a prompt.
  const worksheet = __WORKSHOP__;
  ui('AI').onclick = () => {
    const frame = ui('Frame');
    const chosen = document.body.classList.contains('cbMode') ? lang : 'fortran';
    const choose = () => frame.contentDocument?.getElementById(chosen)?.click();
    if (!frame.hasAttribute('srcdoc')) {
      frame.addEventListener('load', choose, {once:true});
      frame.srcdoc = worksheet;
    } else choose();
    ui('Workshop').showModal();
  };
  ui('Close').onclick = () => ui('Workshop').close();

  function finish(stopped = '') {
    const a = active;
    if (!a) return;
    a.detach();
    const lines = prt.lines.map(l => l.join(''));
    const transcript = typed.slice();
    while (transcript.length && !transcript.at(-1)) transcript.pop();
    const end = transcript.lastIndexOf('EOJ ' + a.job.jobName);
    const returned = end >= 0 && transcript.slice(end + 1).some(l => /^0P08A +INTERV REQ SYSRDR=00C/.test(l));
    const rec = Model30Jobs.inspect(lang, a.job, {lines,transcript,returned,stopped});
    rec.instructions = cpu.instrCount - a.n;
    state().rec = rec;
    state().files = {job:a.job.deck.join('\n'), result:rec.result, printer:lines.join('\n'),
      console:transcript.join('\n'), status:JSON.stringify(rec,null,2)};
    state().tab = rec.ok ? 'result' : rec.diagnostics.length ? 'printer' : 'console';
    active = null;
    if (stopped) { powerOff(); rdr.hopper = []; render.all(); }
    lock();
    showReport();
    if (window.innerWidth <= 980) ui('Message').scrollIntoView({block:'center'});
  }
  function boot(a) {
    if (active !== a) return;
    try {
      SETUPS.ready();
      // Cold IPL. Reset timer phase, processor state and drive positions before each job.
      cpu.time = 0;
      cpu.timerAcc = 0;
      for (const key of Object.keys(cpu.psw)) cpu.psw[key] = 0;
      cpu.mem.fill(0);
      cpu.gpr.fill(0);
      cpu.fpr.fill(0n);
      cpu.keys?.fill(0);
      PACKS.forEach((p,i) => {
        const d = DRIVES[p.addr];
        d.online = true;
        d.cyl = d.head = d.seeks = 0;
        d.img.set(snapshot[i]);
      });
      M.jobPrintStart = 0;
      SETUPS.dosUp();
      if (!DOS.up || cpu.manual || cpu.load) throw Error('DOS startup failed. See the 1052 console.');
      if (isCobol()) a.detach = CobolD.workDrive(DRIVES[0x132]);
      const name = a.job.jobName;
      DECKS.dos_desk = {name:'// JOB ' + name, dos:true, job:{name,source:source.value},
        cards:() => a.job.deck.map(card => Uint8Array.from(EB.encode(card)))};
      placeDeck('dos_desk');
      $('#rdrStart').click();
      a.from = typed.length - 1;
      a.started = true;
      progress(0);
    } catch (e) { finish(e.message); }
  }
  function run() {
    if (!snapshot || active || opening) return;
    let job;
    try { job = Model30Jobs.make(lang, source.value, data.value, EB, DJ); }
    catch (e) { clearRun(); setStatus('Check cards',e.message,'fail'); return; }
    if ((workshop.active || E.lesson || rdr.hopper.length || (jobs.current && !jobs.current.finished)) &&
        !confirm('Running ' + compiler() + ' will reset this console session. Save your printout first. Continue?')) return;
    workshop.leave();
    leaveLesson();
    clearRun();
    setStatus('Starting DOS','Loading the supervisor from SYSRES on drive 130.','busy');
    const a = active = {job, detach:() => {}, n:cpu.instrCount, phase:-1, cancelled:false};
    lock();
    state().files.job = job.deck.join('\n');
    present('result');
    requestAnimationFrame(() => requestAnimationFrame(() => boot(a)));
  }
  function tick() {
    if (!snapshot) {
      if (packsReady) {
        snapshot = PACKS.map(p => DRIVES[p.addr].img.slice());
        lock();
        showReport();
      } else if ($('#packNote').classList.contains('err')) showReport();
      return;
    }
    const a = active;
    if (!a?.started) return;
    const tail = typed.slice(a.from);
    if (tail.some(l => /^0P08A +INTERV REQ SYSRDR=00C/.test(l))) return finish();
    if (con.proceed && con.readDone) {
      if (a.cancelled) return finish('Further operator input requested. See the 1052.');
      a.cancelled = true;
      con.enter('CANCEL');
    }
    if (cpu.instrCount - a.n > 30000000 || cpu.time > 2400e6 || prt.lines.length > 8000)
      return finish('Job limit reached. Check the input and loops, then resubmit.');
    if (a.last === prt.lines.length && state().tab !== 'console') return;
    a.last = prt.lines.length;
    const lines = prt.lines.map(l => l.join('').trimEnd());
    const phase = lines.includes('// EXEC') ? 3 : lines.includes('// EXEC LNKEDT') ? 2 :
      lines.includes('// EXEC ' + compiler()) ? 1 : 0;
    if (phase !== a.phase) {
      a.phase = phase;
      progress(phase);
      setStatus('Running', ['Reading the 2540 deck.', 'IBM ' + (isCobol() ? 'COBOL D' : 'Basic FORTRAN IV') +
        ' is reading the program.', 'DOS is calling the linkage editor.',
        'The Model 30 is executing the linked program.'][phase], 'busy');
    }
    state().files.printer = lines.join('\n');
    state().files.console = typed.join('\n');
    if (['printer','console'].includes(state().tab)) {
      present(state().tab,false);
      paper.scrollTop = paper.scrollHeight;
    }
  }
  ui('Stop').onclick = () => {
    if (!active) return;
    if (active.started) return finish('Stopped by the operator. Run again to start fresh.');
    // Canceling before IPL must not label a previous printout as the new job.
    active = null;
    lock();
    clearRun();
    setStatus('Stopped','Stopped by the operator before submission.');
  };
  ui('Run').onclick = run;
  function viewFromLocation() {
    const name = location.hash.slice(1).toLowerCase();
    view(Object.hasOwn(buttons, name) ? name : 'console');
  }
  window.addEventListener('hashchange', viewFromLocation);
  viewFromLocation();
  return {tick,live:() => !!active?.started};
})();
