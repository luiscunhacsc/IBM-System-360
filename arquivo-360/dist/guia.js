'use strict';
(()=>{
const cardBar=$('#cardCoach'),jobBar=$('#jobCoach'),inside=$('#inside');
let hit=null,guideFrame=null,dispose=()=>{},mode='',cardStep=0;
function unmark(){
 if(hit){hit.classList.remove('beacon');hit.removeAttribute('data-guided');hit=null}
}
function illuminate(el,contextOnly=false){
 unmark(); if(!el)return;
 hit=el;el.classList.add('beacon');el.setAttribute('data-guided',contextOnly?'context':'true');
 requestAnimationFrame(()=>{
  if(hit!==el||!el.isConnected)return;
  const r=el.getBoundingClientRect();
  if(el.ownerDocument===document){
   const top=cardBar.offsetHeight+$('#mast').offsetHeight+26;
   window.scrollBy({top:r.top-top-Math.max(0,(innerHeight-top-r.height)/2),behavior:'instant'})
  }else{
   const w=el.ownerDocument.defaultView;
   if(r.top<15||r.bottom>w.innerHeight-15)w.scrollBy({top:r.top-Math.max(16,(w.innerHeight-r.height)/2),behavior:'instant'})
  }
 })
}
function coach(bar,step,title,help,target,btn='',go=null){
 bar.hidden=false;
 const q=k=>bar.querySelector(k);
 q('small').textContent=AR360.tr(step);q('strong').textContent=AR360.tr(title);q('span').textContent=AR360.tr(help);
 const b=q('.follow');b.hidden=!btn;b.textContent=AR360.tr(btn);b.onclick=go;
 b.classList.toggle('pulse-next',Boolean(btn));
 illuminate(target,Boolean(btn))
}
function endCards(){
 if(!cardStep)return;
 cardStep=0;cardBar.hidden=true;unmark();$('#cardStart').textContent=AR360.tr('Guiar a perfuração')
}
function cards(i){
 cardStep=i;$('#cardStart').textContent=AR360.tr('Recomeçar a perfuração');
 const tip=(...v)=>coach(cardBar,'Cartão · '+i+'/4',...v);
 if(i===1)tip('Perfura o primeiro cartão','Carrega no botão «Usar AMS3» assinalado a amarelo. O exemplo ocupa quatro colunas.',$('#example'));
 if(i===2)tip('Lê os sete furos','Nas primeiras três colunas há dois furos por letra. Na quarta, um único furo na linha 3 representa o algarismo 3.',$('#card'),'Experimentar outro texto',()=>cards(3));
 if(i===3)tip('Escreve no campo realçado','Substitui AMS3 pelas tuas iniciais. Vê como a posição dos furos muda a cada tecla.',field);
 if(i===4)tip('Lê o teu cartão',$('#n').textContent+'. Cada espaço ocupa uma coluna sem furos. Podes continuar a escrever ou iniciar o exercício SEATS.',$('#card'),'Guiar o programa',()=>start('fortran'));
}
$('#cardStart').onclick=()=>cards(1);
cardBar.querySelector('.stopWalk').onclick=endCards;
$('#example').addEventListener('click',()=>{if(cardStep)cards(2)});
$('#erase').addEventListener('click',()=>{if(cardStep)cards(3)});
field.addEventListener('input',()=>{
 if(!cardStep)return;
 if(cardStep===1||cardStep===2){cards(3);return}
 if(!field.value.trim()||field.value==='AMS3'){if(cardStep===4)cards(3);return}
 if(cardStep===3||hit===$('#card')){
  cardStep=4;
  coach(cardBar,'Cartão · 4/4','Confere o teu cartão','',null,'Ver cartão',()=>{cards(4);field.blur()});
 }
 cardBar.querySelector('span').textContent=AR360.tr($('#n').textContent+'. Cada espaço ocupa uma coluna sem furos.')
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!view.open)endCards()});
document.querySelectorAll('a[href^="#"],[data-open]').forEach(x=>x.addEventListener('click',endCards));
function stop(){
 dispose();dispose=()=>{};unmark();jobBar.hidden=true;
 if(guideFrame){$('#dtitle').textContent=AR360.tr('SEATS · Exploração livre');inside.textContent=AR360.tr('Retomar guia');inside.hidden=false}
}
const resume=$('#resumeHome');
let parked=false,lastPhase='',parkedPhase='',parkedMode='';
function cleanup(){
 if(!parked && guideFrame){
  const keep=view.returnValue==='home';
  parkedPhase=jobBar.hidden?'free':lastPhase;parkedMode=mode;
  stop();
  if(keep){
   guideFrame.hidden=true;guideFrame.style.display='none';
   parked=true;resume.hidden=false
  }else{
   guideFrame.remove();guideFrame=null;resume.hidden=true
  }
 }
 inside.textContent=AR360.tr('Guia SEATS');inside.hidden=true;direct.hidden=false;
 view.returnValue=''
}
resume.onclick=()=>start(parkedMode,true);
view.addEventListener('close',cleanup);
jobBar.querySelector('.stopWalk').onclick=stop;
$('#jobStart').onclick=()=>start($('#run').dataset.open);
$('#deskStart').onclick=()=>start($('#run').dataset.open);
inside.onclick=()=>start(guideFrame?mode:direct.hash==='#cobol'?'cobol':'fortran');
function start(lang,resuming=false){
 endCards();mode=lang;$('#archiveLinks').hidden=true;inside.hidden=true;mag.hidden=true;direct.hidden=true;
 $('#dtitle').textContent=AR360.tr('SEATS · Sessão de treino');
 if(!view.open)showViewer()
 if($('#trainer')){$('#trainer').hidden=true;$('#trainer').style.display='none'}
 $('#exit').focus();
 if(guideFrame){
  const restore=parked&&lang===parkedMode?parkedPhase:'';
  parked=false;resume.hidden=true;guideFrame.hidden=false;guideFrame.style.display='block';
  if(resuming&&restore==='free'){stop();return}
  coach(jobBar,'SEATS','A preparar a consola…','Aguarda pela indicação do primeiro passo.',null);
  connect(guideFrame,lang,restore);return
 }
 lastPhase='';
 coach(jobBar,'SEATS','A preparar a consola…','Podes usar Início para sair e retomar o treino neste separador.',null);
 const fr=document.createElement('iframe');fr.title=AR360.tr('Emulador guiado · SEATS');fr.id='guided';fr.allow='fullscreen';
 guideFrame=fr;fr.onload=()=>{if(guideFrame===fr&&!jobBar.hidden)connect(fr,mode)};
 fr.src='sessao.html';content.append(fr);
}
function connect(fr,lang,restore=''){
 dispose();let d=fr.contentDocument;
 if(!d?.querySelector('#cbRun'))return;
 const find=key=>d.querySelector(key);
 if(!find('#guideStyle')){
  const sheet=d.createElement('style');sheet.id='guideStyle';
  sheet.textContent=`
   body .beacon{outline:4px solid #f4ff00!important;outline-offset:1px!important;box-shadow:0 0 0 1px #121f2b,0 0 0 6px #0e1a26,0 0 12px 6px #f4ff0060;position:relative!important;z-index:5!important}
   #cbSource.beacon,#cbPrint.beacon{outline-offset:-5px!important;box-shadow:inset 0 0 0 6px #162733}
   #cbSource.beacon::selection{background:#ffef00;color:#111}
   #cbPrint mark{outline:2px solid #192525;background:#f4ff00;color:#080909;font-weight:bold}
   .cbTabs,.cbPanel:has(.beacon),.cbNav:has(.beacon){overflow:visible!important}
   #cbSwitch .cbNav:has(.beacon){padding:6px}
   #cbDesk .cbTabs:has(.beacon){padding:8px;gap:7px;flex-wrap:wrap}
   @media(max-width:630px){#cbSwitch .cbNav:has(.beacon){display:flex;flex-wrap:wrap}#cbSwitch .cbNav:has(.beacon) button{min-width:0;padding:9px 5px}}

@keyframes proximoClique {
  0%,100% {box-shadow:0 0 0 2px #111f2a,0 0 0 7px #141d22,0 0 0 7px #efff0000,0 0 4px 7px #efff0010}
  43% {box-shadow:0 0 0 2px #111f2a,0 0 0 7px #141d22,0 0 0 10px #f4ff00ef,0 0 15px 11px #edff008a}
  84% {box-shadow:0 0 0 2px #111f2a,0 0 0 7px #141d22,0 0 0 15px #f4ff0000,0 0 20px 13px #edff0000}
}
@media (prefers-reduced-motion:no-preference) {
  button.beacon:not(:disabled)[data-guided="true"], input.beacon[data-guided="true"], select.beacon[data-guided="true"], .coach button.pulse-next:not([hidden]) {
    animation:proximoClique 1.65s ease-in-out infinite;
    transition:none;
  }
}

@keyframes proximaEdicao {
  0%,100% {box-shadow:inset 0 0 0 6px #162733,inset 0 0 0 6px #efff0000}
  46% {box-shadow:inset 0 0 0 6px #162733,inset 0 0 12px 9px #f4ff00db}
}
@media (prefers-reduced-motion:no-preference){
  #cbSource.beacon:not([readonly])[data-guided="true"]{animation:proximaEdicao 1.65s ease-in-out infinite}
}
  `;d.head.append(sheet)
 }
 const target=lang==='cobol'?'#cbDeskBtn':'#cbFortranBtn',name=lang==='cobol'?'COBOL D':'FORTRAN IV';
 const run=find('#cbRun'),lamp=find('#cbLamp'),sel=find('#cbSample'),source=find('#cbSource'),print=find('#cbPrint');
 const active=()=>find(target).getAttribute('aria-pressed')==='true';
 const isSeat=()=>sel.selectedOptions[0]?.textContent.trim().startsWith('SEATS');
 const sale=()=>source.value.match(lang==='cobol'?/ADMITTED\s+PICTURE\s+999\s+VALUE\s+(\d+)\./i:/\bSOLD\s*=\s*(\d+)\b/i);
 const nSold=()=>Number(sale()?.[1]);let phase='',key='',alive=true;
 const tip=(id,num,title,help,el,b,action)=>{
  if(key===id)return;
  key=id;phase=id;lastPhase=id;coach(jobBar,'SEATS · '+num+'/8',title,help,el,b,action)
 };
 const retry=()=>{key='';refresh()};
 const check=()=>{
  if(!active()||!isSeat()){retry();return}
  runStep()
 };
 function runStep(){
  const n=nSold();
  if(n!==87&&n!==109){
   tip('wrong',2,'Confere o código','Para usar o enunciado original, escolhe Reset example. Se quiseres conservar as alterações, guarda o código primeiro.',find('#cbReset'));return
  }
  tip('go'+n,n===87?3:7,'Executa o programa','Carrega em '+run.textContent+'. O DOS/360 lê os cartões, compila o programa e executa-o.',run)
 }
 function change(){
  const m=sale();if(!m){retry();return}
  const i=m.index+m[0].lastIndexOf(m[1]);
  tip('edit',6,'Vende mais 22 bilhetes','Clica em «Substituir por 109» ou escreve 109 sobre o 87 selecionado'+(lang==='cobol'?' no cartão 000100. Mantém o ponto final.':' na linha SOLD=87.'),source,'Substituir por 109',()=>{
    const now=sale();if(!now||now[1]!=='87'){retry();return}
    const k=now.index+now[0].lastIndexOf(now[1]);
    source.setRangeText('109',k,k+2,'end');source.dispatchEvent(new Event('input',{bubbles:true}))
  });
  source.focus({preventScroll:true});source.setSelectionRange(i,i+m[1].length);
  source.scrollTop=Math.max(0,(source.value.slice(0,i).split('\n').length-3)*parseFloat(fr.contentWindow.getComputedStyle(source).lineHeight));
  source.scrollLeft=Math.max(0,(i-source.value.lastIndexOf('\n',i))*10-source.clientWidth+45)
 }
 function other(){
  const next=lang==='cobol'?'fortran':'cobol';mode=next;
  connect(fr,next)
 }
 function report(){
  const n=nSold(),second=n===109;
  if(print.dataset.tab!=='result'&&print.dataset.tab!=='printer'){
   tip('return',second?8:4,'Volta ao resultado','Seleciona Result para veres apenas a resposta do programa.',find('[data-cb="result"]'));return
  }
  const clean=print.textContent,match=lang==='cobol'?/SEATS LEFT +0*([0-9]+)\s*$/m:/^\s*0*([0-9]+) +SEATS LEFT\s*$/m;
  const records=clean.split('\n');let line=records.length-1;while(line>=0&&!match.test(records[line]))line--;
  const result=line<0?NaN:Number(clean.split('\n')[line].match(match)[1]);
  if(result!==120-n||![87,109].includes(n)){
   tip('unknown',4,'Confere o programa','O resultado não corresponde ao exemplo. Guarda as tuas alterações antes de repor SEATS com Reset example.',find('#cbReset'));return
  }
  if(second){
   tip('done',8,'Restam 11 lugares','120 − 109 = 11. '+(lang==='cobol'?'PICTURE 999 apresenta 011.':'I3 deixa um espaço antes de 11.')+' Guarda o código se quiseres conservá-lo. Podes fechar a janela ou comparar as linguagens.',print,lang==='cobol'?'Ver FORTRAN IV':'Ver COBOL D',other);return
  }
  if(print.dataset.tab==='result'){
   tip('printer',4,'Restam 33 lugares','Vê agora a listagem completa. Carrega em «1403 printer» para encontrar a resposta no papel.',find('[data-cb="printer"]'));return
  }
  if(!print.querySelector('mark')){
   const lines=clean.split('\n'),m=d.createElement('mark');m.textContent=lines[line].trim();
   print.replaceChildren(lines.slice(0,line).join('\n')+'\n',m,'\n'+lines.slice(line+1).join('\n'));
   print.scrollTop=Math.max(0,(line-3)*parseFloat(fr.contentWindow.getComputedStyle(print).lineHeight));print.scrollLeft=0;
  }
  tip('sheet',5,'Lê a linha realçada',lang==='cobol'?'A descrição PICTURE 999 usa três algarismos: 033. Vamos mudar as vendas.':'O formato I3 reserva três posições. A primeira fica em branco antes de 33.',print,'Alterar vendas',change)
 }
 function refresh(){
  if(!alive||!fr.isConnected)return;
  if(!active()){
   tip('lang',1,'Escolhe '+name,'Carrega em '+name+', no topo da consola. Segue o contorno amarelo fluorescente.',find(target));return
  }
  if(!isSeat()){
   tip('sample',2,'Escolhe SEATS','Na lista Program, escolhe SEATS / The box office.',sel);return
  }
  if(lamp.dataset.state==='busy'||!find('#cbStop').disabled){
   tip('busy',nSold()===109?7:3,'A executar…','Acompanha o progresso. O guia avança assim que a máquina terminar.',find('#cbMessage'));return
  }
  if(run.disabled){tip('mount',2,'A montar os discos…','Aguarda pela indicação Ready.',lamp);return}
  if(lamp.dataset.state==='fail'||lamp.textContent==='Stopped'||lamp.textContent==='Check job'){
   tip('fail',3,'O trabalho não terminou','Consulta a mensagem da máquina. Podes tentar novamente ou usar Reset example para repor o original.',run,'Tentar de novo',runStep);return
  }
  if(lamp.textContent==='Job complete'){
   
   if(phase==='edit'&&nSold()===87)return;
   report();return
  }
  if(phase==='edit'||phase==='typed'){
   if(nSold()===109){runStep();return}
   if(nSold()!==87)tip('typed',6,'Completa a alteração',lang==='cobol'?'A linha 000100 deve terminar em VALUE 109.':'Escreve SOLD=109 e mantém o resto do programa.',source);
   return
  }
  if(phase.startsWith('go')&&nSold()===87){runStep();return}
  if(nSold()===109){runStep();return}
  if(nSold()!==87){runStep();return}
  tip('check',2,'Confirma o programa','SEATS já está selecionado. Clica em «Confirmar SEATS» para continuar.',null,'Confirmar SEATS',check)
 }
 const onEvent=e=>{
  if(e.target.closest('#cbReset,#cbSample,.cbNav,[data-cb]')){key='';phase=''}
  queueMicrotask(refresh)
 };
 const ob=new MutationObserver(refresh);ob.observe(lamp,{childList:true,attributes:true,subtree:true});ob.observe(print,{childList:true,attributes:true});ob.observe(run,{attributes:true,attributeFilter:['disabled']});
 const events=['click','input','change'];events.forEach(e=>d.addEventListener(e,onEvent));
 const esc=e=>{if(e.key==='Escape'&&!d.querySelector('dialog[open]'))stop()};
 d.addEventListener('keydown',esc);
 dispose=()=>{alive=false;ob.disconnect();events.forEach(e=>d.removeEventListener(e,onEvent));d.removeEventListener('keydown',esc);const m=print.querySelector('mark');if(m)m.replaceWith(m.textContent)};
 if(restore==='edit'&&active()&&isSeat()&&nSold()===87){change();return}
 if(restore==='go87'||restore==='typed')phase=restore;
 refresh()
}
function enterGuide(){
 const requested={'#guia-fortran':'fortran','#guia-cobol':'cobol'}[location.hash];
 if(!requested||view.open)return;
 history.replaceState(null,'','#emulador');
 document.getElementById('emulador').scrollIntoView({behavior:'instant'});
 showLang(requested);start(requested)
}
window.addEventListener('hashchange',enterGuide);
if(document.readyState==='complete')enterGuide();
else window.addEventListener('load',enterGuide,{once:true});
})();
