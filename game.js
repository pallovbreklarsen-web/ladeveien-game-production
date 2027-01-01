'use strict';
const $=id=>document.getElementById(id);
const cv=$('c'), ctx=cv.getContext('2d');
let S, mine, net=null, besoker=false, modus=null, spok=null, valgt=null;
let VW=0, VH=0;
let etasje=0;
let kunder=[], cam={x:0,y:0,z:1}, dirty=false, nesteKunde=1, sisteKlage=0;

// ---------- lagring ----------
const LS='kjopesenter';
const les=()=>{try{return JSON.parse(localStorage.getItem(LS));}catch(e){return null;}};
function skrivLokalt(){try{localStorage.setItem(LS,JSON.stringify(mine));}catch(e){}}
function endret(){mine.t=Date.now(); dirty=true; skrivLokalt(); hud();}
let skyKlar=false;
// Spillkoden sjekkes av databasen (står ikke i koden). Telefonen husker at den er godkjent.
const MEDLEM='kjopesenter-medlem', KODE='kjopesenter-spillkode';
const ADRESSE='https://pallovbreklarsen-web.github.io/ladeveien-game-production/';
const erGodkjent=()=>{try{return localStorage.getItem(MEDLEM)==='1';}catch(e){return false;}};
const settGodkjent=ja=>{try{ja?localStorage.setItem(MEDLEM,'1'):localStorage.removeItem(MEDLEM);}catch(e){}};
let godkjent=erGodkjent();
function visPort(vis,feil){$('port').hidden=!vis; $('portfeil').textContent=feil||'';}
$('portskjema').onsubmit=async e=>{
  e.preventDefault();
  const k=$('portkode').value.trim(); if(!k) return;
  try{net=net||await window.NET;}catch(x){return visPort(true,'Ingen nettforbindelse. Prøv igjen.');}
  try{await net.bliMedlem(k);}catch(x){return visPort(true,'Feil spillkode');}
  try{localStorage.setItem(KODE,k);}catch(x){}
  godkjent=true; settGodkjent(true); visPort(false); kobleSky();
};
// ---------- bruker: kallenavn og navn på senteret ----------
const nyMinKode=()=>(nyKode()+nyKode()).slice(0,10);
const pen=k=>k.slice(0,5)+'-'+k.slice(5);
function brukTilstand(t){
  mine=oppdater(Object.assign(newState(),t)); mine.gang=t.gang||{}; mine.sol=t.sol||{}; mine.hus=t.hus||[];
  if(!besoker){S=mine; kunder=[]; vaskere=[]; fiksere=[]; vakter=[]; nisser=[]; klovner=[]; losdyr=[]; passere=[]; bekjempere=[]; stjerne=null; savnet=null; stjerneVent=0; visEtasje(0);} skrivLokalt();
}
function kodePanel(){
  const p=el('div',undefined,'panel'), k=el('button','📋 Kopier koden','knapp');
  k.onclick=async()=>{try{await navigator.clipboard.writeText(pen(mine.minkode)); toast('Kopiert!');}catch(e){toast('Skriv den ned');}};
  p.append(el('h3','🔑 Min hemmelige kode'),el('p',pen(mine.minkode),'kode'),el('p','Ta skjermbilde! Med koden får du tilbake senteret hvis du mister det. Ikke gi den til andre.'),k);
  return p;
}
async function hentGammel(){
  const k=$('bkode').value.toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(k.length!==10) return $('brukerfeil').textContent='Koden har 10 tegn';
  let t; try{t=await net.gjenopprett(k);}catch(e){return $('brukerfeil').textContent='Fikk ikke kontakt. Prøv igjen.';}
  if(!t) return $('brukerfeil').textContent='Fant ikke koden';
  brukTilstand(t); mine.minkode=k; endret(); lagreSky(); sentrer();
  document.activeElement.blur(); $('bruker').hidden=true; toast('Velkommen tilbake til '+mine.senter+'!');
}
$('harbrukt').onclick=()=>{$('gammel').hidden=false; $('harbrukt').hidden=true; $('bkode').focus();};
$('hent').onclick=hentGammel;
function visBruker(){$('bnavn').value=mine.navn||''; $('bsenter').value=mine.senter||''; $('bruker').hidden=false;}
function lagreBruker(navn,senter){
  navn=navn.trim(); senter=senter.trim(); if(!navn||!senter) return false;
  mine.navn=navn; mine.senter=senter; mine.kode=mine.kode||nyKode(); mine.minkode=mine.minkode||nyMinKode(); endret(); lagreSky(); return true;
}
$('brukerskjema').onsubmit=e=>{
  e.preventDefault();
  if(!lagreBruker($('bnavn').value,$('bsenter').value)) return $('brukerfeil').textContent='Fyll ut begge feltene';
  document.activeElement.blur(); $('bruker').hidden=true; toast('Velkommen til '+mine.senter+'!');
  ark('Ta vare på koden din',[kodePanel()]);
};
async function del(){
  let k=''; try{k=localStorage.getItem(KODE)||'';}catch(e){}
  const text='Bli med på kjøpesenterspillet! '+ADRESSE+'\n'+(k?'Spillkode: '+k:'Spør meg om spillkoden.')+(mine.kode?'\nBesøk senteret mitt med vennekoden '+mine.kode:'');
  try{
    if(navigator.share) await navigator.share({text});
    else{await navigator.clipboard.writeText(text); toast('Kopiert! Lim inn i en melding.');}
  }catch(e){if(e.name!=='AbortError') toast('Fikk ikke delt');}
}
async function lagreSky(){ if(net&&skyKlar&&dirty&&!besoker){dirty=false; try{await net.lagre(mine);}catch(e){dirty=true;}} }
function nyKode(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>a[n%a.length]).join('');}
async function kobleSky(){
  try{
    net=await window.NET;
    if(!await net.erMedlem()){godkjent=false; settGodkjent(false); return visPort(true);}
    godkjent=true; settGodkjent(true); visPort(false);
    let sky=await net.hent();
    // har man spilt videre på en annen enhet med samme kode, gjelder den nyeste
    const annen=mine.minkode?await net.gjenopprett(mine.minkode).catch(()=>null):null;
    if(annen&&(!sky||annen.t>sky.t)) sky=annen;
    if(sky&&sky.t>mine.t) brukTilstand(sky);
    if(mine.navn&&!mine.minkode) mine.minkode=nyMinKode();
    skyKlar=true; dirty=true; hud(); lagreSky();
    if(!mine.navn||!mine.senter) visBruker();
  }catch(e){net=null; toast('Ingen skylagring nå. Lagrer bare på telefonen.');}
}

