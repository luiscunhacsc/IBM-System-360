(()=>{
 const root=document.documentElement;
 const links=[...document.querySelectorAll('[data-locale]')];
 function sync(){
  const us=root.lang==='en-US';
  const back=document.querySelector('#modelHome');
  back.href=us?'/en#topo':'/#topo';back.lastChild.nodeValue=us?'Home':'Início';
  document.title=us?'IBM System/360 Model 30 in 3D | Arquivo 360':'IBM System/360 Model 30 em 3D | Arquivo 360';
  for(const a of links)if(a.dataset.locale===root.lang)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
  document.querySelector('.languages').setAttribute('aria-label',us?'Language':'Idioma');
  if(window.parent===window&&location.protocol!=='file:'){
    const url=us?'/model-30':'/modelo';
    document.querySelector('link[rel="canonical"]').href=url;
    if(location.pathname!==url&&location.hostname!=='127.0.0.1')history.replaceState(null,'',url+location.hash)
  }
 }
 for(const a of links)a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();
  if(root.lang!==a.dataset.locale){
   if(root.classList.contains('framed')&&window.parent.document.querySelector('#viewer [data-locale]'))window.parent.document.querySelector('#viewer [data-locale="'+a.dataset.locale+'"]').click();
   else document.getElementById('lang').click();
  }
 };
 document.addEventListener('viewerlanguage',sync);sync()
})();
