{
// kort.js geeft van elk stuk alleen het overzicht. De rest komt per raam binnen (deel/rN.js), zodra het nodig is: zie 'ramen ophalen'.
if(window.VERHALEN?.length!==735||![window.RAMEN,window.GROOT,window.TOCHT,window.VERWIJS,window.VENSTERS,window.ONDERWERPEN,window.BOEKEN,window.UITLEG].every(Boolean)){
  document.getElementById('main').innerHTML='<h1>De app is niet helemaal geladen</h1><p class="kern">Misschien is je verbinding even weg. Wat je al las, is bewaard.</p><button class="knop vol" type="button">Probeer het opnieuw</button>';
  document.querySelector('#main button').onclick=()=>location.reload();throw new Error('niet alle bestanden geladen')}
const V=window.VERHALEN, T={ov:[],sv:[],ow:[]}, LES=window.LESSEN={}, R=window.RAMEN, G=window.VENSTERS, OND=window.ONDERWERPEN;
const $=q=>document.querySelector(q), main=$('#main'), nav=$('#nav');
for(const v of V)v.k=Array(v.k).fill(1); // tot het raam binnen is, weten we alleen hoeveel vragen er zijn
const SLEUTEL='bijbel-ruitjes-1', TUSSEN=[1,3,7,21,60], PERKEER=5;
const rustig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- datum: de lokale dag, die om vier uur 's nachts wisselt ----------
const dag=(plus=0)=>{const d=new Date(Date.now()-4*36e5);d.setHours(12,0,0,0);d.setDate(d.getDate()+plus);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};

// ---------- voortgang ----------
// half = verhalen waar je middenin zit, per verhaal; nu = het verhaal dat openstaat; woord = wat je zelf opschreef bij de slotvraag
// via = stukken die je via een onderwerp las: die maken een raam niet 'bezig'
// inst.ond = het onderwerp waarin je leest (sleutel uit onderwerpen.js), inst.welkom = het welkomstscherm is gezien
const leeg=()=>({v:1,bij:0,reset:0,gedaan:{},kaart:{},dagen:[],half:{},woord:{},via:{},over:{},vast:{},hweg:{},meld:[],nu:null,inst:{vert:'ov',maat:1,thema:'auto',gekozen:false,raam:0,ond:'',welkom:false}});
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const heel=x=>{ // alleen bruikbare gegevens doorlaten, zodat iets kapots de app niet blokkeert
  if(!obj(x)||x.v!==1)return null; const l=leeg(), r={...l,...x};
  for(const k of['gedaan','kaart','half','inst','woord','via','over','vast','hweg'])if(!obj(r[k]))r[k]=l[k];
  r.inst={...l.inst,...r.inst}; if(!VERT[r.inst.vert])r.inst.vert='ov'; if(!Number.isInteger(r.inst.raam)||!G[r.inst.raam])r.inst.raam=0; if(!OND.some(o=>o.k===r.inst.ond)&&!window.BOEKEN.some(b=>b.k===r.inst.ond))r.inst.ond=''; if(!MATEN.some(m=>m[0]===r.inst.maat))r.inst.maat=1;
  r.dagen=Array.isArray(r.dagen)?r.dagen.filter(d=>typeof d==='string'):[];
  r.gedaan={...r.gedaan};r.kaart={...r.kaart};r.half={...r.half};r.woord={...r.woord};r.via={...r.via};r.over={...r.over};r.vast={...r.vast};r.hweg={...r.hweg};r.meld=Array.isArray(r.meld)?r.meld.filter(m=>obj(m)&&typeof m.t==='string'&&V[m.i]&&m.op):[];
  if(r.inst.raamuit!==undefined&&!obj(r.inst.raamuit))delete r.inst.raamuit;
  if(!Number.isInteger(r.inst.vorig)||!G[r.inst.vorig])delete r.inst.vorig;
  for(const k in r.woord){const w=r.woord[k];if(!/^\d+$/.test(k)||!V[k]||!obj(w)||typeof w.t!=='string')delete r.woord[k];else if(w.m!==undefined)r.woord[k]={...w,m:obj(w.m)?Object.fromEntries(Object.entries(w.m).filter(x=>typeof x[1]==='string')):{}}}
  for(const k in r.gedaan)if(!/^\d+$/.test(k)||!V[k])delete r.gedaan[k];
  for(const k in r.kaart){const[i,j]=k.split('-');if(!V[i]?.k[j]||!obj(r.kaart[k])||typeof r.kaart[k].due!=='string')delete r.kaart[k]}
  const stapOk=t=>['raam','boek','vooraf','gok','lees','antw','q0','q1','diep','band','denk','klaar'].includes(t)||(typeof t==='string'&&/^t:\d+-\d+$/.test(t)&&!!V[t.slice(2).split('-')[0]]?.k[t.split('-')[1]]);
  for(const k in r.half){const h=r.half[k];if(!/^\d+$/.test(k)||!V[k]||!obj(h)||!Array.isArray(h.stappen)||!h.stappen[h.stap]||h.stappen[h.stap]==='klaar'||!h.stappen.every(stapOk)||['gok','q0','q1'].some(q=>h[q]!==undefined&&![-1,0,1,2,3,9].includes(h[q]))||(h.stap>h.stappen.indexOf('gok')&&!(h.gok>=0))||(h.deel!==undefined&&!(Number.isInteger(h.deel)&&h.deel>0)))delete r.half[k]}
  for(const k in r.half){const h=r.half[k]={...r.half[k],stappen:[...r.half[k].stappen]},d=h.stappen.indexOf('diep');if(d>=0&&!h.stappen.includes('band')){h.stappen.splice(d+1,0,'band');if(h.stap>d)h.stap++}} // lessen van voor de stap Verbanden
  if(r.nu!==null&&!r.half[r.nu])r.nu=null;
  return r};
const MATEN=[[.9,'Klein'],[1,'Gewoon'],[1.2,'Groot'],[1.45,'Extra groot']];
const VERT={ow:['OpenWoord','In gewonere taal. Leest het makkelijkst.'],ov:['OpenVertaling','Dicht bij de Statenvertaling, met nieuwere woorden.'],sv:['Statenvertaling','De bekende tekst in het oudere Nederlands.'],eigen:['Mijn eigen Bijbel','De app noemt het gedeelte, jij pakt je Bijbel erbij.']};
let s=leeg(), doc=null, loopt=false, nogEens=false, bewaard='hier', fout=false, vol=false, gekoppeld=false;
const lees=()=>{try{return heel(JSON.parse(localStorage.getItem(SLEUTEL)))}catch{return null}};
let kapot=false;
const lokaal=()=>{try{localStorage.setItem(SLEUTEL,JSON.stringify(s));vol=false}catch{vol=true}};
const hooguit=(p,ms=12000)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(new Error('te traag')),ms))]);
const samen=(a,b)=>{ // twee toestellen: niets kwijtraken
  b=heel(b); if(!b)return a;
  if(a.reset!==b.reset)return a.reset>b.reset?a:b;
  const [nieuw,ouder]=a.bij>=b.bij?[a,b]:[b,a], u={...nieuw,gedaan:{...ouder.gedaan},kaart:{...ouder.kaart},half:{...nieuw.half},woord:{...ouder.woord},via:{...ouder.via,...nieuw.via},over:{...ouder.over,...nieuw.over},vast:{...ouder.vast},hweg:{...ouder.hweg},meld:[...nieuw.meld]};
  for(const k in nieuw.vast)if(!u.vast[k]||Math.abs(nieuw.vast[k])>=Math.abs(u.vast[k]))u.vast[k]=nieuw.vast[k]; // later dan nul = bewaard, eronder = weggehaald
  for(const k in nieuw.hweg)if(!u.hweg[k]||Math.abs(nieuw.hweg[k])>=Math.abs(u.hweg[k]))u.hweg[k]=nieuw.hweg[k];
  for(const m of ouder.meld){const x=u.meld.find(y=>y.op===m.op);if(!x)u.meld.push(m);else if(m.weg)x.weg=1}
  for(const k in nieuw.woord)if(!u.woord[k]||(nieuw.woord[k].op||0)>=(u.woord[k].op||0))u.woord[k]=nieuw.woord[k];
  for(const k in nieuw.gedaan)if(!u.gedaan[k]||nieuw.gedaan[k]<u.gedaan[k])u.gedaan[k]=nieuw.gedaan[k];
  for(const k in nieuw.kaart)if(!u.kaart[k]||(nieuw.kaart[k].op||0)>=(u.kaart[k].op||0))u.kaart[k]=nieuw.kaart[k];
  for(const k in ouder.half)if(!u.half[k]&&!u.gedaan[k]&&!u.over[k]&&!(u.hweg[k]>0))u.half[k]=ouder.half[k];
  u.dagen=[...new Set([...a.dagen,...b.dagen])].sort(); if(!u.half[u.nu])u.nu=null;
  if((ouder.inst.op||0)>(nieuw.inst.op||0))u.inst=ouder.inst;
  return u};
const neem=w=>{const i=s.nu,h=location.hash==='#les'&&s.half[i];s=samen(s,w);if(h){s.half={...s.half,[i]:h};s.nu=i}}; // een les die openstaat blijft staan
const haal=async()=>{const p=await hooguit(doc.get());if(p.exists){const d=JSON.parse(JSON.stringify(p.data()));if(d.v>1)throw new Error('gemaakt met een nieuwere app');return d}if(p.metadata?.fromCache)throw new Error('nog geen antwoord');return null};
let opnieuw=0;
const wegschrijven=async()=>{ // eerst ophalen en samenvoegen, dan pas schrijven, steeds één tegelijk
  if(!doc)return; if(loopt){nogEens=true;return}
  loopt=true;
  try{const w=await haal();neem(w);lokaal();await hooguit(doc.set(JSON.parse(JSON.stringify(s))));bewaard='account';fout=false}catch{fout=true;clearTimeout(opnieuw);opnieuw=setTimeout(wegschrijven,30000)}
  loopt=false; if(nogEens){nogEens=false;wegschrijven()}};
const bewaar=()=>{s.bij=Date.now();neem(lees());lokaal();wegschrijven()};
const vandaagGelezen=()=>{const d=dag();if(!s.dagen.includes(d))s.dagen.push(d)};

// ---------- ramen: elk raam is een rij verhalen uit V, met een eigen begin en eind ----------
// het grote raam: een raam hoort bij een deel zodra de namen gelijk zijn
const GR=window.GROOT, raamOp=t=>G.findIndex(g=>g.t===t), deelBij=g=>GR.P.findIndex(d=>d.w.some(w=>w[0]===G[g].t));
const raamVan=i=>G.findIndex(g=>i>=g.van&&i<=g.tot), nrVan=i=>+i-G[raamVan(+i)].van+1, W=(g=s.inst.raam)=>G[g];
const reeks=g=>V.map((_,i)=>i).slice(W(g).van,W(g).tot+1), tel=g=>reeks(g).length;
const ruitje=i=>`${G[raamVan(i)].t}, ${nrVan(i)} van ${tel(raamVan(i))}`;
const isAf=i=>!!s.gedaan[i], alleAf=()=>Object.keys(s.gedaan).length, aantalAf=g=>reeks(g).filter(isAf).length, B=()=>s.nu===null?null:s.half[s.nu]||null;
// overgeslagen: telt niet als gelezen, maar houdt een raam of de tocht niet tegen; lezen kan altijd nog
const isOver=i=>!isAf(i)&&!!s.over[i], langs=i=>isAf(i)||isOver(i);
let laatstOver=null; // om overslaan terug te draaien
const nogOpen=()=>Object.keys(s.half).map(Number).filter(i=>s.half[i]&&V[i]&&!isOver(i)&&s.half[i].stap>s.half[i].stappen.indexOf('gok')); // pas na de vraag vooraf ben je echt begonnen
const slaOver=i=>{laatstOver={i,half:s.half[i],nu:+s.nu===i};s.over[i]=Date.now();if(+s.nu===i)s.nu=null;netOver=i;einde=null;s.inst.welkom=true;bewaar();const o=ondVan(uitOnd);ga(location.hash==='#verhaal-'+(i+1)&&o&&ondReeks(o).includes(i)?naarOnd(o):'vandaag')};
const overMeld=()=>{const so=netOver;netOver=null;return so===null?'':`<div class="melding"><p role="status">‘${V[so].t}’ is overgeslagen.</p><button class="stil" data-doe="tochniet">Toch niet overslaan</button></div>`};
// zware stukken (nummer = plek in de rij, vanaf 1): waar het over gaat, en welke hulp daarbij past
const ZWAARSTUK={12:['iemand die niet meer wil leven',1],81:['seksueel geweld dat dreigt, en een stad die vergaat',2],83:['een vader die zijn zoon moet offeren'],166:['oorlog, en wraak op kinderen'],183:['iemand die zichzelf wil doden, en wordt tegengehouden',1],190:['baby’s die gedood moeten worden'],198:['kinderen die in één nacht sterven'],222:['een man die zichzelf pijn doet',1],269:['een vader die zijn dochter opoffert',3],272:['geweld, en iemand die wil sterven',1],288:['de dood in een oorlog, en iemand die wilde sterven',1],292:['een koning die een vrouw laat halen, en haar man laat doden',2],294:['een vader die zijn zoon verliest'],330:['een moeder die haar kind verliest'],382:['kinderen die gedood worden'],426:['iemand die wilde dat hij nooit geboren was',1],438:['een verwoeste stad, beschreven als een vrouw die vernederd wordt',2],439:['kinderen die sterven van honger'],441:['het leven na een oorlog, ook over verkrachting',2],464:['een vader die al zijn kinderen verliest'],465:['een man die alles kwijt is en ernstig ziek wordt'],466:['iemand die wilde dat hij nooit geboren was',1],469:['iemand die liever dood zou zijn',1],473:['iemand die naar de dood verlangt',1],556:['onrecht en misbruik',2],569:['oorlog, met een beeld van een vrouw die vernederd wordt',2],639:['iemand die liever dood zou zijn',1],660:['een baby die is achtergelaten, met een beeld dat pijn kan doen als je misbruikt bent',3],662:['een man van wie de vrouw sterft'],722:['oorlog, honger en dood'],733:['het laatste oordeel']};
const HULPBIJ=['','Denk je zelf aan de dood? Bel 113, dag en nacht.','Heb je zoiets meegemaakt? Bel gratis het Centrum Seksueel Geweld: 0800-0188.','Is het thuis niet veilig, of was dat vroeger zo? Bel gratis Veilig Thuis: 0800-2000.'];
const zwaarBij=i=>{const z=ZWAARSTUK[i+1];return isAf(i)?'':z?`<div class="zwaar"><p><b>Dit stuk gaat over ${z[0]}.</b> Overslaan mag.${z[1]?' '+belbaar(HULPBIJ[z[1]]):''}</p></div>`:V[i].hulp?'<div class="zwaar"><p><b>Dit is een zwaar stuk.</b> Overslaan mag.</p></div>':''}, isZwaar=i=>!isAf(i)&&!!(V[i].hulp||ZWAARSTUK[i+1]);
const slaKnop=i=>isAf(i)||isOver(i)?'':`<button class="stil over" data-sla="${i}">Sla dit stuk over</button>`;
// wie halverwege een raam begint, gaat vanaf daar verder; het begin komt aan bod als de rest gelezen is
const volgende=g=>{const L=reeks(g).filter(i=>!langs(i)),R=reeks(g);if(!L.length)return -1;if(L[0]!==R[0])return L[0];const z=R.filter(i=>isAf(i)&&!s.via[i]).pop();return L.find(i=>i>z)??L[0]};
// hoeveel van een raam gelezen is, in woorden
const alleVan=g=>aantalAf(g)===tel(g)?`alle ${tel(g)} ${meer(g)}`:`${aantalAf(g)} van de ${tel(g)} ${meer(g)}`;
// de volgorde van het grote raam
const opVolgorde=()=>{const p=g=>{const d=deelBij(g);return d*100+GR.P[d].w.findIndex(w=>w[0]===G[g].t)};return G.map((_,g)=>g).sort((a,b)=>p(a)-p(b))};
// de tocht: een etappe is af als alle vijf de ramen er zijn en gelezen zijn; nuEt = de eerste die nog niet af is
const TO=window.TOCHT, inEt=n=>TO[n].w.map(w=>raamOp(w[0])), etVan=g=>TO.findIndex(e=>e.w.some(w=>w[0]===G[g].t)), etAf=n=>inEt(n).every(g=>g>=0&&volgende(g)<0);
const tochtAf=()=>TO.every((_,n)=>etAf(n));
const nuEt=()=>{const n=TO.findIndex((_,n)=>!etAf(n));return n<0?TO.length-1:n};
const bezigIn=g=>volgende(g)>=0&&reeks(g).some(i=>isAf(i)?!s.via[i]:s.half[i]&&!s.half[i].ond);
const anderRaam=()=>TO.flatMap((_,n)=>inEt(n)).find(g=>g>=0&&volgende(g)>=0)??-1; // het eerste raam op de route waar nog iets te lezen is
const eigenRaam=()=>bezigIn(s.inst.raam)?s.inst.raam:-1; // waar je zelf in leest, ook buiten de route
const halte=n=>{const L=inEt(n).filter(g=>g>=0&&volgende(g)>=0);return L.find(g=>g===s.inst.raam&&bezigIn(g))??L.find(bezigIn)??L[0]??-1};
const naarRaam=g=>{delete s.inst.vorig;s.inst.raam=g;s.inst.ond='';s.inst.welkom=true;s.inst.op=Date.now();if(s.nu!==null&&raamVan(+s.nu)!==g)s.nu=reeks(g).find(i=>s.half[i])??null};
// onderwerpen: acht stukken uit allerlei ramen bij één woord
// een Bijbelboek werkt als een onderwerp: eigen rij stukken, en je blijft erin tot je iets anders kiest
const inDitBoek=i=>V[i].r.replace(/ \d+:.*$/,'').replace(/^Psalm$/,'Psalmen');
// stukken uit raam 1 en 2 staan ook bij hun eigen boek, behalve als hetzelfde gedeelte daar al uit een later raam komt (DUBBEL, index)
const DUBBEL=new Set([0,1,2,3,4,9,15,17,30,31,33]), beginVan=i=>{const m=V[i].r.match(/ (\d+):(\d+)/);return m?m[1]*1000+ +m[2]:0};
const BOEK=window.BOEKEN.map(b=>({...b,t:b.n,boek:1,over:b.z,w:V.map((_,i)=>i).filter(i=>!DUBBEL.has(i)&&inDitBoek(i)===b.n).sort((x,y)=>beginVan(x)-beginVan(y)).map(i=>[i,''])})).filter(b=>b.w.length);
const naarOnd=o=>`${o.boek?'boek':'onderwerp'}-${o.k}`, heelBoek=o=>o.boek&&(o.heel||metBoek(o.w[0][0])), aantalO=o=>o.boek?o.w.length:'acht';
const ondVan=k=>OND.find(o=>o.k===k)||BOEK.find(o=>o.k===k), ondNaam=o=>o.t.replace('&shy;',''), ondWoord=o=>o.boek?`uit ${o.t}`:`over ${ondNaam(o).toLowerCase()}`, ondReeks=o=>o.w.map(w=>w[0]), ondVolg=o=>ondReeks(o).find(i=>!langs(i))??-1, ondAf=o=>ondReeks(o).filter(isAf).length;
const nieuwHier=()=>!s.inst.welkom&&!alleAf()&&!Object.keys(s.half).length&&!s.dagen.length;
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
// een raam met boeken: elk boek is een rij stukken die samen het hele boek zijn
const metBoek=i=>!!G[raamVan(i)].boeken, stukkenVan=i=>reeks(raamVan(i)).filter(x=>V[x].d===V[i].d), boekUit=i=>metBoek(i)&&stukkenVan(i).every(isAf);
const naamBoek=i=>V[i].heet||V[i].d;
const hetBoek=i=>(W(raamVan(i)).twee?'de boeken ':W(raamVan(i)).brieven?'de brief ':'het boek ')+naamBoek(i);
// de stukken die samen bij één kennismaking horen, en of je daar nog helemaal niet in gelezen hebt
// (een raam kan ook delen uit twee of drie boeken hebben: dan begint er een kring bij elk stuk met een kennismaking)
const kring=i=>{if(metBoek(i))return stukkenVan(i);const L=reeks(raamVan(i)),B=L.filter(x=>V[x].boek),a=B.filter(x=>x<=i).pop()??L[0],z=B.find(x=>x>i);return L.filter(x=>x>=a&&(z===undefined||x<z))}, meerBoeken=g=>!W(g).boeken&&reeks(g).filter(x=>V[x].boek).length>1, nieuwBoek=i=>!kring(i).some(isAf);
// zo staat een gedeelte op het scherm: een hele psalm zonder verzen, en nooit afgebroken bij het streepje
const plaatsKaal=i=>G[raamVan(i)].psalmen&&!/^Psalm (40|119):/.test(V[i].r)?V[i].r.replace(/:.*/,''):V[i].r.replace('Filemon 1:','Filemon vers '), plaats=i=>plaatsKaal(i).replace(/\d.*$/,m=>`<span class="nb">${m}</span>`);
const stukje=()=>'stuk', dit=()=>'het stuk', meer=()=>'stukken', inBoek=(i,kort)=>metBoek(i)?`${kort?'Stuk':V[i].d+', stuk'} ${stukkenVan(i).indexOf(+i)+1} van ${stukkenVan(i).length}`:'';
const rijtje=n=>n.length<2?n.join(''):n.slice(0,-1).join(', ')+' en '+n[n.length-1];
const deelVan=i=>s.half[i]?s.half[i].stap/(s.half[i].stappen.length-1):0;
const kaart=id=>{const [i,j]=id.split('-').map(Number);return {id,i,v:V[i].k[j][0],a:V[i].k[j][1],p:V[i].k[j][2],tip:V[i].k[j][3]}};
const teDoen=()=>Object.keys(s.kaart).filter(k=>s.kaart[k].due<=dag()).sort((a,b)=>s.kaart[a].due<s.kaart[b].due?-1:1);
let metHint=''; // de kaart waarbij de hint open is geweest: dan schuift 'Wist ik' niet op naar een langere tussentijd
const beoordeel=(id,wist,basis)=>{const k=basis||s.kaart[id]||{lv:0},lv=wist?Math.min((k.lv||0)+(metHint===id?0:1),TUSSEN.length-1):0;metHint='';s.kaart[id]={lv,due:dag(TUSSEN[lv]),op:Date.now()};vandaagGelezen();bewaar()};