// ---------- tegning ----------
// Kartet kan snus i fire retninger. Spillet regner alltid i «verden», bare tegningen snus.
let vinkel=0;
const snuPunkt=(x,y)=>[[x,y],[S.h-y,x],[S.w-x,S.h-y],[y,S.w-x]][vinkel];
const tilbakePunkt=(a,b)=>[[a,b],[b,S.h-a],[S.w-a,S.h-b],[S.w-b,a]][vinkel];
const snuRute=(x,y)=>snuPunkt(x+.5,y+.5).map(Math.floor);
function snuHus(u){
  const [b,h]=dims(ITEM[u.id],u.r), p=snuPunkt(u.x,u.y), q=snuPunkt(u.x+b,u.y+h);
  const v={...u,x:Math.min(p[0],q[0]),y:Math.min(p[1],q[1]),r:(u.r?1:0)^(vinkel&1),orig:u};
  if(erVei(u.id)){ // hvilken vei trappa går opp, sett fra skjermen
    const A=snuPunkt(u.x+.5,u.y+.5), C=snuPunkt(u.x+b-.5,u.y+h-.5);
    v.opp=C[0]+C[1]<A[0]+A[1]; v.topp=etasje===(u.f||0)+1;
  }
  return v;
}
function syn(){
  const nokler=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[k.split(',').map(Number),v]).filter(([a])=>a[0]===etasje).map(([[,x,y],v])=>[key(...snuRute(x,y)),v]));
  const w=vinkel&1?S.h:S.w, h=vinkel&1?S.w:S.h, side=['S','V','N','O'][vinkel];
  const [ix,iy]=snuRute(...inngang(S));
  return {w,h,etasje,side:etasje?null:side,pos:side==='S'||side==='N'?ix:iy,gang:nokler(S.gang),sol:nokler(S.sol)};
}
function snuKart(){
  const [a,b]=rutePunkt(VW/2,VH/2), verden=tilbakePunkt(a,b);
  vinkel=(vinkel+1)%4; spriter.clear();
  [cam.x,cam.y]=iso(...snuPunkt(...verden));
}
const tilSkjerm=(px,py)=>[(px-cam.x)*cam.z+VW/2,(py-cam.y)*cam.z+VH/2];
function rutePunkt(sx,sy){const px=(sx-VW/2)/cam.z+cam.x, py=(sy-VH/2)/cam.z+cam.y; return [px/TW+py/TH,py/TH-px/TW];}
function rute(sx,sy){const [a,b]=rutePunkt(sx,sy); return tilbakePunkt(Math.floor(a)+.5,Math.floor(b)+.5).map(Math.floor);}
function dorInfo(v,n){ // hvilken side døren står på (mot gangen), sett fra skjermen
  const [b,h]=dims(ITEM[v.id],v.r), d=erVei(v.id)?null:dor(S,n,v.orig);
  if(d===null) return ['S',Math.floor((b-1)/2)];
  const [,wx,wy]=d.split(',').map(Number), [x,y]=snuRute(wx,wy);
  return y<v.y?['N',x-v.x]:y>=v.y+h?['S',x-v.x]:x<v.x?['V',y-v.y]:['O',y-v.y];
}
function bygg(v,n,alfa){
  if(v.apner){const [b,h]=dims(ITEM[v.id],v.r); byggeplass(v.x,v.y,b,h,ITEM[v.id],Math.max(1,Math.ceil((v.apner-(S.tid??10))/24)),klokke,erNatt()); return;}
  const [side,pos]=n?dorInfo(v,n):['S',0], s=sprite(v,side,pos), [px,py]=iso(v.x,v.y);
  G.globalAlpha=alfa||1; G.drawImage(s.c,px+s.dx,py+s.dy,s.w,s.h); G.globalAlpha=1;
  if(n&&ITEM[v.id].cat!=='pynt'&&(erVei(v.id)?!virker(S,n,v.orig):dor(S,n,v.orig)===null)){const [x,y]=P(v.x+.5,v.y+.5,45); G.font='22px sans-serif'; G.textAlign='center'; G.fillText('⚠️',x,y);}
}
function kunde(k,v){
  k.tegnet=klokke;
  if(v){const [b,h]=dims(ITEM[v.id],v.r);
    if(v.id==='benk'){k.pos=P(v.x+.3+k.px*.3,v.y+.5,7); person(...k.pos,k.farge,0,k.pose);}
    else{k.pos=P(v.x+.25+k.px*(b-.5),v.y+.5+k.py*(h-.75)); person(...k.pos,k.farge,k.gaar?k.fase:0,k.pose);}}
  else{const [x,y]=P(...snuPunkt(k.x+.5+k.dx,k.y+.5+k.dy)); k.pos=[x,y]; person(x,y,k.farge,k.sti.length?k.fase:0,k.pose); if(k.baby) barnevogn(x+10,y+1);}
}
// Vei, trær og uteanlegg står fast i verden og snur sammen med senteret
function snuRekt([x,y,b,h]){const p=snuPunkt(x,y), q=snuPunkt(x+b,y+h); return {x:Math.min(p[0],q[0]),y:Math.min(p[1],q[1]),b:Math.abs(q[0]-p[0]),h:Math.abs(q[1]-p[1])};}
// hovedveien med fortauskant, busslomme og avkjøring til parkeringen
function tegnVei(W,H,plate){
  const u=S.ute||{}, pk=park(), v0=-VEI_UT-1, v1=W+VEI_UT+1, ASF='#565c66', KANT='#c3c7cf';
  const form=(pkt,farge)=>poly(pkt.map(([x,y])=>P(...snuPunkt(x,y))),farge);
  const lomme=u.buss, avkj=pk.vei;
  plate([v0,H+1.48,v1-v0,2.14],KANT); plate([v0,H+1.6,v1-v0,1.9],ASF);
  if(lomme){
    form([[-1.6,H+1.62],[-.3,H+.92],[3.9,H+.92],[5.3,H+1.62]],KANT);
    form([[-1.3,H+1.66],[-.2,H+1.02],[3.8,H+1.02],[5,H+1.66]],'#4b515c');
    for(let x=-1;x<4.8;x+=.42) plate([x,H+1.7,.22,.05],'#ffffffcc');
    for(const x of [.35,3.15]) plate([x,H+1.1,.08,.5],'#ffd43b');
    plate([.35,H+1.56,2.88,.05],'#ffd43b');
  }
  // midtlinje (gul) og hvite kantlinjer
  for(let x=Math.ceil(v0);x<v1-.6;x+=1) plate([x,H+2.53,.58,.06],'#ffd43b');
  plate([v0,H+3.4,v1-v0,.05],'#ffffffcc');
  if(lomme){plate([v0,H+1.66,-1.3-v0,.05],'#ffffffcc'); plate([5,H+1.66,v1-5,.05],'#ffffffcc');}
  else if(avkj){plate([v0,H+1.66,W+5.9-v0,.05],'#ffffffcc'); plate([W+8,H+1.66,v1-W-8,.05],'#ffffffcc');}
  else plate([v0,H+1.66,v1-v0,.05],'#ffffffcc');
  if(avkj){
    form([[W+6,H-10.5],[W+7.82,H-10.5],[W+7.82,H+1],[W+8.5,H+1.6],[W+5.4,H+1.6],[W+6,H+1]],KANT);
    form([[W+6.12,H-10.4],[W+7.68,H-10.4],[W+7.68,H+1.1],[W+8.2,H+1.62],[W+5.7,H+1.62],[W+6.12,H+1.1]],ASF);
    for(const y of [H-8.85,H-10.3]) plate([W+5.8,y,.4,1],ASF);
    for(let y=H-10.2;y<H+.8;y+=.9) plate([W+6.87,y,.06,.5],'#ffd43b');
    plate([W+6.17,H+1.25,.66,.1],'#ffffff');               // stopplinje ved utkjøringen
    for(const y of [H-5,H-1.5]){form([[W+7.25,y],[W+7.45,y+.35],[W+7.31,y+.35],[W+7.31,y+.8],[W+7.19,y+.8],[W+7.19,y+.35],[W+7.05,y+.35]],'#ffffffcc');}
  }
  if(u.bensin||u.lading){ // asfaltert innkjøring til stasjonene
    const topp=u.lading?H-12.4:H-6.2;
    plate([W+8.5,topp,6,H-.8-topp],ASF); plate([W+10.6,H-.9,1.8,2.55],ASF);
  }
  if(u.tog){plate([v0,H+4.9,v1-v0,.9],'#b9a58c'); for(let x=Math.ceil(v0);x<v1;x+=.45) plate([x,H+4.95,.14,.8],'#6b4f3a'); for(const y of [H+5.1,H+5.65]) plate([v0,y,v1-v0,.05],'#6b7280');}
}
function uteListe(V){
  const W=S.w,H=S.h, ut=[], plate=(r,farge)=>{const t=snuRekt(r); poly(flate(t.x,t.y,t.b,t.h),farge);};
  tegnVei(W,H,plate);
  // gangveier fra inngangen til det som er bygget utenfor
  const vei_=(r)=>{plate(r,'#d9d2c3'); const [x,y,b,h]=r; if(b>h) for(let i=x+.4;i<x+b;i+=.5) plate([i,y,.03,h],'#bfb6a3'); else for(let j=y+.4;j<y+h;j+=.5) plate([x,j,b,.03],'#bfb6a3');};
  const u_=S.ute||{}, ix=inngang(S)[0];
  plate([ix-.1,H,1.2,.2],'#d9d2c3');
  if(u_.buss){vei_([1.5,H+.14,ix-1.5+.9,.62]); plate([.3,H+.4,3.1,.56],'#d9d2c3');}
  if(u_.tog){vei_([ix+.1,H+.14,.8,1.5]); for(let i=0;i<6;i++) plate([ix+.15,H+1.68+i*.31,.7,.17],'#ffffff');  vei_([ix+.1,H+3.2,.8,.55]);}
  if(u_.lek){vei_([ix+.9,H+.14,W+1.5-ix-.9+.7,.62]); vei_([W+1.5,H-4,.7,4.14]);}
  if(u_.tivoli||u_.bad){vei_([-4.5,H+.14,ix+4.6,.62]); const topp=u_.bad?H-13.5:H-5; vei_([-4.5,topp,.62,H+.14-topp]);}
  else if(u_.avfall||u_.tog||mine.sop>0&&!besoker) vei_([-3.9,H+.14,ix+4,.62]);
  const tre_=(x,y,s)=>{const [a,b]=snuPunkt(x,y); ut.push({x:a,y:b,b:0,h:0,f:()=>tre(a,b,s)});};
  for(let y=.5;y<H;y+=2.2) tre_(-1.3,y,1.1);
  for(let x=.8;x<W;x+=2.2) tre_(x,-1.3,1.1);
  for(let y=1;y<H;y+=2.5) if(!((S.ute||{}).lek&&y>H-7)) tre_(W+1.3,y,.9);
  const pk=park();
  trafikk(ut);
  if(pk.etg){
    const [gx,gy,gb,gh]=parkRekt(S), t={...snuRekt([gx,gy,gb,gh])}, biler=Math.min(pk.etg*PARK.plasser,besoker?5:bilerNa());
    t.f=()=>parkeringshus(t,pk,biler,klokke); ut.push(t);
    if(pk.vask){const v={...snuRekt(vaskRekt(S))}; v.f=()=>bilvask(v,klokke,pk.vask); ut.push(v);}
  }
  { // søppelanlegg, søppelsekker og tømmeren
    const niv=u_.avfall||0, sop=S.sop||0, t={...snuRekt([-3.9,H-2.6,2.2,2.2])};
    if(niv||sop>1){t.f=()=>soppelplass(t,niv,Math.min(1,sop/AVFALL.kap[niv]),Math.max(0,sop-AVFALL.kap[niv]),(S.tommer||0)>0,klokke); ut.push(t);}
  }
  for(const id in UTE) if((S.ute||{})[id]){const t={id,...snuRekt(uteRute(S,id)),inv:(id==='buss'||id==='tog')&&(vinkel===1||vinkel===2)}; t.f=()=>tegnUte(t,klokke); ut.push(t);}
  const foran=t=>t.x>=V.w-.01||t.y>=V.h-.01;
  ut.sort((a,b)=>(a.x+a.y)-(b.x+b.y));
  // togstasjonen er lang og har tak: tegn den etter trafikken når den ligger nærmest kameraet, ellers først
  const st=ut.findIndex(t=>t.id==='tog');
  if(st>=0){const [o]=ut.splice(st,1), [a0,b0]=snuPunkt(0,0), [a1,b1]=snuPunkt(0,1); a1+b1>a0+b0?ut.push(o):ut.unshift(o);}
  return [ut.filter(t=>!foran(t)),ut.filter(foran)];
}
// en som er på vei opp eller ned tegnes på trappa (sett fra etasjen under)
function paaTrapp(k){
  if(!k.farge) k.farge='#ec4899', k.pose=1;
  const r=k.ri, u=r.u, [b,h]=dims(ITEM[u.id],u.r), p=r.t/r.dur, andel=r.opp?p:1-p;
  const x=u.x+.5+(b-1)*andel, y=u.y+.5+(h-1)*andel;
  person(...P(...snuPunkt(x,y),6+andel*34),k.farge,u.id==='trapp'?k.fase:0,u.id==='sklie'||u.id==='stang'?3:k.pose);
}
function tegn(){
  const d=devicePixelRatio||1; G=ctx;
  ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle=etasje?'#a9d3f2':sesong().gress; ctx.fillRect(0,0,cv.width,cv.height);
  ctx.setTransform(d*cam.z,0,0,d*cam.z,d*(VW/2-cam.x*cam.z),d*(VH/2-cam.y*cam.z));
  const V=syn();
  if(etasje) underEtasjer(V);
  const [bak,fremme]=etasje?[[],[]]:uteListe(V);
  for(const t of bak) t.f();
  if(!etasje) pyntBak();
  bakken(V);
  for(const [k,t] of Object.entries(V.sol)){const [,x,y]=k.split(',').map(Number); soppel(x,y,t);}
  const n=nett(S);
  // tegn bakfra og frem; kunder inne i en butikk tegnes rett etter butikken
  const her=S.hus.filter(u=>iEtg(u,etasje)), paa=u=>[...kunder,...vaskere,...fiksere,...vakter,...nisser,...klovner,...passere,...bekjempere,...(stjerne?[stjerne]:[])].filter(k=>k.ri&&k.ri.u===u&&etasje===(u.f||0));
  const ting=her.map(u=>{const v=snuHus(u), [b,h]=dims(ITEM[v.id],v.r); return {x0:v.x,y0:v.y,x1:v.x+b,y1:v.y+h,f:()=>{bygg(v,n); if(!v.apner&&ITEM[v.id].cat==='moro'&&erApent()&&!v.feil) moroLiv(v,klokke); kunder.filter(k=>k.inne===u).forEach(k=>kunde(k,v)); paa(u).forEach(paaTrapp);}};});
  const punkt=(x,y,f)=>{const [a,b]=snuPunkt(x,y); ting.push({x0:a-.1,y0:b-.1,x1:a+.1,y1:b+.1,f});};
  for(const k of kunder) if(!k.inne&&!k.ri&&k.f===etasje) punkt(k.x+.5,k.y+.5,()=>kunde(k));
  if(!etasje) for(const m of korpsFolk()) punkt(m.x,m.y,()=>korpsist(...P(...snuPunkt(m.x,m.y)),m.fase,m.nr));
  for(const v of nisser) if(!v.ri&&v.f===etasje) punkt(v.x+.5,v.y+.5,()=>julenisse(...P(...snuPunkt(v.x+.5,v.y+.5)),v.sti.length?v.fase:0));
  for(const v of klovner) if(!v.ri&&v.f===etasje) punkt(v.x+.5,v.y+.5,()=>klovn(...P(...snuPunkt(v.x+.5,v.y+.5)),v.sti.length?v.fase:0,klokke));
  for(const v of passere) if(!v.ri&&v.f===etasje) punkt(v.x+.5,v.y+.5,()=>dyrepasser(...P(...snuPunkt(v.x+.5,v.y+.5)),v.sti.length?v.fase:0));
  for(const v of bekjempere) if(!v.ri&&v.f===etasje) punkt(v.x+.5,v.y+.5,()=>bekjemper(...P(...snuPunkt(v.x+.5,v.y+.5)),v.sti.length?v.fase:0));
  for(const d of losdyr) if(!d.ri&&d.f===etasje) punkt(d.x+.5,d.y+.5,()=>rommling(d.type,...P(...snuPunkt(d.x+.5,d.y+.5)),d.fase,klokke));
  if(stjerne){
    const s=stjerne;
    if(!s.ri&&s.f===etasje) punkt(s.x+.5,s.y+.5,()=>superstjerne(...P(...snuPunkt(s.x+.5,s.y+.5)),s.sti.length?s.fase:0,klokke,s.navn));
    for(const p of folge()) if(p.f===etasje) punkt(p.x+.5,p.y+.5,()=>paparazzo(...P(...snuPunkt(p.x+.5,p.y+.5)),s.sti.length?s.fase+p.i:0,Math.sin(klokke*7+p.i*2.3)>.9));
  }
  for(const v of fiksere) if(!v.ri&&v.f===etasje) punkt(v.x+.5,v.y+.5,()=>vaktmester(...P(...snuPunkt(v.x+.5,v.y+.5)),v.sti.length?v.fase:0,v.mal&&!v.sti.length?v.vent:0));
  for(const v of vakter) if(!v.ri&&v.f===etasje) punkt(v.x+.5,v.y+.5,()=>vekter(...P(...snuPunkt(v.x+.5,v.y+.5)),v.sti.length?v.fase:0));
  for(const v of vaskere) if(!v.ri&&v.f===etasje) punkt(v.x+.5,v.y+.5,()=>(v.robot?robot:vasker)(...P(...snuPunkt(v.x+.5,v.y+.5)),v.sti.length?v.fase:0,v.vent,S.robotNiv||1));
  for(const s of vinkoPlasser(n)) punkt(s.x,s.y,()=>soveplass(s,klokke,erNatt()));
  if(savnet){
    const b=savnet.barn, m=savnet.mamma;
    if(b.f===etasje) punkt(b.x+.5,b.y+.5,()=>barnet(...P(...snuPunkt(b.x+.5,b.y+.5)),0,3,'#2f80ed'));
    if(m&&!m.ri&&m.f===etasje) punkt(m.x+.5,m.y+.5,()=>person(...P(...snuPunkt(m.x+.5,m.y+.5)),'#e63946',m.sti.length?m.fase:0,7));
  }
  sorter(ting).forEach(t=>t.f());
  front(V);
  for(const t of fremme) t.f();
  if(!etasje) pyntFram();
  koUtenfor();
  morke();
  festFolk();
  dryss();
  festTegn();
  // varsler tegnes øverst, så de ikke skjules av bygg
  { // kø-varsel over toalettene
    const wc=her.filter(u=>u.id==='wc'), kap=S.hus.reduce((a,u)=>a+(u.id==='wc'?WC_KAP[u.niv]:0),0);
    if(!besoker&&kunder.length>kap) for(const u of wc){const v=snuHus(u), [b,h]=dims(ITEM[v.id],v.r); merke(...P(v.x+b/2,v.y+h/2,58),'⏳');}
  }
  for(const u of her) if(u.feil){const v=snuHus(u), [b,h]=dims(ITEM[v.id],v.r); merke(...P(v.x+b/2,v.y+h/2,52),'🔧');}
  for(const k of kunder) if(k.alarm&&!k.ri&&k.f===etasje) merke(...P(...snuPunkt(k.x+.5+k.dx,k.y+.5+k.dy),32),'🚨');
  if(savnet&&savnet.barn.f===etasje) merke(...P(...snuPunkt(savnet.barn.x+.5,savnet.barn.y+.5),30+Math.abs(Math.sin(klokke*4))*5),'😢');
  for(const u of her) if(u.slutt){const v=snuHus(u), [b,h]=dims(ITEM[v.id],v.r), [x,y]=P(v.x+b/2,v.y+h/2,34); rekt(x-20,y-9,40,18,'#e03131'); G.font='800 11px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#fff'; G.fillText('⏳ '+dagerPop(u)+' d',x,y);}
  tegnSkilt();
  tegnArr();
  tegnBoble();
  if(valgt&&iEtg(valgt,etasje)){const v=snuHus(valgt), [b,h]=dims(ITEM[v.id],v.r); poly(flate(v.x,v.y,b,h),'#ffffff33','#ffffff',3);}
  if(spok&&iEtg(spok,etasje)){const v=snuHus(spok), [b,h]=dims(ITEM[v.id],v.r), ok=kanSta();
    poly(flate(v.x,v.y,b,h),ok?'#16a34a99':'#dc262699','#ffffff',2); bygg({...v,niv:spok.flytt?spok.flytt.niv:1,apner:0},null,.75);}
}
// Rekkefølge i skrå visning: det som ligger helt bak på én akse tegnes først
function sorter(t){
  const bak=(a,b)=>(a.x1<=b.x0+.001&&a.y0<b.y1)||(a.y1<=b.y0+.001&&a.x0<b.x1);
  const ut=[], sett=new Set();
  t.sort((a,b)=>(a.x0+a.y0)-(b.x0+b.y0));
  const besøk=a=>{if(sett.has(a)) return; sett.add(a); for(const b of t) if(b!==a&&bak(b,a)) besøk(b); ut.push(a);};
  t.forEach(besøk); return ut;
}

