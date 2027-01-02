'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const menu=$('#menu'),nav=$('#links'),view=$('#viewer'),content=$('#canvas'),mag=$('#mag'),direct=$('#direct');
function toggle(open){nav.classList.toggle('shown',open);menu.setAttribute('aria-expanded',String(open))}
menu.onclick=()=>toggle(!nav.classList.contains('shown'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
all('a[href^="#refs"]').forEach(a=>a.onclick=()=>$(a.hash).open=true);
let selected=0;
const files=['hero.jpg','panel.webp','knobs.webp','printer.webp'],labels=['Vista geral','Painel','Comandos','IBM 1052'];
function choose(i){selected=i;const p=$('#photo');p.src='assets/'+files[i];p.alt=AR360.tr(['Vista do IBM 2030 com o teclado IBM 1052','Indicadores no painel da consola','Seletores do IBM 2030','Teclado e impressora IBM 1052'][i]);p.classList.toggle('other',i!==0);$('#caption').textContent=AR360.tr(labels[i]);all('[data-view]').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)))}
all('[data-view]').forEach(el=>el.onclick=()=>choose(Number(el.dataset.view)));
function showLang(lang){
 const f=lang==='fortran';all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
 $('#code').textContent=f?"      TOTAL=120\n      SOLD=87\n      FREE=TOTAL-SOLD\n      WRITE (3,10) FREE\n   10 FORMAT (1X,I3,' SEATS LEFT')":"000090 77 CAPACITY PICTURE 999 VALUE 120.\n000100 77 ADMITTED PICTURE 999 VALUE 87.\n000110 77 SPACES-LEFT PICTURE 999.\n000120 PROCEDURE DIVISION.\n000130 OPENING-CUE.\n000140     SUBTRACT ADMITTED FROM CAPACITY GIVING SPACES-LEFT.";
 $('#runText').textContent=AR360.tr(f?'Seleciona SEATS, prime Run FORTRAN e consulta a listagem. A seguir, muda SOLD=87 para SOLD=109 e repete.':'Seleciona SEATS e prime Run COBOL. Depois muda VALUE 87. para VALUE 109. no cartão 000100, incluindo o ponto final.');
 $('#run').dataset.open=lang;$('#run').textContent=AR360.tr('Abrir '+(f?'FORTRAN IV':'COBOL D'));
}
all('[data-lang]').forEach(el=>el.onclick=()=>showLang(el.dataset.lang));showLang('fortran');
const base='https://luiscunhacsc.github.io/IBM-System-360/';
const media={tap:['InterTAP · 1966','intertap.jpg'],banco:['Diário de Lisboa · 1967','diario.jpg'],console:['Emulador · Consola',base],fortran:['Emulador · FORTRAN IV',base+'#fortran'],cobol:['Emulador · COBOL D',base+'#cobol'],modelo:['Model 30 · Vista 3D','modelo.html']};
function zoom(){
 const big=content.classList.toggle('zoom');mag.textContent=AR360.tr(big?'Ajustar':'Ampliar');
 content.scrollTo(big?(content.scrollWidth-content.clientWidth)/2:0,0)
}
mag.onclick=zoom;
const emus=new Map();
let readingPosition=0;
function showViewer(){
 readingPosition=window.scrollY;
 view.returnValue='';
 view.showModal();
}
// A new tab always opens the exhibition shell, never the bare trainer.
function setDeskLink(id){
 direct.dataset.desk=id;
 direct.href=(AR360.english()?'/en':'/')+'#'+id;
}
function openTool(button){
 const id=button.dataset.open,[ptTitle,src]=media[id],title=AR360.tr(ptTitle),url=id==='modelo'&&AR360.english()?'model-30.html':src,isDoc=id==='tap'||id==='banco',model=id==='modelo';
 $('#dtitle').textContent=title;
 content.classList.remove('zoom');mag.hidden=!isDoc;mag.textContent=AR360.tr('Ampliar');
 $('#inside').hidden=isDoc||model;direct.hidden=false;direct.href=isDoc?$('#'+id).href:url;direct.textContent=AR360.tr(isDoc?'Original (PDF)':'Abrir à parte');
 const trainer=!model&&!isDoc;
 $('#archiveLinks').hidden=!trainer;
 if(trainer)setDeskLink(id);else delete direct.dataset.desk;
 const v=Number(button.dataset.index??selected);
 showViewer();
 if(isDoc){const img=new Image();img.src='assets/'+url;img.alt=AR360.tr(title+' — recorte com fotografia, legenda e texto');img.onclick=zoom;content.append(img)}
 else{
   let fr=emus.get('trainer');
   if(model||!fr){
     fr=document.createElement('iframe');if(model)fr.allow='fullscreen';fr.title=title;fr.src=url;
     if(model){fr.id='model';fr.onload=()=>{try{let d=fr.contentDocument;d.querySelector('[data-view="'+v+'"]')?.click();d.addEventListener('keydown',e=>{if(e.key==='Escape'&&!d.querySelector('dialog[open]'))view.close()})}catch{}}}
     else{emus.set('trainer',fr);fr.id='trainer'}
     content.append(fr)
   }else{
     fr.hidden=false;fr.style.display='block';
     // The general Emulator buttons resume the existing workspace in this tab.
     if(id==='console'&&!button.closest('.lab')){
       setDeskLink(fr.dataset.desk||'console');
     }else{
       fr.src=id==='console'?base+'#console':url;
     }
   }
   if(!model){fr.dataset.desk=direct.dataset.desk;fr.title=AR360.tr('Emulador');$('#dtitle').textContent=fr.title}
 }
 $('#exit').focus();
}
all('[data-open]').forEach(b=>b.onclick=()=>openTool(b));
$('#exit').onclick=()=>view.close();
function backToStart(e){
 e?.preventDefault();
 toggle(false);
 if(view.open)view.close('home');
 if(location.hash!=='#topo')history.replaceState(null,'','#topo');
 $('#home').focus({preventScroll:true});
 window.scrollTo({top:0,left:0,behavior:'instant'})
}
all('a[href="#topo"]').forEach(link=>link.addEventListener('click',backToStart));
$('#toHome').onclick=backToStart;
all('[data-back]').forEach(btn=>btn.onclick=()=>{
 const id=btn.dataset.back;
 const section=document.getElementById(id);
 if(!section)return;
 view.close('section');
 history.replaceState(null,'','#'+id);
 section.setAttribute('tabindex','-1');
 section.focus({preventScroll:true});
 section.scrollIntoView({block:'start',behavior:'instant'});
 readingPosition=window.scrollY
});
function enterDesk(){
 const id=location.hash.slice(1).toLowerCase();
 if(view.open||!['console','fortran','cobol'].includes(id))return;
 history.replaceState(null,'','#emulador');
 document.getElementById('emulador').scrollIntoView({behavior:'instant'});
 if(id!=='console')showLang(id);
 const btn=id==='console'?$('.lab [data-open="console"]'):$('#run');
 btn.click()
}
window.addEventListener('hashchange',enterDesk);
document.addEventListener('DOMContentLoaded',enterDesk,{once:true});
view.addEventListener('beforetoggle',ev=>{if(ev.newState==='open')view.returnValue=''});

