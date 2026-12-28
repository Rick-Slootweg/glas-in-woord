// Leest verwijzingen als "Genesis 37:26-27 en 44:33" en geeft per boek en hoofdstuk de versnummers.
window.VERWIJS=(ref,boek='',hfst=0)=>{
  const uit=[];let b=boek,h=hfst;
  const zet=r=>{const [x,y]=r.split('-').map(Number);let l=uit[uit.length-1];if(!l||l.b!==b||l.h!==h)uit.push(l={b,h,n:[]});for(let i=x;i<=(y||x);i++)if(!l.n.includes(i))l.n.push(i)};
  ref=ref.replace(/, in sommige.*$/,'').replace(/ tot /g,'-');
  for(const m of ref.matchAll(/((?:[1-3] )?[A-Z][a-zë\u00e8\u00ef\u00fc]+) (?=\d+:)|(\d+):(\d+(?:-\d+)?)|(?<![\d:-])(\d+(?:-\d+)?)(?![\d:])/g)){
    if(m[1])b=m[1];else if(m[2]){h=+m[2];zet(m[3])}else if(h)zet(m[4])}
  return uit};