// ---------- kunder (går bare mens spillet er åpent) ----------
function nyKunde(){
  const n=nett(S), list=aapne(S,n), butikker=list.filter(erButikk);
  if(!butikker.length) return;
  const stopp=[...butikker].sort(()=>Math.random()-.5).slice(0,1+(Math.random()<.45));
  const wcer=list.filter(u=>u.id==='wc'); if(wcer.length&&Math.random()<.4) stopp.push(wcer[Math.random()*wcer.length|0]);
  const auto=list.filter(u=>ITEM[u.id].cat==='auto'); if(auto.length&&Math.random()<.3) stopp.push(auto[Math.random()*auto.length|0]);
  const benk=S.hus.filter(u=>u.id==='benk'&&dor(S,n,u)!==null);
  if(benk.length&&Math.random()<.2) stopp.push(benk[Math.random()*benk.length|0]);
  const [ix,iy]=inngang(S);
  kunder.push({x:ix,y:iy,f:0,dx:(Math.random()-.5)*.4,dy:(Math.random()-.5)*.4,fase:Math.random()*6,pose:Math.random()*12|0,stopp,i:0,sti:[],vent:0,gatt:0,besokt:[],
    farge:'hsl('+Math.random()*360+' 65% 45%)',
    baby:Math.random()<.12, ber:Math.random()<.07,
    tyv:!besoker&&nivaa(mine.poeng)>=UHELL_NIVAA&&Math.random()<.07?(Math.random()<.5?'butikk':'lomme'):null});
  const k=kunder[kunder.length-1];
  if(k.tyv) k.farge='skurk';
  bilKunde(k);
  const info=list.find(u=>u.id==='info'); if(info&&Math.random()<.15) k.stopp.unshift(info);
  for(const [har,id,klage] of [[k.baby,'stell','Jeg fant ikke noe stellerom til babyen'],[k.ber,'bonn','Jeg savner et bønnerom']]){
    if(!har) continue;
    const rom=list.find(u=>u.id===id);
    if(rom) k.stopp.push(rom); else if(nivaa(mine.poeng)>=3) k.savn=klage;
  }
}
function ruteTil(k,n,mal){ // sti fra kundens posisjon til mål, via inngangsnettet
  const her=key(Math.round(k.x),Math.round(k.y),k.f);
  if(n.dist[her]===undefined||n.dist[mal]===undefined) return null;
  return stiMellom(S,n,her,mal);
}
const RIDETID={trapp:2.6,rulletrapp:1.8,heis:2.2,sklie:1.4,stang:1};
// flytter en figur ett steg langs stien, også opp og ned mellom etasjene
function gaaSti(o,dt,fart,n){
  if(o.ri){
    const r=o.ri; r.t+=dt;
    if(!S.hus.includes(r.u)){o.ri=null; o.sti=[]; return false;}
    if(r.t<r.dur) return false;
    o.ri=null; [o.x,o.y,o.f]=o.sti.shift(); return true;
  }
  const [tx,ty,tf]=o.sti[0];
  if(tf!==o.f){
    const u=n.lenke[key(Math.round(o.x),Math.round(o.y),o.f)+'>'+key(tx,ty,tf)];
    if(!u){o.sti=[]; return false;}
    o.ri={u,t:0,dur:RIDETID[u.id],opp:tf>o.f}; return false;
  }
  const dx=tx-o.x, dy=ty-o.y, l=Math.hypot(dx,dy), s=fart*dt;
  if(l<=s){o.x=tx; o.y=ty; o.sti.shift(); return true;}
  o.x+=dx/l*s; o.y+=dy/l*s; return false;
}
function flyttKunder(dt){
  const n=nett(S), list=aapne(S,n);
  for(const k of [...kunder]){
    if(k.vent>0){k.vent-=dt; if(k.inne) rusle(k,dt); continue;}
    k.inne=null; k.fase+=dt*11;
    if(k.sti.length){
      if(k.tyv==='lomme'&&!k.alarm){lomme(k,dt); if(k.alarm) continue;}
      if(gaaSti(k,dt,k.alarm?2.2:1.8,n)){k.gatt++; sole(k.x,k.y,k.f);}
      continue;
    }
    const u=k.stopp[k.i];
    if(k.framme&&!k.handlet&&u&&S.hus.includes(u)&&!u.feil){k.handlet=true; k.inne=ITEM[u.id].cat==='auto'?null:u; k.px=Math.random(); k.py=Math.random(); k.tx=Math.random(); k.ty=Math.random(); k.gaar=true; k.vent=3+Math.random()*4+(ITEM[u.id].cat==='moro'?5:0); continue;}
    k.handlet=false;
    if(k.framme){ // handel ferdig
      k.framme=false; k.i++;
      if(u&&S.hus.includes(u)){if(ITEM[u.id].cat!=='pynt') k.besokt.push(u); if(!besoker&&(erButikk(u)||ITEM[u.id].cat==='auto')&&!u.feil){if(k.vin) mine.penger+=salgNaa(u)*2;
        if(k.tyv==='butikk'&&!k.alarm){k.tap=salg(u)*3; mine.penger=Math.max(0,mine.penger-k.tap); alarm(k,'🚨 Butikktyv! Stakk av fra '+ITEM[u.id].navn);}
        else{mine.penger+=salgNaa(u); LYD.spill('salg',.4);}}}
      continue;
    }
    let mal=u?(S.hus.includes(u)&&!u.feil?dor(S,n,u):null):key(...inngang(S));
    const sti=mal&&ruteTil(k,n,mal);
    if(u){ if(!sti){k.i++; continue;} k.sti=sti; k.framme=true; }
    else if(sti&&sti.length){k.sti=sti;}
    else if(k.alarm){kunder.splice(kunder.indexOf(k),1); mine.score=Math.max(1,mine.score-4); LYD.spill('klage'); toast(mine.vekter?'💨 Tyven slapp unna':'💨 Tyven slapp unna. Ansett en vekter!'); endret();}
    else ferdig(k,list);
  }
}
// bevegelse inne i butikken: gå til en hylle, se litt, gå videre
function rusle(k,dt){
  const dx=k.tx-k.px, dy=k.ty-k.py, l=Math.hypot(dx,dy), s=.45*dt;
  k.gaar=l>s; if(k.gaar){k.px+=dx/l*s; k.py+=dy/l*s; k.fase+=dt*9;} else if(Math.random()<dt){k.tx=Math.random(); k.ty=Math.random();}
}
// ---------- tyver ----------
function alarm(k,tekst){k.alarm=true; k.farge='skurk'; k.i=k.stopp.length; k.framme=false; k.vent=0; k.inne=null; k.sti=[]; LYD.spill('klage'); toast(tekst); endret();}
function lomme(k,dt){ // lommetyven slår til når han går tett forbi en annen kunde
  const offer=kunder.find(o=>o!==k&&!o.tyv&&!o.inne&&!o.ri&&o.f===k.f&&Math.hypot(o.x-k.x,o.y-k.y)<.7);
  if(offer&&Math.random()<dt*1.5){mine.score=Math.max(1,mine.score-3); alarm(k,'🚨 Lommetyv på ferde!');}
}
function fang(k,v){
  kunder.splice(kunder.indexOf(k),1);
  const belonning=(k.tap||0)+500; mine.penger+=belonning; mine.poeng+=3; mine.score=Math.min(100,mine.score+2);
  v.sti=[]; LYD.spill('salg'); toast('👮 Vekteren tok '+(k.tyv==='butikk'?'butikktyven':'lommetyven')+'! +'+kr(belonning)); endret();
}
function flyttStab(liste,antall,farge,n){ // holder riktig antall ansatte på gulvet
  const [ix,iy]=inngang(S);
  while(liste.length<antall) liste.push({x:ix,y:iy,f:0,sti:[],vent:0,fase:0,mal:null,farge});
  liste.length=antall;
  for(const v of liste) if(!v.ri&&n.dist[key(Math.round(v.x),Math.round(v.y),v.f)]===undefined){v.x=ix; v.y=iy; v.f=0; v.sti=[];}
}
function ruslerundt(v,n,dt){const alle=Object.keys(n.dist); if(alle.length&&Math.random()<dt*.7) v.sti=ruteTil(v,n,alle[Math.random()*alle.length|0])||[];}
function flyttVakter(dt){
  const n=nett(S); flyttStab(vakter,besoker?0:mine.vekter,'#1e2a4a',n);
  const tyver=kunder.filter(k=>k.alarm);
  for(const v of vakter){
    const mal=tyver.filter(k=>kunder.includes(k)).sort((a,b)=>Math.hypot(a.x-v.x,a.y-v.y)+Math.abs(a.f-v.f)*12-Math.hypot(b.x-v.x,b.y-v.y)-Math.abs(b.f-v.f)*12)[0];
    if(mal&&!v.ri&&!mal.ri&&mal.f===v.f&&Math.hypot(mal.x-v.x,mal.y-v.y)<.9){fang(mal,v); continue;}
    if(v.sti.length){v.fase+=dt*12; if(gaaSti(v,dt,mal?3:1.4,n)&&mal) v.sti=[];}
    else if(mal) v.sti=ruteTil(v,n,key(Math.round(mal.x),Math.round(mal.y),mal.f))||[];
    else ruslerundt(v,n,dt);
  }
}
// ---------- uhell og vaktmester ----------
function uhell(dt){
  if(besoker||!erApent()||nivaa(mine.poeng)<UHELL_NIVAA) return;
  feilTid-=dt; if(feilTid>0) return;
  feilTid=45+Math.random()*60;
  if(mine.hus.filter(u=>u.feil).length>=MAKS_FEIL) return;
  const n=nett(S), kan=mine.hus.filter(u=>!u.feil&&kanRyke(u)&&dor(S,n,u)!==null);
  if(!kan.length) return;
  const u=kan[Math.random()*kan.length|0]; u.feil=true; LYD.spill('klage');
  const hva=u.id==='heis'?'Heisen står!':u.id==='rulletrapp'?'Rulletrappa har stoppet!':u.id==='wc'?'Vannlekkasje på toalettet!':'Strømmen er borte hos '+ITEM[u.id].navn+'!';
  toast('🔧 '+hva+(mine.vaktm?'':' Ansett en vaktmester.')); endret();
}
function reparer(u){delete u.feil; endret();}
function flyttFiksere(dt){
  const n=nett(S); flyttStab(fiksere,besoker?0:mine.vaktm,'#d97706',n);
  for(const v of fiksere){
    if(v.mal&&(!v.mal.feil||!mine.hus.includes(v.mal))){v.mal=null; v.vent=0;}
    if(v.sti.length){v.fase+=dt*10; gaaSti(v,dt,1.8,n);}
    else if(v.mal){v.vent+=dt; if(v.vent>3){const u=v.mal; reparer(u); v.mal=null; v.vent=0; LYD.spill('bygg'); toast('✅ Vaktmesteren fikset '+ITEM[u.id].navn);}}
    else{
      const tatt=new Set(fiksere.map(a=>a.mal));
      const u=mine.hus.find(u=>u.feil&&!tatt.has(u)&&dor(S,n,u)!==null);
      if(u){const sti=ruteTil(v,n,dor(S,n,u)); if(sti){v.mal=u; v.vent=0; v.sti=sti;}}
      else ruslerundt(v,n,dt);
    }
  }
}
function flyttNisser(dt){
  const n=nett(S); flyttStab(nisser,erNatt()?0:besoker?(S.nisse||0):mine.nisse||0,'#c1121f',n);
  for(const v of nisser){
    if(v.vent>0){v.vent-=dt; continue;}
    if(v.sti.length){v.fase+=dt*8; gaaSti(v,dt,1,n);}
    else{v.vent=1+Math.random()*3; ruslerundt(v,n,1);}
  }
}
// ---------- barn som kommer bort, og meldinger over høyttaleren ----------
let savnet=null, savnetTid=90+Math.random()*60, hondaTid=45+Math.random()*30, hondaNr=Math.random()*3|0;
function barnBorte(){
  const n=nett(S), kan=kunder.filter(k=>!k.inne&&!k.ri&&!k.tyv&&n.dist[key(Math.round(k.x),Math.round(k.y),k.f)]!==undefined);
  if(!kan.length) return false;
  const k=kan[Math.random()*kan.length|0];
  // har senteret infostand eller vekter, får forelderen beskjed raskt
  const hjelp=mine.vekter>0||aapne(S,n).some(u=>u.id==='info');
  savnet={barn:{x:Math.round(k.x),y:Math.round(k.y),f:k.f},mamma:null,vent:hjelp?15:30,tid:0};
  LYD.rop('kare'); toast('📢 Kåre har kommet bort! Trykk på ham for å hjelpe'+(k.f===etasje?'':' ('+(k.f+1)+'. etasje)'));
  return true;
}
function hentMamma(){
  const s=savnet; if(!s||s.mamma) return;
  const n=nett(S); let [x,y]=inngang(S), f=0;
  // står barnet like ved inngangen, kommer mammaen fra den andre enden av senteret
  const avst=(a,b,c)=>Math.abs(a-s.barn.x)+Math.abs(b-s.barn.y)+Math.abs(c-s.barn.f)*12;
  if(avst(x,y,f)<5) [f,x,y]=Object.keys(n.dist).map(k=>k.split(',').map(Number)).sort((a,b)=>avst(b[1],b[2],b[0])-avst(a[1],a[2],a[0]))[0];
  const m={x,y,f,sti:[],fase:0};
  m.sti=ruteTil(m,n,key(s.barn.x,s.barn.y,s.barn.f))||[]; s.mamma=m;
  toast('🏃‍♀️ Mammaen til Kåre kommer!');
}
function gjenforent(){
  savnet=null; mine.penger+=500; mine.poeng+=3; mine.score=Math.min(100,mine.score+4);
  LYD.spill('salg'); toast('❤️ Kåre fant mamma! +500 kr'); endret();
}
function flyttSavnet(dt){
  if(besoker||!erApent()) return;
  if(!savnet){
    hondaTid-=dt;
    if(hondaTid<=0&&kunder.length){hondaTid=120+Math.random()*120; LYD.rop('honda'+(hondaNr++%3+1));}
    savnetTid-=dt;
    if(savnetTid<=0) savnetTid=kunder.length>=3&&barnBorte()?240+Math.random()*180:15;
    return;
  }
  const s=savnet, m=s.mamma; s.tid+=dt;
  if(s.tid>90) return gjenforent();
  if(!m){s.vent-=dt; if(s.vent<=0) hentMamma(); return;}
  if(m.sti.length){m.fase+=dt*12; gaaSti(m,dt,2.2,nett(S));}
  else gjenforent();
}
function barnet(x,y,fase,pose,farge){G.save(); G.translate(x,y); G.scale(.68,.68); person(0,0,farge,fase,pose); G.restore();}
function trykketBarn(sx,sy){
  const s=savnet; if(!s||s.barn.f!==etasje) return false;
  const [x,y]=tilSkjerm(...P(...snuPunkt(s.barn.x+.5,s.barn.y+.5),14));
  if(Math.hypot(sx-x,sy-y)>Math.max(30,26*cam.z)) return false;
  hentMamma(); return true;
}