view.onclose=()=>{$('#archiveLinks').hidden=true;window.scrollTo({top:view.returnValue==='home'?0:readingPosition,behavior:'instant'});content.querySelector('img')?.remove();$('#model')?.remove();if($('#trainer')){$('#trainer').hidden=true;$('#trainer').style.display='none'}};
function holes(c){
 if(!c||c===' ')return [];
 if(/[0-9]/.test(c))return [+c];
 const i=c.charCodeAt(0)-65;
 if(i<9)return[12,i+1];if(i<18)return[11,i-8];return[0,i-16]
}
const field=$('#input'),card=$('#card'),rows=[12,11,0,1,2,3,4,5,6,7,8,9];
function punch(){
 const raw=field.value,normalize=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,80),str=normalize(raw);
 if(raw!==str){const cursor=normalize(raw.slice(0,field.selectionStart)).length;field.value=str;field.setSelectionRange(cursor,cursor)}
 let out='<path fill="#f3e5be" d="M0 39 39 0H1060V470H0Z"/><g stroke="#b09b6d" stroke-width="1"><path d="M0 59H1060M0 421H1060"/></g><g font-family="Mono,monospace" text-anchor="middle" fill="#80693e">';
 let count=0;
 rows.forEach((v,j)=>{out+='<text x="21" y="'+(80+30*j)+'" font-size="16">'+v+'</text>'});
 for(let i=0;i<80;i++){
 const x=43+i*12.35,c=str[i]||' ',p=holes(c);count+=p.length;
 out+='<text fill="#1e2529" x="'+x+'" y="37" font-size="19">'+c+'</text><text x="'+x+'" y="441" font-size="9">'+(i+1)+'</text>';
 rows.forEach((r,j)=>{
 const y=75+j*30;
 if(p.includes(r))out+='<rect x="'+(x-4.1)+'" y="'+(y-11)+'" width="8.2" height="22" fill="#202c34"/>';
 else if(j>1)out+='<text x="'+x+'" y="'+(y+5)+'" font-size="13">'+r+'</text>';
 });
 }
 card.innerHTML=out+'</g>';$('#n').textContent=AR360.tr(str.length+' / 80 colunas · '+count+(count===1?' furo':' furos'));
 card.setAttribute('aria-label',(AR360.english()?'Card: ':'Cartão: ')+str+'. '+Array.from(str,(c,i)=>c===' '?'':(i+1)+': '+c+', '+holes(c).join(AR360.english()?' and ':' e ')).filter(Boolean).join('; '))
}
field.oninput=punch;$('#erase').onclick=()=>{field.value='';punch();field.focus()};$('#example').onclick=()=>{field.value='AMS3';punch()};punch();