const hussel=(n,zaad)=>{const a=[...Array(n).keys()];let x=zaad*7919+13;for(let i=n-1;i>0;i--){x=(x*1103515245+12345)%2147483648;const j=Math.floor(x/2147483648*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const vink=ic('M4 13l5 5L20 6'), kruisje=ic('M6 6l12 12M18 6L6 18'), pijl=ic('M15 5l-7 7 7 7'), pijlR=ic('M9 5l7 7-7 7');
const dagen=n=>n===1?'1 dag':n+' dagen';
const minuten=i=>Math.round(V[i].n[Math.max(0,['ov','sv','ow'].indexOf(s.inst.vert))]/170+((s.half[i]?!s.half[i].stappen.includes('q0'):s.inst.kort)?2.5:5.5));
// waar je gebleven bent in een stuk, en hoe lang het nog duurt
const STAP={raam:[1,'over dit raam'],boek:[1,'kennismaken'],vooraf:[1,'wat ging vooraf'],gok:[1,'vraag vooraf'],lees:[2,'lezen'],antw:[3,'nakijken'],q0:[4,'twee vragen'],q1:[4,'twee vragen'],diep:[5,'verdieping'],band:[6,'verbanden'],denk:[7,'laatste vraag']};
const waarBen=i=>{const h=s.half[i],x=h&&STAP[h.stappen[h.stap]];return x&&h.stap?` met stap ${x[0]}: ${x[1]}`:''};
const duur=i=>{const n=s.half[i]?Math.max(1,Math.round(minuten(i)*(1-deelVan(i)))):minuten(i);return `${s.half[i]&&deelVan(i)?'nog ':''}ongeveer ${n===1?'1 minuut':n+' minuten'}`};

// ---------- verzen opzoeken: elke verwijzing is ter plekke te lezen ----------
const boekVan=i=>V[i].r.replace(/ \d+:.*$/,''), hfstVan=i=>+V[i].r.match(/ (\d+):/)[1];
const netjes=(i,plek)=>/^vers/.test(plek)?`${boekVan(i)} ${hfstVan(i)}:${plek.replace(/^vers /,'')}`:plek;
const opzoek=(i,ref)=>{const k=s.inst.vert==='eigen'?'ov':s.inst.vert, nr=['ov','sv','ow'].indexOf(k);
  return window.VERWIJS(ref).map(d=>({...d,z:d.n.map(n=>[n,window.STUKKEN?.[d.b+' '+d.h]?.[n]?.[nr]??(d.b===boekVan(i)?T[k][i].find(x=>x[0]===d.h&&x[1]===n)?.[2]:null)]).filter(x=>x[1])})).filter(d=>d.z.length)};
// het Nieuwe Testament is in het Grieks geschreven; daardoor staan sommige namen er anders dan in het Oude Testament
const NT=/^(Matth|Mark|Luk|Joh|Hand|Rom|[12] Kor|Gal|Ef|Fil|Kol|[12] Thes|[12] Tim|Tit|Hebr|Jak|[12] Petr|[123] Joh|Jud|Openb)/;
const GRIEKS={Booz:'Boaz',Fares:'Perez',Esrom:'Hezron',Jessai:'Isaï',Salomon:'Salomo',Roboam:'Rehabeam',Ozias:'Uzzia',Joatham:'Jotham',Ezekias:'Hizkia',Josias:'Josia',Zorobabel:'Zerubbabel',Elias:'Elia',Samson:'Simson'};
const namen=(b,t)=>{const L=NT.test(b)?Object.keys(GRIEKS).filter(n=>new RegExp('(^|[^\\p{L}])'+n+'(?!\\p{L})','u').test(t)):[];if(!L.length)return '';const M=L.map(n=>`${n} is ${GRIEKS[n]}`);return `<p class="vs namen">Dit deel van de Bijbel is in het Grieks geschreven. Daardoor ${M.length>1?'zien sommige namen er anders uit dan je ze kent':'ziet deze naam er anders uit dan je hem kent'}: ${M.length>1?M.slice(0,-1).join(', ')+' en '+M.at(-1):M[0]}.</p>`};
const verstekst=(i,ref)=>{const D=opzoek(i,ref);return `<div class="tekst klein">${D.map(d=>`${D.length>1?`<b class="plek">${d.b} ${d.h}</b>`:''}<p>${d.z.map(x=>`<sup>${x[0]}</sup>${x[1]} `).join('')}</p>${namen(d.b,d.z.map(x=>x[1]).join(' '))}`).join('')}</div>`};
const verwijs=(i,plek,kop,open)=>{const ref=netjes(i,plek);return opzoek(i,ref).length?`<details ${open&&opzoek(i,ref).reduce((n,d)=>n+d.z.length,0)<=10?'open':''}><summary>${kop||'Lees '+ref}</summary>${verstekst(i,ref)}</details>`:`<p class="vs">${ref}</p>`};
const uitVerhaal=k=>window.VERWIJS(netjes(k.i,k.p)).every(d=>d.n.every(n=>T.ov[k.i].some(x=>x[0]===d.h&&x[1]===n)&&d.b===boekVan(k.i)));
const alineas=i=>{let hs=0;return lap(i).map(k=>`<p>${k.map(x=>{const n=hs&&hs!==x[0];hs=x[0];return `<sup>${n?x[0]+':':''}${x[1]}</sup>${x[2]} `}).join('')}</p>`).join('')+namen(boekVan(i),lap(i).flat().map(x=>x[2]).join(' '))};
const heelstuk=i=>`<details class="erbij"><summary>Lees het stuk er nog eens bij</summary><div class="tekst klein">${alineas(i)}</div></details>`;
// een telefoonnummer bij stukken waarin iemand liever dood wil zijn
const hulp=`<aside class="hulp"><p>Herken je dat je liever dood zou zijn? Blijf er niet alleen mee. Vertel het iemand die je vertrouwt, of bel 113. Dat kan dag en nacht.</p><a class="knop rand" href="tel:113">Bel 113</a></aside>`;
const hulpBij=i=>V[i].hulp?hulp:'';
const les=i=>LES[i+1];
// een nummer om te bellen of een site om te chatten: met één tik te gebruiken
const belbaar=t=>t.replace(/(?<![\w>:])0800-\d{4}/g,n=>`<a class="bel" href="tel:${n.replace('-','')}">${n}</a>`).replace(/(?<![\w./])113\.nl/g,'<a class="bel" href="https://www.113.nl" target="_blank" rel="noopener">113.nl</a>').replace(/((?:bel|bellen met)(?: dan| dag en nacht)? )(11[23])(?!\d|\.\w)/gi,'$1<a class="bel" href="tel:$2">$2</a>');
const laatZien=t=>`<details class="onthul"><summary>Laat het antwoord zien</summary><p>${t}</p></details>`;
const diepHtml=(i,open)=>V[i].diep[2].map((r,n)=>`<p>${les(i)?.kijk?.[n]||V[i].kijk[n]}</p>${verwijs(i,r,'Lees '+r,open&&!n)}${les(i)?.toon[n]?laatZien(les(i).toon[n]):''}`).join('');
const NEEM='Wat neem je mee?', gekozenLes=i=>les(i).les.findIndex(x=>x[2]===s.woord[i]?.v); // de gekozen vraag wordt met de tekst bewaard
// de korte route heeft minder stappen: tel alleen wat er echt komt
const stapStand=(b,st)=>{const L=[...new Set(b.stappen.map(x=>STAP[x]?.[0]).filter(Boolean))],n=L.indexOf(STAP[st]?.[0])+1;return n?[n,L.length]:null};
const lesHtml=i=>{const L=les(i),g=gekozenLes(i),rij=([k,t,v],n)=>`<li><h3>${k}</h3><p>${belbaar(t)}</p><button class="vraag" id="les-${n}" data-les="${n}" aria-pressed="${n===g}">${v}</button>${n===g?schrijf(i,n):''}</li>`;return `<section class="doel"><h2>${L.wil}</h2><p>${L.doel}</p></section><h2 class="denk" id="denkvraag">${NEEM}</h2><ol class="lessen">${rij(L.les[0],0)}</ol><p class="meta kies">Tik op de vraag als je iets wilt opschrijven.</p>${L.les.length>1?`<details class="anders" ${g>0?'open':''}><summary>${L.les.length===2?'Liever een andere vraag':`Liever een andere vraag, nog ${L.les.length-1}`}</summary><ol class="lessen">${L.les.slice(1).map((x,n)=>rij(x,n+1)).join('')}</ol></details>`:''}${g<0&&woordVan(i)?schrijf(i):''}`}; // tekst van voor de keuze staat eronder
const bijRuit=(i,j)=>`${raamVan(i)===raamVan(j)?'ruitje '+nrVan(j):ruitje(j)}: ${V[j].t}`;
// een uitdrukking die niet in de gekozen vertaling staat: zeg erbij waar hij wel staat
const kaal=t=>t.toLowerCase().replace(/[^\p{L} ]/gu,'').replace(/ +/g,' ').trim();
const uitVert=(i,kop,tekst)=>{const w=kaal(kop),staat=k=>kaal((T[k][i]||[]).map(x=>x[2]).join(' ')).includes(w),nu=s.inst.vert;if(w.length<6||!T[nu]?.[i]||staat(nu)||/vertaling/i.test(tekst))return '';const k=['ow','ov','sv'].find(staat);return k?`<p class="vs uitvert">De woorden ‘${kop.replace(/[?!.]$/,'')}’ staan in ${{ow:'OpenWoord',ov:'de OpenVertaling',sv:'de Statenvertaling'}[k]}. Jij leest ${{ow:'OpenWoord',ov:'de OpenVertaling',sv:'de Statenvertaling'}[nu]}, daar staat het net anders.</p>`:''};
// waar en wanneer: de kaart komt pas binnen als iemand het blok opent
const waarHtml=i=>V[i].waar?`<section class="dieper waarbij"><details class="waar" data-waar="${i}"><summary><span>Waar en wanneer<small>Op de kaart en in de tijd</small></span></summary><div class="binnen"><p role="status">De kaart wordt opgehaald.</p></div></details></section>`:'';
const WB={};window.WAARBIJ=o=>Object.assign(WB,o);const waarBezig={};
const haalWaar=u=>waarBezig[u]??=new Promise((ja,nee)=>{const j=document.createElement('script');j.src=u;j.onload=()=>{j.remove();ja()};j.onerror=()=>{j.remove();delete waarBezig[u];nee()};document.head.append(j)});
const vulWaar=async d=>{const e=d.querySelector('.binnen'),i=+d.dataset.waar;if(e.dataset.vol)return;try{await Promise.all([haalWaar('waar.js'),haalWaar(`waar/r${Math.floor(i/21)+1}.js`)]);if(!$('#waarstijl')){const c=document.createElement('style');c.id='waarstijl';c.textContent=WAAR.css;document.head.append(c)}e.innerHTML=WB[i].replace(/%(\w+)%/g,(m,k)=>WAAR.basis[k]||'');e.dataset.vol=1}catch{e.innerHTML='<p role="status">De kaart kon niet worden opgehaald. Klap dit dicht en weer open om het nog eens te proberen.</p>'}};
document.addEventListener('toggle',e=>{if(e.target.matches?.('.waar')&&e.target.open)vulWaar(e.target)},true);
const dieperHtml=i=>V[i].dieper?`<section class="dieper"><h3 aria-level="2">Ga dieper</h3><p class="vs">Extra, voor als je meer wilt weten.</p>${V[i].dieper.map(([soort,kop,tekst,refs])=>`<details><summary><span>${kop}<small>${soort}</small></span></summary><div class="binnen"><p>${belbaar(tekst)}</p>${uitVert(i,kop,tekst)}${refs.map(r=>verwijs(i,r,'Lees '+r)).join('')}</div></details>`).join('')}</section>`:'';
const bandRij=(kop,t)=>t.startsWith(kop+' ')?`<div class="door"><dt>${kop}</dt> <dd>${t.slice(kop.length+1)}</dd></div>`:`<div><dt>${kop}</dt><dd>${t}</dd></div>`; // begint de zin al zo, dan loopt hij door
const bandTekst=(ref,hier,daar,samen)=>`<dl class="lijnen">${bandRij('In dit stuk',hier)}${bandRij('In '+ref,daar)}<div class="samen"><dt>Het verband</dt><dd>${samen}</dd></div></dl>`;
const bandHtml=(i,inLes)=>`<div class="banden">${(les(i)?les(i).band.map(([ref,h,d,x,r])=>[ref,bandTekst(ref,h,d,x),r]):V[i].band.map(([ref,w,r])=>[ref,`<p>${w}</p>`,r])).map(([ref,waarom,r],n)=>`<div class="band ${r&&!les(i)?'metruit':''}">${r&&!les(i)?`<div class="miniruit" aria-hidden="true">${R.teken(r-1,isAf(r-1)?1:0)}</div>`:''}<div>${waarom}${r&&!(inLes&&les(i))?inLes?`<p class="vs">Hoort bij ${bijRuit(i,r-1)}</p>`:`<button class="stil" data-ga="verhaal-${r}">Naar ${bijRuit(i,r-1)}</button>`:''}</div>${verwijs(i,ref,'Lees '+ref,inLes&&!n)}</div>`).map((x,n,A)=>!inLes||!n?x:n===1?`<details class="erbij nogeen"><summary>${A.length>2?`Nog ${A.length-1} verbanden`:'Nog een verband'}</summary>${A.slice(1).join('')}</details>`:'').join('')}</div>`;

const boekHtml=i=>V[i].boek.map(([a,b])=>`<h3>${a}</h3><p class="diep">${b}</p>`).join('');
const boekrij=(i,aan)=>`<div class="boekrij" role="img" aria-label="${V[i].d}, ${stukkenVan(i).length} ruitjes${aan?', allemaal gelezen':''}">${stukkenVan(i).map(x=>R.teken(x,aan||isAf(x)?1:0)).join('')}</div>`;

// ---------- schermen ----------
const ICO={vandaag:'<path d="M4 11.500L12 4l8 7.500V20h-5.500v-5.500h-5V20H4z"/>',tocht:'<path d="M4 21.500V11a8 8 0 0 1 16 0V21.500ZM12 3v18.500M4 13h16"/>',ontdek:'<circle cx="12" cy="12" r="9.5"/><path d="M16.2 7.800L13.700 13.700L7.800 16.200L10.300 10.300Z"/>',onthouden:'<path d="M4 8h12v12H4zM8 8V4h12v12h-4"/>'};
const TANDWIEL='<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>';
const TITEL={vandaag:'Start',tocht:'Mijn raam',ontdek:'Ontdek',onthouden:'Onthouden',instellingen:'Instellingen'};
const naam=h=>TITEL[h];
const maakNav=nu=>{document.querySelector('.instknop')?.remove();if(nu&&ICO[location.hash.slice(1)||'vandaag'])main.insertAdjacentHTML('beforebegin',`<button class="instknop" data-ga="instellingen" aria-label="Instellingen" title="Instellingen"><svg viewBox="0 0 24 24" aria-hidden="true">${TANDWIEL}</svg><span aria-hidden="true">Instellingen</span></button>`);const n=teDoen().length;nav.hidden=!nu;nav.innerHTML=Object.keys(ICO).map(k=>`<button data-ga="${k}" ${k===nu?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg><span>${TITEL[k]}${k==='onthouden'&&n?'<i class="stip"></i><span class="weg">, er staan vragen klaar</span>':''}</span></button>`).join('')};
const ga=h=>{if(location.hash==='#'+h)toon();else location.hash=h};
let oud='', eerst=true, einde=null, netOver=null, hh=null, vv=null; // einde = verhaal dat net af is
const kerk=aan=>document.body.classList.toggle('kerk',aan);
const stijl=()=>{const b=document.body;b.classList.toggle('licht',s.inst.thema==='licht');b.classList.toggle('nacht',s.inst.thema==='donker');document.documentElement.style.setProperty('--maat',s.inst.maat);document.documentElement.dataset.maat=s.inst.maat>1.1?'groter':'';document.documentElement.style.setProperty('--maat2',1+(s.inst.maat-1)*.6);document.documentElement.style.setProperty('--maat3',1+Math.max(0,s.inst.maat-1)*.35)};
// terug naar een scherm waar je vandaan kwam: op dezelfde plek
if('scrollRestoration' in history)history.scrollRestoration='manual';
const plek={}, diepte=h=>h==='tocht'?1:/^etappe-/.test(h)||h==='venster'||h==='onderwerpen'||h==='boeken'||h==='zoeken'||h==='hulp'?2:/^(deel|onderwerp|boek)-/.test(h)?3:/^venster-/.test(h)?4:/^verhaal-/.test(h)?5:0;let instTerug='vandaag', vanaf='tocht', uitOnd='', ondTerug='vandaag', uitPlek='', hulpTerug='instellingen', netStop=false; // uitOnd = het onderwerp waaruit je een stuk opende
const bijNav=()=>ondTerug==='vandaag'?'vandaag':'ontdek';
const heetPlek=h=>TITEL[h]?TITEL[h]:h==='zoeken'?'Zoeken':/^deel-/.test(h)?GR.P[h.slice(5)-1].n:/^etappe-/.test(h)?`Deel ${h.slice(7)}`:'Mijn raam';
// ---------- ramen ophalen ----------
const binnen=new Set(), bezig={};
window.RAAM=(g,x)=>{const a=g*21;x.v.forEach((v,n)=>Object.assign(V[a+n],v));x.les.forEach((l,n)=>LES[a+n+1]=l);for(const k in T)x[k].forEach((l,n)=>T[k][a+n]=l);
  for(const k in x.st)window.STUKKEN[k]={...window.STUKKEN[k],...x.st[k]};binnen.add(g)};
const laad=g=>binnen.has(g)?Promise.resolve():bezig[g]??=new Promise((goed,mis)=>{const e=document.createElement('script');e.src=`deel/r${g+1}.js`;
  const klaar=()=>{delete bezig[g];e.remove();binnen.has(g)?goed():mis(new Error('raam '+(g+1)+' kwam niet binnen'))};e.onload=e.onerror=klaar;document.head.append(e)});
window.laadRaam=laad; // voor de tests
// welke ramen een scherm nodig heeft voordat het te tekenen is
const vanKaarten=L=>L.map(k=>raamVan(+k.split('-')[0]));
const nodig=h=>{const m=h.match(/^(verhaal|venster)-(\d+)$/),n=m&&m[2]-1;let u=[];
  if(h==='les'&&B())u=[raamVan(+s.nu),...vanKaarten(B().stappen.filter(x=>x.startsWith('t:')).map(x=>x.slice(2)))];
  else if(h==='herhalen'&&Object.keys(s.kaart).length){hh??=maakRonde();u=vanKaarten(hh.lijst.filter(x=>x.id).map(x=>x.id))}
  else if(h==='onthouden')u=Object.keys(s.woord).filter(k=>teksten(k).some(x=>!x[0])).map(k=>raamVan(+k));
  else if(m&&m[1]==='verhaal'&&V[n]&&isAf(n))u=[raamVan(n)];
  else if(m&&m[1]==='venster'&&G[n]&&(W(n).boeken||meerBoeken(n)))u=[n];
  return [...new Set(u)].filter(g=>!binnen.has(g))};
// wat je waarschijnlijk zo gaat lezen, haalt de app alvast op als het scherm er staat
let straks=0;
const alvast=h=>{clearTimeout(straks);straks=setTimeout(async()=>{const on=ondVan(s.inst.ond),m=h.match(/^(verhaal|venster)-(\d+)$/),i=B()?+s.nu:on&&ondVolg(on)>=0?ondVolg(on):volgende(),na=i<0?-1:on?ondReeks(on).find(x=>x!==i&&!langs(x))??-1:reeks(raamVan(i)).filter(x=>!langs(x)).length<4?anderRaamNa(raamVan(i)):-1;
  const L=[...(m?[m[1]==='verhaal'?raamVan(m[2]-1):m[2]-1]:[]),...(i<0?[]:[raamVan(i)]),...vanKaarten(teDoen().slice(0,PERKEER)),...(na<0?[]:[on?raamVan(na):na])];
  for(const g of new Set(L))if(G[g])try{await laad(g);vulPlek()}catch{return}},600)};
const anderRaamNa=g=>TO.flatMap((_,n)=>inEt(n)).find(x=>x>=0&&x!==g&&volgende(x)>=0)??-1;
let wacht=0;
const haalEerst=(h,L)=>{const nr=++wacht,nog=()=>nr===wacht&&(location.hash.slice(1)||'vandaag')===h;
  const melding=setTimeout(()=>{if(nog()){$('.lesbalk')?.remove();main.className='';main.innerHTML='<p class="laadt" role="status">Even ophalen…</p>'}},350);
  hooguit(Promise.all(L.map(laad)),30000).then(()=>{if(nog())toon()},()=>{if(!nog())return;$('.lesbalk')?.remove();kerk(true);main.className='';
    main.innerHTML='<h1>Dit kon niet worden opgehaald</h1><p class="kern">Misschien is je verbinding even weg. Wat je al las, is bewaard.</p><button class="knop vol" data-doe="nogeens">Probeer het opnieuw</button>'+wel()+'<button class="stil over" data-ga="vandaag">Naar Start</button>';richt('h1')}).finally(()=>clearTimeout(melding))};
// zonder verbinding: wat al binnen is, kun je gewoon lezen
const wel=()=>{const L=[...binnen].flatMap(reeks).filter(i=>!langs(i)).slice(0,2);return L.length?`<p class="meta">Dit kun je nu wel lezen:</p>${L.map(i=>`<button class="knop vol rand tussen" data-ga="verhaal-${i+1}">${V[i].t}</button>`).join('')}`:''};
const toon=()=>{if(location.hash==='#venster')history.replaceState(null,'','#tocht');{const h=location.hash.slice(1)||'vandaag',L=nodig(h);if(L.length){haalEerst(h,L);return}wacht++;alvast(h)}
  document.querySelector('dialog.glas')?.close('');
  const h=location.hash.slice(1)||'vandaag', m=h.match(/^verhaal-(\d+)$/), on=ondVan(h.match(/^(?:onderwerp|boek)-([a-z]+)$/)?.[1]), welkom=h==='welkom'||h==='vandaag'&&nieuwHier(), g=h.match(/^venster-(\d+)$/), p=h.match(/^deel-([2-7])$/), et=h.match(/^etappe-([1-7])$/), donker=!!p||!!et||h==='venster'||h==='tocht';
  if(oud!==h){plek[oud]=scrollY;if(h==='instellingen'&&ICO[oud])instTerug=oud;if(diepte(h)===4&&diepte(oud)<4)vanaf=diepte(oud)||TITEL[oud]?oud:'tocht';if(h==='hulp')hulpTerug=TITEL[oud]||oud==='les'?oud:'instellingen';if(h==='onderwerpen'&&!/^((onderwerp|verhaal|boek)-|boeken$)/.test(oud))ondTerug=oud==='tocht'||oud==='vandaag'?oud:'ontdek'}
  if(on)uitOnd=on.k;else if(!m&&h!=='les')uitOnd='';
  if(m&&(oud==='onthouden'||oud==='zoeken'))uitPlek=oud;else if(!m&&h!=='les')uitPlek=''; // geopend bij Onthouden of Zoeken
  document.body.classList.toggle('muur',donker);
  stijl(); if(h!=='herhalen')hh=null; if(linkVan&&h!==linkVan.naar)linkVan=null;if(h!=='volgorde')vv=null;if(h!=='onthouden')halfWeg=null; if(h!=='vandaag')einde=null;
  if(h==='les'&&B()){maakNav('');toonLes()}
  else{
    $('.lesbalk')?.remove(); kerk(h!=='herhalen'&&h!=='volgorde');
    if(welkom){maakNav('');toonWelkom(h==='welkom')}
    else if(h==='tocht'){maakNav('tocht');toonTocht()}
    else if(h==='onderwerpen'){maakNav(bijNav());toonOnderwerpen()}
    else if(h==='boeken'){maakNav('ontdek');toonBoeken()}
    else if(h==='zoeken'){if(oud==='ontdek'||!oud){zf='alles'}maakNav('ontdek');toonZoeken()}
    else if(h==='hulp'){maakNav(TITEL[hulpTerug]?hulpTerug:'vandaag');toonHulp()}
    else if(on){maakNav(on.boek?'ontdek':bijNav());toonOnderwerp(on)}
    else if(h==='herhalen'){maakNav('');toonHerhalen()}
    else if(h==='volgorde'){maakNav('');toonVolgorde()}
    else if(m&&V[m[1]-1]){maakNav(uitPlek?(uitPlek==='zoeken'?'ontdek':uitPlek):uitOnd&&!ondVan(uitOnd).boek?bijNav():uitOnd?'ontdek':'tocht');toonVerhaal(m[1]-1)}
    else if(g&&G[g[1]-1]){maakNav('tocht');toonVenster(g[1]-1)}
    else if(p){maakNav('tocht');toonDeel(p[1]-1)}
    else if(et){maakNav('tocht');toonEtappe(et[1]-1)}
    else{const k=TITEL[h]?h:'vandaag';if(k!==h&&h!==''){history.replaceState(null,'','#vandaag');if(h!=='les')setTimeout(()=>{const x='<div class="melding"><p role="status">Dat stuk of die pagina bestaat niet. Dit is je scherm Start.</p></div>',n=$('.naam');n?n.insertAdjacentHTML('afterend',x):main.insertAdjacentHTML('afterbegin',x)})}maakNav(k);({vandaag:toonVandaag,ontdek:toonOntdek,onthouden:toonOnthouden,instellingen:toonInst})[k]()}}
  if(oud!==h){window.scrollTo(0,0);if(oud)kop();
    if(diepte(h)&&diepte(h)<diepte(oud)&&plek[h]){window.scrollTo(0,plek[h]);[...main.querySelectorAll(`button[data-ga="${oud}"]:not(.terug)`)].find(b=>{const q=b.getBoundingClientRect();return q.bottom>0&&q.top<innerHeight})?.focus({preventScroll:true})}if(h==='les'&&B()?.vers)naarVers(B().vers);if(h==='zoeken'&&!zq)$('#zoekveld').focus({preventScroll:true})} oud=h;titel();kleurBalk()};
// de balk van de telefoon krijgt de kleur van het scherm
const kleurBalk=()=>$('meta[name=theme-color]')?.setAttribute('content',getComputedStyle(document.body).backgroundColor);
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>kleurBalk());
// alleen de tekst: zonder vragen, en zonder dat er iets verandert aan je voortgang
document.addEventListener('click',async e=>{const k=e.target.closest?.('[data-alleentekst]');if(!k)return;const i=+k.dataset.alleentekst;k.disabled=true;try{await laad(raamVan(i));if(!k.isConnected)return;k.outerHTML=`<section class="losse"><h2 tabindex="-1">${plaats(i)}</h2><div class="tekst">${alineas(i)}</div>${hulpBij(i)}<p class="vs">Wil je er ook uitleg en vragen bij? Tik dan bovenaan op Begin.</p></section>`;const h=main.querySelector('.losse h2');h.focus({preventScroll:true});h.scrollIntoView({block:'start',behavior:rustig()?'auto':'smooth'})}catch{if(k.isConnected){k.disabled=false;k.insertAdjacentHTML('afterend','<p class="vs" role="status">De tekst kon niet worden opgehaald. Misschien is je verbinding even weg.</p>')}}});
const titel=()=>{const k=(main.querySelector('h1,h2')?.textContent||'').trim(),n=$('.lesbalk')&&B()?stapStand(B(),B().stappen[B().stap]):0;document.title=`${n?`${V[s.nu].t}, stap ${n[0]} van ${n[1]}`:k||'Glas in Woord'}${k==='Glas in Woord'?'':' | Glas in Woord'}`};
const richt=q=>{const e=main.querySelector(q);if(e){e.tabIndex=-1;e.focus({preventScroll:true})}};
const kop=()=>{if(!main.querySelector('h1'))main.querySelector('h2')?.setAttribute('aria-level','1');richt('h1,h2');window.scrollTo(0,0);titel()};
const raam=(i,deel,eerst)=>`<div class="raamvlak">${deel?`<div class="gloed" aria-hidden="true"><div class="licht-op-muur">${R.teken(i,deel)}</div></div>`:''}<div class="boog">${R.teken(i,eerst??deel,true)}</div></div>`;

const kwijt=()=>kapot?'<div class="melding"><p role="status">Je voortgang kon niet worden gelezen. Heb je een kopie, dan kun je die terugzetten.</p><button class="stil" data-ga="instellingen">Naar Instellingen</button><button class="stil" data-doe="kapotweg">Sluiten</button></div>':vol&&gekoppeld&&bewaard!=='account'?'<p class="melding" role="status">Bewaren lukt nu niet op dit toestel. Wat je leest, is weg als je de app sluit. Open de app in een gewoon venster, geen privévenster.</p>':'';
const heelRaam=(g,op)=>`<div class="venster af${op?' optrekken':''}" role="img" aria-label="Het raam ${W(g).t}, ${alleVan(g)} gelezen"><div class="kop">${R.top(op?0:aantalAf(g)/tel(g),g)}</div>${reeks(g).map((i,p)=>`<div ${isAf(i)?'':'class="dof"'} style="grid-area:${Math.ceil(tel(g)/3)+1-Math.floor(p/3)}/${p%3+1};--rij:${Math.floor(p/3)}">${R.teken(i,op||!isAf(i)?0:1)}</div>`).join('')}</div>`;
// alles gelezen: het grote raam in volle glans, en elke dag een stuk om opnieuw te lezen
const toonAlles=(gemeld='')=>{const af=Object.keys(s.gedaan).map(Number),doen=teDoen().length,i=af[[...dag()].reduce((n,c)=>(n*31+c.charCodeAt(0))%99991,7)%af.length],net=af.some(x=>s.gedaan[x]===dag());main.className='vandaag alles';
  main.innerHTML=kwijt()+gemeld+`<div class="doek"></div><h1>Je hele tocht is af</h1><p class="kern">${G.length} ramen, ${af.length} stukken, uit alle 66 Bijbelboeken. ${net?'Kom morgen terug voor een stuk om opnieuw te lezen.':'Er staat nog veel meer in de Bijbel zelf.'}</p>
    <button class="knop vol" data-ga="tocht">Bekijk Mijn raam</button>
    <button class="knop vol rand tussen" data-ga="verhaal-${i+1}">Lees opnieuw: ${V[i].t}</button>${doen?'<button class="knop vol rand tussen" data-ga="herhalen">Herhaal wat klaarstaat</button>':''}
    <div class="onder rijtje"><button class="stil" data-ga="etappe-${TO.length}">Kijk terug op deel ${TO.length}</button><button class="stil" data-ga="onthouden">Wat je meenam</button></div>`;
  const d=main.querySelector('.doek'),c=doekVoor('groot',d.clientWidth,GR.groot).c;c.setAttribute('aria-label',`Het grote raam, ${af.length} stukken gelezen`);d.prepend(c)};
// het beginscherm: de vraag, het ruitje dat tegelijk de knop is, en je raam op een rij
const PIJL='<svg class="pijltje" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const pand=(i,licht,naar,ond,boven,titel,onder,doe)=>`<button class="pand" data-start="${naar}" ${ond}><span class="beeld">${R.teken(i,licht)}</span>${i===naar?'':`<span class="vandaagaf">${vink}Vandaag gelezen: ${V[i].t}</span>`}<span class="onderk"><span>${boven?`<small>${boven}</small>`:''}<b>${titel}</b>${onder?`<small>${onder}</small>`:''}</span><span class="doe">${doe}${PIJL}</span></span></button>`;
const strook=(L,t,n,ga)=>`<button class="strook" data-ga="${ga}"><b>${t}</b><span>${n} van ${L.length}${PIJL}</span>${L.length>30?'':`<span class="mini" aria-hidden="true" style="--n:${L.length}">${L.map(j=>`<span>${R.teken(j,isAf(j)?1:0)}</span>`).join('')}</span>`}</button>`;
const strookVan=(i,O)=>O&&ondReeks(O).includes(i)?strook(ondReeks(O),ondNaam(O),ondReeks(O).filter(isAf).length,naarOnd(O)):strook(reeks(raamVan(i)),W(raamVan(i)).t,aantalAf(raamVan(i)),`venster-${raamVan(i)+1}`);
const NAAM_BOVEN='<p class="naam">Glas in Woord</p>';
const nogHtml=i=>(L=>!L.length?'':`<div class="blok lijst"><h2>Nog niet af</h2><ol>${L.slice(0,1).map(x=>stukRij([x,''])).join('')}</ol>${L.length>1?`<button class="stil" data-ga="onthouden">Bekijk alle ${L.length}</button>`:''}</div>`)(nogOpen().filter(x=>x!==i));
const toonVandaag=()=>{
  const nu=B(), on=ondVan(s.inst.ond), vandaagAf=(on?ondReeks(on):reeks()).filter(i=>s.gedaan[i]===dag()).pop();
  const O=on&&(ondVolg(on)>=0||einde!==null||vandaagAf!==undefined)?on:null; // een onderwerp dat uit is, blijft alleen vandaag nog staan
  const vol=O?ondVolg(O):volgende(), nieuw=anderRaam(), metO=O?`data-ond="${O.k}"`:'';
  const verder=nieuw<0?'':`<button class="knop vol rand tussen" data-raam="${nieuw}">${aantalAf(nieuw)?'Verder met':'Begin aan'}: ${W(nieuw).t}</button>`;
  main.className='vandaag';
  const st=netStop;netStop=false;const gemeld=overMeld()||(st&&B()?'<div class="melding"><p role="status">Je plek is bewaard. Ga verder wanneer je wilt.</p></div>':'');
  if(!nu&&nieuw<0&&!(einde!==null&&!eerst)){toonAlles(gemeld);return}
  if(einde!==null||(!nu&&vandaagAf!==undefined)){ // het einde van vandaag: niets dat trekt
    const i=einde??vandaagAf, g=raamVan(i), her=einde!==null&&!eerst, klaar=!her&&volgende(g)<0, et=etVan(g), etKlaar=klaar&&etAf(et), uit=!her&&!klaar&&boekUit(i), eerste=!her&&alleAf()===1, zwaar=V[i].hulp, vorig=!O&&s.inst.vorig!==undefined&&s.inst.vorig!==s.inst.raam&&volgende(s.inst.vorig)>=0?s.inst.vorig:-1;
    const net=einde!==null&&!rustig(), morgen='Kom morgen terug voor het volgende stuk. Verder lezen mag altijd.';
    if(einde===null&&!klaar&&!uit&&!zwaar&&vol>=0){ // later op de dag terug: wat je opschreef, en wat er de volgende keer komt
      const eigen=woordVan(i).trim(),mee=eigen||s.woord[i]?.v||'';main.className='vandaag begin af';
      main.innerHTML=NAAM_BOVEN+kwijt()+gemeld+`<h1 class="vraag">Klaar voor vandaag</h1><div class="bijvraag">${mee?`<p>${eigen?'Dit schreef je op:':'Dit neem je mee:'}</p><p class="mee">${eigen?`<q>${esc(eigen)}</q>`:mee}</p>`:`<p>${morgen}</p>`}</div>${pand(i,1,vol,metO,'De volgende keer',V[vol].t,'','Nu lezen')}${strookVan(i,O)}${vorig>=0?`<button class="stil over" data-raam="${vorig}">Terug naar ${W(vorig).t}</button>`:''}${nogHtml(vol)}`;
      return}
    const uitstap=einde!==null&&!O&&!her&&!klaar&&g!==s.inst.raam&&vol>=0;
    const kopje=etKlaar&&nieuw<0?'Je hele tocht is af':etKlaar?`Deel ${et+1} van je tocht is af`:klaar?'Je raam is af':uit?`${V[i].d} is uit`:her?'Opnieuw gelezen':'Klaar voor vandaag';
    const zin=klaar?`${W(g).boeken&&aantalAf(g)===tel(g)?`${boekUit(i)&&V[i].slot?V[i].slot+' ':''}Je las ${rijtje([...new Set(reeks(g).map(x=>V[x].d))])} helemaal, van begin tot eind.`:`${W(g).t}, ${alleVan(g)}.`} ${etKlaar?`Daarmee zijn alle vijf de ramen van ${TO[et].t} af. ${nieuw<0?'Je las stukken uit alle 66 Bijbelboeken.':''}`:nieuw<0?'':`Het volgende raam op je tocht is ${W(nieuw).t}, wanneer je maar wilt.`}`
      :her?`${V[i].t}, ${plaats(i)}. De vragen hierover komen terug wanneer ze aan de beurt zijn.`
      :uit?`${stukkenVan(i).map(x=>V[x].slot||'').join('')} Je hebt het hele boek gelezen. ${O&&vol<0?'Kom morgen terug, of kies iets anders.':morgen}`
      :O&&vol<0?`Je las ${ondAf(O)===O.w.length?`alle ${aantalO(O)} ${O.boek?'':'de '}stukken`:`${ondAf(O)} van de ${O.w.length} stukken`} ${ondWoord(O)}. Kom morgen terug, of kies iets anders.`
      :zwaar?`Dit was een zwaar stuk. Je hoeft er vandaag niets meer mee. ${morgen}`
      :eerste?`Dit was je eerste ruitje. ${morgen}`
      :uitstap?`Dit ruitje straalt nu in het raam ${W(g).t}. ${morgen}`
      :`Dit ruitje straalt nu in je raam. ${morgen}`;
    const hoofd=etKlaar?`<button class="knop vol" data-ga="etappe-${et+1}">Kijk terug op deel ${et+1}</button>`:klaar?`<button class="knop vol" data-ga="tocht">Bekijk Mijn raam</button>${vol<0&&!O?verder:''}`:O&&vol<0?`<button class="knop vol" data-ga="${O.boek?'boeken':'onderwerpen'}">Kies een ander ${O.boek?'Bijbelboek':'onderwerp'}</button>${volgende()<0?verder:`<button class="knop vol rand tussen" data-raam="${s.inst.raam}">Lees ${W().t}</button>`}`:vol<0?'':`<button class="knop vol rand" data-start="${vol}" ${metO}>Toch nog een stuk</button>`;
    main.innerHTML=kwijt()+gemeld+(klaar?heelRaam(g,net):raam(i,1,net?.875:1))+`<h1${kopje==='Klaar voor vandaag'?' class="vraag"':''}>${kopje}</h1>${etKlaar?vijf(et):''}${uit?boekrij(i,true):''}<p class="kern">${zin}</p>${zwaar?ZACHT:''}${s.woord[i]?.v||woordVan(i).trim()?`<div class="neemmee"><p>Dit neem je mee:</p>${s.woord[i].v?`<strong>${s.woord[i].v}</strong>`:''}${woordVan(i).trim()?`<q>${esc(woordVan(i))}</q>`:''}</div>`:''}${her||klaar?'':lichtHtml(i,eerste)}
    ${vol<0?'':`<div class="morgen"><p>De volgende keer${uitstap?` weer verder in ${W().t}`:''}${/[?!]$/.test(V[vol].t)?`: ${V[vol].t}`:`, in ‘${V[vol].t}’:`}</p><strong>${V[vol].raad[0]}</strong>${!O&&raamVan(vol)===g&&V[vol].d!==V[i].d?`<p class="nieuwdeel">Daar begint een nieuw deel van het verhaal: <b>${V[vol].d}</b>${wieIs(g,V[vol].d)?`. ${wieIs(g,V[vol].d)}`:''}.</p>`:''}</div>`}
    <div class="slotrij">${hoofd}${vorig>=0?`<button class="stil" data-raam="${vorig}">Terug naar ${W(vorig).t}</button>`:''}${O?`<button class="stil" data-ga="${naarOnd(O)}">Terug naar ${ondNaam(O)}</button>`:her||klaar?`<button class="stil" data-ga="venster-${g+1}">Bekijk ${W(g).t}</button>`:''}${uitstap?`<button class="stil" data-raam="${g}">Liever verder in ${W(g).t}</button>`:klaar||vorig>=0||O&&vol<0?'':'<button class="stil" data-ga="ontdek">Kies zelf iets bij Ontdek</button>'}${vastKnop(i)}</div>`;
    const lr=main.querySelector('.doekje');if(lr){legGroot(lr,'klein','');if(net)main.querySelector('.lichtrij').classList.add('op')}
    if(net)setTimeout(()=>main.querySelectorAll('.boog .sch,.optrekken>div:not(.dof) .sch').forEach(e=>e.classList.add('aan')),450);
    return}
  if(vol<0&&!nu){const doen=teDoen().length;main.innerHTML=kwijt()+gemeld+heelRaam(s.inst.raam)+`<h1>Je raam is af</h1><p class="kern">${W().t}, ${alleVan(s.inst.raam)}. ${etAf(etVan(s.inst.raam))?`Daarmee is deel ${etVan(s.inst.raam)+1} van je tocht af. `:''}De vragen blijven terugkomen.</p>${nieuw<0?'':`<button class="knop vol" data-raam="${nieuw}">${aantalAf(nieuw)?'Verder met':'Begin aan'}: ${W(nieuw).t}</button>`}${doen?`<button class="knop vol ${nieuw<0?'':'rand tussen'}" data-ga="herhalen">Herhaal wat klaarstaat</button>`:''}<div class="onder rijtje"><button class="stil" data-ga="venster-${s.inst.raam+1}">Bekijk ${W().t}</button><button class="stil" data-ga="tocht">Naar Mijn raam</button></div>`;return}
  const i=nu?+s.nu:vol, v=V[i], bijO=O&&ondReeks(O).includes(i);
  const eerder=s.half[i]||isAf(i)?0:Math.min(2,teDoen().length);
  const h=s.half[i],stap=waarBen(i),q=v.raad[0];main.className='vandaag begin';
  main.innerHTML=NAAM_BOVEN+kwijt()+gemeld+(stap?`<h1 class="vraag">Ga verder waar je was</h1><p class="bijvraag">${stap.replace(/^ met s/,'S')}</p>`:`<h1 class="vraag ${q.length>80?'lang':''}">${q}</h1>`)+zwaarBij(i)+pand(i,.4+.6*deelVan(i),i,bijO?metO:'','',v.t,`${plaats(i)}, <span class="nb">${duur(i)}</span>`,h?'Ga verder':'Lees')+`${eerder?`<p class="vs vooraan">Eerst ${eerder===1?'een korte vraag':'twee korte vragen'} over wat je al las.</p>`:''}
    ${alleAf()?strookVan(i,bijO?O:null):'<p class="maand">Dit ruitje is nog half donker. De rest licht op terwijl je leest. <button class="stil inregel" data-doe="glas">Hoe werkt het glas?</button></p>'}
    ${bijO&&volgende()>=0?`<button class="stil over" data-raam="${s.inst.raam}">Liever ${aantalAf(s.inst.raam)?'verder met':'beginnen met'} ${W().t}</button>`:alleAf()?'':'<button class="stil over" data-ga="ontdek">Of kies zelf iets bij Ontdek</button>'}${!bijO&&s.inst.vorig!==undefined&&s.inst.vorig!==s.inst.raam&&volgende(s.inst.vorig)>=0?`<button class="stil over" data-raam="${s.inst.vorig}">Terug naar ${W(s.inst.vorig).t}</button>`:''}${alleAf()||s.half[i]||s.inst.raam||isZwaar(i)?slaKnop(i):''}${nogHtml(i)}${bijO||s.inst.raamuit?.[raamVan(i)]?'':plekHtml(i)}`};

// ---------- welkom en onderwerpen ----------
const WELKOM=16; // de vader die rent
const toonWelkom=terug=>{main.className='vandaag welkom';const net=!rustig();
  main.innerHTML=`${terug?`<button class="stil terug" data-ga="instellingen">${pijl}Instellingen</button>`:kwijt()}<p class="merk"><b>Glas in Woord</b> Elke dag een stuk uit de Bijbel</p>${raam(WELKOM,1,net?0:1)}<h1>Oude verhalen, herkenbare vragen</h1>
  <p class="kern">Over verdriet en hoop, ruzie en vergeving, twijfel en vertrouwen. De Bijbel vertelt over mensen zoals jij en ik, en over God.</p>
  <p class="kern">Lees elke dag een kort stuk en ontdek wat het jou te zeggen heeft. Of je hem nu goed kent of nog nooit hebt geopend.</p>
  <div class="onder">${terug?'<button class="knop vol" data-ga="vandaag">Naar Start</button>':'<button class="knop vol" data-start="0">Begin bij het begin</button>'}<button class="knop vol rand" data-doe="kies">Kies wat bij je past</button>${window.opTelefoon?.()||''}</div>`;
  if(net)setTimeout(()=>main.querySelectorAll('.boog .sch').forEach(e=>e.classList.add('aan')),350)};
// drie paden, elk met een eigen stukje glas
const glasplaat=t=>`<svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${t}</svg>`, vl=(d,k)=>`<path d="${d}" fill="${k}"/>`;
const boogje=(x,y,k,k2)=>vl(`M${x} ${y}V${y-20}Q${x} ${y-33} ${x+13} ${y-33}Q${x+26} ${y-33} ${x+26} ${y-20}V${y}Z`,k)+vl(`M${x+13} ${y-33}Q${x+26} ${y-33} ${x+26} ${y-20}V${y}H${x+13}Z`,k2);
const PADGLAS={
tocht:glasplaat(vl('M0 0H100V120H0Z','#2446a8')+vl('M0 0H46L0 40Z','#7fb6e6')+vl('M46 0H100V34Z','#4a63c9')+vl('M0 78L100 58V120H0Z','#2f8f6b')+vl('M0 100L100 84V120H0Z','#8ccf6a')+'<path d="M16 124C18 100 84 108 80 84S26 78 28 58 74 50 72 24" fill="none" stroke="#0b1517" stroke-width="15"/><path d="M16 124C18 100 84 108 80 84S26 78 28 58 74 50 72 24" fill="none" stroke="#f6bd23" stroke-width="8"/>'+boogje(56,36,'#fff3c4','#f6bd23')+boogje(10,70,'#e98fa6','#c93f4f')+boogje(66,98,'#ef7d3c','#f6bd23')),
ond:R.teken(101,1).replace('<svg','<svg preserveAspectRatio="xMidYMid slice"'),
boek:glasplaat(['#5b3f9e','#8a63c9','#2446a8','#5b3f9e','#8a63c9','#2446a8','#5b3f9e'].map((k,n)=>{const h=a=>`${50+140*Math.cos(a)} ${66+140*Math.sin(a)}`,a=-Math.PI+n*Math.PI/7;return vl(`M50 66L${h(a)}L${h(a+Math.PI/7)}Z`,k)}).join('')+vl('M0 66H100V120H0Z','#8f4a2b')+'<circle cx="50" cy="34" r="12" fill="#f6bd23"/>'+vl('M50 62Q30 48 8 56V96Q30 88 50 102Z','#fff3c4')+vl('M50 62Q70 48 92 56V96Q70 88 50 102Z','#f1f6f3')+'<path d="M17 67Q30 63 41 70M17 78Q30 74 41 81M59 70Q70 63 83 67M59 81Q70 74 83 78" fill="none"/>')};
const toonOntdek=()=>{main.className='groot ontdek';const n=nuEt(),o=ondVan(s.inst.ond),bezig=o&&ondVolg(o)>=0,hier=etAf(0)||inEt(n).some(g=>g>=0&&(bezigIn(g)||aantalAf(g))),elders=!hier&&!o&&bezigIn(s.inst.raam);
  const rij=(ga,g,t,p,nu)=>`<button data-ga="${ga}"><span class="glas3">${PADGLAS[g]}</span><span class="tekst3"><b>${t}</b><span>${p}</span>${nu?`<small>${nu}</small>`:''}</span></button>`;
  main.innerHTML=`<h1>Ontdek</h1><p class="kern">Lees over iets wat je bezighoudt, of uit een boek dat je kiest.${alleAf()?' Je tocht blijft staan.':''}</p>
  <div class="paden ${s.inst.maat>1?'ruim':''}">${rij('onderwerpen','ond','Kies een onderwerp','Ontdek wat er in de Bijbel staat over verdriet, hoop, ruzie of iets anders wat je bezighoudt.',bezig&&!o.boek?`Je leest ${ondWoord(o)}, ${ondAf(o)} van ${o.w.length}`:'')}${rij('boeken','boek','Kies een Bijbelboek','Lees een boek waar je nieuwsgierig naar bent, zoals Ruth, Markus of Job.',bezig&&o.boek?`Je leest ${ondWoord(o)}, ${ondAf(o)} van ${o.w.length}`:'')}</div>${zoekKnop}
  <p class="kern">Weet je niet waar je moet beginnen? <button class="stil inregel" data-ga="tocht">Volg de tocht in Mijn raam</button></p><p class="kern">Je leest hier een keuze, niet de hele Bijbel. <button class="stil inregel" data-ga="hulp" data-keuze>Hoe is er gekozen?</button></p>
  ${alleAf()>2?'<p class="kern"><button class="stil inregel" data-ga="hulp">Hoe werkt de app?</button></p>':`<h2>Zo lees je een stuk</h2><p class="kern">Je begint met een vraag en leest dan de tekst. Daarna krijg je wat uitleg, en een vraag om over na te denken. Meestal ben je in zeven tot negen minuten klaar.</p><p class="kern">Bij elke stap komt er licht in een ruitje van glas. <button class="stil inregel" data-ga="hulp">Hoe werkt de app?</button></p>`}`};
// alle Bijbelboeken waar al stukken van zijn
const toonBoeken=()=>{main.className='groot boeken';const L=nt=>BOEK.filter(b=>!!b.nt===nt),kop=b=>window.BOEKGROEPEN[b.k],kort=b=>b.w.length>1?heelBoek(b)?` Helemaal, in ${b.w.length} stukken.`:'':heelBoek(b)?' In één keer uit.':' Nu nog 1 stuk.',spring=nt=>`<p class="spring">${L(nt).filter(kop).map(b=>`<button class="stil" data-spring="groep-${b.k}">${kop(b)}</button>`).join('')}</p>`;
  const lijst=nt=>`<ul class="delen wijzer">${L(nt).map(b=>`${kop(b)?`</ul><h3 id="groep-${b.k}" tabindex="-1">${kop(b)}</h3><ul class="delen wijzer">`:''}<li><button data-ga="boek-${b.k}"><span>${b.t}<small>${b.z}${kort(b)}</small>${ondAf(b)?`<small class="goud">${ondAf(b)} van ${b.w.length} gelezen</small>`:''}</span>${pijlR}</button></li>`).join('')}</ul>`.replace('<ul class="delen wijzer"></ul>','')+`${(L=>L.length?`<h3 class="later">Komt nog</h3><p class="meta">${rijtje(L.map(x=>x.replace(' ','\u00a0')))}.</p>`:'')(window.BOEKEN_LATER[+nt])}`;
  main.innerHTML=`<button class="stil terug" data-ga="ontdek">${pijl}Ontdek</button><h1>Kies een Bijbelboek</h1><p class="meta">In deze Bijbel staan 66 boeken. ${BOEK.length===66?'Uit elk boek kun je hier lezen: soms een paar stukken, soms het hele boek':`In ${BOEK.length} daarvan kun je hier al lezen`}.</p><p class="spring"><button class="stil" data-spring="oud">Oude Testament</button><button class="stil" data-spring="nieuw">Nieuwe Testament</button></p>${zoekKnop}
  <h2>Goed om mee te beginnen</h2><div class="ondraster">${['bruth','bmarkus'].map(ondVan).map(b=>`<button data-ga="boek-${b.k}"><span class="boog" aria-hidden="true">${R.teken(b.w[0][0],1)}</span><b>${b.t}</b><i>${b.z}</i></button>`).join('')}</div>
  <h2 id="oud" tabindex="-1">Oude Testament</h2><p class="meta">Het verhaal van God en het volk Israël, van voor Jezus.</p>${spring(false)}${lijst(false)}
  <h2 id="nieuw" tabindex="-1">Nieuwe Testament</h2><p class="meta">Het leven van Jezus, en de brieven van de eerste christenen.</p>${spring(true)}${lijst(true)}`};
// elk onderwerp is een eigen boograam, met een tekening uit de app (veld b)
const toonOnderwerpen=()=>{main.className='groot onderwerpen';
  main.innerHTML=`<button class="stil terug" data-ga="${ondTerug}">${pijl}${naam(ondTerug)}</button><h1>Wat staat er in de Bijbel over…</h1><p class="meta">Kies een woord. Je krijgt acht stukken uit de hele Bijbel.</p>
  ${window.ONDGROEPEN.map(([kop,K])=>`<h2>${kop}</h2><div class="ondraster">${K.map(ondVan).map(o=>`<button data-ga="onderwerp-${o.k}"><span class="boog" aria-hidden="true">${R.teken(o.b,1)}</span><b>${o.t}</b>${ondAf(o)?`<small>${ondAf(o)} van ${o.w.length} gelezen</small>`:''}</button>`).join('')}</div>`).join('')}
  <p class="meta">Liever een heel Bijbelboek? <button class="stil inregel" data-ga="boeken">Bekijk de boeken</button></p>`};
const stukRij=([i,w])=>`<li><button data-ga="verhaal-${i+1}"><span class="miniruit" aria-hidden="true">${R.teken(i,isAf(i)?1:deelVan(i))}</span><span>${V[i].t}${w?`<small>${w}</small>`:''}<small class="ref">${plaats(i)}, ${isAf(i)?'gelezen':isOver(i)?'overgeslagen':s.half[i]?(i===+s.nu?'nu bezig':'begonnen'):`${minuten(i)} minuten`}</small></span></button></li>`;
// een lang boek krijgt tussenkoppen: de groepen uit het raam (Jakob, Jozef, ...)
// een stuk uit raam 1 of 2 heeft daar een eigen groepsnaam, en krijgt hier de kop van het stuk ervoor; bij BIJVOLGENDE die van het stuk erna
const BIJVOLGENDE=new Set([10,21,27,36,38]), kopVan=(L,n)=>{let j=n;while(L[j]&&L[j][0]<42)j+=BIJVOLGENDE.has(L[n][0])?1:-1;return V[(L[j]||L[n])[0]].d};
const groepen=o=>{const koppen=new Set(o.w.map((_,n)=>kopVan(o.w,n)));if(!o.boek||o.w.length<12||koppen.size<2)return[['',o.w]];const uit=[];for(const [n,w] of o.w.entries()){const d=kopVan(o.w,n);if(uit.at(-1)?.[0]!==d)uit.push([d,[]]);uit.at(-1)[1].push(w)}return uit};
const toonOnderwerp=o=>{main.className='groot onderwerp';const v=ondVolg(o),L=ondReeks(o),al=L.some(i=>s.half[i]||isAf(i));
  main.innerHTML=`<button class="stil terug" data-ga="${o.boek?'boeken':'onderwerpen'}">${pijl}${o.boek?'Bijbelboeken':'Onderwerpen'}</button>${overMeld()}<h1>${o.t}</h1><p class="kern">${o.over}</p>
  ${v<0?`<p class="meta">${o.w.length===1?(heelBoek(o)?'Je hebt het hele boek gelezen.':'Je hebt dit stuk gelezen.'):ondAf(o)<o.w.length?`Je hebt ${ondAf(o)} van de ${o.w.length} stukken gelezen. De rest heb je overgeslagen.`:`Je hebt alle ${aantalO(o)} ${o.boek?'':'de '}stukken gelezen.`} Teruglezen kan altijd.</p>`:`<button class="knop vol" data-start="${v}" data-ond="${o.k}">${al?'Lees verder met':'Begin met'} ‘${V[v].t}’</button>`}
  <div class="lijst"><h2>${!o.boek?'De acht stukken':heelBoek(o)?`Het hele boek, in ${o.w.length===1?'één stuk':`${o.w.length} stukken`}`:o.w.length===1?'Eén stuk uit dit boek':`Een keuze van ${o.w.length} stukken`}</h2>${groepen(o).map(([kop,L])=>`${kop?`<h3>${kop}</h3>`:''}<ol>${L.map(stukRij).join('')}</ol>`).join('')}</div>${o.boek&&!heelBoek(o)?(R=>R.length?`<div class="boekkeus"><h2>Waarom deze stukken wel, en andere niet?</h2>${R.map(g=>`${R.length>1||raamVan(o.w[0][0])<2?`<h3>In het raam ${W(g).t}</h3>`:''}<p>${metLinks((window.UITLEG[g].keusboek||{})[o.t]||window.UITLEG[g].keus,g)}</p>`).join('')}</div>`:'')([...new Set(L.map(raamVan))].filter(g=>(g>1||L.every(i=>raamVan(i)<2))&&window.UITLEG[g]?.keus)):''}${o.boek&&o.w.length===1&&!heelBoek(o)?`<p class="kern">Er komt later meer uit ${o.t}. <button class="stil inregel" data-ga="boeken">Bekijk de andere boeken</button></p>`:''}${o.zwaar?hulp:''}`};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-spring]');if(b){const k=document.getElementById(b.dataset.spring);k.focus({preventScroll:true});k.scrollIntoView({block:'start'})}});

// het grote raam met alle delen; een tekening blijft bewaard zolang er niets veranderd is
let zonderRing=false;GR.zet(t=>{const g=raamOp(t);return g<0?0:aantalAf(g)},()=>false,t=>!zonderRing&&G[s.inst.raam].t===t&&aantalAf(s.inst.raam)<tel(s.inst.raam));
const doeken={}, doekVoor=(naam,css,teken)=>{const k=[Math.round(css),s.inst.raam,...G.map((_,g)=>aantalAf(g))].join(),o=doeken[naam];if(o?.k===k)return o;const c=document.createElement('canvas');c.setAttribute('role','img');return doeken[naam]={k,c,r:teken(c,css)}};
const openIn=p=>GR.P[p].w.map(w=>raamOp(w[0])).filter(g=>g>=0), naarDeel=p=>p?`deel-${p+1}`:'venster-1';
const standVan=g=>{const a=aantalAf(g);return volgende(g)<0?(a===tel(g)?'gelezen':`${a} van ${tel(g)} gelezen, de rest overgeslagen`):(a?`${a} van ${tel(g)} gelezen`:reeks(g).some(i=>s.half[i])?`0 van ${tel(g)} gelezen`:g===0?'goed om mee te beginnen':'nog niet begonnen')+(g===s.inst.raam&&(a||reeks(g).some(i=>s.half[i]))?', nu bezig':'')};
const nuIn=g=>B()&&raamVan(+s.nu)===g?+s.nu:volgende(g); // waar je in dit raam verder gaat
const leesKnop=(g,naam)=>{const i=nuIn(g),al=aantalAf(g)||s.half[i];return i<0?'':`<button class="knop vol lees" data-start="${i}">${naam?`<span>${al?'Lees verder in':'Begin met'} ${W(g).t}<small>‘${V[i].t}’</small></span>`:`${al?'Lees verder met':'Begin met'} ‘${V[i].t}’`}</button>`};
const raamRijen=L=>`<ul class="delen">${L.map(g=>{const i=reeks(g).filter(isAf).pop()??nuIn(g);return `<li><button data-ga="venster-${g+1}"><span class="miniruit" aria-hidden="true">${R.teken(i,isAf(i)?1:deelVan(i))}</span><span>${W(g).t}<small>${standVan(g)}</small></span>${pijlR}</button></li>`}).join('')}</ul>`;
// ---------- de tocht ----------
const PLAAT=Object.fromEntries(GR.P.flatMap(d=>d.w)), aantalW=['nul','één','twee','drie','vier','vijf'];
const etStand=n=>{const L=inEt(n),k=L.filter(g=>g>=0&&volgende(g)<0).length;return etAf(n)?'gelezen':L.some(g=>g>=0&&aantalAf(g))?(k?`${aantalW[k]} van de vijf ramen af`:'al iets in gelezen'):L.every(g=>g<0)?'wordt nog gemaakt':'nog niet begonnen'};
const vijf=n=>`<div class="vijf" aria-hidden="true">${TO[n].w.map(([t])=>`<span class="halte">${R.teken(PLAAT[t],1)}</span>`).join('')}</div>`;
const pad=(n,uitleg)=>{const nu=n===nuEt()?halte(n):-1;return `<ol class="pad">${TO[n].w.map(([t,w])=>{const g=raamOp(t),a=g<0?0:aantalAf(g),hier=g>=0&&g===nu,af=g>=0&&volgende(g)<0,bin=`<span class="halte" aria-hidden="true">${R.teken(PLAAT[t],g<0?0:a/tel(g))}</span><span class="bij"><b>${t}</b><small>${g<0?'wordt nog gemaakt':af?`${vink}${a===tel(g)?'gelezen':`${a} van ${tel(g)} gelezen, de rest overgeslagen`}`:hier?(bezigIn(g)?`${eigenRaam()>=0&&etVan(eigenRaam())!==n?'Hier ga je verder op je tocht':'Hier ben je'}, ${a} van ${tel(g)} gelezen`:'Hier begin je'):a?`${a} van ${tel(g)} gelezen`:''}</small>${uitleg||hier||g>=0&&!a?`<small class="waarom">${w}</small>`:''}</span>`;
  return `<li class="${hier?'hier':af?'af':g<0?'later':''}" data-deel="${g<0||!a?0:Math.max(.07,a/tel(g))}">${g<0?`<div>${bin}</div>`:`<button data-ga="venster-${g+1}" ${hier?'aria-current="step"':''}>${bin}</button>`}</li>`}).join('')}</ol>`};
// de weg tussen de haltes: een loden lijn die goud wordt naarmate je het raam ervoor leest
const tekenPad=()=>main.querySelectorAll('.pad').forEach(o=>{o.querySelector(':scope>svg')?.remove();const b=o.getBoundingClientRect(),L=[...o.querySelectorAll(':scope>li')],m=L.map(l=>{const q=l.querySelector('.halte').getBoundingClientRect(),r=l.getBoundingClientRect();return[q.left-b.left+q.width/2,q.top-b.top+q.height/2,r.bottom-b.top]});
  const f=x=>x.toFixed(1),lijnen=m.slice(1).map(([x2,y2],i)=>{const [x1,y1,o]=m[i],z=x2>x1?16:-16;return[`M${f(x1)} ${f(y1)}V${f(o-16)}Q${f(x1)} ${f(o)} ${f(x1+z)} ${f(o)}H${f(x2-z)}Q${f(x2)} ${f(o)} ${f(x2)} ${f(o+16)}V${f(y2)}`,+L[i].dataset.deel]});
  o.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" width="${f(b.width)}" height="${f(b.height)}">${lijnen.map(l=>`<path d="${l[0]}"/>`).join('')}${lijnen.map(l=>l[1]?`<path class="licht" pathLength="1" stroke-dasharray="${l[1]} 2" d="${l[0]}"/>`:'').join('')}</svg>`)});
addEventListener('resize',()=>tekenPad());document.fonts?.ready.then(()=>tekenPad());
const etRij=n=>`<li><button data-ga="etappe-${n+1}" class="${n>nuEt()?'later':''}"><span class="nr">${etAf(n)?vink:n+1}</span><span>${TO[n].t}<small>${n===nuEt()&&!etAf(n)?'hier ben je, ':''}${etStand(n)}</small></span>${pijlR}</button></li>`;
// wat je nu kunt doen: eerst je eigen keuze, dan de route
const actie=n=>{const h=halte(n),zelf=eigenRaam(),buiten=zelf>=0&&etVan(zelf)!==n,na=buiten?zelf:anderRaam(),mist=inEt(n).filter(g=>g<0).length;
  if(h>=0)return buiten?leesKnop(zelf,1)+`<button class="stil over" data-start="${nuIn(h)}">Of verder op de tocht: ${W(h).t}</button>`:leesKnop(h,1);
  return `<p class="kern">${etAf(n)?'Je hebt de hele tocht gelezen.':`${mist===TO[n].w.length?'De ramen van dit deel worden nog gemaakt.':`Wat er al is van dit deel, heb je gelezen. ${mist===1?'Eén raam wordt':'De andere ramen worden'} nog gemaakt.`}${na>=0?` Intussen kun je ${bezigIn(na)?'verder in':'beginnen met'} ${W(na).t}.`:''}`}</p>${na>=0?leesKnop(na,1):`<button class="knop vol" data-ga="tocht">Kies een raam om opnieuw te lezen</button>`}`};
let allesOpen=false;
// Mijn raam: bovenaan het grote raam, daaronder waar je bent op de tocht en de volgende stap
const vlak=(p,x,y,w,h)=>`<button data-ga="${naarDeel(p)}" aria-label="${GR.P[p].n}, ${openIn(p).length} ${openIn(p).length===1?'raam':'ramen'}" style="left:${x/4}%;top:${y/7.56}%;width:${w/4}%;height:${h/7.56}%"></button>`;
const legGroot=(d,naam,label)=>{zonderRing=naam==='klein';const c=doekVoor(naam,d.clientWidth,GR.groot).c;zonderRing=false;c.setAttribute('aria-label',label);d.prepend(c)};
// de tocht loopt kriskras door het grote raam: zeg erbij waar het raam van nu ligt
const opRaam=g=>{const p=g<0?null:GR.P.find(d=>d.w.some(w=>raamOp(w[0])===g));return !p?'':p.n===W(g).t?` Op het grote raam hierboven is ${W(g).t} de onderste rij.`:` Op het grote raam hierboven hoort ${W(g).t} bij ‘${p.n}’.`};
const toonTocht=()=>{main.className='groot tocht mijnraam';const n=nuEt(),a=alleAf(),af=G.filter((_,g)=>aantalAf(g)===tel(g)).length,buiten=opVolgorde().filter(g=>bezigIn(g)&&etVan(g)!==n&&g!==eigenRaam()),o=ondVan(s.inst.ond);
  main.innerHTML=`<h1>Mijn raam</h1><p class="meta">${!a?'Elk stuk dat je leest, laat een ruitje oplichten.':`${a===1?'1 ruitje geeft':`${a} ruitjes geven`} licht${af?`, ${af===1?'1 raam is':`${af} ramen zijn`} helemaal af`:''}.`} Tik op het raam om te zien wat waar hoort.</p>
  <div class="doek">${vlak(6,112,72,176,176)}${GR.LAN.map(L=>vlak(L.p,L.x-2,L.t+(L.t>200?0:10),L.w+4,L.b-L.t-8)).join('')}${vlak(0,19,642,362,68)}</div>
  ${tochtAf()?`<p class="kern">Je hebt de hele tocht gelezen: ${a} stukken, uit alle 66 Bijbelboeken. Bij elk deel kun je terugkijken op de lijnen tussen de ramen.</p><ul class="delen etappes">${TO.map((_,i)=>etRij(i)).join('')}</ul>`:`${actie(n)}
  ${o&&ondVolg(o)>=0?`<p class="meta">Je leest nu ook ${o.boek?'uit':'over'} <button class="stil inregel" data-ga="${naarOnd(o)}">${ondNaam(o)}</button>. Je tocht blijft gewoon staan.</p>`:''}
  <h2>Je tocht door het raam</h2><p class="meta">Eerst het hele verhaal in het kort, daarna in zeven delen steeds verder de Bijbel in. De volgorde is een voorstel: je mag altijd zelf kiezen.</p>
  <p class="deelnr">Deel ${n+1} van ${TO.length}</p><h3 class="deelnaam">${TO[n].t}</h3><p class="meta">${TO[n].over}${opRaam(halte(n))}</p>
  ${pad(n)}
  ${buiten.length?`<h2>Ook bezig</h2>${raamRijen(buiten)}`:''}
  ${n+1<TO.length?`<h2>Hierna</h2><ul class="delen etappes">${etRij(n+1)}</ul>`:''}
  <details class="alles" ${allesOpen?'open':''}><summary>Alle zeven delen van de tocht</summary><ul class="delen etappes">${TO.map((_,i)=>etRij(i)).join('')}</ul></details>`}
  <button class="stil over" data-doe="glas">Hoe werkt het glas?</button><button class="stil over" data-ga="ontdek">Liever zelf kiezen? Ga naar Ontdek</button>`;
  const g=s.inst.raam;legGroot(main.querySelector('.doek'),'groot',`Het grote raam: ${a} ${a===1?'stuk':'stukken'} gelezen${volgende(g)<0?'':`, nu bezig in ${W(g).t}`}`);tekenPad()};
// na een stuk: je ruitje, het raam waar het in zit, en het grote raam
// waar raam g zit in het grote raam, in procenten: midden links, midden boven, breedte
const plekVan=g=>{const p=GR.P.findIndex(d=>d.w.some(w=>raamOp(w[0])===g));if(p===6)return[50,20.9,24];if(p<=0)return[(19+362/14+362/7*Math.min(6,Math.floor(Math.max(0,aantalAf(g)-1)/3)))/4,(651+26)/7.56,15];const L=GR.LAN.find(x=>x.p===p),W2=GR.P[p].w,k=W2.findIndex(w=>raamOp(w[0])===g);return[(L.x+L.w/2)/4,(L.b-(L.b-L.z)/W2.length*(k+.5))/7.56,18]};
const lichtHtml=(i,uitleg)=>{const g=raamVan(i),groot=`<span><span class="lr" aria-hidden="true"><span class="doekje">${(([x,y,b])=>`<i style="left:${x}%;top:${y}%;width:${b}%"></i>`)(plekVan(g))}</span></span><b>${uitleg?'Het grote raam':'Je plek in het grote raam'}${uitleg?`<small>${G.length} ramen</small>`:''}</b></span>`,raampje=`<span><span class="lr" aria-hidden="true">${heelRaam(g)}</span><b>${W(g).t}<small>${aantalAf(g)} van ${tel(g)}</small></b></span>`;
  return `<button class="lichtrij${uitleg?'':' twee'}" data-ga="tocht"><span class="weg">Bekijk Mijn raam. </span>${uitleg?`<span><span class="lr" aria-hidden="true">${R.teken(i,1)}</span><b>Je ruitje</b></span>`:''}${raampje}${groot}</button>${uitleg?`<p class="kern">Eén stuk is één ruitje. ${tel(g)} ruitjes zijn samen een raam. En alle ${G.length} ramen vormen het grote raam. Je vindt het onderin, bij Mijn raam.</p>`:''}`};
const toonEtappe=n=>{main.className='groot tocht';const e=TO[n],af=etAf(n),k=af&&e.klaar,er=e.w.map(w=>w[0]).filter(t=>raamOp(t)>=0);
  main.innerHTML=`<button class="stil terug" data-ga="tocht">${pijl}Mijn raam</button><h1>${e.t}</h1><p class="meta">Deel ${n+1} van ${TO.length}${af?', gelezen':n===nuEt()?', hier ben je':''}. ${e.over}</p>
  ${k?`<h2>Ontdek de lijnen</h2><p class="diep">${k.tekst}</p><div class="banden">${k.lijnen.map(([a,b,t,refs,vraag,zwaar])=>`<div class="band lijnband"><div class="duo" aria-hidden="true"><span class="miniruit">${R.teken(PLAAT[a],1)}</span><i></i><span class="miniruit">${R.teken(PLAAT[b],1)}</span></div><small class="duonaam">${a}<br>${b}</small><p>${vraag}</p><details class="onthul"><summary>Laat zien</summary><p>${t}</p>${zwaar?hulp:''}${refs.map(r=>verwijs(0,r,'Lees '+r)).join('')}</details></div>`).join('')}</div>${n+1<TO.length?(inEt(n+1).some(g=>g>=0)?`<button class="knop vol" data-ga="tocht">Bekijk deel ${n+2}: ${TO[n+1].t}</button>`:`<p class="meta">Deel ${n+2}, ${TO[n+1].t}, wordt nog gemaakt.</p><button class="stil" data-ga="etappe-${n+2}">Kijk alvast</button>`):anderRaam()<0?`<p class="kern">Je hebt de hele tocht gelezen, met stukken uit alle 66 Bijbelboeken. Er staat nog veel meer in de Bijbel zelf, en alles hier mag je opnieuw lezen.</p><button class="knop vol" data-ga="tocht">Kies een raam om opnieuw te lezen</button>`:''}<h2>De vijf ramen</h2>`:n<=nuEt()?actie(n):`<p class="meta">${er.length?'Dit deel komt later op je tocht, maar je mag er nu al in lezen.':'De ramen van dit deel worden nog gemaakt.'}</p>`}
  ${pad(n,true)}`;tekenPad()};
const toonDeel=p=>{main.className='groot';const q=GR.P[p],o=openIn(p),k=q.w.length-o.length;
  main.innerHTML=`<button class="stil terug" data-ga="tocht">${pijl}Het grote raam</button><h1>${q.n}</h1><p class="meta">${p===6&&!o.length?'De roos boven in het raam, voor het laatste bijbelboek. Dit raam komt nog.':o.length?(k?`${o.length} ${o.length===1?'raam':'ramen'} te lezen, ${k} ${k===1?'komt':'komen'} nog.`:o.every(g=>volgende(g)<0)?(o.length===1?'Je hebt dit raam gelezen.':'Je hebt al deze ramen gelezen.'):o.length===1?'Dit raam kun je lezen.':'Je kunt alle ramen lezen.'):`Deze ${k} ramen komen nog.`}</p>${o.length?`<div class="dubbel">${raamRijen(o)}</div>`:''}${(x=>x===undefined?'':`<button class="knop vol tussen" data-ga="venster-${x+1}">${aantalAf(x)?'Verder met':'Begin met'}: ${W(x).t}</button>`)(o.length>1?o.find(g=>g===eigenRaam()&&volgende(g)>=0)??o.find(g=>aantalAf(g)&&volgende(g)>=0)??o.find(g=>volgende(g)>=0):undefined)}${p!==6&&o.length>1?'<p class="meta">In het glas lees je van onder naar boven. Het onderste raam is het begin.</p>':''}${p===6?`${o.length?`<button class="roos" data-ga="venster-${o[0]+1}"></button>`:'<div class="roos"></div>'}${o.length?'':`<p class="meta">In De grote lijn lees je al een stuk uit Openbaring.</p><button class="knop vol rand tussen" data-ga="verhaal-21">Bekijk: ${V[20].t}</button>`}`:'<div class="paar"></div>'}`;
  const v=main.querySelector('.roos,.paar'),{c,r}=doekVoor('d'+p,p===6?v.clientWidth:v.clientWidth*.42,(c,b)=>GR.een(c,b,p));c.setAttribute('aria-label',`${q.n}, gebrandschilderd glas`);v.append(c);
  if(r)v.insertAdjacentHTML('beforeend',q.w.map(([n],i)=>{const g=raamOp(n),stijl=`style="top:${r[i]*100}%;height:${(r[0]-r[1])*100}%"`;return g<0?`<div ${stijl}><span>${n}<small>komt nog</small></span></div>`:`<button data-ga="venster-${g+1}" ${stijl}><span>${n}<small>${standVan(g)}</small></span>${pijlR}</button>`}).reverse().join(''));
  // passen de namen niet naast het glas (grote letters), dan staan ze alleen in de lijst erboven
  const N=[...v.querySelectorAll(':scope>button,:scope>div')].map(e=>e.querySelector('span')?.getBoundingClientRect()).filter(Boolean).sort((a,b)=>a.top-b.top);if(o.length&&N.some((x,n)=>n&&x.top<N[n-1].bottom+2))v.classList.add('krap');main.classList.toggle('metpaar',!!main.querySelector('.paar:not(.krap)'))};

// waarom een stuk in dit raam staat; niet als je uit een onderwerp of Bijbelboek komt, want daar geldt een andere volgorde
// de regel komt met het raam mee: is dat er nog niet, dan vult vulPlek hem in zodra het binnen is, en hoeft het scherm niet te wachten
const plekHtml=i=>window.UITLEG[raamVan(i)]?`<div class="waarhier" ${V[i].plek?'':'hidden'}><h2>${alleAf()||i?'Waarom dit stuk in dit raam staat':'Waarom je hiermee begint'}</h2><p data-plek="${i}">${opNaam(V[i].plek,i)}</p></div>`:'';
const vulPlek=()=>main.querySelectorAll('[data-plek]:empty').forEach(e=>{const p=opNaam(V[e.dataset.plek].plek,+e.dataset.plek);if(p){e.textContent=p;e.closest('.waarhier')?.removeAttribute('hidden')}});
// waar je bent in het verhaal: het raam, het deel daarvan en het hoeveelste stuk
const delenVan=g=>[...new Set(reeks(g).map(x=>V[x].d))];
const wieIs=(g,d)=>!g&&WIE[d]?WIE[d]:'';
const lijnStand=i=>{const g=raamVan(i),D=delenVan(g);return `<div class="lijnstand"><p><b>${W(g).t}</b><span>${D.length>1?`${V[i].d}, `:''}stuk ${nrVan(i)} van ${tel(g)}</span></p><div aria-hidden="true">${D.map(d=>{const K=reeks(g).filter(x=>V[x].d===d);return `<i style="flex:${K.length}">${K.map(x=>`<u class="${x===i?'nu':isAf(x)?'eerder':''}"></u>`).join('')}</i>`}).join('')}</div></div>`};
const lijnHtml=(g,i)=>{const D=delenVan(g);return D.length<2?'':`<ol class="verhaallijn">${D.map(d=>{const K=reeks(g).filter(x=>V[x].d===d),nu=V[i].d===d;return `<li class="${nu?'nu':K.every(isAf)?'eerder':''}" ${nu?'aria-current="step"':''}><b>${d}</b><span>${wieIs(g,d)?wieIs(g,d)+', ':''}${K.length===1?'1 stuk':K.length+' stukken'}${nu&&nrVan(i)>1?', hier ben je nu':''}</span></li>`}).join('')}</ol>`};
// verwijzingen in de uitleg: de naam van een raam opent dat raam, en een genoemd stuk opent dat stuk (nummer = plek in de rij, vanaf 1)
const STUKLINK={2:{'Zijn geboorte':15,'Zijn doop':16},9:{'Het begin van het pinksterverhaal':20},10:{'De brandende struik':6,'de tocht door de zee':7,'de tien geboden':8},13:{'Jozua 1':9},14:{'Hoe David gekozen wordt':11},15:{'De geboorte van Jezus':15,'de verloren zoon':17,'de twee op weg naar Emmaüs':19,'De barmhartige Samaritaan':30,'Zacheüs':35},16:{'Elia op de berg Horeb':12,'koning Hizkia':367,'Koning Hizkia':367},19:{'Het begin van de Bergrede':28,'het Onze Vader':29,'Het verhaal van het kruis':251},21:{'Zijn brief aan de mensen in Babel':13},24:{'het begin':22,'de bruiloft in Kana':25},26:{'Het leggen van het fundament':14},27:{'Jona':49,'een stuk':359},35:{'Het begin van hoofdstuk 21':21}};
const metLinks=(t,g)=>{if(!t)return '';const L=STUKLINK[g+1]||{};
  return t.replace(/[^.!?]*‘[^’]+’[^.!?]*[.!?]?/g,z=>{let raam=false;const u=z.replace(/‘([^’]+)’/g,(m,n)=>{const k=G.findIndex((_,x)=>W(x).t===n);if(k<0||k===g)return m;raam=true;return `<a class="verwijzing" href="#venster-${k+1}">${m}</a>`});
    if(!raam)return z;return Object.keys(L).reduce((a,x)=>a.replace(x,y=>`<a class="verwijzing" href="#verhaal-${L[x]}">${y}</a>`),u)})};
// na zo'n link brengt de knop bovenaan je terug naar waar je las
let linkVan=null;
document.addEventListener('click',e=>{const a=e.target.closest?.('a.verwijzing');if(!a)return;const van=location.hash.slice(1),g=van.match(/^venster-(\d+)$/),o=ondVan(van.match(/^(?:onderwerp|boek)-([a-z]+)$/)?.[1]);linkVan={naar:a.hash.slice(1),van,t:van==='les'&&B()?`Terug naar ‘${V[s.nu].t}’`:g?W(g[1]-1).t:o?ondNaam(o):'Terug'}});
const terugKnop=gewoon=>linkVan?.naar===location.hash.slice(1)?`<button class="stil terug" data-ga="${linkVan.van}">${pijl}${linkVan.t}</button>`:gewoon;
const keusHtml=(g,open)=>{const u=window.UITLEG[g];return !u?.keus?'':`<details class="zozit" ${open?'open':''}><summary>Waarom deze stukken wel, en andere niet?</summary><p>${metLinks(u.keus,g)}</p></details>`};
const opNaam=(t,i)=>!t||!nrVan(i)||nrVan(i)===1||isAf(i-1)?t||'':t.replace(/\b(het|Het) vorige (ruitje|stuk)(?! dacht)/,(_,a,b)=>`${a} ${b} hiervoor (‘${V[i-1].t}’)`).replace(/(’\)) (,|\.)/,'$1$2');
const voorVan=(i,los)=>{const x=window.INLEIDING?.[i];return x&&(los||!reeks(raamVan(i)).some(j=>j<i&&isAf(j)))?x[0]==='='?x.slice(1):`${x} ${V[i].voor}`:V[i].voor};
const alineasVan=t=>t.split('\n').map(x=>`<p class="diep">${x}</p>`).join('');
const toonVenster=(g=s.inst.raam)=>{const w=W(g), u=window.UITLEG[g], eigen=g===s.inst.raam, vol=eigen&&B()&&raamVan(+s.nu)===g?+s.nu:volgende(g), L=reeks(g), rijen=Math.ceil(L.length/3);main.className='heelraam';
  const licht=i=>isAf(i)?1:deelVan(i);
  main.innerHTML=`${terugKnop(`<button class="stil terug" data-ga="${vanaf}">${pijl}${heetPlek(vanaf)}</button>`)}<h1>${w.t}</h1><p class="meta">${aantalAf(g)} van de ${L.length} ${meer(g)} gelezen${eigen&&volgende(g)>=0&&(aantalAf(g)||B())?', nu bezig':''}</p>
  ${u?`<p class="kern">${u.kort}</p>`:''}${leesKnop(g)}${keusHtml(g)}${u?`<details class="zozit"><summary>Zo zit dit raam in elkaar</summary>${u.meer.map(([a,b])=>`<h2>${a}</h2><p>${metLinks(b,g)}</p>`).join('')}</details>`:''}${eigen||nuIn(g)<0?'':'<p class="meta">Begin je hier, dan gaat Start ook verder in dit raam.</p>'}
  <div class="venster"><div class="kop">${R.top(aantalAf(g)/L.length,g)}</div>${L.map((i,p)=>`<button data-ga="verhaal-${i+1}" class="${eigen&&i===vol?'nu':''}" style="grid-area:${rijen+1-Math.floor(p/3)}/${p%3+1}" aria-label="${p+1}. ${V[i].t}, ${plaatsKaal(i)}${isAf(i)?', gelezen':isOver(i)?', overgeslagen':eigen&&i===vol?', nu aan de beurt':''}">${R.teken(i,licht(i))}</button>`).join('')}</div>
  <p class="meta midden">${u?'':w.over+' '}Je leest van onder naar boven${w.boeken?(b=>`: onderaan ${b[0]}, ${b.slice(1,-1).map(x=>`dan ${x}, `).join('')}bovenaan ${b[b.length-1]}`)([...new Set(L.map(i=>V[i].d))]):''}. ${vol<0?(aantalAf(g)===L.length?'Alle ruitjes geven licht.':'De donkere ruitjes heb je overgeslagen.'):eigen?`Nu aan de beurt: ${V[vol].t}${/[?!]$/.test(V[vol].t)?"":"."}`:''} Tik op een ruitje om het stuk te zien. <button class="stil inregel" data-doe="glas">Hoe werkt het glas?</button></p>
  <div class="blok lijst${u?' metplek':''}"><h2>Alle stukken, van begin tot eind</h2>${(D=>D.map(d=>{const K=L.filter(i=>V[i].d===d),n=K.filter(isAf).length;return `<details class="groep" ${D.length<2||K.includes(vol<0?L[0]:vol)?'open':''}><summary><h3>${d}${!g&&WIE[d]?`<span class="wie">${WIE[d]}</span>`:''}</h3><small>${n===K.length?`${vink}${w.boeken?'Boek uit':'gelezen'}`:n?`${n} van de ${K.length} gelezen`:K.length===1?'1 stuk':K.length+' stukken'}</small></summary>${w.boeken||meerBoeken(g)&&K.some(i=>V[i].boek)?`<details class="overdit"><summary>Over ${w.brieven?'deze brief':'dit boek'}</summary><div class="overboek">${boekHtml(K[0]).replace(/h3>/g,'h4>')}</div></details>`:''}<ol>${K.map(i=>`<li><button data-ga="verhaal-${i+1}"><span class="miniruit" aria-hidden="true">${R.teken(i,licht(i))}</span><span>${V[i].t}<small>${plaats(i)}${isAf(i)?', gelezen':isOver(i)?', overgeslagen':''}</small>${u?`<small class="plek" data-plek="${i}">${V[i].plek||''}</small>`:''}</span></button></li>`).join('')}</ol></details>`}).join(''))([...new Set(L.map(i=>V[i].d))])}</div>`};

const WIE={'Het begin':'De schepping, Eden en Noach','De aartsvaders':'Abraham en zijn familie','De uittocht':'Weg uit Egypte, met Mozes','Het land':'Met Jozua, en later Ruth','De koningen':'David, en daarna Elia','De ballingschap':'Weggevoerd naar Babel','Jezus':'Zijn leven, dood en opstanding','De kerk':'Het nieuws gaat de wereld in','De toekomst':'Hoe het verhaal eindigt'};
const toonVerhaal=i=>{const v=V[i],af=isAf(i),o=ondVan(uitOnd),bij=o&&ondReeks(o).includes(i),mee=bij?`data-ond="${o.k}"`:'';main.className='vandaag';
  main.innerHTML=`${terugKnop(`<button class="stil terug" data-ga="${uitPlek?uitPlek:bij?naarOnd(o):`venster-${raamVan(i)+1}`}">${pijl}${uitPlek?heetPlek(uitPlek):bij?ondNaam(o):W(raamVan(i)).t}</button>`)}${raam(i,af?1:deelVan(i))}
  <h1>${v.t}</h1><p class="meta">${plaats(i)}${metBoek(i)?`<br>${inBoek(i,1)}`:G[raamVan(i)].psalmen?`<br>${W(raamVan(i)).t}, ${nrVan(i)} van ${tel(raamVan(i))}`:`<br>${W(raamVan(i)).t}, ${nrVan(i)} van ${tel(raamVan(i))}`}${af?'':`<br>${isOver(i)?'Overgeslagen. Lezen kan altijd nog':duur(i).replace(/^./,c=>c.toUpperCase())}`}</p><p class="kern">${v.kern}</p>${zwaarBij(i)}
  ${af&&!s.half[i]?`<details class="alstekst"><summary class="knop vol">Lees de tekst</summary><div class="tekst">${alineas(i)}</div></details><button class="knop vol rand" data-start="${i}">Doe dit stuk opnieuw</button>`:`<button class="knop vol" data-start="${i}" ${mee}>${s.half[i]?'Ga verder'+waarBen(i):'Begin'}</button>${!bij&&!s.half[i]&&eigenRaam()>=0&&raamVan(i)!==s.inst.raam?`<p class="vs vooraan">Een uitstapje. Daarna gaat Start weer verder in ${W().t}.</p>`:''}${slaKnop(i)}${s.half[i]||s.inst.vert==='eigen'?'':`<button class="stil over" data-alleentekst="${i}">Alleen de tekst lezen</button>`}`}${vastKnop(i)}${bij||uitPlek||af?'':plekHtml(i)}
  ${af?`<div class="blok">${les(i)?lesHtml(i):`<h2 id="denkvraag">${v.denk}</h2>${schrijf(i)}`}</div>`:''}${af&&v.boek?`<div class="blok overboek"><h2>Over ${hetBoek(i)}</h2>${boekHtml(i)}</div>`:''}${af?`${les(i)?`<details class="blok inklap"><summary>Verdieping: ${v.diep[0]}</summary><p class="diep">${belbaar(les(i).diep||v.diep[1])}</p>${hulpBij(i)}${diepHtml(i)}</details><details class="blok inklap"><summary>Verbanden met andere plekken</summary>${bandHtml(i)}</details>${waarHtml(i)}${dieperHtml(i)}`:`<div class="blok"><h2>${v.diep[0]}</h2><p class="diep">${v.diep[1]}</p>${hulpBij(i)}${diepHtml(i)}</div>${dieperHtml(i)}<div class="blok"><h2>Verbanden</h2>${bandHtml(i)}</div>`}${window.UITLEG[raamVan(i)]?`<details class="blok inklap"><summary>Waarom dit stuk in dit raam staat</summary><p class="diep" data-plek="${i}">${opNaam(v.plek,i)}</p></details>`:''}${meldHtml(i)}`:''}`};

// ---------- wat je zelf opschrijft ----------
const woordVan=i=>s.woord[i]?.t||'';
// elke vraag heeft een eigen tekst: t hoort bij de gekozen vraag v, de andere staan in m
const kiesVraag=(i,v)=>{const w=s.woord[i]||{t:'',v:''},m={...w.m};if(w.t.trim())m[w.v||'']=w.t;else delete m[w.v||''];const t=m[v]||'';delete m[v];s.woord[i]={t,v,m,op:Date.now()}};
const teksten=i=>{const w=s.woord[i];return [[w.v,w.t],...Object.entries(w.m||{})].filter((x,n)=>x[1].trim()||!n&&x[0])};
const schrijf=(i,n)=>`<details class="schrijf" ${woordVan(i)||n>=0?'open':''}><summary>${woordVan(i)?'Wat jij opschreef':'Schrijf er iets bij'}</summary><textarea id="woord" data-i="${i}" rows="4" maxlength="1000" aria-labelledby="${n>=0?`les-${n}`:'denkvraag'}" aria-describedby="woordstaat">${esc(woordVan(i))}</textarea><p class="vs" id="woordstaat" role="status">Alleen voor jezelf. Je vindt het terug bij Onthouden.</p></details>`;
const opgeschreven=()=>{const L=Object.keys(s.woord).sort((a,b)=>s.woord[b].op-s.woord[a].op).flatMap(i=>teksten(i).map(x=>[i,...x])),rij=([i,v,t])=>`<li><button data-ga="verhaal-${+i+1}"><span class="miniruit" aria-hidden="true">${R.teken(+i,isAf(i)?1:deelVan(i))}</span><span><q>${t.trim()?esc(t):v}</q><small>${t.trim()?v||V[i].denk||'':'De vraag die je meenam'}</small><small class="ref">${V[i].t}, ${plaats(+i)}</small></span></button></li>`;
  return L.length?`<div class="blok lijst eigen"><h2>Wat je meenam</h2><ol>${L.slice(0,3).map(rij).join('')}</ol>${L.length>3?`<details><summary>Alles wat je meenam</summary><ol>${L.slice(3).map(rij).join('')}</ol></details>`:''}</div>`:''};

// een stuk bewaren om terug te vinden
const isVast=i=>s.vast[i]>0, vastKnop=i=>`<button class="stil over" data-vast="${i}" aria-pressed="${isVast(i)}">${vastTekst(i)}</button>`, vastTekst=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="lint${isVast(i)?' vol':''}"><path d="M6 3h12v18l-6-5-6 5z"/></svg>${isVast(i)?'Bewaard':'Bewaar dit stuk'}`;
const bewaarde=()=>{const L=Object.keys(s.vast).filter(isVast).sort((a,b)=>s.vast[b]-s.vast[a]).map(Number);return L.length?`<div class="blok lijst"><h2>Bewaarde stukken</h2><ol>${L.map(i=>stukRij([i,''])).join('')}</ol></div>`:''};
// stukken waar je middenin zit: hooguit drie in beeld, en je mag ze van de lijst halen
let halfWeg=null;
const nietAf=()=>{const L=nogOpen(),rij=x=>stukRij([x,'']).replace('</li>',`<button class="stil haalweg" data-halfweg="${x}">Haal weg<span class="weg">: ${V[x].t}</span></button></li>`);return (halfWeg?`<div class="melding tussen"><p role="status">‘${V[halfWeg.i].t}’ is van de lijst gehaald.</p><button class="stil" data-halfterug="1">Zet terug</button></div>`:'')+(L.length?`<div class="blok lijst nietaf"><h2>Nog niet af</h2><ol>${L.slice(0,3).map(rij).join('')}</ol>${L.length>3?`<details><summary>Nog ${L.length-3} meer</summary><ol>${L.slice(3).map(rij).join('')}</ol></details>`:''}</div>`:'')};
document.addEventListener('click',e=>{const k=e.target.closest?.('[data-halfweg],[data-halfterug]');if(!k)return;
  if(k.dataset.halfweg){const i=+k.dataset.halfweg;halfWeg={i,half:s.half[i],nu:+s.nu===i&&s.nu!==null};delete s.half[i];if(halfWeg.nu)s.nu=null;s.hweg[i]=Date.now()}else{if(!halfWeg)return;s.half[halfWeg.i]=halfWeg.half;s.hweg[halfWeg.i]=-Date.now();if(halfWeg.nu)s.nu=halfWeg.i;halfWeg=null}
  bewaar();const y=scrollY;toonOnthouden();window.scrollTo(0,y);richt(halfWeg?'[data-halfterug]':'.nietaf h2')});
const toonOnthouden=()=>{const mnd=s.dagen.filter(d=>d.slice(0,7)===dag().slice(0,7)).length, n=teDoen().length,k=Object.keys(s.kaart).length,af=alleAf(),kan=vierKeer().length===4;main.className='';
  const eerst=Object.values(s.kaart).map(x=>x.due).sort()[0], w=eerst?Math.max(1,Math.round((new Date(eerst+'T12:00')-new Date(dag()+'T12:00'))/864e5)):0;
  main.innerHTML=`<h1>Onthouden</h1><p class="kern">${!k?'Van elk stuk komen twee vragen terug: eerst na een dag, daarna steeds later. Lees eerst een stuk.':n?`Er ${n===1?'staat een vraag':'staan vragen'} klaar uit wat je las. ${n>PERKEER?`Je krijgt er ${PERKEER} per keer.`:'Dat is zo gedaan.'}`:`Niets te herhalen. De eerste vraag komt ${w===1?'morgen':'over '+dagen(w)} terug.`}</p>
  ${!k?'<button class="knop vol" data-ga="vandaag">Naar Start</button>':`<p class="vs ruim">Weet je het nog, dan duurt het steeds langer voor een vraag terugkomt: na 1, 3, 7, 21 en 60 dagen.</p><button class="knop vol ${n?'':'rand'}" data-ga="herhalen">${n?'Herhaal nu':'Toch even oefenen'}</button>`}
  <div class="blok"><h2>Zet op volgorde</h2><div class="stripje" aria-hidden="true">${(kan?vierKeer():[3,7,14,20]).map(i=>R.teken(i,kan?1:0)).join('')}</div><p>${kan?'Vier stukken die je kent. Wat gebeurde er eerst?':af<4?`Vier stukken, wat gebeurde er eerst? Dit gaat open als je er vier gelezen hebt. Je bent bij ${af}.`:'Vier stukken, wat gebeurde er eerst? Dit gaat open als je vier verhalen kent die na elkaar gebeurden, bijvoorbeeld uit De grote lijn.'}</p>${kan?'<button class="knop vol rand" data-ga="volgorde">Speel</button>':''}</div>${nietAf()}${bewaarde()}${opgeschreven()}${mnd?`<p class="maand">Deze maand ${dagen(mnd)} gelezen.</p>`:''}`};

const keuzes=(naam,lijst,nu)=>lijst.map(([w,a,b])=>`<label class="keus"><input type="radio" name="${naam}" id="${naam}-${String(w).replace('.','')}" value="${w}" ${nu===w?'checked':''}><span>${a}${b?`<small>${b}</small>`:''}</span></label>`).join('');
const toonInst=()=>{main.className='';
  main.innerHTML=`<button class="stil terug" data-ga="${instTerug}">${pijl}${naam(instTerug)}</button><h1>Instellingen</h1>
  <fieldset><legend>Waaruit lees je?</legend>${keuzes('vert',Object.entries(VERT).map(([k,a])=>[k,...a]),s.inst.vert)}</fieldset>
  <fieldset><legend>Tekstgrootte</legend>${keuzes('maat',MATEN,s.inst.maat)}<p class="tekst proefregel"><span class="weg">Voorbeeld: </span>In het begin schiep God de hemel en de aarde.</p></fieldset>
  <fieldset><legend>Hoeveel stappen wil je?</legend>${keuzes('kort',[['0','Alles','Met twee vragen, verdieping en verbanden.'],['1','Kort','Alleen lezen, je antwoord nakijken en een vraag om over na te denken.']],s.inst.kort?'1':'0')}</fieldset>
  <fieldset><legend>Achtergrond bij het lezen</legend>${keuzes('thema',[['auto','Zoals mijn telefoon'],['licht','Altijd licht'],['donker','Altijd donker','Prettig in bed.']],s.inst.thema)}</fieldset>
  <div class="blok"><h2>Je voortgang</h2><p>${vol&&(fout||bewaard!=='account')?'Bewaren lukt nu niet. Dit toestel laat het niet toe, bijvoorbeeld door een privévenster. Je voortgang verdwijnt als je de app sluit.':fout?'Bewaren in je account lukt nu niet. Op dit toestel staat alles wel vast, en de app probeert het vanzelf opnieuw.':bewaard==='account'?'Bewaard in je Claude-account, dus op elk toestel hetzelfde.':'Bewaard op dit toestel. Wis je de gegevens van je browser, dan is het weg.'}</p>${kanKopie()?'<p>Met een kopie heb je alles ook als bestand, met wat je zelf opschreef.</p><button class="knop vol rand" data-doe="kopie">Bewaar een kopie</button>':''}<button class="knop vol rand tussen" data-doe="terugzetten">Zet een kopie terug</button><input type="file" id="kopiebestand" hidden><p id="kopiestaat" class="vs" role="status"></p><div id="wis"><button class="stil" data-doe="wis1">Helemaal opnieuw beginnen</button></div></div>
  ${meldingen()}${window.opTelefoon?.(true)||''}<div class="blok"><h2>Hulp en uitleg</h2><button class="knop vol rand" data-ga="hulp">Hoe werkt de app?</button><button class="stil" data-ga="welkom">Bekijk het welkomstscherm</button></div>
  <p class="bron">De OpenVertaling en OpenWoord zijn vrij van auteursrecht (<a href="https://openvertaling.nl">openvertaling.nl</a>). De Naam van God staat hier als HEERE. De Statenvertaling is publiek domein. De vragen en de uitleg zijn met AI geschreven. De Bijbeltekst gaat altijd voor. Klopt er iets niet, dan kun je het opschrijven bij de verdieping van dat stuk.</p>`};

// ---------- kopie, hulp, zoeken en meldingen ----------
let opslag=null;window.claude?.use?.('downloads').then(x=>{opslag=x;if(x&&location.hash==='#instellingen'&&!$('#wis p')&&scrollY<200)toonInst()}).catch(()=>{});
const kanKopie=()=>!!opslag||!window.claude;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#wis p'))DOE.wisniet()});
const kopieStaat=t=>{const e=$('#kopiestaat');if(e){e.textContent=t;e.scrollIntoView({block:'nearest'})}};
const bewaarKopie=async()=>{const filename=`glas-in-woord-${dag()}.json`,data=JSON.stringify(s);
  try{const f=new File([data],filename,{type:'application/json'});if(opslag)await opslag.save({filename,data});else if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title:'Kopie van Glas in Woord'});kopieStaat('Je kopie is gedeeld. Bewaar hem op een plek waar je hem terugvindt.');return}else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}kopieStaat('Je kopie staat klaar als '+filename+'.')}catch{kopieStaat('Er is geen kopie gemaakt. Probeer het nog eens.')}};
const zetTerug=async f=>{try{const d=heel(JSON.parse(await f.text()));if(!d)throw 0;const n=alleAf();s=samen({...s,bij:Math.max(s.bij,d.bij+1)},{...d,reset:s.reset});kapot=false;bewaar();const m=alleAf()-n;toonInst();kopieStaat(m?`Je kopie is teruggezet. Er ${m===1?'is 1 gelezen stuk':`zijn ${m} gelezen stukken`} bij gekomen.`:'Je kopie is teruggezet. Alles wat erin stond, had je al gelezen.')}catch{kopieStaat('Dit bestand is geen kopie van deze app. Er is niets veranderd.')}};
// iets wat niet klopt: opschrijven bij het stuk, terug te vinden bij Instellingen
const klad={};document.addEventListener('input',e=>{if(e.target.dataset?.klad)klad[e.target.dataset.klad]=e.target.value});
const meldHtml=i=>`<p class="vs aidoor">De uitleg en de vragen zijn met AI geschreven.</p><details class="meldhier" ${klad[i]?'open':''}><summary>Klopt er iets niet?</summary><div class="binnen"><p id="meldkop-${i}">Er kan een fout in de uitleg of de vragen zitten. De Bijbeltekst gaat altijd voor. Schrijf op wat je zag. Je opmerking blijft op dit toestel. Na het bewaren kun je hem doorsturen, bijvoorbeeld aan degene van wie je de app kreeg.</p><textarea id="meldtekst" rows="3" maxlength="600" data-klad="${i}" aria-labelledby="meldkop-${i}">${esc(klad[i]||'')}</textarea><button class="knop rand" data-meld="${i}">Bewaar je opmerking</button><p class="vs" id="meldstaat" role="status"></p></div></details>`;
const meldingen=()=>{const L=s.meld.filter(m=>!m.weg);return (meldWeg?'<div class="melding tussen"><p role="status">Je opmerking is weggehaald.</p><button class="stil" data-meldterug="1">Zet terug</button></div>':'')+(L.length?`<div class="blok"><h2>Wat volgens jou niet klopt</h2><ul class="opmerkingen">${L.map(m=>`<li>${esc(m.t)}<small>${V[m.i].t}, ${plaats(m.i)}</small><button class="stil" data-meldweg="${m.op}">Haal weg<span class="weg">: ${esc(m.t).slice(0,60)}</span></button></li>`).join('')}</ul><button class="knop vol rand" data-doe="melddeel">Stuur ${L.length===1?'je opmerking':'je opmerkingen'} door</button><p class="vs" id="deelstaat" role="status"></p></div>`:'')};
const opmerking=m=>`${V[m.i].t} (${V[m.i].r}): ${m.t}`;
const stuurDoor=async L=>{const text='Opmerking bij Glas in Woord\n\n'+L.map(opmerking).join('\n\n'),p=$('#deelstaat')||$('#meldstaat');try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);if(p)p.textContent='Gekopieerd. Plak het in een bericht.'}}catch(e){if(p&&e.name!=='AbortError')p.textContent='Doorsturen lukt hier niet. Je opmerking staat bij Instellingen.'}};
let meldWeg=null;
document.addEventListener('click',e=>{const k=e.target.closest?.('[data-meldweg],[data-meldterug],[data-melddeel]');if(!k)return;
  if(k.dataset.melddeel){const m=s.meld.find(x=>x.op===+k.dataset.melddeel);if(m)stuurDoor([m]);return}
  if(k.dataset.meldweg){meldWeg=s.meld.find(x=>x.op===+k.dataset.meldweg);if(!meldWeg)return;meldWeg.weg=1}else{if(!meldWeg)return;s.meld.push({i:meldWeg.i,t:meldWeg.t,op:Date.now()});meldWeg=null}
  bewaar();const y=scrollY;toonInst();window.scrollTo(0,y);richt(meldWeg?'[data-meldterug]':'.opmerkingen')});
document.addEventListener('click',e=>{const k=e.target.closest?.('[data-meld]');if(!k)return;const t=$('#meldtekst'),p=$('#meldstaat');if(!t.value.trim()){p.textContent='Schrijf eerst op wat je zag.';t.focus();return}const op=Date.now();s.meld.push({i:+k.dataset.meld,t:t.value.trim(),op});t.value='';delete klad[k.dataset.meld];bewaar();p.innerHTML=`Bewaard, bij Instellingen. <button class="stil inregel" data-melddeel="${op}">Stuur door</button>`});
document.addEventListener('click',e=>{const k=e.target.closest?.('[data-vast]');if(!k)return;const i=+k.dataset.vast,aan=!isVast(i);s.vast[i]=aan?Date.now():-Date.now();bewaar();k.setAttribute('aria-pressed',aan);k.innerHTML=vastTekst(i)});
document.addEventListener('change',e=>{if(e.target.id==='kopiebestand'&&e.target.files[0])zetTerug(e.target.files[0])});

// de tekst die Rick koos; staat bij De grote lijn en bij de hulp, met een korte regel op Ontdek
const KEUZE=['Dit is een keuze, niet de hele Bijbel','Je leest hier ongeveer een derde van de Bijbel, met iets uit alle 66 boeken. De stukken zijn gekozen met hulp van AI, om je op weg te helpen. Ze zijn niet belangrijker dan de rest. Pak er gerust een hele Bijbel bij, en lees verder waar je nieuwsgierig wordt.'];
let naarKeuze=false;document.addEventListener('click',e=>{if(e.target.closest?.('[data-keuze]'))naarKeuze=true},true);
const toonHulp=()=>{if(naarKeuze){naarKeuze=false;setTimeout(()=>{const d=document.getElementById('keuzeuitleg')?.closest('details');if(d){d.open=true;d.scrollIntoView({block:'start'});d.querySelector('summary').focus({preventScroll:true})}},60)}main.className='groot hulpblad';const vr=(a,b,open)=>`<details ${open?'open':''}><summary>${a}</summary><div class="binnen">${b}</div></details>`;
  main.innerHTML=`<button class="stil terug" data-ga="${hulpTerug}">${pijl}${TITEL[hulpTerug]||'Terug naar je stuk'}</button><h1>Hoe werkt de app?</h1><p class="kern">Je leest elke dag een kort stuk uit de Bijbel, in zeven kleine stappen. Verder lezen mag altijd.</p>
  <div class="dieper">${vr('Een stuk lezen',`<ol class="stappen"><li><b>Vraag vooraf.</b> Je hoeft het antwoord nog niet te weten.</li><li><b>Lezen.</b> Je kiest zelf de vertaling en de grootte van de letters.</li><li><b>Nakijken.</b> Je ziet het antwoord op de vraag vooraf.</li><li><b>Twee vragen</b> over wat je net las.</li><li><b>Verdieping.</b> Wat achtergrond, met een kijkje in de tekst.</li><li><b>Verbanden</b> met andere plekken in de Bijbel.</li><li><b>Een laatste vraag</b> om mee te nemen.</li></ol><p>Heb je weinig tijd, dan kun je na stap 3 meteen naar de laatste stap.</p>`,true)}
  ${vr('Stoppen en later verdergaan','<p>Tik rechtsboven op Stoppen. Je plek blijft bewaard. Bij Start ga je verder waar je was.</p>')}
  ${vr('Een stuk overslaan of bewaren','<p>Tik op een stuk en dan op Sla dit stuk over. Je kunt dat meteen terugdraaien, en later alsnog lezen. Met Bewaar dit stuk zet je het in een lijst bij Onthouden.</p>')}
  ${vr('Kiezen wat je leest','<p>Bij Mijn raam vind je de tocht: een voorgestelde volgorde door de hele Bijbel. Wil je liever zelf kiezen? Dan vind je bij Ontdek onderwerpen en Bijbelboeken. Wisselen mag altijd. Wat je al las, blijft bewaard.</p><button class="stil" data-ga="tocht">Naar Mijn raam</button> <button class="stil" data-ga="ontdek">Naar Ontdek</button>')}
  ${vr(KEUZE[0],`<p id="keuzeuitleg">${KEUZE[1]}</p><p>Bij het kiezen telden drie dingen. Helpt dit stuk om het grote verhaal te volgen? Komt het later in de Bijbel weer terug? En kun je het lezen zonder veel voorkennis? Lange lijsten, wetten en herhalingen zijn vaker overgeslagen. Moeilijke stukken staan er ook in.</p><p>Iemand anders had het anders gedaan. Bij de ramen en de Bijbelboeken lees je waarom juist deze stukken erin staan.</p>`)}
  ${vr('Een stuk terugvinden','<p>Zoek op een naam, een Bijbelboek of een woord uit de titel. Je kunt ook zoeken in wat je al las.</p><button class="stil" data-ga="zoeken">Naar Zoeken</button>')}
  ${vr('Stuk, ruitje, raam en tocht','<p>Elk <b>stuk</b> dat je leest, is een <b>ruitje</b> van glas. Eenentwintig ruitjes vormen samen een <b>raam</b>. Je <b>tocht</b> gaat in zeven delen langs alle vijfendertig ramen. Samen vormen die het <b>grote raam</b>. Je ziet het bij Mijn raam.</p><button class="stil" data-doe="glas">Bekijk hoe het licht erin komt</button>')}
  ${vr('Vragen die terugkomen','<p>Van elk stuk komen twee vragen terug: na 1, 3, 7, 21 en 60 dagen. Zo onthoud je beter wat je las. Je mag ze overslaan. Ze staan bij Onthouden.</p>')}
  ${vr('Waar je voortgang staat','<p>Alles wordt vanzelf bewaard, ook wat je opschrijft. Bij Instellingen, de knop rechtsboven op het scherm, zie je waar het staat. Daar kun je ook een kopie maken of terugzetten.</p><button class="stil" data-ga="instellingen">Naar Instellingen</button>')}
  ${vr('Op een computer','<p>Met de toetsen 1 tot en met 4 kies je een antwoord. Met de pijltjes naar links en rechts ga je een stap terug of verder. Met Tab en Enter loop je langs de knoppen.</p>')}
  ${vr('Als het lezen iets losmaakt','<p>Sommige stukken gaan over verdriet of de dood. Denk je aan zelfdoding, of maak je je zorgen om iemand? Bel 113, dag en nacht.</p><a class="knop rand" href="tel:113">Bel 113</a>')}</div>`};

const loep='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.500L21 21"/></svg>', zoekKnop=`<button class="zoekknop" data-ga="zoeken">${loep}Zoek een stuk of een naam</button>`;
// zo schrijven mensen het ook: Marcus, Matteüs, Korinthe
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/c(?!h)/g,'k').replace(/th/g,'t').replace(/ph/g,'f').replace(/y/g,'i').replace(/tt/g,'t').replace(/korinte/g,'korinti').replace(/[^a-z0-9: ]+/g,' ').replace(/ +/g,' ').trim();
const KLEIN=new Set('de het een en van in op te uit over met bij is den der'.split(' '));
let zq='', zf='alles', bak=null, zn=30;
const maakBak=()=>bak=V.map((v,i)=>{const p=x=>' '+norm(x||''),z=window.ZOEK?.[i]||[];return [[10,p(v.t)],[9,p(z[0])],[7,p(v.r.replace(/ \d+:.*$/,''))],[4,p(`${v.kern} ${v.d}`)],[3,p(z[1])],[2,p(`${G[raamVan(i)].t} ${OND.filter(o=>o.w.some(w=>w[0]===i)).map(ondNaam).join(' ')}`)]]});
// hoeveel letters twee woorden schelen; twee verwisselde letters tellen als een
const scheelt=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;const d=[...Array(a.length+1)].map((_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+.9)}return d[a.length][b.length]};
const mag=w=>w.length<4?0:w.length<7?1:2;
const lijktOp=(w,lijst)=>{let beste=null,top=mag(w)+1;for(const [n,t,extra] of lijst){const x=Math.min(scheelt(w,n),scheelt(w,t.toLowerCase()))+(n[0]===w[0]?0:.5)-(extra||0);if(x<top){top=x;beste=[n,t]}}return beste};
const AFK={mt:'Mattheüs',mk:'Markus',lk:'Lukas',jh:'Johannes',hd:'Handelingen',gn:'Genesis',dt:'Deuteronomium',jz:'Jozua',hgl:'Hooglied',rm:'Romeinen'};
const BOEKNAAM=[...new Set(V.map(v=>v.r.match(/^(.*?) \d+:/)?.[1]).filter(Boolean))].map(t=>[norm(t),t]);
const deelVers=r=>{const m=r.match(/^(.*?) (\d+):(\d+)(?:\s*-\s*(?:(\d+):)?(\d+))?/);return m&&{b:norm(m[1]),t:m[1],a:+m[2]*1000+ +m[3],z:+(m[4]||m[2])*1000+ +(m[5]||m[3])}};
// Johannes 3, joh 3:16, mt 5, 1 kor 13:4-7; staat het er niet, dan de stukken die er het dichtst bij liggen
const HFD=Object.fromEntries('genesis 50,exodus 40,leviticus 27,numeri 36,deuteronomium 34,jozua 24,richteren 21,ruth 4,1 samuel 31,2 samuel 24,1 koningen 22,2 koningen 25,1 kronieken 29,2 kronieken 36,ezra 10,nehemia 13,esther 10,job 42,psalm 150,spreuken 31,prediker 12,hooglied 8,jesaja 66,jeremia 52,klaagliederen 5,ezechiel 48,daniel 12,hosea 14,joel 3,amos 9,obadja 1,jona 4,micha 7,nahum 3,habakuk 3,zefanja 3,haggai 2,zacharia 14,maleachi 4,mattheus 28,markus 16,lukas 24,johannes 21,handelingen 28,romeinen 16,1 korintiers 16,2 korintiers 13,galaten 6,efeze 6,filippenzen 4,kolossenzen 4,1 thessalonicenzen 5,2 thessalonicenzen 3,1 timotheus 6,2 timotheus 4,titus 3,filemon 1,hebreeen 13,jakobus 5,1 petrus 5,2 petrus 3,1 johannes 5,2 johannes 1,3 johannes 1,judas 1,openbaring 22'.split(',').map(x=>[norm(x.replace(/ \d+$/,'')),+x.match(/\d+$/)[0]]));
const zoekPlaats=q=>{const m=q.replace(/ (vers|verzen|vs|hoofdstuk) /,' ').replace(/^(\d)([a-z])/,'$1 $2').match(/^(.*[a-z])\s*(\d+)(?:[: ]+(\d+))?(?: +(\d+))?$/);if(!m)return null;let b=norm(m[1]).replace(/^psalmen$/,'psalm');if(AFK[b])b=norm(AFK[b]);
  let B2=BOEKNAAM.filter(x=>x[0].startsWith(b));if(!B2.length)B2=BOEKNAAM.filter(x=>x[0].replace(/^\d /,'').startsWith(b));if(!B2.length){const x=lijktOp(b,BOEKNAAM);if(x)B2=[x]}if(!B2.length)return null;
  const N=new Set(B2.map(x=>x[0])),h=+m[2],x=h*1000+(+m[3]||0),y=h*1000+(+m[4]||+m[3]||999),D=V.map((v,i)=>[i,deelVers(v.r)]).filter(d=>d[1]&&N.has(d[1].b)),raak=D.filter(([,d])=>d.a<=y&&d.z>=x).map(d=>d[0]);if(raak.length)return {raak};
  const max=B2.length===1?HFD[B2[0][0]]:0;if(h>max&&max)return {raak:[],wat:`${B2[0][1]} ${h}`,mis:B2[0][0]==='psalm'?'Er zijn 150 psalmen.':`${B2[0][1]} heeft ${max===1?'maar 1 hoofdstuk':max+' hoofdstukken'}.`,dicht:[]};
  const weg=d=>d.z<x?x-d.z:d.a-y;return {raak:[],wat:B2.length===1?`${B2[0][1]} ${h}${m[3]?`:${m[3]}${m[4]?`-${m[4]}`:''}`:''}`:q,dicht:D.sort((p,r)=>weg(p[1])-weg(r[1])).slice(0,3).map(d=>d[0])}};
let woorden=null; // alle woorden die de zoekpagina kent, om een tikfout te herkennen
const maakWoorden=()=>{const m=new Map(),erin=(t,extra)=>{for(const w of String(t||'').replace(/&shy;/g,'').split(/[^\p{L}]+/u)){const n=norm(w);if(w.length>3&&!KLEIN.has(n)&&!(m.get(n)?.[2]>=extra))m.set(n,[n,w,extra])}};V.forEach((v,i)=>{erin(window.ZOEK?.[i]?.[0],.15);erin(window.ZOEK?.[i]?.[1],.2)});BOEKNAAM.forEach(x=>erin(x[1],.3));OND.forEach(o=>{erin(o.t,.3);erin(OOK[o.k],.3)});return woorden=[...m.values()]};
// liever niets verbeteren dan een gewoon woord veranderen: 'kanker' mag nooit 'Kenner' worden. Alleen namen, boeken en onderwerpen, en alleen als het echt een tikfout is
const verbeter=n=>{let anders=false;const L=woorden??maakWoorden(),u=n.split(' ').map(w=>{if(KLEIN.has(w)||LEVEN.has(w)||L.some(x=>x[0].startsWith(w)))return w;const x=lijktOp(w,L);if(!x||scheelt(w,x[0])>(w.length<9?1:2)||x[0][0]!==w[0])return w;anders=true;return x[1]});return anders?u.join(' '):''};
const SOMS={samson:'simson',onzevader:'onze vader',izaak:'izak',isaak:'izak',izaac:'izak',isaac:'izak',josef:'jozef',josua:'jozua',noah:'noach',jezaja:'jesaja',jesaia:'jesaja',ester:'esther',rechter:'richteren',rechters:'richteren',richter:'richteren',richters:'richteren',cyrus:'kores',babylon:'babel',babylonie:'babel',salomon:'salomo',bathseba:'batseba',davids:'david',jesus:'jezus',elija:'elia',elisja:'elisa',mozus:'mozes',moses:'mozes',nicodemus:'nikodemus',lazerus:'lazarus',farizeeer:'farizeeen',efeziers:'efeze',efezers:'efeze',efezier:'efeze',galatiers:'galaten',openbaringen:'openbaring',golliat:'goliat',gollioth:'goliat',golliath:'goliat',golioth:'goliat',goliath:'goliat'};
const zoekwoord=Object.fromEntries(Object.entries(SOMS).map(([a,b])=>[norm(a),norm(b)]).filter(([a,b])=>a!==b));
const zoekNorm=q=>norm(q).split(' ').map(w=>zoekwoord[w]||w).join(' ');
let deels=false,mist=[]; // niet alle woorden gevonden, wel de meeste
const zoek=q=>{deels=false;const n=zoekNorm(q),L=zf==='gelezen'?isAf:zf==='bewaard'?isVast:()=>true;if(!n)return zf==='alles'?[]:V.map((_,i)=>i).filter(L);
  const op=zoekPlaats(n);if(op)return op.raak.filter(L);
  const alle=n.split(' '),W2=alle.filter(w=>!KLEIN.has(w)),W3=W2.length?W2:alle;bak??maakBak();
  // een kort woord dat zelf voorkomt of bij een onderwerp hoort, telt alleen als heel woord: 'hel' is niet 'helden'
  const heelW=new Set(W3.filter(w=>w.length<4&&(bijOnd(w).length||bak.some(v=>v.some(([,t])=>(t+' ').includes(' '+w+' '))))));
  const vol=bak.map((velden,i)=>{let som=0;for(const w of W3){const raak=velden.find(([,t])=>w.length<4&&heelW.has(w)?(t+' ').includes(' '+w+' '):t.includes(' '+w));if(!raak)return [i,0];som+=raak[0]+(raak[0]===3?.9*(1-raak[1].indexOf(' '+w)/raak[1].length):0)} // wie eerder in het stuk genoemd wordt, speelt er meestal een grotere rol
    if(W3.length>1&&velden.some(([,t])=>t.includes(' '+W3.join(' '))))som+=5;return [i,som&&raamVan(i)===0?som+1.5:som]}).filter(x=>x[1]&&L(x[0])).sort((a,b)=>b[1]-a[1]||a[0]-b[0]).map(x=>x[0]);for(let x=1;x<vol.length;x++)if(vol[x-1]===vol[x]+1&&V[vol[x]].d===V[vol[x]+1].d)[vol[x-1],vol[x]]=[vol[x],vol[x-1]]; // twee delen van hetzelfde verhaal op volgorde
  if(vol.length||W3.length<2)return vol;
  // zeldzame woorden tellen zwaarder: 'abraham offert izaak' vindt zo het offer van Izak
  const zwaarte=W3.map(w=>{const k=bak.filter(v=>v.some(([,t])=>t.includes(' '+w))).length;return k?Math.log(800/k):0}),heel=zwaarte.reduce((a,b)=>a+b,0),L2=bak.map((velden,i)=>{let som=0,n=0;W3.forEach((w,j)=>{const x=velden.find(([,t])=>t.includes(' '+w));if(x){n++;som+=zwaarte[j]*(1+x[0]/10)}});return [i,som,n]}).filter(x=>x[2]>=Math.max(1,Math.ceil(W3.length/2))&&L(x[0])).sort((a,b)=>b[2]-a[2]||b[1]-a[1]||a[0]-b[0]);
  if(!L2.length)return [];deels=true;const beste=L2[0][2];mist=W3.filter(w=>!bak[L2[0][0]].some(([,t])=>t.includes(' '+w))).map(w=>q.trim().split(/\s+/).find(x=>zoekNorm(x)===w)||w);return L2.filter(x=>x[2]===beste&&x[1]>=L2[0][1]*.6).slice(0,12).map(x=>x[0])};
// woorden waarmee iemand een onderwerp zoekt
const OOK={verdriet:'rouw rouwen verlies verloren huilen troost tranen ziek ziekte kanker tumor dementie alzheimer miskraam doodgeboren kinderloos kinderloosheid onvruchtbaar pijn lijden gemis missen scheiding scheiden gescheiden ziekenhuis diagnose chronisch sterfbed handicap',angst:'bang zorgen piekeren paniek paniekaanval zenuwen zenuwachtig onzeker onzekerheid onrust onrustig nachtmerrie operatie examen vrees',eenzaamheid:'eenzaam alleen verlaten gepest pesten buitengesloten afgewezen afwijzing genegeerd heimwee verhuizen vluchteling weduwe weduwnaar vriendschap',moe:'moe uitgeput stress druk rust slapen slapeloos slaap wakker vermoeid somber somberheid depressie depressief duisternis donker mantelzorg moedeloos',dood:'sterven overleden overlijden begrafenis uitvaart crematie hemel hel graf euthanasie eeuwig',liefde:'liefhebben houden verliefd huwelijk trouwen relatie vriend vriendin vrienden kinderen ouders moeder vader',ruzie:'conflict familie broers zus broer schoonmoeder echtscheiding vreemdgaan ontrouw jaloers jaloezie roddel roddelen burenruzie',boosheid:'boos woede haat wraak kwaad frustratie agressie wrok',onrecht:'oorlog eerlijk oneerlijk geweld racisme discriminatie misdaad vrede vluchtelingen machtsmisbruik verdrukking',vergeving:'vergeven schuld schuldig schuldgevoel spijt sorry schaamte schamen berouw zonde',werk:'baan werken werkloos werkloosheid ontslag ontslagen pensioen school studie collega baas',geld:'rijk rijkdom arm armoede schulden gierig hebzucht bezit delen gul',dankbaarheid:'dankbaar danken blij blijdschap geluk gelukkig vreugde genieten',opnieuw:'fout fouten falen gefaald mislukt mislukking verslaafd verslaving alcohol drank drugs gokken gokverslaving veranderen verandering tweede kans',hoop:'toekomst hopen uitzichtloos wanhoop herstel genezing genezen beter',vertrouwen:'geloof geloven zekerheid keuze keuzes beslissing moed',twijfel:'twijfelen ongeloof vragen waarom zin betekenis ongelovig',bidden:'gebed gebeden bid stilte stil'};
const LEVEN=new Set(Object.values(OOK).join(' ').split(' '));
const bijOnd=n=>{const W2=n.split(' ').filter(w=>w.length>2&&!KLEIN.has(w));return !W2.length||W2.length>3?[]:OND.filter(o=>W2.some(w=>` ${norm(ondNaam(o)+' '+(OOK[o.k]||''))}`.split(' ').some(x=>x===w||W2.length<2&&w.length>3&&x.startsWith(w)))).slice(0,2)};
const bijBoek=n=>n.length<3?[]:BOEK.filter(b=>norm(b.t)===n||n.length>3&&norm(b.t).startsWith(n)).slice(0,2);
const ZACHT='<p class="meta">Gaat het echt niet goed met je? <a class="stil inregel" href="tel:113">Bel 113</a>, dag en nacht.</p>';
const NOOD=/zelfmoord|zelfdod|suicid|dood wil|wil (ik |echt |gewoon |liever )*dood|was ik maar dood|(wou|wilde|wens\w*) dat ik dood|liever dood|dood zijn|levensmoe|niet meer verder|niet meer zitten|geen zin meer in (het )?leven|mezelf (iets|wat|pijn) aan|mezelf pijn|zelf.?beschadig|snij\w* mezelf|wil niet (meer|verder|langer) leven|niet (meer|verder|langer) wil leven|leven beu|einde aan mijn leven/, TEER=/verkracht|misbruik|aanrand|incest|mishandel|abort|homo|lesbi|transgender|seks|\bsex/, GEWELD=/verkracht|misbruik|aanrand|incest|mishandel/, ZWAAR=/kan niet meer|niet meer aan|hopeloos|depressi|somber|burn[ -]?out|overspannen|overwerkt|\brouw/;
const toonUitslag=()=>{const e=$('#uitslag');if(!e)return;const n=zoekNorm(zq),alles=zf==='alles',plek=n?zoekPlaats(n):null;const teer=TEER.test(zq.toLowerCase());const ruw=zq.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),nood=NOOD.test(ruw);let L=nood?[]:zoek(zq),beter='';if(nood)deels=false;
  if(n&&!nood&&!L.length&&!plek&&!teer&&!ZWAAR.test(zq.toLowerCase())&&!bijOnd(n).length){beter=verbeter(n);if(beter){L=zoek(beter);if(!L.length)beter=''}}
  if(n&&L.length&&deels){const x=verbeter(n);if(x){const M=zoek(x);if(M.length&&!deels){L=M;beter=x}else{L=zoek(zq)}}}
  const dicht=plek&&!plek.raak.length&&alles?plek.dicht:[],nt=beter?norm(beter):n;
  const bijw=nood?['verdriet','dood','hoop']:ZWAAR.test(ruw)?['verdriet','moe','hoop']:[],bij=[...bijw.map(k=>OND.find(o=>o.k===k)).filter(Boolean),...(bijw.length||!alles||plek||!n?[]:[...(nt.includes(' ')&&L.some(i=>(' '+norm(window.ZOEK?.[i]?.[0]||'')).includes(' '+nt))?[]:bijOnd(nt)),...bijBoek(nt)])];
  const aantal=`${L.length===1?'1 stuk':L.length+' stukken'} gevonden${L.length>zn?`, hier staan de eerste ${zn}. Onderaan kun je er meer tonen.`:''}`,leegte=zf==='bewaard'?'Je hebt nog geen stukken bewaard. Dat doe je met Bewaar dit stuk, onder een stuk.':zf==='gelezen'?'Je hebt nog niets gelezen.':'';
  $('#aantal').textContent=nood||!n&&alles?'':beter?`‘${zq.trim()}’ is niet gevonden. Dit past bij ‘${beter}’.`:teer&&!L.length?`Op ‘${zq.trim()}’ vindt de app geen stukken. Dat zegt niet dat de Bijbel er niets over heeft, of dat jouw vraag er niet toe doet.`:deels&&L.length&&bij.length?'Er past een onderwerp bij. Deze stukken raken er ook aan.':deels&&L.length?`${mist.length===1?`‘${mist[0]}’ is er niet bij gevonden. Zonder dat woord past dit het best.`:'Niet al je woorden zijn gevonden. Dit past er het best bij.'}`:plek?.mis?plek.mis:dicht.length?`${plek.wat} zit niet in de app. Dit ligt er het dichtst bij.`:L.length?aantal:n?(bij.length?(nood?'':'Er past wel een onderwerp bij.'):`Niets gevonden voor ‘${zq.trim()}’${alles?'':` bij ${zf}`}.`):leegte;
  const toon2=dicht.length?dicht:L;
  e.innerHTML=(nood?hulp:ZWAAR.test(ruw)?ZACHT:'')+(GEWELD.test(ruw)?'<p class="kern">Heb je dit zelf meegemaakt, of ben je niet veilig? Bel gratis, dag en nacht, met het Centrum Seksueel Geweld (<a class="stil inregel" href="tel:08000188">0800-0188</a>) of met Veilig Thuis (<a class="stil inregel" href="tel:08002000">0800-2000</a>).</p>':'')+(bij.length?`<p class="spring opond">${bij.map(o=>`<button class="stil" data-ga="${naarOnd(o)}">${o.boek?'Bijbelboek':'Onderwerp'}: ${ondNaam(o)}</button>`).join('')}</p>`:'')+(bij.length&&!L.length?'':!n&&alles?`<p class="meta">Bijvoorbeeld:</p><p class="spring">${['Verloren zoon','Psalm 23','Mozes','Vergeving','Bergrede'].map(x=>`<button class="stil" data-zoek="${x}">${x}</button>`).join('')}</p>`
    :toon2.length?`<ol>${toon2.slice(0,zn).map(i=>stukRij([i,V[i].kern])).join('')}</ol>${toon2.length>zn?'<button class="knop vol rand tussen" data-doe="zoekmeer">Toon er meer</button>':''}`:n?`<p class="kern">Probeer een ander woord, een naam of een Bijbelboek.${alles?' Of kies een onderwerp:':''}</p>${alles?`<p class="spring">${OND.map(o=>`<button class="stil" data-ga="${naarOnd(o)}">${ondNaam(o)}</button>`).join('')}</p>`:'<button class="stil" data-filter="alles">Zoek in alle stukken</button>'}<button class="stil" data-ga="boeken">Bekijk de Bijbelboeken</button>`:'')};
const toonZoeken=()=>{main.className='groot zoeken onderwerp';
  main.innerHTML=`<button class="stil terug" data-ga="ontdek">${pijl}Ontdek</button><h1>Zoeken</h1><label for="zoekveld" class="meta">Een naam, een plaats, een onderwerp of een vers</label><div class="zoekveld">${loep}<input id="zoekveld" type="search" autocomplete="off" enterkeyhint="search" value="${esc(zq)}"></div>
  <div class="filters" role="group" aria-label="Waarin zoek je?">${[['alles','Alles'],['gelezen','Al gelezen'],['bewaard','Bewaard']].map(([k,t])=>`<button data-filter="${k}" aria-pressed="${zf===k}">${t}</button>`).join('')}</div><p class="meta" id="aantal" role="status"></p><div class="lijst" id="uitslag"></div>`;toonUitslag();
  if(!window.ZOEK&&!$('#zoekjs')){const e=document.createElement('script');e.id='zoekjs';e.src='zoek.js';e.onload=()=>{bak=woorden=null;toonUitslag()};e.onerror=()=>{e.remove();const a=$('#aantal');if(a)a.textContent='Zoeken op namen lukt nu niet. Op titel en Bijbelboek wel.'};document.head.append(e)}};
document.addEventListener('input',e=>{if(e.target.id==='zoekveld'){zq=e.target.value;zn=30;toonUitslag()}});
document.addEventListener('keydown',e=>{if(e.target.id==='zoekveld'&&e.key==='Enter')e.target.blur()});
document.addEventListener('click',e=>{const k=e.target.closest?.('[data-zoek],[data-filter]');if(!k)return;if(k.dataset.zoek){zq=k.dataset.zoek;zn=30;$('#zoekveld').value=zq;toonUitslag();$('#zoekveld').focus({preventScroll:true})}else{zf=k.dataset.filter;zn=30;main.querySelectorAll('.filters [data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===zf));toonUitslag()}});
// op een computer: de cijfers 1 tot en met 4 kiezen een antwoord
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&location.hash==='#les'&&!e.target.closest?.('input,textarea,select,dialog')&&!$('dialog[open]'))$('.lesbalk [data-doe=stop]')?.click()});
// de terugtoets van de telefoon: in een stuk gaat hij een stap terug. Er ligt dan steeds een extra plek in de geschiedenis
const legTerug=()=>{const b=B();if(b?.stap>0&&location.hash==='#les'&&!history.state?.les)try{history.pushState({les:1},'')}catch{}};
addEventListener('popstate',e=>{if(location.hash!=='#les'||oud!=='les'||e.state?.les||!B()||$('dialog[open]'))return;if(B().stap>0)DOE.terug();else history.back()});
// pijltjes: naar de volgende of vorige stap van een les
document.addEventListener('keydown',e=>{if(!/^Arrow(Left|Right)$/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||location.hash!=='#les'||e.target.closest?.('input,textarea,select,dialog')||$('dialog[open]'))return;$(e.key==='ArrowLeft'?'.lesbalk [data-doe=terug]':'#main .onder [data-doe=verder],#main .onder [data-doe=deel]')?.click()});
document.addEventListener('keydown',e=>{if(!/^[1-4]$/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,dialog')||$('dialog[open]'))return;main.querySelectorAll('.antw[data-antw]:not([aria-disabled]),.vier button:not([aria-disabled])')[e.key-1]?.click()});


// ---------- het glas uitgelegd ----------
const toonGlas=()=>{const g=B()?raamVan(+s.nu):+(location.hash.match(/^#venster-(\d+)$/)?.[1]||s.inst.raam+1)-1,i=B()?+s.nu:Math.max(W(g).van,volgende(g)),d=document.createElement('dialog');d.className='glas';d.setAttribute('aria-labelledby','glaskop');
  d.innerHTML=`<h2 id="glaskop" tabindex="-1">Zo werkt het glas</h2><ol>${[[0,'Elk stuk is een ruitje','Zolang je het niet gelezen hebt, is het donker.'],[.5,'Elke stap geeft licht','Er zijn zeven stappen. Na elke stap lichten er meer stukjes glas op.'],[1,'Uitgelezen? Dan straalt het',`Het ruitje krijgt zijn plek in een raam van ${tel(g)} stukken.${alleAf()?' Alle ramen samen vormen het grote raam.':''}`]].map(([x,a,b])=>`<li><div class="miniruit" aria-hidden="true">${R.teken(i,x)}</div><div><b>${a}</b><p>${b}</p></div></li>`).join('')}</ol><button class="knop vol">Begrepen</button><button class="stil over" data-ga="hulp">Hoe werkt de hele app?</button>`;
  d.addEventListener('close',()=>d.remove());
  d.querySelector('button').onclick=()=>d.close('ok');document.body.append(d);d.showModal();d.querySelector('h2').focus();d.scrollTop=0};

// ---------- een les ----------
const begin=(i,o='')=>{const los=!o&&/^#verhaal-/.test(location.hash)&&(!!uitPlek||raamVan(i)!==s.inst.raam&&nrVan(i)>1);einde=null;s.inst.welkom=true;if(s.hweg[i]>0)s.hweg[i]=-Date.now();
  if(!s.half[i]){const terug=isAf(i)||los?[]:teDoen().slice(0,2),intro=!o&&!los&&!isAf(i)&&!s.inst.raamuit?.[raamVan(i)];s.half[i]={stap:0,stappen:[...terug.map(k=>'t:'+k),...(intro?['raam']:[]),...(V[i].boek&&!o?['boek']:[]),...(intro&&!V[i].boek?[]:!o||(V[i].voor||'').length>260?['vooraf']:[]),'gok','lees','antw',...(s.inst.kort?[]:['q0','q1','diep','band']),'denk','klaar'],deel:1,gok:-1,q0:-1,q1:-1}}
  const uitstap=!o&&/^#verhaal-/.test(location.hash)&&raamVan(i)!==s.inst.raam&&eigenRaam()>=0;s.half[i].ond=o;s.nu=i;if(isOver(i))s.over[i]=0;if(!isAf(i)&&!uitstap){s.inst.ond=o;if(!o&&raamVan(i)!==s.inst.raam){const v=eigenRaam();if(v>=0)s.inst.vorig=v;else delete s.inst.vorig;s.inst.raam=raamVan(i)}s.inst.op=Date.now()} // uit een onderwerp: je eigen raam blijft waar het was
  bewaar();ga('les')};
let leesPlek={};
const merkPlek=()=>{const b=B();if(b&&location.hash==='#les'&&b.stappen[b.stap]==='lees'&&scrollY>40)b.vers=zichtbaar();else if(b)delete b.vers};
const verder=()=>{const b=B();if(!b)return;delete b.vers;if(b.stappen[b.stap]==='raam')s.inst.raamuit={...s.inst.raamuit,[raamVan(s.nu)]:1};if(b.stappen[b.stap]==='lees')leesPlek={i:s.nu,y:scrollY};b.open=false;b.stap++;
  if(b.stappen[b.stap]==='klaar'){const i=s.nu;eerst=!s.gedaan[i];if(eerst){s.inst.uitleg=true;s.gedaan[i]=dag();if(b.ond)s.via[i]=1}V[i].k.forEach((_,j)=>{const id=i+'-'+j;if(!s.kaart[id])s.kaart[id]={lv:0,due:dag(1),op:Date.now()}});vandaagGelezen();delete s.half[i];s.nu=null;bewaar();einde=i;ga('vandaag');return}
  bewaar();toonLes();kop()};
// oude woorden die in veel stukken voorkomen
const NAAM=['HEERE','de eigen Naam van God. In het Hebreeuws staat er JHWH'];
// woorden die in alle vertalingen staan en voor een nieuwkomer niet vanzelf spreken: [woord, uitleg, zoekwoorden, alleen in dit boek]
const UITLEGBAAR=[['Chaldeeën','het volk van Babel',['chaldee']],['Satan','betekent tegenstander: iemand die mensen bij God wil weghalen'],['Kinderen van God','hier: wezens uit de hemel, zoals engelen',['kinderen van God','kinderen Gods','zonen van God','zonen Gods'],'Job'],['Huid voor huid','een oude uitdrukking, waarschijnlijk: een mens geeft alles om zelf te blijven leven'],['Farizeeën','een groep die Gods wet heel precies wilde houden',['farizee']],['Sadduceeën','een groep rond de tempel, die niet geloofde dat doden opstaan',['sadducee']],['Schriftgeleerden','kenners van de heilige boeken',['schriftgeleerd']],['Tollenaar','iemand die belasting ophaalde, en daarom vaak niet geliefd was',['tollenaar']],['Synagoge','een gebouw waar Joden samenkomen om te bidden en te luisteren'],['Sabbat','de rustdag, van vrijdagavond tot zaterdagavond'],['Verbond','een plechtige afspraak, vaak tussen God en mensen'],['Hogepriester','de belangrijkste priester',['hogepriester']],['Overpriesters','de leidende priesters van de tempel',['overpriester']],['Tabernakel','de tent waarin God bij Zijn volk wilde zijn'],['Cherubs','bijzondere wezens uit de hemel, met vleugels',['cherub']],['Besnijdenis','het wegnemen van de voorhuid, als teken dat iemand bij Gods volk hoort',['besnijdenis','besneden','besnijd']],['Baäl','een god van andere volken, van storm en regen'],['Sion','een heuvel in Jeruzalem, en daarom vaak een naam voor de stad'],['Messias','de Gezalfde: de koning op wie Israël wachtte'],['Heidenen','mensen uit andere volken dan Israël',['heiden']],['Genade','goedheid die je niet hoeft te verdienen'],['Melaats','met een huidziekte. Wie die had, moest vaak apart wonen'],['Pascha','het feest van de bevrijding uit Egypte',['pascha','pesach']],['Brandoffer','een offer dat helemaal verbrand werd'],['Filistijnen','een volk aan de kust, vaak in oorlog met Israël',['filistij']],['Levieten','mannen uit de stam Levi, die hielpen bij de tent van God en later in de tempel',['leviet']],['Altaar','een verhoging waarop een offer wordt gebracht']];
const OUD=[['Goedertierenheid','trouwe liefde'],['IJdelheid','lucht, iets zonder inhoud'],['Sela','teken voor de muziek, misschien een pauze'],['Opperzangmeester','de leider van de muziek'],['Zaad','zaad van een plant, of: nageslacht'],['Welgelukzalig','heel gelukkig'],['Gerechtigheid','doen wat recht en goed is']];
const lap=i=>{const L=(T[s.inst.vert]||T.ov)[i],u=[];let k=[],n=0;for(const x of L){if(n>Math.max(330,Math.min(550,L.reduce((a,x)=>a+x[2].length,0)/4))&&k.length>1){u.push(k);k=[];n=0}k.push(x);n+=x[2].length}if(n<150&&u.length)u[u.length-1].push(...k);else u.push(k);return u};
const staatIn=(k,a)=>{if(a==='HEERE')return k.some(x=>x[2].includes(a));const r=new RegExp('(?<!\\p{L})'+a.replace(/^de /i,''),'iu');return k.some(x=>r.test(x[2]))};
// gekozen: -1 nog niets, 9 wist het niet; eerst = wat je de vorige keer aantikte
const keuze=(vraag,ant,zaad,gekozen,eerst=-1)=>`<h2>${vraag}</h2><div class="antwn">${hussel(ant.length,zaad).map(a=>{const kl=gekozen<0?(a===eerst?'eerst':''):a===0?'goed':a===gekozen?'mis':'';return `<button class="antw ${kl}" data-antw="${a}" ${gekozen>=0?'aria-disabled="true"':''}><span>${ant[a]}${kl==='goed'?'<span class="weg">, goed</span>':kl==='mis'?'<span class="weg">, jouw antwoord, niet goed</span>':kl==='eerst'?'<small>Dit koos je eerder</small>':''}</span>${kl==='goed'?vink:kl==='mis'?kruisje:''}</button>`}).join('')}</div>`;
const door=(t='Verder')=>`<div class="onder plak"><button class="knop vol" data-doe="verder">${t}</button></div>`;
// een vers uit dit verhaal waarin de drie vertalingen echt verschillen
const proefvers=i=>{const w=t=>new Set(t.toLowerCase().match(/[\p{L}]+/gu)),los=(a,b)=>{const A=w(a),B=w(b);return [...A].filter(x=>!B.has(x)).length/A.size},nee=[V[i].raad,...V[i].q].flatMap(q=>window.VERWIJS(netjes(i,q[3])).flatMap(d=>d.n.map(n=>d.h+':'+n)));let best=null,top=-1;
  for(const x of T.ov[i]){if(nee.includes(x[0]+':'+x[1]))continue;const [a,b]=['ow','sv'].map(k=>T[k][i].find(y=>y[0]===x[0]&&y[1]===x[1])?.[2]);if(!a||!b||Math.max(a.length,b.length,x[2].length)>130||x[2].length<30)continue;const p=Math.min(los(x[2],a),.5)+2*los(b,x[2]);if(p>top){top=p;best=x}}
  return best||T.ov[i].filter(x=>!nee.includes(x[0]+':'+x[1])).sort((a,b)=>a[2].length-b[2].length)[0]||T.ov[i][0]};
const toonLes=()=>{const b=B(),i=s.nu,v=V[i],st=b.stappen[b.stap],deel=deelVan(i),apart=b.stappen.includes('vooraf');main.className='';let h='',waar='';
  if(st.startsWith('t:'))h=kaartHtml(kaart(st.slice(2)),b.open,'Weet je deze nog?',true),waar=(L=>L.length>1?`Vraag van eerder, ${L.indexOf(st)+1} van ${L.length}`:'Een vraag van eerder')(b.stappen.filter(x=>x.startsWith('t:')));
  if(st==='raam'){const g=raamVan(i),u=window.UITLEG[g],nieuw=!reeks(g).some(isAf);waar=nieuw?'Een nieuw raam':'Over dit raam';
    const vouw=(a,b)=>`<details class="erbij"><summary>${a}</summary><div class="binnen">${b}</div></details>`;
    h=`<h2>${W(g).t}</h2><p class="diep">${u.kort}</p>${(bij=>alleAf()?bij:vouw('Meer over dit raam',bij.replace(/<details class="erbij"><summary>(.*?)<\/summary><div class="binnen">/g,'<h3>$1</h3>').replace(/<\/div><\/details>/g,'')))(`${delenVan(g).length>1?vouw(g?'Zo loopt dit raam':'Zo loopt het verhaal',lijnHtml(g,i)):''}${u.keus?vouw('Waarom deze stukken wel, en andere niet?',`<p class="diep">${metLinks(u.keus,g)}</p>`):(m=>m?vouw(m[0],`<p class="diep">${metLinks(m[1],g)}</p>`):'')(u.meer.find(m=>/^Lees je/.test(m[0])))}`)}${g===0?vouw(KEUZE[0],`<p class="diep">${KEUZE[1]}</p>`):''}${apart||v.boek?'':`<div class="vooraf"><h2>${nrVan(i)===1?'Het eerste stuk begint zo':'Wat ging vooraf'}</h2>${alineasVan(voorVan(i,!!b.ond))}</div>${zwaarBij(i)}${isZwaar(i)?slaKnop(i):''}`}${door(v.boek?'Verder':apart?'Naar dit stuk':'Naar de vraag vooraf')}`}
  if(st==='boek')waar=W(raamVan(i)).half?'Een nieuw raam':'Een nieuw boek',h=`<h2>${W(raamVan(i)).half?'Verder in':'Kennismaken met'} ${G[raamVan(i)].psalmen?'de ':''}${naamBoek(i)}</h2>${metBoek(i)?`${boekrij(i)}<p class="vs">Je leest het hele boek in ${stukkenVan(i).length} stukken.`:`<p class="vs">In dit raam lees je ${kring(i).length} ${meer(raamVan(i))} uit ${W(raamVan(i)).twee?"deze boeken":W(raamVan(i)).brieven?"deze brief":"dit boek"}.`}${v.d==='Ruth'&&isAf(9)?' Het begin ken je al uit De grote lijn. Nu lees je door tot het einde.':''}</p><div class="overboek">${boekHtml(i).replace(/<h3>/g,'<h3 aria-level="2">')}</div>${door(v.boek&&nrVan(i)===1?'Naar het eerste stuk':'Naar dit stuk')}`;
  // bij 81 en 569 verklapt de tijd het antwoord op de vraag vooraf
  const eerst2=()=>(eigen=>`<div class="vooraf">${metBoek(i)?`<p class="vs">${inBoek(i)}</p>`:''}${v.wanneer&&![81,569].includes(i)?`<p class="vs">Wanneer: ${v.wanneer}</p>`:''}<h2>${v.boek?'Zo begint het':'Wat ging vooraf'}</h2>${alineasVan(voorVan(i,!!b.ond))}${eigen&&v.plek?`<h2>${nrVan(i)===1?'Waarom je hiermee begint':'Waarom nu dit stuk?'}</h2><p class="diep">${opNaam(v.plek,i)}</p>`:''}</div>${eigen?lijnStand(i):''}`)(!b.ond), bij2=()=>(v.mag||isZwaar(i)?slaKnop(i):'')+(e=>e===undefined||e===i||!nieuwBoek(i)?'':`<details class="erbij"><summary>Over ${G[raamVan(i)].psalmen?'de ':''}${naamBoek(e)}</summary><div class="binnen overboek">${boekHtml(e)}</div></details>`)(kring(i).find(x=>V[x].boek));
  if(st==='vooraf')waar='Wat ging vooraf',h=zwaarBij(i)+eerst2()+bij2()+door('Naar de vraag vooraf');
  if(st==='gok')waar='Vraag vooraf',h=(apart||b.stappen.includes('raam')&&!v.boek?'':b.stappen.includes('vooraf')?'':zwaarBij(i))+(apart||b.stappen.includes('raam')&&!v.boek?'':eerst2())+keuze(v.raad[0],v.raad[1],i*10+1,-1,b.gok)+`<p class="vs">Je hoeft het nog niet te weten. Het antwoord ontdek je bij het lezen.</p><button class="stil over" data-antw="9">Ik weet het niet, laat me lezen</button>${s.inst.uitleg?'':'<p class="vs">Bij elke stap komt er meer licht in het ruitje hierboven. <button class="stil inregel" data-doe="glas">Hoe werkt het glas?</button></p>'}`+(/HEERE/.test(v.voor+v.raad[0]+v.raad[1].join())&&alleAf()<8?`<p class="vs">HEERE is de Naam van God. In het Hebreeuws staat er JHWH.</p>`:'')+(apart||b.stappen.includes('raam')&&!v.boek?'':bij2());
  if(st==='lees'&&!s.inst.gekozen){waar='Lezen';const zacht=isZwaar(i)?{ow:'Hij laat mij liggen in groene weiden. Hij brengt mij rustig naar stil water.',ov:'Hij doet mij neerliggen in grazige weiden; Hij voert mij zachtjes aan zeer stille wateren.',sv:'Hij doet mij nederliggen in grazige weiden; Hij voert mij zachtjes aan zeer stille wateren.'}:null,pv=zacht?[23,2]:proefvers(i),vindt=k=>zacht?zacht[k]:T[k][i].find(x=>x[0]===pv[0]&&x[1]===pv[1])[2];
    h=`<h2>Hoe lees jij het liefst?</h2><p class="vs">Dit is ${zacht?'Psalm':boekVan(i)} ${pv[0]}:${pv[1]} op drie manieren. Je kunt altijd wisselen.</p><div class="antwn">${[['ow','OpenWoord','Gewone taal. Leest het makkelijkst, begin hiermee als je twijfelt.'],['ov','OpenVertaling','Dicht bij de Statenvertaling, met nieuwere woorden.'],['sv','Statenvertaling','De bekende tekst, in het Nederlands van vroeger.']].map(([k,a,b])=>`<button class="antw proef" data-vert="${k}"><span>${a}<small>${b}</small><span class="tekst klein">${vindt(k)}</span></span></button>`).join('')}<button class="antw proef" data-vert="eigen"><span>Mijn eigen Bijbel<small>De app noemt alleen het gedeelte.</small></span></button></div>`}
  else if(st==='lees'){
    const kies=`<div class="rij leeskeus"><label for="vert" class="weg">Lees uit</label><select id="vert">${Object.entries(VERT).map(([k,a])=>`<option value="${k}" ${s.inst.vert===k?'selected':''}>${a[0]}</option>`).join('')}</select>${s.inst.vert==='eigen'?'':`<button class="aa" data-doe="groter" aria-label="Tekstgrootte: ${MATEN.find(m=>m[0]===s.inst.maat)[1].toLowerCase()}. Tik voor de volgende maat"><span aria-hidden="true">A<b>A</b></span></button>`}</div>`;
    const dacht=`<div class="zoek"><p>Zoek het antwoord:</p><strong>${v.raad[0]}</strong><p class="dacht">${b.gok===9?'Je wist het nog niet.':`Jij dacht: ${v.raad[1][b.gok]}`} <button class="stil inregel" data-doe="terug">${b.gok===9?'Toch kiezen':'Wijzig'}</button></p></div>`, klaar=`<p class="hierna"><b>Dat was ${dit(i)}.</b> Heb je het antwoord gevonden? Hierna kijk je je antwoord na${b.stappen.includes('q0')?' en krijg je nog twee korte vragen':''}.</p>`;
    if(s.inst.vert==='eigen'){waar='Lezen';h=`<h2>Pak je Bijbel en lees ${plaats(i)}</h2>${kies}${dacht}<p class="diep">Neem gerust de tijd, dit scherm wacht op je. Daarna kijk je je antwoord na${b.stappen.includes('q0')?' en krijg je nog twee korte vragen':''}.</p>${hulpBij(i)}${door('Gelezen, kijk mijn antwoord na')}`}
    else{const L=lap(i),d=Math.min(b.deel,L.length);let hs=0;const lang=s.inst.vert!=='ow'&&L.flat().reduce((n,x)=>n+x[2].split(' ').length,0)>550?'<p class="vs">Dit is een lang stuk. In OpenWoord leest het makkelijker. <button class="stil inregel" data-naar="ow">Wissel naar OpenWoord</button></p>':'',eigenW=s.inst.vert==='ow'?[]:v.woorden||[],zelfde=a=>eigenW.some(([x])=>x.toLowerCase()===a.toLowerCase()),moeilijk=[...[NAAM,...eigenW,...(s.inst.vert==='ow'?[]:OUD.filter(([a])=>!zelfde(a)))].filter(([a])=>staatIn(L.flat(),a)),...UITLEGBAAR.filter(([a,,z,boek])=>!zelfde(a)&&(!boek||boekVan(i)===boek)&&(z||[a]).some(x=>staatIn(L.flat(),x))).slice(0,3)],woorden=n=>{const m=moeilijk.filter(([a,,z])=>L.findIndex(k=>(z||[a]).some(x=>staatIn(k,x)))===n);return m.length?`<details class="woorden"><summary>${m.length===1?'Moeilijk woord':`${m.length} moeilijke woorden`}</summary><dl>${m.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></details>`:''};waar=L.length>1?`Lezen, ${d} van ${L.length}`:'Lezen';
      h=`<div class="leeskop"><h2>${plaats(i)}</h2>${kies}</div>${dacht}${lang}<div class="tekst">${L.slice(0,d).map((k,n)=>`${woorden(n)}<p id="deel-${n}" tabindex="-1" class="${n&&n===d-1?'nieuw':''}">${k.map(x=>{const w=hs&&hs!==x[0];hs=x[0];return `<span data-vs="${x[0]}:${x[1]}"><sup>${w?x[0]+':':''}${x[1]}</sup>${x[2]} </span>`}).join('')}</p>`).join('')}</div>${namen(boekVan(i),L.slice(0,d).flat().map(x=>x[2]).join(' '))}${d<L.length?'':hulpBij(i)+klaar}<div class="onder plak"><button class="knop vol" data-doe="${d<L.length?'deel':'verder'}">${d<L.length?'Lees verder':'Kijk mijn antwoord na'}</button></div>`}}
  if(st==='antw'){const ok=b.gok===0;waar='Nakijken';h=`<h2>${ok?'Goed beantwoord':b.gok===9?'Dit is het antwoord':'Het zit anders'}</h2><p class="diep">${v.raad[0]}</p><div class="antwn">${ok||b.gok===9?'':`<div class="antw dachtje"><span>Jij dacht: ${v.raad[1][b.gok]}</span></div>`}<div class="antw goed"><span>Het goede antwoord: ${v.raad[1][0]}</span>${vink}</div></div><div class="uitleg"><p>${v.raad[2]}</p>${verwijs(i,v.raad[3])}${v.raad[4]?verwijs(i,v.raad[4]):''}</div>${b.stappen.includes('q0')?`<button class="stil over" data-doe="kortaf">Sla de vragen over, naar de laatste stap</button>${door('Naar de eerste vraag')}`:door('Naar de laatste stap')}`}
  if(st==='q0'||st==='q1'){const j=+st[1],q=v.q[j],g=b[st];waar=`Vraag ${j+1} van 2`;h=(j===0?`<p class="diep">Twee vragen over wat je net las. Zo blijft het beter hangen. Fout is niet erg.${alleAf()?'':' Het ruitje bovenaan is zolang wazig, want de tekening kan het antwoord verraden.'}</p>`:'')+keuze(q[0],q[1],i*10+2+j,g)+(g<0?'<button class="stil over" data-antw="9">Laat het antwoord zien</button>'+heelstuk(i):'')+`<div id="na" role="status">${g<0?'':`<div class="uitleg"><p>${g===9?'':`<b>${g===0?'Klopt.':'Het zit anders.'}</b> `}${g===0?'':`Het goede antwoord: ${q[1][0].replace(/[.!]$/,'')}${/[?]$/.test(q[1][0])?'':'.'} `}${q[2]}</p>${verwijs(i,q[3])}${q[4]?verwijs(i,q[4]):''}</div>${g&&g!==9?'<button class="stil" data-doe="kiesweer">Kies opnieuw</button>':''}`}</div>`+(g<0?'':(j?'<button class="stil over" data-doe="kortaf">Sla de verdieping over, naar de laatste stap</button>':'')+door(j?'Naar de verdieping':'Naar de tweede vraag'))}
  if(st==='diep')waar='Verdieping',h=`<h2>${v.diep[0]}</h2><p class="diep">${belbaar(les(i)?.diep||v.diep[1])}</p><div class="uitleg">${diepHtml(i)}</div>${heelstuk(i)}${waarHtml(i)}${dieperHtml(i)}${meldHtml(i)}${door('Naar de verbanden')}`;
  if(st==='band')waar='Verbanden',h=`<h2>Dit stuk staat niet los</h2><p class="diep">Een andere plek in de Bijbel die hiermee te maken heeft.</p>${bandHtml(i,true)}<p class="vs">De versnummers volgen de Statenvertaling. In andere Bijbels kan het een vers schelen.</p>${door('Naar de laatste stap')}`;
  const slot=st==='denk';kerk(slot);
  if(slot){waar='Om over na te denken';main.className='vandaag denken';h=`${raam(i,deel)}${les(i)?lesHtml(i):`<h2 class="denk" id="denkvraag">${v.denk}</h2><p class="meta">Denk er even over na, of neem de vraag met je mee. Opschrijven mag, maar hoeft niet.</p>${schrijf(i)}`}${door('Maak het ruitje af')}`}
  main.innerHTML=slot?h:`<div class="stap">${h}</div>`;main.querySelector('h2')?.setAttribute('aria-level','1');
  const eersten=b.stappen.filter(x=>STAP[x]?.[0]===1);if(eersten.length>1&&eersten.includes(st))waar+='';
  const nr=stapStand(b,st), dicht=/^q/.test(st)&&b[st]<0; // tijdens een vraag is het glas wazig: de tekening mag het antwoord niet geven
  const vorig=licht.i===i?licht.deel:deel;licht={i,deel};
  let bk=$('.lesbalk');if(!bk){bk=document.createElement('header');bk.className='lesbalk';main.before(bk)}
  bk.innerHTML=`${b.stap>0?`<button class="terug" data-doe="terug" aria-label="Vorige stap">${pijl}</button>`:''}<button class="mini${dicht?' mat':''}" data-doe="glas" aria-label="Het ruitje dat je nu leest. Uitleg over het glas">${R.teken(i,vorig)}</button><div><b>${/^q/.test(st)?`Over ${plaats(i)}`:st.startsWith('t:')?'Eerst even terug':`‘${v.t}’`}</b>${nr?`<span>Stap ${nr[0]} van ${nr[1]}</span>`:''}<span>${waar}</span></div><button class="stil" data-doe="stop">Stoppen</button>`;
  if(vorig!==deel){const m=bk.querySelector('.mini'),v2=document.createElement('div');v2.innerHTML=R.teken(i,deel);const n=v2.querySelectorAll('.sch');m.getBoundingClientRect();
    m.querySelectorAll('.sch').forEach((e,x)=>e.classList.toggle('aan',n[x].classList.contains('aan')));if(deel>vorig)m.classList.add('op')} // het nieuwe licht zie je aangaan
  titel();legTerug();kleurBalk();wachtKnop()};
// zolang er nog tekst onder de knop doorloopt, is hij rustig; aan het eind van de tekst licht hij op
const wachtKnop=()=>{const p=main.querySelector('.onder.plak'),t=main.querySelector('.leeskop~.tekst');if(p&&t)p.classList.toggle('wacht',t.getBoundingClientRect().bottom>p.getBoundingClientRect().top+30)};
addEventListener('scroll',()=>wachtKnop(),{passive:true});addEventListener('resize',()=>wachtKnop());

// ---------- herhalen ----------
const hint=k=>{const ref=netjes(k.i,k.p);return `<details class="hint" data-id="${k.id}"><summary>Geef me een hint</summary>${k.tip?`<p>${k.tip}</p>`:`<p>${V[k.i].kern}</p>${opzoek(k.i,ref).length?`<details class="hint"><summary>Laat het vers zien</summary>${verstekst(k.i,ref)}</details>`:`<p>Lees ${ref} en probeer het dan nog eens.</p>`}`}</details>`};
const verklapt=k=>{const w=t=>norm(t).split(' ').filter(x=>x.length>3),A=w(k.a);return w(V[k.i].t).some(x=>A.some(y=>x.startsWith(y.slice(0,5))||y.startsWith(x.slice(0,5))))};
const kaartHtml=(k,open,titel,over)=>`<h2 aria-level="1">${titel}</h2><div class="zelf"><div class="bronruit">${open?`<div class="miniruit" aria-hidden="true">${R.teken(k.i,1)}</div>`:''}<p class="vs">${uitVerhaal(k)?'Dit las je eerder:':'Uit de verdieping bij wat je eerder las:'}<br>${open||!verklapt(k)&&!k.a.includes(plaatsKaal(k.i).split(':')[0])?`<b>${V[k.i].t}</b>, ${plaats(k.i)}`:`<b>${k.a.includes(plaatsKaal(k.i).split(':')[0])?W(raamVan(k.i)).t:plaats(k.i)}</b>`}</p></div><strong>${k.v}</strong>${open?`<p class="diep"><b>${k.a}</b></p>${verwijs(k.i,k.p)}${metHint===k.id&&teDoen().includes(k.id)?'<p class="vs">Je keek in de hint, dus deze vraag komt wat eerder terug.</p>':''}`:`<p class="vs">Bedenk eerst zelf het antwoord.</p>${hint(k)}`}</div><div class="onder">${open?'<button class="knop vol" data-doe="wist">Wist ik</button><button class="knop vol rand" data-doe="wistniet">'+(hh&&!hh.echt?'Wist ik niet':'Nog niet, morgen weer')+'</button>':'<button class="knop vol" data-doe="open">Laat het antwoord zien</button>'+(over?'<button class="stil over" data-doe="over">Nu niet, naar '+dit(+s.nu)+'</button><p class="vs over">Je vindt ze terug bij Onthouden.</p>':'')}</div>`;
const schud=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const maakRonde=()=>{const d=teDoen(),ids=d.length?d.slice(0,PERKEER):schud(Object.keys(s.kaart)).slice(0,PERKEER),lijst=ids.map(id=>({id}));
  const af=Object.keys(s.gedaan).map(Number); // tussendoor een beeldvraag: welk ruitje hoort hierbij?
  if(af.length>=4){const i=af[Math.floor(Math.random()*af.length)],b=schud(af.filter(x=>x!==i)).slice(0,3);lijst.splice(Math.min(1,lijst.length),0,{beeld:i,opties:schud([i,...b]),keus:-1});lijst.length=Math.min(lijst.length,PERKEER)}
  return {echt:d.length>0,lijst,n:0,open:false}};
const toonHerhalen=()=>{main.className='';
  if(!Object.keys(s.kaart).length){ga('onthouden');return}
  if(!hh)hh=maakRonde();
  if(hh.n>=hh.lijst.length){main.innerHTML=(goed=>`<div class="stap"><h1>Klaar met herhalen</h1><p class="kern">${goed?`${goed===hh.lijst.length?goed===1?'Je wist het nog.':`Je wist ze alle ${goed}.`:`Je wist er ${goed} van de ${hh.lijst.length}.`} `:''}${hh.echt?goed===hh.lijst.length?'Ze komen later nog eens terug.':'Wat je nog niet wist, komt morgen terug. Zo blijft het vanzelf beter hangen.':'Oefenen verandert niets aan wanneer vragen terugkomen.'}</p><div class="onder"><button class="knop vol" data-doe="hklaar">Klaar</button><button class="stil over" data-doe="hterug">Vorige vraag</button></div></div>`)(hh.lijst.filter(x=>x.uit).length);return}
  const x=hh.lijst[hh.n], balk=`<div class="rij">${hh.n?`<button class="terug" data-doe="hterug" aria-label="Vorige vraag">${pijl}</button>`:''}<span class="vs">Vraag ${hh.n+1} van ${hh.lijst.length}</span><button class="stil" data-doe="hklaar">Stoppen</button></div>`;
  if(x.beeld!==undefined){const k=x.keus;main.innerHTML=`<div class="stap">${balk}<h2 aria-level="1">Welk ruitje hoort hierbij?</h2><p class="diep">${V[x.beeld].kern}</p><div class="vier">${x.opties.map((i,n)=>`<button data-beeld="${i}" class="${k===-1?'':i===x.beeld?'goed':i===k?'mis':''}" ${k===-1?'':'aria-disabled="true"'} aria-label="${R.NAAM[i]}${k===-1?'':i===x.beeld?', goed':i===k?', jouw antwoord, niet goed':''}">${R.teken(i,k===-1||i===x.beeld?1:0)}</button>`).join('')}</div>${k===-1?'<button class="stil over" data-beeld="-2">Laat het antwoord zien</button>':''}<p role="status" class="diep">${k===-1?'':`${k===-2?'':`<b>${k===x.beeld?'Klopt.':'Het was een ander.'}</b>`} ${V[x.beeld].t}, ${plaats(x.beeld)}`}</p>${k===-1?'':'<div class="onder"><button class="knop vol" data-doe="hverder">Verder</button></div>'}</div>`;return}
  main.innerHTML=`<div class="stap">${balk}${kaartHtml(kaart(x.id),hh.open,hh.echt?'Weet je het nog?':'Even oefenen')}</div>`};

// ---------- volgorde ----------
// de evangeliën vertellen niet alles in dezelfde volgorde: alleen verhalen met een eigen plek in de tijd doen mee
const vierKeer=(a=Object.keys(s.gedaan).map(Number).reverse())=>{const u=[];for(const i of a)if(V[i].tijd!=null&&u.length<4&&!u.some(x=>V[x].tijd===V[i].tijd))u.push(i);return u};
const inLijn=a=>{ // de langste reeks die onderling goed staat
  let best=[];for(let m=1;m<1<<a.length;m++){const r=a.filter((_,i)=>m>>i&1);if(r.length>best.length&&r.every((x,i)=>!i||V[x].tijd>V[r[i-1]].tijd))best=r}return best};
const toonVolgorde=()=>{main.className='';const af=Object.keys(s.gedaan).map(Number);if(vierKeer().length<4){ga('onthouden');return}
  if(!vv){let k=vierKeer(schud(af));while(k.every((x,i)=>!i||V[x].tijd>V[k[i-1]].tijd))k=schud(k);vv={k,tik:[],na:false}} // nooit al op volgorde
  const goed=[...vv.k].sort((a,b)=>V[a].tijd-V[b].tijd), lijn=vv.na?inLijn(vv.tik):[], alles=lijn.length===4;
  main.innerHTML=`<div class="stap"><div class="rij"><span></span><button class="stil" data-doe="vklaar">Stoppen</button></div><h2 aria-level="1">${vv.na?(alles?'Helemaal goed':'Zo loopt de lijn'):'Wat kwam eerst?'}</h2><p class="vs" role="status">${vv.na?(alles?'Je hebt de lijn te pakken. Bij elk stuk lees je waar het in de tijd staat.':`${lijn.length} van de 4 stonden bij jou in de goede lijn. Bij elk stuk lees je waarom het daar staat.`):'Tik ze aan van vroeg naar laat. Nog een keer tikken haalt een keuze weg.'}</p>
  <div class="volg">${(vv.na?goed:vv.k).map((i,p)=>{const w=vv.tik.indexOf(i);return `<button data-volg="${i}" ${vv.na?'aria-disabled="true"':`aria-pressed="${w>=0}"`} class="${vv.na?(lijn.includes(i)?'goed':'schuif'):''}">${R.teken(i,1)}<span>${V[i].t}${vv.na?'':`<span class="vs">${V[i].kern}</span>`}${vv.na?`<span class="vs">${plaats(i)}${lijn.includes(i)?'':', hoort hier'}</span><span class="waarom">${V[i].wanneer}</span>`:''}</span><i>${vv.na?p+1:w<0?'':w+1}</i></button>`}).join('')}</div>
  <div class="onder">${vv.na?'<button class="knop vol" data-doe="vnieuw">Nog een keer</button>':vv.tik.length===4?'<button class="knop vol" data-doe="vkijk">Kijk na</button>':''}</div></div>`};

// ---------- wat knoppen doen ----------
const naarVers=vs=>{const e=vs&&main.querySelector(`[data-vs="${vs}"]`);if(e)window.scrollTo(0,e.getBoundingClientRect().top+scrollY-120)};
const zichtbaar=()=>[...main.querySelectorAll('[data-vs]')].find(e=>e.getBoundingClientRect().bottom>130)?.dataset.vs;
const wissel=k=>{const vs=zichtbaar();s.inst.vert=k;s.inst.gekozen=true;s.inst.op=Date.now();const b=B();
  const open=[...main.querySelectorAll('[data-vs]')].pop()?.dataset.vs;
  if(b&&open){const n=lap(s.nu).findIndex(d=>d.some(x=>x[0]+':'+x[1]===open));b.deel=Math.max(1,n+1)}
  bewaar();toonLes();if(vs&&k!=='eigen'&&vs!==main.querySelector('[data-vs]')?.dataset.vs)naarVers(vs)};
const DOE={kapotweg:()=>{kapot=false;toon()},verder, nogeens:()=>toon(),
  terug:()=>{const b=B();if(!b)return;if(b.van>=0&&b.stappen[b.stap]==='denk'){b.stap=b.van;delete b.van}else b.stap--;b.open=false;bewaar();toonLes();kop();if(b.stappen[b.stap]==='lees'&&leesPlek.i===s.nu)window.scrollTo(0,leesPlek.y)},
  zoekmeer:()=>{const n=zn;zn+=30;toonUitslag();$('#uitslag').querySelectorAll('li button')[n]?.focus({preventScroll:true})},
  kiesweer:()=>{const b=B();b[b.stappen[b.stap]]=-1;bewaar();toonLes();kop()},
  kortaf:()=>{const b=B();if(!b)return;b.van=b.stap;b.stap=b.stappen.indexOf('denk');bewaar();toonLes();kop()},
  hterug:()=>{hh.n--;hh.open=hh.lijst[hh.n].id!==undefined;toonHerhalen();kop()},
  tochniet:()=>{const x=laatstOver;if(!x)return;laatstOver=null;s.over[x.i]=0;if(x.half){s.half[x.i]=x.half;if(x.nu)s.nu=x.i}bewaar();ga(x.nu||volgende()===x.i?'vandaag':'verhaal-'+(x.i+1))},
  kopie:()=>bewaarKopie(), terugzetten:()=>$('#kopiebestand').click(), melddeel:()=>stuurDoor(s.meld.filter(m=>!m.weg)),
  over:()=>{const b=B();if(!b)return;b.open=false;b.stappen=b.stappen.filter((x,n)=>n<b.stap||!x.startsWith('t:'));bewaar();toonLes();kop()}, // telt niet als fout: de kaart zelf verandert niet
  stop:()=>{merkPlek();netStop=true;bewaar();ga('vandaag')}, glas:()=>toonGlas(), kies:()=>{s.inst.welkom=true;s.inst.op=Date.now();bewaar();ga('ontdek')},
  deel:()=>{const n=B().deel++;bewaar();toonLes();const e=$('#deel-'+n);if(e){e.focus({preventScroll:true});const v=e.previousElementSibling,b=v?.matches('.woorden')?v:e;window.scrollTo({top:b.getBoundingClientRect().top+scrollY-110,behavior:rustig()?'auto':'smooth'})}},
  groter:()=>{const vs=zichtbaar(),n=MATEN.findIndex(m=>m[0]===s.inst.maat);s.inst.maat=MATEN[(n+1)%MATEN.length][0];s.inst.op=Date.now();bewaar();stijl();if(vs!==main.querySelector('[data-vs]')?.dataset.vs)naarVers(vs)},
  open:()=>{if(B()&&location.hash==='#les'){B().open=true;toonLes()}else{hh.open=true;toonHerhalen()}richt('.zelf')},
  wist:()=>oordeel(true), wistniet:()=>oordeel(false),
  hverder:()=>{hh.n++;toonHerhalen();kop()}, hklaar:()=>ga('onthouden'), vklaar:()=>ga('onthouden'),
  vkijk:()=>{vv.na=true;toonVolgorde();kop()}, vnieuw:()=>{vv=null;toonVolgorde();kop()},
  wis1:()=>{$('#wis').innerHTML='<p>Alle ruitjes en vragen worden gewist, en ook wat je zelf opschreef. Dat kun je niet terugdraaien.</p><button class="knop vol" data-doe="wisniet">Nee, bewaar alles</button>'+(kanKopie()?'<button class="knop vol rand tussen" data-doe="kopie">Bewaar eerst een kopie</button>':'')+'<button class="stil" data-doe="wis2">Ja, wis mijn voortgang</button>';richt('#wis p')},
  wisniet:()=>{toonInst();$('#wis button').focus()}, wis2:()=>{const i=s.inst;s={...leeg(),reset:Date.now(),inst:{...i,raam:0,ond:'',welkom:false,uitleg:false,vorig:undefined}};bewaar();ga('vandaag')}};
const oordeel=w=>{if(location.hash==='#les'){const b=B();const id=b.stappen[b.stap].slice(2);b.was??={};b.was[id]??={...s.kaart[id]};beoordeel(id,w,b.was[id]);verder()}
  else{const x=hh.lijst[hh.n];x.was??={...s.kaart[x.id]};if(hh.echt)beoordeel(x.id,w,x.was);x.uit=w;hh.n++;hh.open=false;toonHerhalen();kop()}};
let licht={i:-1,deel:0};
let laatste=0; // een dubbele tik mag geen stap overslaan
document.addEventListener('toggle',e=>{if(e.target.matches?.('.alles')&&e.target.isConnected)allesOpen=e.target.open;if(e.target.open&&e.target.matches?.('.hint'))metHint=e.target.dataset.id},true);
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.getAttribute('aria-disabled')==='true')return;const d=t.dataset;
  if(d.doe||d.sla||d.antw||d.start||d.beeld||d.raam){const nu=performance.now();if(e.isTrusted&&nu-laatste<400)return;laatste=nu}
  if(d.naar){wissel(d.naar);$('#vert').focus({preventScroll:true})} else if(d.ga)ga(d.ga); else if(d.sla)slaOver(+d.sla); else if(d.raam){naarRaam(+d.raam);einde=null;bewaar();ga('vandaag')} else if(d.start)begin(+d.start,d.ond); else if(d.vert){s.inst.vert=d.vert;s.inst.gekozen=true;s.inst.op=Date.now();bewaar();toonLes();kop()} else if(d.doe)DOE[d.doe]();
  else if(d.antw){const b=B(),st=b.stappen[b.stap];b[st]=+d.antw;if(st==='gok')verder();else{bewaar();toonLes();const n=$('#na');n.tabIndex=-1;n.focus({preventScroll:true});const y=scrollY;n.scrollIntoView({block:'nearest'});const k=main.querySelector('h2').getBoundingClientRect(),rand=$('.lesbalk').getBoundingClientRect().bottom,naar=scrollY+(k.top<rand&&k.bottom>rand?k.top-rand-10:0);window.scrollTo(0,y);window.scrollTo({top:naar,behavior:rustig()?'auto':'smooth'})}}
  else if(d.beeld){const x=hh.lijst[hh.n];x.keus=+d.beeld;x.uit=x.keus===x.beeld;toonHerhalen();richt('[role=status]');main.querySelector('.onder').scrollIntoView({block:'nearest',behavior:rustig()?'auto':'smooth'})}
  else if(d.volg){const i=+d.volg,w=vv.tik.indexOf(i);if(w>=0)vv.tik.splice(w,1);else vv.tik.push(i);toonVolgorde();main.querySelector(`[data-volg="${i}"]`)?.focus({preventScroll:true})}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='vert'){wissel(t.value);$('#vert').focus({preventScroll:true})}
  else if(t.name==='vert'){s.inst.vert=t.value;s.inst.gekozen=true;s.inst.op=Date.now();for(const k in s.half)s.half[k].deel=1;bewaar()}
  else if(t.name==='kort'){s.inst.kort=t.value==='1';s.inst.op=Date.now();bewaar()}
  else if(t.name==='maat'||t.name==='thema'){s.inst[t.name]=t.name==='maat'?+t.value:t.value;s.inst.op=Date.now();bewaar();stijl();kleurBalk()}});
// een vraag kiezen: het schrijfvak komt eronder; wat je al schreef verhuist mee
document.addEventListener('click',e=>{const k=e.target.closest?.('[data-les]');if(!k)return;const i=location.hash==='#les'?+s.nu:+location.hash.replace('#verhaal-','')-1,n=+k.dataset.les,uit=n===gekozenLes(i);kiesVraag(i,uit?'':les(i).les[n][2]);s.bij=Date.now();lokaal();main.querySelectorAll('[data-les]').forEach(x=>x.setAttribute('aria-pressed',!uit&&x===k));main.querySelector('.schrijf')?.remove();if(!uit){k.insertAdjacentHTML('afterend',schrijf(i,n));const v=main.querySelector('#woord');v.focus({preventScroll:true});v.scrollIntoView({block:'center',behavior:rustig()?'auto':'smooth'})}else if(woordVan(i))[...main.querySelectorAll('.lessen,.anders')].pop().insertAdjacentHTML('afterend',schrijf(i))}); // nog een keer tikken zet de keuze uit, je tekst blijft bewaard
document.addEventListener('input',e=>{const t=e.target;if(t.id!=='woord')return;s.woord[t.dataset.i]={...s.woord[t.dataset.i],t:t.value,op:Date.now()};s.bij=Date.now();lokaal();const p=$('#woordstaat'),z='Bewaard. Je vindt het terug bij Onthouden.';if(p.textContent!==z)p.textContent=z}); // elke letter staat meteen vast op dit toestel
document.addEventListener('focusout',e=>{if(e.target.id==='woord')bewaar()});
document.addEventListener('toggle',e=>{const t=e.target;if(t.classList?.contains('schrijf')&&t.open){const v=t.querySelector('textarea');if(!v.value&&t.contains(document.activeElement))v.focus({preventScroll:true});t.scrollIntoView({block:'end',behavior:rustig()?'auto':'smooth'})}},true);
addEventListener('hashchange',toon);
let gezien=dag();
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(B()&&location.hash==='#les'){merkPlek();lokaal()}return}wegschrijven();if(gezien!==dag()){gezien=dag();einde=null;if(location.hash!=='#les')toon()}});
addEventListener('online',()=>wegschrijven());
addEventListener('storage',e=>{if(e.key===SLEUTEL&&e.newValue)try{neem(JSON.parse(e.newValue))}catch{}});

// ---------- starten ----------
{const w=lees();if(w)s=w;else try{const ruw=localStorage.getItem(SLEUTEL);if(ruw){kapot=true;localStorage.setItem(SLEUTEL+'-kapot',ruw)}}catch{}}
const koppel=async()=>{try{
  const uit=()=>new Promise(r=>setTimeout(()=>r(null),10000));
  const [db,user]=await Promise.all([Promise.race([window.claude?.use?.('db'),uit()]),Promise.race([window.claude?.use?.('user'),uit()])]);
  const id=db&&user&&await user.id();if(!id)return;
  doc=db.doc('data/users/'+id+'/voortgang');
  const w=await haal(),voor=JSON.stringify(s);neem(w);bewaard='account';
  if(JSON.stringify(s)!==voor){lokaal();if(location.hash!=='#les'&&!hh&&!vv)toon()}
  if(alleAf()||Object.keys(s.half).length||s.reset)wegschrijven();
}catch{fout=!!doc;if(doc)opnieuw=setTimeout(wegschrijven,30000)}finally{gekoppeld=true;if(kwijt()&&/^(#vandaag)?$/.test(location.hash))toon()}};
window.claude?.hot?.snapshot?.(()=>s);
const start=d=>{if(d)s=samen(s,d);if(location.hash==='#les'&&!B())history.replaceState(null,'','#vandaag');toon();koppel()};
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);
}