function flyttKlovner(dt){
  const n=nett(S); flyttStab(klovner,erNatt()?0:besoker?(S.klovn||0):mine.klovn||0,'#ff4d8d',n);
  for(const v of klovner){
    if(v.vent>0){v.vent-=dt; continue;}
    if(v.sti.length){v.fase+=dt*8; gaaSti(v,dt,1.2,n);}
    else{v.vent=1.5+Math.random()*3; ruslerundt(v,n,1);}
  }
}
// ---------- rømte dyr og skadedyr ----------
let losdyr=[], dyrTid=100+Math.random()*80, rotteTid=90, sopTid=0, varsletSop=false;
const antallDyr=skade=>losdyr.filter(d=>!!d.skade===skade).length;
function dyrStraff(r){
  const rotter=antallDyr(true), dyr=antallDyr(false);
  if(dyr){r.score=Math.max(1,r.score-dyr*5); r.klager.unshift('Et dyr har rømt! Ansett en dyrepasser');}
  if(rotter){r.score=Math.max(1,r.score-rotter*7); r.klager.unshift('Æsj, skadedyr! Ansett en skadedyrbekjemper');}
  return r;
}
function nyttDyr(type,rute_){
  const [f,x,y]=rute_.split(',').map(Number);
  losdyr.push({type,x,y,f,sti:[],fase:0,skade:type==='rotte'});
}
function flyttDyr(dt){
  if(besoker) return;
  const n=nett(S), alle=Object.keys(n.dist);
  if(!alle.length) return;
  dyrTid-=dt;
  if(dyrTid<=0&&erApent()){
    dyrTid=150+Math.random()*150;
    const butikker=aapne(S,n).filter(u=>ITEM[u.id].cat==='dyr');
    if(butikker.length&&antallDyr(false)<2){
      const u=butikker[Math.random()*butikker.length|0], type=['kanin','katt','fugl'][Math.random()*3|0];
      nyttDyr(type,dor(S,n,u)); mine.romt=(mine.romt||0)+1; if(mine.romt%5===0) LYD.rop('igelkott'); toast('🐾 '+{kanin:'En kanin',katt:'En katt',fugl:'En fugl'}[type]+' har rømt fra '+ITEM[u.id].navn+'!'+(mine.dyrepasser?'':' Ansett en dyrepasser.')); LYD.spill('klage');
    }
  }
  rotteTid-=dt;
  if(rotteTid<=0&&erApent()){
    rotteTid=60+Math.random()*60;
    const skittent=(mine.sop||0)>sopKap(mine)||Object.keys(mine.sol).length>8;
    const mat=aapne(S,n).some(u=>['mat','kafe','kiosk'].includes(ITEM[u.id].cat));
    if(nivaa(mine.poeng)>=3&&antallDyr(true)<3&&(skittent||(mat&&Math.random()<.2))){
      nyttDyr('rotte',alle[Math.random()*alle.length|0]); toast('🐀 Skadedyr på senteret!'+(mine.skadedyr?'':' Ansett en skadedyrbekjemper.')); LYD.spill('klage');
    }
  }
  for(const d of losdyr){
    if(n.dist[key(Math.round(d.x),Math.round(d.y),d.f)]===undefined&&!d.ri){[d.f,d.x,d.y]=alle[0].split(',').map(Number); d.sti=[];}
    if(d.sti.length){d.fase+=dt*14; gaaSti(d,dt,d.type==='fugl'?2.2:d.skade?1.6:1.8,n);}
    else if(Math.random()<dt*1.2) d.sti=ruteTil(d,n,alle[Math.random()*alle.length|0])||[];
  }
  for(const [liste,antall,farge,skade] of [[passere,mine.dyrepasser||0,'#2f9e44',false],[bekjempere,mine.skadedyr||0,'#7048e8',true]]){
    flyttStab(liste,antall,farge,n);
    for(const v of liste){
      const mal=losdyr.filter(d=>!!d.skade===skade).sort((a,b)=>Math.hypot(a.x-v.x,a.y-v.y)+Math.abs(a.f-v.f)*12-Math.hypot(b.x-v.x,b.y-v.y)-Math.abs(b.f-v.f)*12)[0];
      if(mal&&!v.ri&&!mal.ri&&mal.f===v.f&&Math.hypot(mal.x-v.x,mal.y-v.y)<.9){
        losdyr.splice(losdyr.indexOf(mal),1); v.sti=[]; mine.penger+=300; mine.poeng+=2; LYD.spill('salg');
        toast(skade?'🪤 Skadedyret er borte! +300 kr':'🥅 Dyrepasseren fanget '+{kanin:'kaninen',katt:'katten',fugl:'fuglen'}[mal.type]+'! +300 kr'); endret(); continue;
      }
      if(v.sti.length){v.fase+=dt*11; if(gaaSti(v,dt,mal?2.8:1.3,n)&&mal) v.sti=[];}
      else if(mal) v.sti=ruteTil(v,n,key(Math.round(mal.x),Math.round(mal.y),mal.f))||[];
      else ruslerundt(v,n,dt);
    }
  }
}
function lagSoppel(dt){
  if(besoker) return;
  const n=nett(S), list=aapne(S,n);
  const inn=!erApent()?0:list.reduce((a,u)=>a+(erButikk(u)?1:ITEM[u.id].cat==='auto'?.3:0),0)/60, ut=(mine.tommer||0)*25/60;
  mine.sop=Math.max(0,Math.min(sopKap(mine)+60,(mine.sop||0)+(inn-ut)*dt));
  const full=mine.sop>sopKap(mine)&&nivaa(mine.poeng)>=2;
  if(full&&!varsletSop){toast('🗑️ Søppelet hoper seg opp utenfor!'+((mine.ute||{}).avfall&&mine.tommer?' Oppgrader søppelanlegget eller ansett flere tømmere.':(mine.ute||{}).avfall?' Ansett en søppeltømmer.':' Bygg søppelanlegg under Fasiliteter.'));}
  varsletSop=full;
  sopTid+=dt; if(sopTid>10){sopTid=0; endret();}
}

