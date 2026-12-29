// Het grote raam: 35 ramen in één beeld, getekend op een canvas. P = de zeven delen; de naam van een raam is gelijk aan VENSTERS[].t zodra het raam bestaat.
{const {A,C,ster}=window.RAMEN,N=window.NIEUW;
const P=[
{n:'De grote lijn',k:'#f6bd23',w:[['De grote lijn',0]]},
{n:'Israël',k:'#d23a35',g:['R','R2'],b:['Y','U','W'],w:[['Genesis: begin en Abraham',3],['Genesis: Jakob en Jozef',4],['Exodus',5],['Leviticus, Numeri en Deuteronomium',7],['Jozua en Richteren',8],['Ruth, Jona en Esther',45],['Samuel: Saul en David',10],['Koningen',N.elia],['Kronieken, Ezra en Nehemia',13]]},
{n:'Liederen en wijsheid',k:'#9a68cf',g:['V','V2'],b:['S','Y','R'],w:[['Psalmen, eerste helft',N.boom],['Psalmen, tweede helft',N.harp],['Job',N.storm],['Spreuken, Prediker en Hooglied',N.lamp]]},
{n:'Jezus',k:'#5f86ff',g:['U','U2'],b:['Y','R','W'],w:[['Het leven van Jezus',21],['Mattheüs',27],['Markus, eerste helft',31],['Markus, tweede helft',39],['Lukas',16],['Johannes',40]]},
{n:'Profeten',k:'#ea7a2b',g:['O','O2'],b:['U','Y','V'],w:[['Jesaja',N.twijg],['Jeremia en Klaagliederen',N.kruik],['Ezechiël',N.wiel],['Daniël',N.leeuw],['Hosea tot en met Micha',N.balans],['Nahum tot en met Maleachi',N.kandelaar]]},
{n:'De eerste kerk',k:'#4db56f',g:['G','G2'],b:['Y','R','S'],w:[['Handelingen',19],['Romeinen',N.rol],['1 en 2 Korintiërs',18],['Galaten en Efeze',N.druif],['Filippenzen, Kolossenzen en Filemon',N.cel],['Thessalonicenzen, Timotheüs en Titus',N.bazuin],['Hebreeën',N.anker],['Jakobus, Petrus, Johannes en Judas',N.herder]]},
{n:'Openbaring',k:'#6fb8e6',w:[['Openbaring',20]]}];
const K={...C,R2:'#8f1426',V2:'#4a2580',U2:'#152c86',O2:'#b9481a',G2:'#176038',N:'#6d4526'};
let telt=()=>0,open=()=>false,bezig=()=>false; // komen uit app.js: hoeveel van de 21 gelezen zijn, of het raam er al is, en of je er nu in leest
const goud=(x,v,b)=>{x.save();x.lineWidth=b+2.4;x.strokeStyle=LOOD;x.stroke(v);x.lineWidth=b;x.strokeStyle='#ffd75e';x.shadowColor='#ffc21f';x.shadowBlur=14;x.stroke(v);x.stroke(v);x.restore()};
const gel=(p,i)=>telt(P[p].w[i][0]),af=(p,i)=>open(P[p].w[i][0]);
const som=p=>P[p].w.reduce((a,_,i)=>a+gel(p,i),0);
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),kleur=(k,s,m)=>{let v=rgb(K[k]||k);const d=(rnd(s)-.5)*.34;v=v.map(x=>d>0?x+(255-x)*d*.55:x*(1+d));const n=[9,27,40],t=m===2?0:m===1?.44:.74;return `rgb(${v.map((x,i)=>Math.round(x*(1-t)+n[i]*t))})`};
const LOOD='#05090b';let zaad=1;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const vaag=(b,n)=>{const l=[b];let c=b;for(let i=0;i<n;i++){const d=cv(c.width/2,c.height/2);d.getContext('2d').drawImage(c,0,0,d.width,d.height);c=d;l.push(d)}for(let i=n-1;i>0;i--){const d=cv(l[i].width,l[i].height),x=d.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,d.width,d.height);c=d}return c};
const ruis=(()=>{let z=7;const r=()=>{z=(z*16807)%2147483647;return z/2147483647};const g=(w,h,a,b)=>{const c=cv(w,h),x=c.getContext('2d'),d=x.createImageData(c.width,c.height);for(let i=0;i<d.data.length;i+=4){const v=a+r()*(b-a);d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return c};return {wolk:g(40,80,40,215),streep:g(130,22,70,190),korrel:g(256,256,95,160)}})();

// een scherf glas
const scherf=(x,pad,k,m,s,ld)=>{x.fillStyle=kleur(k,s,m);x.fill(pad);if(ld){x.lineWidth=ld;x.strokeStyle=LOOD;x.stroke(pad)}};
// een tekening uit de app, in een vorm van glas
const beeld=(x,wat,vorm,cx,cy,rx,ry,deel,klaar)=>{const v=typeof wat==='number'?A[wat]:wat,z=2*Math.max(rx,ry)/104,n=v.filter(q=>q[0]!=='d').length,aan=Math.round(n*deel);let j=0;
 x.save();x.clip(vorm);x.fillStyle=kleur('#16303a',1,1);x.fill(vorm);x.translate(cx-60*z,cy-60*z);x.scale(z,z);x.lineJoin=x.lineCap='round';
 for(const [t,d,k,w] of v){if(t==='d'){x.strokeStyle=LOOD;x.lineWidth=w;x.stroke(new Path2D(d));continue}const m=j<aan?2:klaar?1:0,s=zaad++;j++;
  if(t==='l'){const q=new Path2D(d);x.strokeStyle=LOOD;x.lineWidth=w+4;x.stroke(q);x.strokeStyle=kleur(k,s,m);x.lineWidth=w;x.stroke(q);continue}
  const q=t==='p'?new Path2D(d):new Path2D();if(t==='c')q.arc(d[0],d[1],d[2],0,7);if(t==='e')q.ellipse(d[0],d[1],d[2],d[3],0,0,7);if(t==='r')q.ellipse(d[0],d[1],d[2],d[3],d[4]*Math.PI/180,0,7);scherf(x,q,k,m,s,2.6);
  if(w&&t!=='l'){x.save();x.clip(q);const o=t==='c'?[d[0],d[1]]:[60,64];for(let e=0;e<(t==='c'?1:3);e++){const u=rnd(s+e*9)*1.2+.6+e*.5,X=o[0]+(e-1)*24*(t==='c'?0:1),ux=Math.cos(u)*150,uy=Math.sin(u)*150;scherf(x,veel([[X-ux,o[1]-uy],[X+ux,o[1]+uy],[X+ux+200,o[1]+uy],[X-ux+200,o[1]-uy]]),k,m,s*3+e*17,1.8)}x.restore();x.strokeStyle=LOOD;x.lineWidth=2.6;x.stroke(q)}}
 x.restore()};
const cirkel=(x,y,a,b=a)=>{const p=new Path2D();p.ellipse(x,y,a,b,0,0,7);return p};
const veel=l=>new Path2D('M'+l.map(q=>q.map(n=>n.toFixed(2)).join(' ')).join('L')+'Z');
const spits=(x,w,t,b)=>{const s=t+.866*w;return new Path2D(`M${x} ${b}V${s}A${w} ${w} 0 0 1 ${x+w/2} ${t}A${w} ${w} 0 0 1 ${x+w} ${s}V${b}Z`)};
// een smal raam met medaillons
const smal=(x,p,L)=>{const q=P[p],n=q.w.length,zh=(L.b-L.z)/n,vorm=spits(L.x,L.w,L.t,L.b),cx=L.x+L.w/2;x.save();x.clip(vorm);
 const zone=y=>y<L.z?n:Math.max(0,Math.min(n-1,Math.floor((L.b-y)/zh))),licht=y=>{const i=zone(y);if(i===n)return som(p)===n*21?2:af(p,n-1)?1:0;return ((L.b-y)%zh)/zh<gel(p,i)/21?2:af(p,i)?1:0};
 const a=(L.w-11)/4,h=a*1.12;let s=p*999;
 for(let r=-1;r*h/2+L.t<L.b+h;r++)for(let k=-1;k<6;k++){const y=L.t+r*h/2,X=L.x+5.5+k*a+(r&1?a/2:0);scherf(x,veel([[X,y-h/2],[X+a/2,y],[X,y+h/2],[X-a/2,y]]),q.g[(r+k*2+9)%3?0:1],licht(y),s++,.95)}
 for(let r=0;r*h/2+L.t<L.b+h;r++)for(let k=0;k<6;k++){const y=L.t+r*h/2+h/2*0,X=L.x+5.5+k*a+(r&1?0:a/2);if((r+k)%2)scherf(x,cirkel(X,y,1.55),q.b[0],licht(y),s++,.8)}
 for(const e of[0,1])for(let y=L.b,i=0;y>L.t;y-=6.6,i++)scherf(x,veel([[L.x+e*(L.w-5),y],[L.x+5+e*(L.w-5),y],[L.x+5+e*(L.w-5),y-6.6],[L.x+e*(L.w-5),y-6.6]]),q.b[i%3],licht(y-3),s++,.95);
 const plek=[];
 q.w.forEach(([t,wat],i)=>{const y=L.b-zh*(i+.5),ry=Math.min(zh/2-2.2,L.w*.62),rx=Math.min(L.w/2-7.5,ry*1.02),g=gel(p,i),m=g===21?2:af(p,i)?1:0;
  if(p===3)for(let e=0;e<4;e++){const u=e*Math.PI/2+Math.PI/4;scherf(x,cirkel(cx+rx*.72*Math.cos(u),y+ry*.72*Math.sin(u),rx*.42),'Y',m,s++,1.4)}
  scherf(x,cirkel(cx,y,rx+1.6,ry+1.6),q.b[0],m,s++,1.7);
  for(let e=0;e<18;e++){const u=e*Math.PI/9;scherf(x,cirkel(cx+(rx+.1)*Math.cos(u),y+(ry+.1)*Math.sin(u),.95),e%2?'W':q.b[1],m,s++,0)}
  const v=cirkel(cx,y,rx-1.7,ry-1.7);beeld(x,wat,v,cx,y,rx-1.7,ry-1.7,g/21,af(p,i));x.lineWidth=1.5;x.strokeStyle=LOOD;x.stroke(v);if(bezig(t))goud(x,cirkel(cx,y,rx+1.2,ry+1.2),2.6);plek.push(y)});
 {const y=(L.t+L.z)/2+L.w*.12,m=licht(L.t);for(let e=0;e<6;e++){const u=e*Math.PI/3;scherf(x,cirkel(cx+L.w*.085*Math.cos(u),y+L.w*.085*Math.sin(u),L.w*.062),q.b[e%2],m,s++,1.1)}scherf(x,cirkel(cx,y,L.w*.045),'W',m,s++,1)}
 x.restore();return {vorm,plek}};
// de roos: 12 buitenbladen, 8 binnenbladen en het hart, samen 21
const roos=(x,cx,cy,R)=>{const g=gel(6,0),f=R/88,klaar=af(6,0)?1:0,pt=(r,a)=>[cx+r*f*Math.sin(a),cy-r*f*Math.cos(a)];let s=5000;const vorm=cirkel(cx,cy,R);x.save();x.clip(vorm);
 const vol=g===21?2:klaar;for(let i=0;i<48;i++){const a=i*Math.PI/24;scherf(x,veel([pt(20,a),pt(92,a),pt(92,a+.1309),pt(20,a+.1309)]),i%2?'U':'U2',vol,s++,.9)}
 for(let i=0;i<24;i++){const a=(i+.5)*Math.PI/12;scherf(x,cirkel(...pt(84,a),2.6*f),i%2?'R':'Y',vol,s++,1)}
 for(let i=0;i<12;i++){const a=i*Math.PI/6,m=i+9<g?2:klaar,b=(r,t)=>pt(r,a+t);const blad=veel([b(48,-.10),b(62,-.2),b(74,-.2),b(81,-.1),b(83,0),b(81,.1),b(74,.2),b(62,.2),b(48,.10)]);
  scherf(x,blad,i%2?'R':'V',m,s++,3);scherf(x,cirkel(...pt(69,a),9.6*f),i%2?'Y':'S',m,s++,1.7);for(let e=0;e<6;e++){const u=e*Math.PI/3,c=pt(69,a);scherf(x,cirkel(c[0]+5.4*f*Math.cos(u),c[1]+5.4*f*Math.sin(u),2.3*f),i%2?'R':'W',m,s++,.8)}scherf(x,cirkel(...pt(69,a),2.5*f),i%2?'W':'Y',m,s++,.8);scherf(x,cirkel(...pt(54,a),2.7*f),'W',m,s++,1)}
 for(let i=0;i<8;i++){const a=i*Math.PI/4,m=i+1<g?2:klaar;scherf(x,veel([pt(22,a-.36),pt(38,a-.33),pt(45,a-.17),pt(47,a),pt(45,a+.17),pt(38,a+.33),pt(22,a+.36)]),i%2?'G':'O',m,s++,2.6);scherf(x,veel([pt(26,a-.16),pt(36,a-.17),pt(42,a),pt(36,a+.17),pt(26,a+.16)]),i%2?'Y':'W',m,s++,1.2);scherf(x,cirkel(...pt(34,a),2.8*f),i%2?'R':'U',m,s++,.9)}
 scherf(x,cirkel(cx,cy,25*f),'Y',vol,s++,2.4);const v=cirkel(cx,cy,21.5*f);beeld(x,20,v,cx,cy,21.5*f,21.5*f,g/21,klaar);x.lineWidth=1.6;x.strokeStyle=LOOD;x.stroke(v);x.restore();return vorm};
const vier=(x,y,r)=>{const p=new Path2D(),q=r*.5;for(let i=0;i<4;i++){const a=i*Math.PI/2-Math.PI/4;p.arc(x+q*Math.SQRT2*Math.cos(a+Math.PI/4)*.98,y+q*Math.SQRT2*Math.sin(a+Math.PI/4)*.98,q*1.02,a-Math.PI/4*1.02+0,a+Math.PI*3/4*1.0+0)}p.closePath();return p};
const sier=(x,cx,cy,r,d,ks)=>{const vorm=vier(cx,cy,r),m=j=>(j+1)/12<=d?2:0;let s=cx*7+cy;x.save();x.clip(vorm);for(let i=0;i<12;i++){const a=i*Math.PI/6,q=(R,t)=>[cx+R*Math.cos(t),cy+R*Math.sin(t)];scherf(x,veel([[cx,cy],q(r*1.4,a),q(r*1.4,a+.5236)]),ks[i%ks.length],m(i),s++,1.1)}
 for(let i=0;i<4;i++){const a=i*Math.PI/2;scherf(x,cirkel(cx+r*.66*Math.cos(a),cy+r*.66*Math.sin(a),r*.17),'W',m(i*3),s++,1.2)}scherf(x,cirkel(cx,cy,r*.34),'Y',m(0),s++,1.5);scherf(x,cirkel(cx,cy,r*.16),'R',m(0),s++,1);x.restore();return vorm};
const lijn=(x,X,y,w,h)=>{const vorm=new Path2D();vorm.rect(X,y,w,h);const g=gel(0,0),b=w/7;x.save();x.clip(vorm);x.fillStyle=LOOD;x.fill(vorm);[0,3,6,10,14,17,20].forEach((n,i)=>{const d=Math.max(0,Math.min(1,g/3-i)),cx=X+b*(i+.5),cy=y+h/2,v=new Path2D();const o=i%2?'U':'R';
  scherf(x,veel([[X+b*i,y],[X+b*i+b,y],[X+b*i+b,y+h],[X+b*i,y+h]]),o,d===1?2:0,i*31+3,2.4);for(const e of[[-1,-1],[1,-1],[1,1],[-1,1]])scherf(x,cirkel(cx+e[0]*(b/2-4.2),cy+e[1]*(h/2-4.2),2.1),'Y',d===1?2:0,i*7+e[0],1);
  const r=Math.min(b,h)/2-2.6;scherf(x,cirkel(cx,cy,r+.9),'Y',d===1?2:0,i+90,1.5);v.arc(cx,cy,r-1,0,7);beeld(x,n,v,cx,cy,r-1,r-1,d,false);x.lineWidth=1.4;x.strokeStyle=LOOD;x.stroke(v);if(bezig(P[0].w[0][0])&&i===Math.min(6,Math.floor(g/3))&&g<21)goud(x,cirkel(cx,cy,r+.6),2.2)});x.restore();return vorm};

// alles samen: glas, licht, steen, gloed
const maak=(doek,w,h,css,teken,vloer=0)=>{const s=css/w*Math.min(3,Math.max(2,devicePixelRatio||1)),G=cv(w*s,h*s),g=G.getContext('2d');zaad=1;g.scale(s,s);g.fillStyle='#04080a';g.fillRect(0,0,w,h);const gat=teken(g);
 g.imageSmoothingQuality='high';g.globalCompositeOperation='overlay';g.globalAlpha=.42;g.drawImage(ruis.wolk,0,0,ruis.wolk.width*7,ruis.wolk.height*11);g.globalAlpha=.3;g.drawImage(ruis.streep,0,0,520,ruis.streep.height*44);
 const z=g.createRadialGradient(w*.5,h*.3,10,w*.5,h*.4,h*.75);z.addColorStop(0,'rgba(255,244,214,.55)');z.addColorStop(.55,'rgba(255,240,210,.12)');z.addColorStop(1,'rgba(0,10,40,.35)');g.globalAlpha=1;g.fillStyle=z;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';
 doek.width=G.width;doek.height=G.height;const x=doek.getContext('2d'),zacht=vaag(G,3),wijd=vaag(G,6);x.imageSmoothingQuality='high';x.drawImage(G,0,0);x.globalCompositeOperation='screen';x.globalAlpha=.55;x.drawImage(zacht,0,0,G.width,G.height);
 x.globalCompositeOperation='source-over';x.globalAlpha=1;x.save();x.scale(s,s);const m=new Path2D();m.rect(0,0,w,h);gat.forEach(p=>m.addPath(p));x.save();x.clip(m,'evenodd');x.fillStyle='#0a1d22';x.fillRect(0,0,w,h);x.globalCompositeOperation='overlay';x.globalAlpha=.5;for(let a=0;a<w;a+=128)for(let b=0;b<h;b+=128)x.drawImage(ruis.korrel,a,b,128,128);
 x.globalCompositeOperation='screen';x.globalAlpha=.62;x.drawImage(wijd,0,0,w,h);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 for(const p of gat){x.lineWidth=7;x.strokeStyle='rgba(150,190,190,.10)';x.stroke(p);x.lineWidth=3.4;x.strokeStyle='rgba(2,6,8,.85)';x.stroke(p)}x.restore();x.restore();
 if(vloer){const y0=(h-vloer)*s,H=vloer*s;x.save();x.beginPath();x.rect(0,y0,w*s,H);x.clip();x.fillStyle='#061418';x.fillRect(0,y0,w*s,H);x.globalCompositeOperation='screen';x.globalAlpha=1;x.translate(0,y0);x.scale(1,-1);const br=vaag(vaag(G,5),3);x.drawImage(br,0,br.height*.34,br.width,br.height*.5,-w*s*.08,-H*1.3,w*s*1.16,H*1.3);x.restore();const f=x.createLinearGradient(0,y0,0,y0+H);f.addColorStop(0,'rgba(6,20,24,.25)');f.addColorStop(1,'#061418');x.fillStyle=f;x.fillRect(0,y0,w*s,H)}
 // rand laten oplossen in de muur
 const eh=vloer?40:10,e=x.createLinearGradient(0,0,0,eh*s);e.addColorStop(0,'#061418');e.addColorStop(1,'rgba(6,20,24,0)');x.fillStyle=e;x.fillRect(0,0,w*s,eh*s); if(!vloer){const o=x.createLinearGradient(0,h*s,0,(h-10)*s);o.addColorStop(0,'#061418');o.addColorStop(1,'rgba(6,20,24,0)');x.fillStyle=o;x.fillRect(0,(h-10)*s,w*s,10*s)}for(const k of[0,1]){const q=x.createLinearGradient(k?w*s:0,0,k?(w-16)*s:16*s,0);q.addColorStop(0,'#061418');q.addColorStop(1,'rgba(6,20,24,0)');x.fillStyle=q;x.fillRect(k?(w-16)*s:0,0,16*s,h*s)}G.width=G.height=0};

const LAN=[1,2,3,4,5].map((p,i)=>({p,x:19+i*74,w:66,t:[196,254,254,254,196][i],z:[232,292,292,292,232][i],b:640}));
const groot=(d,css)=>maak(d,400,756,css,x=>{const t=p=>som(p)/P[p].w.length/21,g=[];LAN.forEach(L=>g.push(smal(x,L.p,L).vorm));g.push(roos(x,200,158,87),lijn(x,19,651,362,53));
 g.push(sier(x,200,44,20,t(6),['S','U','S']),sier(x,104,86,24,t(2),['V','S','V2']),sier(x,296,86,24,t(4),['O','Y','O2']),sier(x,69,155,26,t(1),['R','U','R2']),sier(x,331,155,26,t(5),['G','S','G2']),sier(x,108,232,13,t(0),['Y','R']),sier(x,292,232,13,t(3),['U','Y']));return g},48);
const een=(d,css,p)=>{let r;if(p===6)maak(d,220,226,css,x=>[roos(x,110,113,100)]);else if(p===0)maak(d,374,75,css,x=>[lijn(x,6,11,362,53)]);else{const h=54+P[p].w.length*64;maak(d,82,h+8,css,x=>{const q=smal(x,p,{x:8,w:66,t:8,z:46,b:h});r=q.plek.map(y=>y/(h+8));return[q.vorm]})}return r};
window.GROOT={P,LAN,groot,een,zet:(a,b,c)=>{telt=a;open=b;bezig=c}};}
