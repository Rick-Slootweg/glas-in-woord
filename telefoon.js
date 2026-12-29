// Alleen in de app op je telefoon: installeren, werken zonder internet en vanzelf bijwerken.
(()=>{
const los=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true, ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
let vraag=null, offline=localStorage.getItem('bijbel-offline')==='1';
addEventListener('beforeinstallprompt',e=>{e.preventDefault();vraag=e;document.querySelectorAll('[data-zetop]').forEach(b=>b.hidden=false)});
const uitleg=ios?'<ol class="stappen"><li>Open deze pagina in Safari.</li><li>Tik op het deelknopje, het vierkantje met de pijl omhoog.</li><li>Kies Zet op beginscherm, en tik op Voeg toe.</li></ol>':'<ol class="stappen"><li>Open deze pagina in Chrome.</li><li>Tik rechtsboven op de drie puntjes.</li><li>Kies App installeren of Toevoegen aan startscherm.</li></ol>';
window.opTelefoon=ruim=>{
  if(!ruim)return los?'':'<button class="stil over" data-ga="instellingen" data-kop=".hulpblad h2">Zet de app op je telefoon</button>';
  const stand=`<p id="offline">${offline?'Alle stukken staan op dit toestel. Je kunt ook zonder internet lezen.':'De stukken worden op dit toestel gezet, zodat je straks ook zonder internet kunt lezen.'}</p>`;
  return `<div class="blok hulpblad"><h2>${los?'De app op je telefoon':'Zet de app op je telefoon'}</h2>${los?'':`<button class="knop vol" data-zetop ${vraag?'':'hidden'}>Installeren</button><details ${vraag?'':'open'}><summary>Zo doe je dat</summary><div class="binnen">${uitleg}<p>Open de app daarna vanaf je ${ios?'beginscherm':'startscherm'}. ${ios?'Hij begint daar opnieuw: had je al gelezen, bewaar dan eerst een kopie en zet die daar terug.':''}</p></div></details>`}${stand}</div>`};
document.addEventListener('click',async e=>{if(!e.target.closest?.('[data-zetop]')||!vraag)return;vraag.prompt();const r=await vraag.userChoice;vraag=null;if(r.outcome==='accepted')document.querySelectorAll('[data-zetop]').forEach(b=>b.hidden=true)});
navigator.storage?.persist?.().catch(()=>{});
if(!('serviceWorker'in navigator))return;
// een nieuwe versie gaat pas aan als je de app even wegdoet, nooit midden in een stuk
let klaar=null, ververs=false;
const wissel=()=>{if(klaar&&document.hidden&&location.hash!=='#les'){ververs=true;klaar.postMessage('nu')}};
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(ververs)location.reload()});
navigator.serviceWorker.addEventListener('message',e=>{if(!('klaar'in e.data))return;offline=!!e.data.klaar;try{localStorage.setItem('bijbel-offline',offline?'1':'0')}catch{}const p=document.getElementById('offline');if(p)p.textContent=offline?'Alle stukken staan op dit toestel. Je kunt ook zonder internet lezen.':'Nog niet alle stukken staan op dit toestel. Open de app nog eens met internet.'});
navigator.serviceWorker.register('sw.js').then(async r=>{
  const let_op=w=>w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller){klaar=w;wissel()}});
  klaar=r.waiting;let_op(r.installing);r.addEventListener('updatefound',()=>let_op(r.installing));
  document.addEventListener('visibilitychange',()=>{wissel();if(!document.hidden)r.update().catch(()=>{})});
  await navigator.serviceWorker.ready;setTimeout(()=>r.active?.postMessage('alles'),4000)}).catch(()=>{});
})();