// ---------- superstjerner ----------
function planleggStjerne(u){ // en ny, kul butikk lokker kjendiser
  const it=ITEM[u.id];
  if(!stjerne&&!stjerneVent&&erButikk(u)&&it.pris>=9000&&Math.random()<.75){stjerneVent=5+Math.random()*8; stjerneMal=u;}
}
function stjerneKommer(){
  const n=nett(S), kan=aapne(S,n).filter(erButikk);
  if(!kan.length) return;
  const maal=kan.includes(stjerneMal)?stjerneMal:kan[Math.random()*kan.length|0], [ix,iy]=inngang(S);
  stjerne={x:ix,y:iy,f:0,sti:[],fase:0,navn:STJERNER[(mine.kjendisNr||0)%STJERNER.length],maal,steg:'inn',vent:0,spor:[],blink:0};
  const sti=ruteTil(stjerne,n,dor(S,n,maal)); if(!sti){stjerne=null; return;}
  stjerne.sti=sti; mine.kjendisNr=((mine.kjendisNr||0)+1)%STJERNER.length; LYD.spill('nivaa'); toast('🌟 '+stjerne.navn+' kommer til senteret! Første stopp: '+ITEM[maal.id].navn);
  for(let i=0;i<6;i++) if(kunder.length<50) nyKunde();
}
function flyttStjerne(dt){
  if(besoker||!erApent()) return;
  if(!stjerne){
    if(stjerneVent){stjerneVent-=dt; if(stjerneVent<=0){stjerneVent=0; stjerneKommer(); stjerneMal=null;}}
    else if(nivaa(mine.poeng)>=3){stjerneTid-=dt; if(stjerneTid<=0){stjerneTid=300+Math.random()*300; stjerneKommer();}}
    return;
  }
  const s=stjerne, n=nett(S);
  s.spor.unshift([s.x,s.y,s.f]); s.spor.length=Math.min(s.spor.length,240);
  s.blink-=dt;
  if(s.vent>0){
    s.vent-=dt;
    if(s.vent<=0){
      const u=s.maal, sum=S.hus.includes(u)?salg(u)*15:0; mine.penger+=sum; mine.poeng+=10; mine.score=Math.min(100,mine.score+8);
      LYD.spill('salg'); toast('🛍️ '+s.navn+' handlet for '+kr(sum)+'! +10 poeng'); endret();
      const [ix,iy]=inngang(S); s.sti=ruteTil(s,n,key(ix,iy))||[]; s.steg='ut';
    }
  }else if(s.sti.length){s.fase+=dt*9; gaaSti(s,dt,1.1,n);}
  else if(s.steg==='inn'){s.steg='handler'; s.vent=7;}
  else stjerne=null;
}
// paparazziene går i sporet til stjernen
const folge=()=>[25,50,75,100].map((t,i)=>{const p=stjerne.spor[Math.min(t,stjerne.spor.length-1)]||[stjerne.x,stjerne.y,stjerne.f]; return {x:p[0]+(i%2?.3:-.3),y:p[1]+(i<2?-.25:.25),f:p[2],i};});
function lonn(dt){
  if(besoker) return;
  const sum=Object.entries(STAB).reduce((a,[k,s])=>a+s.lonn*(mine[k]||0),0);
  if(sum){lonnTid+=dt; if(lonnTid>=60){lonnTid=0; mine.penger=Math.max(0,mine.penger-sum); endret();}}
}

// ---------- søl og renhold ----------
let nisser=[], stjerne=null, stjerneVent=0, stjerneMal=null, stjerneTid=300, klokke=0;
let vaskere=[], fiksere=[], vakter=[], klovner=[], passere=[], bekjempere=[], lonnTid=0, feilTid=40;
function sole(x,y,f){
  if(besoker||Math.random()>.01||Object.keys(mine.sol).length>=MAKS_SOL) return;
  mine.sol[key(x,y,f)]=1+(Math.random()*3|0); endret();
}
function flyttVaskere(dt){
  const n=nett(S), folk=besoker?0:mine.renhold, antall=besoker?0:folk+(mine.robot||0), [ix,iy]=inngang(S);
  while(vaskere.length<antall) vaskere.push({farge:'#ffc300',x:ix,y:iy,f:0,sti:[],vent:0,fase:0,mal:null});
  vaskere.length=antall;
  for(const [nr,v] of vaskere.entries()){
    v.robot=nr>=folk; v.farge=v.robot?'#8d99ae':'#ffc300';
    if(!v.ri&&n.dist[key(Math.round(v.x),Math.round(v.y),v.f)]===undefined){v.x=ix; v.y=iy; v.f=0; v.sti=[];}
    if(v.mal&&!mine.sol[v.mal]) v.mal=null;
    if(v.robot&&(S.robotNiv||1)>3) for(const k in mine.sol){const [f,x,y]=k.split(',').map(Number); if(f===v.f&&Math.hypot(x-v.x,y-v.y)<2.6){delete mine.sol[k]; endret();}}
    if(v.sti.length){
      if(!v.mal&&v.sti.length>1&&Object.keys(mine.sol).some(k=>n.dist[k]!==undefined&&!vaskere.some(a=>a.mal===k))) v.sti.length=1; // nytt søl: dropp rusleturen
      v.fase+=dt*10; gaaSti(v,dt,v.robot?[2.8,3.6,4.6,7][(S.robotNiv||1)-1]:1.6,n);
    }else if(v.mal&&mine.sol[v.mal]){
      v.vent+=dt; if(v.vent>(v.robot?[.4,.22,.08,0][(S.robotNiv||1)-1]:1.5)){delete mine.sol[v.mal]; v.mal=null; v.vent=0; endret();}
    }else{
      const tatt=new Set(vaskere.map(a=>a.mal));
      const skitt=Object.keys(mine.sol).filter(k=>n.dist[k]!==undefined&&!tatt.has(k));
      const avst=k=>{const [f,x,y]=k.split(',').map(Number); return Math.abs(x-v.x)+Math.abs(y-v.y)+Math.abs(f-v.f)*12;};
      v.mal=skitt.sort((a,b)=>avst(a)-avst(b))[0]||null; v.vent=0;
      const alle=Object.keys(n.dist), mot=v.mal||(Math.random()<dt*.6?alle[Math.random()*alle.length|0]:null);
      if(mot) v.sti=ruteTil(v,n,mot)||[];
    }
  }
}
function ansatte(){
  const sol=Object.keys(mine.sol).length, feil=mine.hus.filter(u=>u.feil).length;
  const rotter=antallDyr(true), dyr=antallDyr(false);
  const status={klovn:[0,'','🎈 Deler ut ballonger og gjør kundene blidere'], tommer:[mine.sop>sopKap(mine)?1:0,'🗑️ Søppelet flyter over','🗑️ I anlegget nå: '+Math.round(mine.sop||0)+' av '+sopKap(mine)],
    dyrepasser:[dyr,'🐾 Dyr på rømmen: '+dyr,'✅ Alle dyr er der de skal'], skadedyr:[rotter,'🐀 Skadedyr nå: '+rotter,'✅ Ingen skadedyr'], nisse:[0,'','🎄 Sprer julestemning og gjør kundene gladere'], robot:[0,'','⚡ Vasker mye raskere enn folk, og koster lite i strøm'], renhold:[sol,'🫧 Søl på gulvet nå: '+sol,'✨ Skinnende rent!'],
    vaktm:[feil,'🔧 Ting som er ødelagt: '+feil,'✅ Alt virker'],
    vekter:[0,'',nivaa(mine.poeng)<UHELL_NIVAA?'Tyver dukker opp fra nivå '+UHELL_NIVAA:'👀 Holder øye med tyver']};
  const paNytt=()=>{const y=$('ark').scrollTop; ansatte(); $('ark').scrollTop=y;};
  const nett_=el('div',undefined,'rutenett stab');
  for(const [k,st] of Object.entries(STAB)){
    const n=mine[k]||0, last=(st.lvl||0)>nivaa(mine.poeng), kort=el('div',undefined,'flis ansatt'+(last?' last':''));
    const [ille,daarlig,bra]=status[k]||[0,'',''], ikon=el('div',undefined,'portrett'), img=el('img');
    img.src=stabBilde(k); img.alt=st.navn; ikon.append(img,el('i',String(n),'antall'+(n?'':' null')));
    const hyr=el('button',last?'🔒 Nivå '+st.lvl:n>=st.maks?'Fullt':(st.kjop?'Kjøp · ':'Ansett · ')+kr(st.pris),'pris'+(!last&&n<st.maks&&mine.penger<st.pris?' dyr':''));
    hyr.disabled=last||n>=st.maks||mine.penger<st.pris;
    hyr.onclick=()=>{mine.penger-=st.pris; mine[k]=n+1; LYD.spill('salg',.5); endret(); paNytt();};
    const si=el('button',st.kjop?'Fjern én':'Si opp','siopp'); si.disabled=!n; si.onclick=()=>{mine[k]=n-1; endret(); paNytt();};
    const prikker=el('div',undefined,'prikker'); for(let i=0;i<st.maks;i++) prikker.append(el('span','',i<n?'pa':''));
    kort.style.setProperty('--f',STAB_FARGE[k]);
    kort.append(ikon,el('b',st.navn),prikker,el('small',kr(st.lonn)+' per minutt'+(st.kjop?' i strøm':' i lønn')),el('em',last?'':ille?daarlig:bra,ille?'rod':'gronn'),hyr,si);
    if(k==='robot'&&n){
      const niv=mine.robotNiv||1, p=ROBOT_PRIS[niv-1], opp=el('button',niv<4?'⭐ Nivå '+(niv+1)+' · '+kr(p):'⭐⭐⭐⭐ Toppnivå','oppg');
      opp.disabled=niv>=4||mine.penger<p; opp.onclick=()=>{mine.penger-=p; mine.robotNiv=niv+1; endret(); paNytt();}; kort.append(opp);
    }
    nett_.append(kort);
  }
  { // midlertidig innleie
    const last=KORPS.lvl>nivaa(mine.poeng), kort=el('div',undefined,'flis ansatt'+(last?' last':'')), ikon=el('div',undefined,'portrett'), img=el('img');
    img.src=korpsBilde(); img.alt='Skolekorps'; ikon.append(img,el('i',korps?'1':'0','antall'+(korps?'':' null')));
    const b=el('button',last?'🔒 Nivå '+KORPS.lvl:korps?'Spiller nå':'Book · '+kr(KORPS.pris),'pris'+(!last&&!korps&&mine.penger<KORPS.pris?' dyr':''));
    b.disabled=last||!!korps||mine.penger<KORPS.pris; b.onclick=()=>{lukk(); visEtasje(0); leiKorps();};
    kort.style.setProperty('--f','#c1121f');
    kort.append(ikon,el('b','Skolekorps'),el('small','Pop-up · spiller i '+KORPS.tid+' sekunder'),el('em','🎺 Marsjerer rundt og trekker flere kunder','gronn'),b);
    nett_.append(kort);
  }
  ark('Ansatte',[nett_]);
}
function korpsBilde(){
  const c=document.createElement('canvas'); c.width=300; c.height=220;
  const forrige=G; G=c.getContext('2d'); G.setTransform(4,0,0,4,150,190);
  ell(0,0,30,6,'#00000018'); for(const [dx,nr] of [[-25,2],[0,0],[20,3]]) korpsist(dx,0,0,nr);
  G=forrige; return c.toDataURL();
}
const STAB_FARGE={renhold:'#1c7ed6',robot:'#495057',vaktm:'#e8590c',vekter:'#1e2a4a',nisse:'#c1121f',klovn:'#d6336c',tommer:'#2b8a3e',dyrepasser:'#8d6e4f',skadedyr:'#5f3dc4'};
// portrett av den ansatte, tegnet med samme figur som går rundt på senteret
const stabBilder={};
function stabBilde(k){
  if(stabBilder[k]) return stabBilder[k];
  const c=document.createElement('canvas'); c.width=300; c.height=220;
  const forrige=G; G=c.getContext('2d');
  const stor=k==='robot'?6.2:k==='tommer'?4.6:5; G.setTransform(stor,0,0,stor,150,k==='robot'?170:k==='nisse'||k==='klovn'?200:194);
  ell(0,0,19,6,'#00000018');
  if(k==='renhold') vasker(0,0,0,false); else if(k==='robot') robot(0,0,0,false,mine.robotNiv||1);
  else if(k==='vaktm') vaktmester(0,0,0,0); else if(k==='vekter') vekter(0,0,0); else if(k==='nisse') julenisse(0,0,0); else if(k==='klovn') klovn(0,0,0,0);
  else if(k==='dyrepasser') dyrepasser(0,0,0); else if(k==='skadedyr') bekjemper(0,0,0);
  else{ person(0,0,'#2b8a3e',0,6); rekt(-4,-13,8,2,'#ffe066'); ell(0,-23,5.500,2,'#1b5e20'); rekt(-3.8,-26,7.6,3.4,'#2b8a3e'); ell(11,-6,5.500,6.500,'#2b2d42'); strek([[7,-12],[11,-12]],'#2b2d42',1.5); sirk(9.500,-8,1,'#ffffff55'); }
  G=forrige;
  const url=c.toDataURL(); if(k!=='robot') stabBilder[k]=url; return url;
}
function ferdig(k,list){
  kunder.splice(kunder.indexOf(k),1);
  if(besoker) return;
  const r=vurder(mine,list,k.besokt,k.gatt/Math.max(1,k.besokt.length+1),kunder.length+1);
  dyrStraff(r); parkStraff(r,k);
  if(k.savn){r.score=Math.max(1,r.score-8); r.klager.unshift(k.savn);}
  mine.score=mine.score*.9+r.score*.1;
  const for_=nivaa(mine.poeng);
  if(r.score>=50) mine.poeng+=r.score>=80?3:1;
  const nå=nivaa(mine.poeng);
  if(nå>for_){const nye=ITEMS.filter(i=>i.lvl===nå).map(i=>i.navn); LYD.spill('nivaa'); toast('🎉 Nivå '+nå+(nye.length?'! Låst opp: '+nye.join(', '):'!'));}
  else if(r.klager.length&&Date.now()-sisteKlage>12000){sisteKlage=Date.now(); LYD.spill('klage'); toast('💬 «'+r.klager[0]+'»');}
  endret();
}

// ---------- grensesnitt ----------
let toastT;
function toast(t){const d=document.createElement('div'); d.textContent=t; $('melding').replaceChildren(d); clearTimeout(toastT); toastT=setTimeout(()=>d.remove(),3500);}
function fjes(sc){
  const f=sc>=67?'#22c55e':sc>=34?'#facc15':'#ef4444';
  const m=sc>=67?'M11 22q7 8 14 0':sc>=34?'M11 24h14':'M11 27q7-8 14 0';
  return `<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="17" fill="${f}"/><circle cx="12" cy="14" r="2.5"/><circle cx="24" cy="14" r="2.5"/><path d="${m}" fill="none" stroke="#000" stroke-width="2.5" stroke-linecap="round"/></svg>`;
}
const kr=n=>Math.round(n).toLocaleString('nb-NO')+' kr';
const tall=n=>Math.round(n).toLocaleString('nb-NO');
function hud(){
  const sc=Math.round(S.score), l=nivaa(S.poeng||0);
  $('fjes').innerHTML=fjes(sc); $('score').textContent=sc;
  {const s=standard(S), e=$('stjerner'); e.innerHTML=[1,2,3].map(i=>'<i'+(i<=s?' class="paa"':'')+'>★</i>').join(''); e.setAttribute('aria-label','Standard '+s+' av 3 stjerner');}
  $('penger').textContent=besoker?'Hos '+S.navn:tall(mine.penger);
  $('nivaa').textContent=(S.senter?String(S.senter).slice(0,24)+' · ':'')+'Nivå '+l+' · '+(S.poeng||0)+' poeng';
  $('xp').style.width=100*((S.poeng||0)-kravFor(l))/(kravFor(l+1)-kravFor(l))+'%';
}
function knapper(liste){$('valg').replaceChildren(...liste.map(([t,f,c,av])=>{const b=document.createElement('button'); b.textContent=t; b.onclick=f; if(c)b.className=c; b.disabled=!!av; return b;}));}
function nullstill(){modus=null; spok=null; valgt=null; knapper([]); document.querySelectorAll('nav button').forEach(b=>b.classList.remove('pa'));}
function ark(tittel,noder){$('valg').hidden=true; $('arktittel').textContent=tittel; $('arkinn').replaceChildren(...noder); $('ark').hidden=false;}
const lukk=()=>{$('ark').hidden=true; $('valg').hidden=false;};
const el=(tag,txt,cls)=>{const e=document.createElement(tag); if(txt!==undefined)e.textContent=txt; if(cls)e.className=cls; return e;};

// ---------- etasjer ----------
function visEtasje(f){
  etasje=Math.max(0,Math.min((S.etg||1)-1,f));
  $('etg').hidden=(S.etg||1)<2; $('etg').querySelector('i').textContent=etasje+1;
  if(spok){spok.f=erVei(spok.id)?Math.min(etasje,S.etg-2):etasje; plassKnapper();}
  if(valgt&&!iEtg(valgt,etasje)) nullstill();
}
function kjopEtasje(){
  const ny=(mine.etg||1)+1, e=ETG[ny];
  mine.penger-=e.pris; mine.etg=ny; LYD.spill('bygg'); endret(); lukk(); nullstill(); visEtasje(ny-1);
  toast('🏢 '+ny+'. etasje er klar! Sett opp trapp fra etasjen under, og legg gang her oppe.');
}
function etasjeKort(){
  const ny=(mine.etg||1)+1; if(ny>MAKS_ETG) return null;
  const e=ETG[ny], last=e.lvl>nivaa(mine.poeng), b=el('button',undefined,'flis etasje'+(last?' last':''));
  b.append(el('span','🏢','stor'),el('b','Ny etasje ('+ny+'.)'),el('small',last?'🔒 Nivå '+e.lvl:'Mer plass til butikker'),el('span',tall(e.pris)+' kr','pris'+(!last&&e.pris>mine.penger?' dyr':'')));
  b.style.setProperty('--f','#4a5568'); b.disabled=last||e.pris>mine.penger; b.onclick=kjopEtasje; return b;
}

function uteKort(id){
  const u=UTE[id], niv=(mine.ute||{})[id]||0, maks=u.niva?3:1, ferdig=niv>=maks;
  const neste=ferdig?null:niv?u.niva[niv-1]:u, last=!!neste&&neste.lvl>nivaa(mine.poeng), b=el('button',undefined,'flis etasje'+(last?' last':''));
  const navn=u.niva&&niv?(ferdig?u.navn+' '+'⭐'.repeat(3):'Oppgrader '+u.navn.toLowerCase()+' til nivå '+(niv+1)):u.navn;
  b.append(el('span',u.ikon,'stor'),el('b',navn),el('small',ferdig?(u.niva?'✅ Høyeste nivå':'✅ Bygget'):last?'🔒 Nivå '+neste.lvl:neste.tekst),el('span',ferdig?'Ferdig':tall(neste.pris)+' kr','pris'+(neste&&!last&&neste.pris>mine.penger?' dyr':'')));
  if(niv) b.append(el('i',u.niva?'✓ Nivå '+niv:'✓ Du har 1','har'));
  b.style.setProperty('--f','#2f7d3a'); b.disabled=ferdig||last||neste.pris>mine.penger;
  b.onclick=()=>{mine.penger-=neste.pris; mine.ute={...mine.ute,[id]:niv+1}; LYD.spill('bygg'); endret(); lukk(); nullstill(); visUte(id); toast(u.ikon+' '+u.navn+(niv?' er nå nivå '+(niv+1)+'!':' er bygget utenfor!'));};
  return b;
}
function visUte(id){visEtasje(0); const r=uteRute(S,id); [cam.x,cam.y]=iso(...snuPunkt(r[0]+r[2]/2,r[1]+r[3]/2)); cam.z=r[2]>5?.65:1;}

// bilde av butikken til byggemenyen
const bilder=new Map();
function bilde(id){
  let url=bilder.get(id); if(url) return url;
  const s=sprite({id,r:0,niv:1},'S',0), c=document.createElement('canvas'); c.width=300; c.height=220;
  // klipp bort tom plass rundt, så motivet fyller kortet
  const d=s.c.getContext('2d').getImageData(0,0,s.c.width,s.c.height).data, W=s.c.width;
  let x0=W,y0=s.c.height,x1=0,y1=0;
  for(let y=0;y<s.c.height;y+=2) for(let x=0;x<W;x+=2) if(d[(y*W+x)*4+3]>60){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  const bw=x1-x0+2, bh=y1-y0+2, k=Math.min(284/bw,206/bh,1.6);
  c.getContext('2d').drawImage(s.c,x0,y0,bw,bh,(300-bw*k)/2,(220-bh*k)/2,bw*k,bh*k);
  url=c.toDataURL(); bilder.set(id,url); spriter.delete([id,0,1,'S',0].join()); return url;
}
// sjekkliste som viser hva som mangler for neste stjerne
function standardKrav(mal){
  const krav=[], lvl=nivaa(mine.poeng), etg=mine.etg||1;
  const gaaTil=u=>()=>{lukk(); nullstill(); visEtasje(u.f||0); const [b,h]=dims(ITEM[u.id],u.r); [cam.x,cam.y]=iso(...snuPunkt(u.x+b/2,u.y+h/2)); cam.z=1.3; velgHus(u);};
  const tilMeny=c=>()=>{butikkliste('fasil'); fane=c; butikkliste(); $('arktittel').textContent='Fasiliteter'; $('ark').scrollTop=0;};
  const prisOpp=(id,fra)=>OPPGR[id].slice(fra-1,mal-1).reduce((a,p)=>a+p,0);
  for(let f=0;f<etg;f++){
    const her=mine.hus.filter(u=>u.id==='wc'&&(u.f||0)===f), ok=her.filter(u=>u.niv>=mal).length, trengs=wcPerEtg(mine), mangler=trengs-ok;
    const navn='Toalett nivå '+mal+(etg>1?' i '+(f+1)+'. etasje':'')+(trengs>1?' ('+Math.min(ok,trengs)+' av '+trengs+')':'');
    if(mangler<=0){krav.push({ok:true,navn}); continue;}
    const lave=her.filter(u=>u.niv<mal).sort((a,b)=>b.niv-a.niv).slice(0,mangler), nye=mangler-lave.length;
    const pris=lave.reduce((a,u)=>a+prisOpp('wc',u.niv),0)+nye*(ITEM.wc.pris+prisOpp('wc',1));
    const tekst=[lave.length?'Trykk på '+(lave.length>1?'toalettene':'toalettet')+' og oppgrader til nivå '+mal+'.':'', nye?'Bygg '+nye+(nye>1?' nye toaletter':' nytt toalett')+(etg>1?' i '+(f+1)+'. etasje':'')+' og oppgrader til nivå '+mal+'.':''].join(' ').trim();
    krav.push({ok:false,navn,tekst,pris,knapp:lave.length?['Vis toalettet',gaaTil(lave[0])]:['Bygg toalett',()=>{visEtasje(f); tilMeny('wc')();}]});
  }
  const av=(mine.ute||{}).avfall||0;
  if(av>=mal) krav.push({ok:true,navn:'Søppelanlegg nivå '+mal});
  else{
    const trengLvl=AVFALL.lvl[mal-1];
    krav.push({ok:false,navn:'Søppelanlegg nivå '+mal+' ('+AVFALL.navn[mal-1].toLowerCase()+')',pris:AVFALL.pris.slice(av,mal).reduce((a,p)=>a+p,0),
      tekst:(av?'Du har nivå '+av+'. Oppgrader':'Bygg')+' under Fasilitet → Søppel.'+(lvl<trengLvl?' 🔒 Krever spillernivå '+trengLvl+' (du er på '+lvl+').':''),knapp:['Gå til søppel',tilMeny('avfall')]});
  }
  if(mal===3){
    const info=mine.hus.filter(u=>u.id==='info').sort((a,b)=>b.niv-a.niv)[0];
    if(info&&info.niv>=2) krav.push({ok:true,navn:'Infostand nivå 2'});
    else krav.push({ok:false,navn:'Infostand på minst nivå 2',pris:(info?0:ITEM.info.pris)+OPPGR.info[0],
      tekst:info?'Trykk på infostanden og oppgrader den.':'Bygg en infostand under Fasilitet, og oppgrader den til nivå 2.',knapp:info?['Vis infostanden',gaaTil(info)]:['Bygg infostand',tilMeny('wc')]});
  }
  return krav;
}
function visStandard(){
  const s=standard(S), stj=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  if(besoker){toast(S.navn+' har '+s+' av 3 stjerner.'); return;}
  nullstill();
  const topp=el('div',undefined,'panel standard'), noder=[topp];
  topp.append(el('h3','Du har '+stj(s)));
  if(s>=3){
    topp.append(el('p','Høyeste standard! Alle butikker kan flytte inn.'),el('p','Husk toalett på nivå 3 i nye etasjer, og ved stor grunnflate, ellers mister du en stjerne.'));
  }else{
    const krav=standardKrav(s+1), igjen=krav.filter(k=>!k.ok), sum=igjen.reduce((a,k)=>a+k.pris,0);
    topp.append(el('p','For '+stj(s+1)+' mangler du '+igjen.length+(igjen.length>1?' ting':' ting')+', til sammen ca. '+tall(sum)+' kr.'));
    for(const k of krav){
      const rad=el('div',undefined,'panel krav'+(k.ok?' ok':''));
      rad.append(el('b',(k.ok?'✅ ':'❌ ')+k.navn));
      if(!k.ok){rad.append(el('p',k.tekst),el('small',tall(k.pris)+' kr'+(k.pris>mine.penger?' (du har '+tall(mine.penger)+' kr)':''))); const b=el('button',k.knapp[0],'knapp gronn'); b.onclick=k.knapp[1]; rad.append(b);}
      noder.push(rad);
    }
    const nye=ITEMS.filter(i=>kravStandard(i)===s+1).sort((a,b)=>a.lvl-b.lvl||a.pris-b.pris);
    const p=el('div',undefined,'panel'); p.append(el('h3','Dette åpner '+stj(s+1)),el('p',nye.map(i=>i.navn+(i.lvl>nivaa(mine.poeng)?' (nivå '+i.lvl+')':'')).join(', ')+'.')); noder.push(p);
  }
  ark('Senterets standard',noder); $('ark').scrollTop=0;
}
let fane='alle', arkType='butikk';
const GRUPPER={butikk:[['alle','Alle'],...BUTIKKCAT.map(c=>[c,CATS[c]])],
  fasil:[['alle','Alle'],['wc',CATS.wc],['park','Parkering'],['avfall','Søppel'],['auto',CATS.auto],['pynt',CATS.pynt],['vei',CATS.vei],['helse',CATS.helse],['ute',CATS.ute]]};
const tekstFor=it=>it.cat==='popup'?POPUP_DAGER+' dager · +'+tall(it.inn)+' kr per salg':it.cat==='auto'?'+'+tall(it.inn)+' kr per kjøp':it.inn?'+'+tall(it.inn)+' kr per salg':it.id==='info'?'Hjelper folk å finne fram':it.id==='stell'?'For småbarnsfamilier':it.id==='bonn'?'Et stille rom':it.cat==='wc'?'Minst '+wcPerEtg(mine)+' per etasje':it.cat==='vei'?((mine.etg||1)<2?'Kjøp ny etasje først':BARE_NED.includes(it.id)?(mine.hus.some(u=>erVei(u.id)&&!BARE_NED.includes(u.id))?'Fort ned til etasjen under':'Bygg trapp eller heis opp først'):'Kobler to etasjer'):'Gjør kundene glade';
function avfallKort(){
  const niv=(mine.ute||{}).avfall||0, maks=niv>=3, lvl=maks?0:AVFALL.lvl[niv], pris=maks?0:AVFALL.pris[niv], last=!maks&&lvl>nivaa(mine.poeng), b=el('button',undefined,'flis etasje'+(last?' last':''));
  b.append(el('span','🗑️','stor'),el('b',maks?AVFALL.navn[2]:(niv?'Oppgrader til ':'')+AVFALL.navn[niv]),el('small',last?'🔒 Nivå '+lvl:maks?'⭐⭐⭐ Høyeste nivå':'Søppelanlegg nivå '+(niv+1)+' · tar '+AVFALL.kap[niv+1]+' sekker'),el('span',maks?'Ferdig':tall(pris)+' kr','pris'+(!maks&&!last&&pris>mine.penger?' dyr':'')));
  if(niv) b.append(el('i','✓ Nivå '+niv,'har'));
  b.style.setProperty('--f','#5c6b50'); b.disabled=maks||last||pris>mine.penger;
  b.onclick=()=>{mine.penger-=pris; mine.ute={...mine.ute,avfall:niv+1}; LYD.spill('bygg'); endret(); lukk(); nullstill(); visEtasje(0); [cam.x,cam.y]=iso(...snuPunkt(-2.8,S.h-1.5)); cam.z=1; toast('🗑️ '+AVFALL.navn[niv]+' står klar utenfor!');};
  return b;
}
function butikkliste(type=arkType){
  if(type!==arkType){arkType=type; fane='alle';}
  const l=nivaa(mine.poeng), std=standard(mine), faner=el('div',undefined,'faner'), nett_=el('div',undefined,'rutenett'), topp=[];
  for(const [c,navn] of GRUPPER[type]){
    const f=el('button',navn,c===fane?'pa':''); f.onclick=()=>{fane=c; butikkliste(); $('ark').scrollTop=0;}; faner.append(f);
  }
  const info=el('div',undefined,'panel standard');
  info.append(el('h3','Senterets standard '+'⭐'.repeat(std)),el('p',std<3?'For standard '+(std+1)+' trengs '+STANDARD_TEKST[std+1]+'. Da kan flere eksklusive butikker flytte inn.':'Høyeste standard. Alle butikker kan flytte inn.'));
  if(std<3){const b=el('button','Se hva som mangler','knapp gronn'); b.onclick=visStandard; info.append(b);}
  topp.push(info);
  if(type==='fasil'){
    if(fane==='alle'||fane==='park') nett_.append(...parkKort());
    if(fane==='alle'||fane==='avfall') nett_.append(avfallKort());
    const nyEtg=(fane==='alle'||fane==='vei')&&etasjeKort(); if(nyEtg) nett_.append(nyEtg);
    if(fane==='alle'||fane==='ute') for(const id in UTE) if(fane==='ute'||((mine.ute||{})[id]||0)<(UTE[id].niva?3:1)) nett_.append(uteKort(id));
  }
  const hoerer=i=>type==='butikk'?BUTIKKCAT.includes(i.cat):!BUTIKKCAT.includes(i.cat);
  const stengt=it=>it.lvl>l?'🔒 Nivå '+it.lvl:kravStandard(it)>std?'🔒 Krever standard '+'⭐'.repeat(kravStandard(it)):null;
  // det du kan bygge nå vises først
  for(const it of ITEMS.filter(i=>!UTGATT.includes(i.id)&&hoerer(i)&&(fane==='alle'||i.cat===fane)).sort((a,b)=>!!stengt(a)-!!stengt(b)||a.pris-b.pris)){
    const last=stengt(it), b=el('button',undefined,'flis'+(last?' last':'')), img=el('img'), navn=el('b',it.navn);
    b.style.setProperty('--f',it.farge); img.src=bilde(it.id); img.alt='';
    b.append(img,navn,el('small',last||tekstFor(it)),el('span',tall(it.pris)+' kr','pris'+(!last&&it.pris>mine.penger?' dyr':'')));
    const har=mine.hus.filter(u=>u.id===it.id).length; if(har) b.append(el('i','✓ Du har '+har,'har'));
    b.disabled=!!last||it.pris>mine.penger||(it.cat==='popup'&&har>0)||(it.cat==='vei'&&(mine.etg||1)<2)||(BARE_NED.includes(it.id)&&!mine.hus.some(u=>erVei(u.id)&&!BARE_NED.includes(u.id)));
    b.onclick=()=>velgPlass(it.id);
    nett_.append(b);
  }
  ark(type==='butikk'?'Butikker':'Fasiliteter',[faner,...topp,nett_]);
}
function velgPlass(id){
  lukk(); modus='plass';
  const [x,y]=rute(VW/2,VH/2), r=0;
  let f=erVei(id)?Math.min(etasje,S.etg-2):etasje;
  if(BARE_NED.includes(id)&&!harOpp(S,f)) f=[...Array(S.etg-1).keys()].find(e=>harOpp(S,e))??f;
  if(erVei(id)&&f!==etasje&&f+1!==etasje) visEtasje(f+1);
  spok={id,r,f,x:Math.max(0,Math.min(S.w-ITEM[id].b,x)),y:Math.max(0,Math.min(S.h-ITEM[id].h,y))};
  toast('Trykk der den skal stå'); plassKnapper();
}
// ved flytting teller ikke bygget selv som en hindring
function kanSta(){return kanPlassere(spok.flytt?{...S,hus:S.hus.filter(u=>u!==spok.flytt)}:S,spok.id,spok.x,spok.y,spok.r,spok.f);}
function flytt(u){
  nullstill(); modus='plass';
  if(erVei(u.id)&&etasje!==(u.f||0)) visEtasje(u.f||0);
  spok={id:u.id,x:u.x,y:u.y,r:u.r,f:u.f||0,flytt:u};
  toast('Trykk der den skal flyttes'); plassKnapper();
}
function plassKnapper(){
  if(spok.flytt) return knapper([['✕ Avbryt',nullstill],['↻ Snu',()=>{spok.r=spok.r?0:1; plassKnapper();}],
    ['✓ Flytt hit',()=>{
      const u=spok.flytt;
      if(S.hus.includes(u)){Object.assign(u,{x:spok.x,y:spok.y,r:spok.r,f:spok.f}); LYD.spill('bygg'); endret();
        toast(ITEM[u.id].cat!=='pynt'&&(erVei(u.id)?!virker(S,nett(S),u):dor(S,nett(S),u)===null)?'⚠️ Trenger en gang inntil seg':ITEM[u.id].navn+' er flyttet!');}
      nullstill();
    },'ja',!kanSta()]]);
  knapper([['✕ Avbryt',nullstill],['↻ Snu',()=>{spok.r=spok.r?0:1; plassKnapper();}],
    ['✓ Bygg',()=>{
      const it=ITEM[spok.id];
      mine.penger-=it.pris; LYD.spill('bygg'); mine.hus.push({id:spok.id,x:spok.x,y:spok.y,r:spok.r,f:spok.f,niv:1}); endret();
      const u=mine.hus[mine.hus.length-1];
      if(it.cat==='vei'){toast(virker(S,nett(S),u)?it.navn+' er klar!':'⚠️ Trenger gang inntil seg i både '+(u.f+1)+'. og '+(u.f+2)+'. etasje');}
      else if(it.cat==='popup'){u.slutt=mine.tid+POPUP_DAGER*24; endret(); toast('🎉 '+it.navn+' har åpnet! Bare i '+POPUP_DAGER+' dager.');}
      else if(erButikk(u)&&mine.hus.some(a=>a!==u&&erButikk(a))){u.apner=mine.tid+BYGGETID; endret(); toast('🚧 Byggestart! '+it.navn+' åpner om 3 dager.'+(dor(S,nett(S),u)===null?' Husk gang inntil.':''));}
      else if(it.cat!=='pynt'&&dor(S,nett(S),u)===null) toast('⚠️ Butikken trenger en gang inntil seg'); else toast(it.navn+' har åpnet!');
      if(erButikk(u)&&!u.apner){LYD.rop(it.cat==='popup'?'fanfare'+(1+(mine.fanfare=(mine.fanfare||0)+1)%3):'nybutikk'); planleggStjerne(u);}
      nullstill();
    },'ja',!kanSta()]]);
}
function gangTrykk(x,y){
  const k=key(x,y,etasje);
  if(!inne(S,x,y)||husAt(S,x,y,etasje)) return;
  if(mine.gang[k]){
    if(k===key(...inngang(S))) return toast('Inngangen kan ikke fjernes');
    delete mine.gang[k]; delete mine.sol[k]; mine.penger+=GANG_PRIS/2;
  }else{
    if(mine.penger<GANG_PRIS) return toast('Ikke nok penger');
    mine.gang[k]=1; mine.penger-=GANG_PRIS;
  }
  endret();
}
function velgHus(u){
  valgt=u; const it=ITEM[u.id], refusjon=Math.round(it.pris/2);
  const l=[['✕',nullstill],['✋ Flytt',()=>flytt(u)],['🧨 Riv (+'+kr(u.slutt?0:refusjon)+')',()=>{LYD.spill('riv'); mine.hus.splice(mine.hus.indexOf(u),1); mine.penger+=u.slutt?0:refusjon; endret(); nullstill();}]];
  if(u.feil) l.push(['🔧 Reparer '+kr(REPARER_PRIS),()=>{mine.penger-=REPARER_PRIS; reparer(u); velgHus(u);},'ja',mine.penger<REPARER_PRIS]);
  else if(!u.apner&&!u.slutt&&kanOppgr(u)&&u.niv<3){const p=oppgrPris(u);
    l.push(['⭐ Oppgrader '+kr(p),()=>{mine.penger-=p; u.niv++; LYD.spill('bygg'); endret(); velgHus(u);},'ja',mine.penger<p]);}
  if(u.id==='vinkjeller'&&!u.apner){ if(u.niv>=3) l.push(['🍾 Arrangement',()=>arrArk(u),'ja']); }
  if(u.id==='foto'&&!u.apner) l.push(['📸 Photobooth',boothArk,'ja']);
  knapper(l); toast(u.apner?'🚧 '+it.navn+' åpner om '+Math.ceil((u.apner-mine.tid)/24)+' dag(er)':it.cat==='vei'||(it.cat==='pynt'&&u.id!=='benk')||it.cat==='auto'?it.navn:it.navn+' · nivå '+u.niv+' av 3');
}
function utvid(){
  const p=tomtPris(mine);
  if(mine.w>=18) return skiltArk();
  modus='tomt';
  knapper([['✕ Avbryt',nullstill],['🪧 Navneskilt',skiltArk],['📐 Kjøp mer tomt '+kr(p),()=>{
    // Ny plass legges til høyre og bak; inngangen blir stående ved forkanten
    mine.penger-=p; mine.w+=2; mine.h+=2;
    const g={}; for(const k in mine.gang){const [f,x,y]=k.split(',').map(Number); g[key(x,y+2,f)]=1;}
    mine.gang=g; const sol={}; for(const k in mine.sol){const [f,x,y]=k.split(',').map(Number); sol[key(x,y+2,f)]=mine.sol[k];} mine.sol=sol; vaskere=[]; fiksere=[]; vakter=[]; nisser=[]; klovner=[]; losdyr=[]; passere=[]; bekjempere=[]; stjerne=null; savnet=null; stjerneVent=0; mine.hus.forEach(u=>u.y+=2); kunder=[]; endret(); nullstill(); toast('Tomten er større!');
  },'ja',mine.penger<p]]);
}
function venner(){
  const ut=[];
  if(!net){ut.push(el('p','Krever nettforbindelse til skylagringen. Prøv igjen om litt.')); return ark('Venner',ut);}
  const delknapp=el('button','📤 Del spillet med en venn','knapp gronn'); delknapp.onclick=del;
  const navn=el('input'); navn.placeholder='Kallenavn (ikke fullt navn)'; navn.maxLength=20; navn.value=mine.navn;
  const senter=el('input'); senter.placeholder='Navn på kjøpesenteret'; senter.maxLength=24; senter.value=mine.senter||'';
  const lag=el('button','Lagre navn','knapp');
  lag.onclick=async()=>{
    if(!lagreBruker(navn.value,senter.value)) return toast('Skriv begge navnene');
    await lagreSky(); toast(dirty?'Fikk ikke lagret i skyen':'Lagret'); venner();
  };
  ut.push(delknapp,el('h3','Din bruker'),navn,senter,lag);
  if(mine.minkode) ut.push(kodePanel());
  if(mine.kode){const p=el('div',undefined,'panel'); p.append(el('small','Din vennekode'),el('p',mine.kode,'kode'),el('small','Gi den til venner, så kan de besøke senteret ditt')); ut.push(p);}
  const inn=el('input'); inn.placeholder='Koden til en venn'; inn.maxLength=6; inn.autocapitalize='characters';
  const gaa=el('button','Besøk senteret','knapp bla');
  gaa.onclick=async()=>{
    const k=inn.value.trim().toUpperCase(); if(!/^[A-Z0-9]{6}$/.test(k)) return toast('Koden har 6 tegn');
    try{const v=await net.besok(k); if(!v) return toast('Fant ikke koden'); besokStart(v);}catch(e){toast('Fikk ikke hentet senteret');}
  };
  ut.push(el('h3','Besøk en venn'),inn,gaa);
  ark('Venner',ut);
}
function besokStart(v){
  lukk(); nullstill(); avbrytFest(); besoker=true; kunder=[]; vaskere=[]; fiksere=[]; vakter=[]; nisser=[]; klovner=[]; losdyr=[]; passere=[]; bekjempere=[]; stjerne=null; savnet=null; stjerneVent=0;
  S=Object.assign(newState(),v,{w:Math.min(18,+v.w||START_W),h:Math.min(20,+v.h||START_H),score:+v.score||50,gang:v.gang||{},sol:v.sol||{},hus:(v.hus||[]).filter(u=>ITEM[u.id]),etg:Math.max(1,Math.min(MAKS_ETG,+v.etg||1)),sop:0,tommer:0,park:v.park||{},vinko:+v.vinko||0,tid:+v.tid||12});
  visEtasje(0);
  $('meny').hidden=true; $('meny').style.display='none';
  knapper([['🏠 Hjem til mitt senter',()=>{besoker=false; S=mine; kunder=[]; vaskere=[]; fiksere=[]; vakter=[]; nisser=[]; klovner=[]; losdyr=[]; passere=[]; bekjempere=[]; stjerne=null; savnet=null; stjerneVent=0; visEtasje(0); $('meny').style.display=''; knapper([]); sentrer(); hud();},'ja']]);
  sentrer(); hud();
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
  const a=b.dataset.a, var_=modus===a; nullstill(); lukk();
  if(a==='bygg') butikkliste('butikk');
  else if(a==='fasil') butikkliste('fasil');
  else if(a==='venner') venner();
  else if(a==='tomt') utvid();
  else if(a==='ansatte') ansatte();
  else if(!var_){modus=a; b.classList.add('pa'); toast(a==='gang'?'Trykk på ruter for å legge eller fjerne gang':'Trykk på butikken du vil rive');
    knapper([['✓ Ferdig',nullstill,'ja']]);}
});
$('lukk').onclick=lukk;
$('snu').onclick=snuKart;
$('etg').onclick=()=>visEtasje((etasje+1)%(S.etg||1));
const visLyd=()=>$('lydknapp').querySelector('i').textContent=LYD.av?'🔇':'🔊';
$('lydknapp').onclick=()=>{LYD.veksle(); visLyd();}; visLyd();
$('stemning').onclick=()=>{
  const n=nett(S), r=dyrStraff(vurder(S,aapne(S,n),[],0,kunder.length));
  toast(r.klager.length?'💬 '+r.klager.join(' · '):'😊 Kundene har det bra!');
};

// ---------- berøring: dra for å flytte, klyp for å zoome, trykk for å velge ----------
const fingre=new Map(); let start=null, flyttet=false, klyp=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId); fingre.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingre.size===1){start=[e.clientX,e.clientY]; flyttet=false;} else flyttet=true; klyp=0;});
cv.addEventListener('pointermove',e=>{
  const f=fingre.get(e.pointerId); if(!f) return;
  const ny=[e.clientX,e.clientY]; fingre.set(e.pointerId,ny);
  if(fingre.size===1){
    if(Math.hypot(ny[0]-start[0],ny[1]-start[1])>8) flyttet=true;
    if(flyttet){cam.x-=(ny[0]-f[0])/cam.z; cam.y-=(ny[1]-f[1])/cam.z;}
  }else{const [a,b]=[...fingre.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(klyp) cam.z=Math.max(.4,Math.min(3.5,cam.z*d/klyp)); klyp=d;}
});
function slipp(e){
  if(!fingre.delete(e.pointerId)) return;
  klyp=0;
  if(e.type!=='pointerup'||flyttet||fingre.size) return;
  lukk(); if(besoker){trykkFolk(e.clientX,e.clientY); return;}
  if(trykketBarn(e.clientX,e.clientY)) return;
  if(trykkSkilt(e.clientX,e.clientY)) return;
  const prat=!spok&&!modus&&trykkFolk(e.clientX,e.clientY);
  const [x,y]=rute(e.clientX,e.clientY);
  if(spok){const [b,h]=dims(ITEM[spok.id],spok.r); if(inne(S,x,y)){spok.x=Math.min(x,S.w-b); spok.y=Math.min(y,S.h-h); plassKnapper();}}
  else if(modus==='gang') gangTrykk(x,y);
  else{const u=husAt(S,x,y,etasje); if(u) velgHus(u); else if(modus!=='riv'&&!prat) nullstill();}
}
cv.addEventListener('pointerup',slipp); cv.addEventListener('pointercancel',slipp);

// ---------- oppstart ----------
// Lerretet måles slik det faktisk vises. iPhone kan endre høyden uten å si fra (f.eks. etter tastaturet),
// og da ville bildet blitt strukket og sett ut som om man ser mer ovenfra.
function storrelse(){const d=devicePixelRatio||1; VW=cv.clientWidth||innerWidth; VH=cv.clientHeight||innerHeight; cv.width=Math.round(VW*d); cv.height=Math.round(VH*d);}
function sentrer(){const [x,y]=iso(...snuPunkt(inngang(S)[0]+.5,S.h-4)); cam={x,y,z:Math.max(.8,Math.min(1.5,VW/300))};}
mine=Object.assign(newState(),les()||{}); if(les()) mine=oppdater({...mine,v:les().v}); S=mine; visEtasje(0);
addEventListener('resize',storrelse); storrelse(); sentrer(); hud();
let sist=performance.now();
function løkke(nå){
  const dt=Math.min(.1,(nå-sist)/1000); sist=nå;
  if(cv.clientWidth!==VW||cv.clientHeight!==VH) storrelse();
  if(!document.hidden&&godkjent&&$('bruker').hidden){
    nesteKunde-=dt;
    if(nesteKunde<=0){
      const n=aapne(S,nett(S)).filter(erButikk).length;
      const flere=1+((S.ute||{}).buss?.25:0)+((S.ute||{}).tog?.4:0)+((S.ute||{}).tivoli||0)*.1+((S.ute||{}).bad||0)*.1+(parkVirker()?.3:0)+(((S.ute||{}).bensin||0)+((S.ute||{}).lading||0)+((S.ute||{}).taxi||0))*.08+(korps?.6:0);
      const trekk=flere*sesong(mine).flere;
      const t=timen();
      if(besoker||(t>=APNER&&t<STENGER-.5)){if(kunder.length<Math.min(60,n*4*trekk)) nyKunde();}
      else if(t>=9&&t<APNER&&n&&venter<10) venter++;
      // fornøyde kunder tiltrekker flere
      nesteKunde=Math.max(.5,4/Math.max(1,n))*(1.6-S.score/100)/trekk;
    }
    sjekkFest(); if(fest) festSteg(dt); else klokkeSteg(dt); visUr(); LYD.natt(!!fest||timen()>=STENGER+.5||timen()<9); const natt=erNatt()?1.5:1;
    trafikkSteg(dt); flyttKunder(dt); flyttVaskere(dt*natt); flyttFiksere(dt*natt); flyttVakter(dt); flyttNisser(dt); flyttKlovner(dt); flyttDyr(dt); lagSoppel(dt); flyttStjerne(dt); flyttSavnet(dt); klokke+=dt; uhell(dt); lonn(dt); LYD.folk(kunder.length); tegn();
  }
  requestAnimationFrame(løkke);
}
requestAnimationFrame(løkke);
setInterval(lagreSky,15000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){skrivLokalt(); lagreSky();}});
visPort(!godkjent);
$('porttips').hidden=!(/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone);
$('stjerner').onclick=visStandard;
$('ur').onclick=visSesong;
addEventListener('load',kobleSky);
if(!mine.t) setTimeout(()=>toast('Bygg en Narvesen ved gangen for å få de første kundene!'),600);
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
