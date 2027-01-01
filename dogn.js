'use strict';
// Døgnet (åpningstider, byggetid, natt), vinslippkø og parkering
let venter=0, slippInn=0, urTekst='';
const timen=(s=S)=>(s.tid??10)%24, dagen=(s=S)=>Math.floor((s.tid??10)/24)+1;
const erNatt=()=>{const t=timen(); return t>=23||t<9;};
const erApent=()=>{const t=timen(); return t>=APNER&&t<STENGER;};
const klokkeslett=t=>String(Math.floor(t)).padStart(2,'0')+':'+String(Math.floor(t%1*6))+'0';

// ---------- årstider ----------
const sesong=(s=S)=>SESONGER[Math.floor((dagen(s)-1)/SESONG_DAGER)%SESONGER.length];
const dagerIgjen=(s=S)=>SESONG_DAGER-(dagen(s)-1)%SESONG_DAGER;
const salgNaa=u=>{const se=sesong(mine), c=ITEM[u.id].cat; return Math.round(salg(u)*(1+(!se.cats||se.cats.includes(c)?se.bonus:0)));};
function visSesong(){
  const se=sesong(), i=SESONGER.indexOf(se), neste=SESONGER[(i+1)%SESONGER.length], p=el('div',undefined,'panel standard');
  p.append(el('h3',se.ikon+' '+se.navn),el('p',se.tekst),el('p','Varer '+dagerIgjen()+' dag(er) til. Så kommer '+neste.ikon+' '+neste.navn+'.'));
  ark('Årstid',[p]);
}
function emoji(x,y,tegn,px){G.save(); G.font=px+'px sans-serif'; G.textAlign='center'; G.textBaseline='alphabetic'; G.fillStyle='#000'; G.fillText(tegn,x,y); G.restore();}
function pyntTing(x,y,se,i){ // én pyntegjenstand på bakken
  const [a,b]=P(...snuPunkt(x,y)); ell(a,b,11,5,'#00000025'); emoji(a,b+1,se.pynt[i%se.pynt.length],i%3===0?28:21);
}
function pyntBak(){ // langs venstresiden, bak senteret
  const se=sesong(); for(let y=1,i=0;y<S.h;y+=2.2,i++) pyntTing(-2.6,y,se,i);
}
function pyntFram(){ // ved inngangen, og lyslenker langs bakveggene
  const se=sesong(), [ix]=inngang(S), H=S.h;
  [[-2.6,.45],[-1.5,.5],[2.4,.5],[3.5,.45]].forEach(([dx,dy],i)=>pyntTing(ix+dx,H+dy,se,i));
  const lenke=(ax,ay,bx,by)=>{const n=Math.ceil(Math.hypot(bx-ax,by-ay)*3); let forrige=null;
    for(let i=0;i<=n;i++){const k=i/n, z=34-Math.abs(Math.sin(k*n/6*Math.PI))*7, p=P(...snuPunkt(ax+(bx-ax)*k,ay+(by-ay)*k),z);
      if(forrige) strek([forrige,p],'#343a40',.8); forrige=p; sirk(p[0],p[1]+2.5,2.4,se.lys[(i+Math.floor(klokke*2))%se.lys.length]);}};
  lenke(0,0,S.w,0); lenke(0,0,0,S.h);
}
function dryss(){ // snø, blader eller konfetti over hele skjermen
  const se=sesong(); if(!se.dryss) return;
  const d=devicePixelRatio||1; ctx.save(); ctx.setTransform(d,0,0,d,0,0);
  const n=se.dryss==='sno'?70:35;
  for(let i=0;i<n;i++){
    const fart=18+(i%7)*7, x=((i*97.3+Math.sin(klokke*.8+i)*18)%VW+VW)%VW, y=(i*53.7+klokke*fart)%(VH+20)-10;
    if(se.dryss==='sno'){ctx.fillStyle='#ffffffdd'; ctx.beginPath(); ctx.arc(x,y,1.2+(i%3),0,7); ctx.fill();}
    else{ctx.save(); ctx.translate(x,y); ctx.rotate(klokke*(1+i%3)+i); ctx.fillStyle=se.farge[i%se.farge.length];
      if(se.dryss==='blad'){ctx.beginPath(); ctx.ellipse(0,0,5,2.6,0,0,7); ctx.fill();} else ctx.fillRect(-3,-2,6,4); ctx.restore();}
  }
  ctx.restore();
}
// ---------- pop-up ----------
const dagerPop=u=>Math.max(1,Math.ceil((u.slutt-(S.tid??10))/24));
function sjekkPopup(){
  for(const u of [...mine.hus]) if(u.slutt&&mine.tid>=u.slutt){mine.hus.splice(mine.hus.indexOf(u),1); toast('👋 '+ITEM[u.id].navn+' har pakket sammen. Takk for besøket!'); endret();}
}
// ---------- badeland: meldinger over høyttaleranlegget ----------
let badeTid=45, badeNr=0;
function badeRop(dt){
  if(!(mine.ute||{}).bad||!erApent()||timen()>STENGER-1) return;
  if((badeTid-=dt)>0) return;
  badeTid=90+Math.random()*60; LYD.rop(BADEMELDINGER[badeNr++%BADEMELDINGER.length]);
}
// ---------- arrangementer i vinkjelleren (krever nivå 3) ----------
const ARRANGEMENT=[
  {navn:'Blindsmaking',ikon:'🙈',pris:2000,timer:12,inn:300},
  {navn:'Produsentbesøk',ikon:'🍇',pris:3000,timer:12,inn:450},
  {navn:'Sherryaften',ikon:'🥃',pris:4000,timer:12,inn:550},
  {navn:'Winemakers dinner',ikon:'🍽️',pris:9000,timer:24,inn:650}];
function arrSteg(timer){
  for(const u of mine.hus){
    if(!u.arr||!erApent()) continue;
    const a=ARRANGEMENT[u.arr.nr], t=Math.min(timer,u.arr.igjen); u.arr.igjen-=t; mine.kasse=(mine.kasse||0)+a.inn*t;
    if(u.arr.igjen<=0){delete u.arr; toast('🍾 '+a.navn+' er over. Takk for i kveld!'); endret();}
  }
}
function arrArk(u){
  const ut=[el('p',u.arr?'Nå pågår '+ARRANGEMENT[u.arr.nr].navn+'. Neste kan settes opp når det er ferdig.':'Velg et arrangement. Det gir ekstra inntekt hver time senteret er åpent.')];
  ARRANGEMENT.forEach((a,nr)=>{
    const b=el('button',a.ikon+' '+a.navn+' · '+kr(a.pris)+' · '+a.timer/12+(a.timer>12?' dager':' dag')+' · +'+a.inn+' kr/t','knapp');
    b.disabled=!!u.arr||mine.penger<a.pris;
    b.onclick=()=>{mine.penger-=a.pris; u.arr={nr,igjen:a.timer}; LYD.spill('champagne'); endret(); lukk(); velgHus(u); toast(a.ikon+' '+a.navn+' er i gang!');};
    ut.push(b);
  });
  ark('🍷 Arrangement',ut);
}
function tegnArr(){ // vimpel over vinkjelleren mens det pågår
  for(const u of S.hus) if(u.arr&&iEtg(u,etasje)){
    const a=ARRANGEMENT[u.arr.nr], v=snuHus(u), [b,h]=dims(ITEM[v.id],v.r), [x,y]=P(v.x+b/2,v.y+h/2,78+Math.sin(klokke*3)*3);
    G.save(); G.font='800 11px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; const tekst=a.ikon+' '+a.navn, w=G.measureText(tekst).width+16;
    rekt(x-w/2,y-10,w,20,'#7a1028'); rekt(x-w/2,y+8,w,2,'#e6c068'); G.fillStyle='#fff'; G.fillText(tekst,x,y+1);
    for(let i=0;i<4;i++){const f=(klokke*.7+i*.25)%1; sirk(x-w/2+8+i*(w-16)/3+Math.sin(klokke*4+i)*3,y-12-f*16,1.5+(i%2),'#ffe9a8');}
    G.restore();
  }
}
// ---------- photobooth i fotobutikken ----------
const har=(id,niv=2)=>mine.hus.some(u=>u.id===id&&u.niv>=niv&&!u.apner);
// hver bildetype: tekst, hva som kreves, og rekvisittene (emoji, x, y, størrelse)
const BILDER=[ // hodene står i (±11,-10)
  {t:'Tidenes dummeste grimase',p:[['🤪',0,-25,13]]},
  {t:'Bestevenner for alltid',p:[['💕',0,-21,11]]},
  {t:'«Var det nå den tok bildet?»',p:[['❓',20,-24,10],['💨',-23,-6,11]]},
  {t:'Solbrillegjengen',p:[['🕶️',-11,-9,11],['🕶️',11,-9,11]]},
  {t:'Løs hund i boksen!',krav:['musti',2],p:[['🐶',0,0,18]]},
  {t:'Papegøyen ville også være med',krav:['zoo',2],p:[['🦜',-11,-22,13]]},
  {t:'Skål for Anders!',krav:['vinkjeller',2],p:[['🥂',0,-1,16],['🍾',23,-8,12]]},
  {t:'Vannmelon er en hatt nå',krav:['julian',2],p:[['🍉',-11,-20,14],['🍉',11,-20,14]]},
  {t:'Bamsen tok all plassen',krav:['bamser',2],p:[['🧸',0,-4,26]]},
  {t:'Én sokk hver, det holder',krav:['sokk',2],p:[['🧦',-11,-20,13],['🧦',11,-20,13]]},
  {t:'Glitter overalt',krav:['bedazzle',2],p:[['💎',-20,-22,10],['✨',0,-25,13],['💎',20,-18,10]]},
  {t:'Ett sekund før game over',krav:['albert',2],p:[['🎮',0,0,17],['👾',20,-24,11]]},
  {t:'Pizza i fleisen',krav:['peppes',2],p:[['🍕',-11,-9,15]]},
  {t:'Kronet til burgerkonge',krav:['bk',2],p:[['👑',-11,-19,13],['🍔',10,0,13]]},
  {t:'Bygget en kompis',krav:['lego',2],p:[['🤖',0,-4,18],['🧱',-22,-22,10]]},
];
const bildeMulig=()=>BILDER.filter(b=>!b.krav||har(...b.krav));
let forrigeBilde=null;
function lagBilde(){
  const mulig=bildeMulig().filter(b=>b!==forrigeBilde);
  // nye typer dukker oftere opp enn grunnbildene
  const lodd=mulig.flatMap(b=>b.krav?[b,b,b]:[b]), bilde=forrigeBilde=velg(lodd);
  const c=document.createElement('canvas'); c.width=600; c.height=520; c.className='foto';
  const forrige=G, folk=utenFolk; G=c.getContext('2d'); utenFolk=false;
  G.fillStyle='#ffffff'; G.fillRect(0,0,600,520);
  G.fillStyle=velg(['#ffd6e7','#d0ebff','#fff3bf','#d3f9d8','#e5dbff']); G.fillRect(30,30,540,390);
  G.save(); G.beginPath(); G.rect(30,30,540,390); G.clip(); G.translate(300,370); G.scale(9,9);
  for(const x of [-11,11]){G.save(); G.translate(x,9); G.rotate((x<0?1:-1)*(Math.random()*.16)); person(0,0,velg(REGNBUE),0,Math.random()*12|0); G.restore();}
  for(const [e,x,y,s] of bilde.p) emoji(x,y+(Math.random()*3-1.5),e,s);
  if(sesong().id==='jul') emoji(20,-3,'🎄',9);
  G.restore();
  G.fillStyle='#212529'; G.font='italic 700 30px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillText(bilde.t,300,455,560);
  G.fillStyle='#868e96'; G.font='600 18px sans-serif'; G.fillText((mine.senter||'Kjøpesenteret')+' · Dag '+dagen(),300,495,560);
  G=forrige; utenFolk=folk; return c;
}
function boothArk(){
  const c=lagBilde(), n=bildeMulig().length, ny=el('button','📸 Ta et nytt bilde','knapp bla');
  ny.onclick=boothArk; LYD.spill('print');
  const luke=el('div',undefined,'luke'); luke.append(c);
  ark('📸 Photobooth',[luke,ny,el('p',n+' av '+BILDER.length+' bildetyper. Oppgrader butikkene til nivå 2 for flere.')]);
}
// ---------- navneskiltet foran inngangen ----------
const SKILT=[
  {navn:'Vanlig',ikon:'🪧',pris:0,lvl:1},
  {navn:'Gull',ikon:'🥇',pris:15000,lvl:3},
  {navn:'Diamant',ikon:'💎',pris:40000,lvl:6},
  {navn:'Blinkende',ikon:'🌟',pris:90000,lvl:9}];
let skiltFlate=null;
function tegnSkilt(){
  skiltFlate=null;
  const navn=String(S.senter||'').slice(0,24); if(etasje||!navn) return;
  const niv=S.skilt||0, [dx,dy]=inngang(S), fot=a=>P(...snuPunkt(dx+a,dy+1.5));
  const [mx,my]=fot(.5), H=26; let y;
  G.save(); G.font='900 '+(niv?15:14)+'px ui-rounded,-apple-system,system-ui,sans-serif'; G.textAlign='center'; G.textBaseline='middle';
  const W=Math.max(90,G.measureText(navn).width+34), x=mx-W/2;
  y=my-60-W/4;                                                                    // høyt nok til at begge stolpene synes
  skiltFlate={x,y:y-10,w:W,h:H+20};
  const [ax,ay]=fot(0), [bx,by]=fot(1), helning=(by-ay)/(bx-ax);                 // bakken skrår som i resten av kartet
  for(const px of [x+9,x+W-9]){const py=my+(px-mx)*helning; strek([[px,py],[px,y+H-2]],niv?'#b8860b':'#495057',4); ell(px,py,6,3,'#343a40');}
  const boks_=(a,b,c,d,r)=>{G.beginPath(); G.roundRect?G.roundRect(a,b,c,d,r):G.rect(a,b,c,d);};
  const farger=[['#2b3a55','#1f2a37','#ffffff','#ffd166'],['#ffe9a3','#c9961a','#4a3200','#fff6c8'],['#f4fdff','#9fd8ef','#0b4668','#ffffff'],['#4a1486','#1d0b3f','#ffffff','#ff2bd6']][niv];
  if(niv===3){G.shadowColor=['#ff2bd6','#22e6ff','#ffd23f'][Math.floor(klokke*3)%3]; G.shadowBlur=22;}
  const g=G.createLinearGradient(0,y,0,y+H); g.addColorStop(0,farger[0]); g.addColorStop(1,farger[1]);
  G.fillStyle=g; boks_(x,y,W,H,8); G.fill(); G.shadowBlur=0; G.lineWidth=2.5; G.strokeStyle=farger[3]; G.stroke();
  G.fillStyle=farger[2]; G.fillText(navn,mx,y+H/2+1);
  if(niv===1){ // gullkuler og krone
    for(const a of [x+7,x+W-7]) sirk(a,y+H/2,3,'#fff3b0');
    poly([[mx-13,y-1],[mx-15,y-13],[mx-6,y-6],[mx,y-16],[mx+6,y-6],[mx+15,y-13],[mx+13,y-1]],'#ffd43b','#8a5a00',1);
  }else if(niv===2){ // diamanter og glimt
    diamant(mx,y-7,9,'#66d9e8'); for(const a of [x+2,x+W-2]) diamant(a,y+2,6,'#a5d8ff');
    for(let i=0;i<4;i++) if(Math.sin(klokke*3+i*1.7)>.4) glimt(x+W*(.12+.25*i),y+(i%2?H+2:-3),5);
  }else if(niv===3){ // løpende lyspærer og stjerner
    const n=Math.floor(W/9), F=['#fff3a0','#ff2bd6','#22e6ff'], t=Math.floor(klokke*6);
    for(let i=0;i<=n;i++) for(const [yy,r] of [[y,0],[y+H,1]]) sirk(x+4+i*(W-8)/n,yy,2.2,F[(i+t+r)%3]);
    for(const [a,d] of [[mx-18,0],[mx,1],[mx+18,2]]) emoji(a,y-6-Math.abs(Math.sin(klokke*4+d))*4,'⭐',d===1?13:10);
  }
  G.restore();
}
function trykkSkilt(sx,sy){
  if(besoker||spok||modus||!skiltFlate) return false;
  const x=(sx-VW/2)/cam.z+cam.x, y=(sy-VH/2)/cam.z+cam.y, f=skiltFlate;
  if(x<f.x||y<f.y||x>f.x+f.w||y>f.y+f.h) return false;
  skiltArk(); return true;
}
function skiltArk(){
  const naa=mine.skilt||0, l=nivaa(mine.poeng);
  const ut=[el('p','Skiltet viser «'+(mine.senter||'')+'» foran inngangen. Navnet endrer du under Venner.')];
  SKILT.forEach((s,i)=>{
    const b=el('button',s.ikon+' '+s.navn+' · '+(i<=naa?(i===naa?'✅ i bruk':'eid'):l<s.lvl?'🔒 nivå '+s.lvl:kr(s.pris)),'knapp'+(i===naa+1?' bla':''));
    b.disabled=i!==naa+1||l<s.lvl||mine.penger<s.pris;
    b.onclick=()=>{mine.penger-=s.pris; mine.skilt=i; LYD.spill('bygg'); endret(); lukk(); toast(s.ikon+' Nytt skilt: '+s.navn+'!');};
    ut.push(b);
  });
  ark('🪧 Skilt',ut);
}
// ---------- skolekorpset: leies inn, marsjerer i gangene så lenge musikken varer ----------
const KORPS={pris:2500,lvl:2,tid:50,medlemmer:7};
let korps=null;
function leiKorps(){
  if(korps||mine.penger<KORPS.pris) return;
  mine.penger-=KORPS.pris; const [x,y]=inngang(mine);
  korps={igjen:KORPS.tid,x,y,f:0,sti:[],fase:0,spor:[[x,y]]};
  LYD.foran('korps'); endret(); toast('🎺 Skolekorpset marsjerer inn!');
}
function flyttKorps(dt){
  if(!korps) return;
  if((korps.igjen-=dt)<=0){korps=null; toast('👏 Korpset takker for seg. Applaus!'); return;}
  const n=nett(S);
  if(!korps.sti.length){ // velg den fjerneste av noen tilfeldige ruter, så korpset får gått langt
    const alle=Object.keys(n.dist).filter(k=>k.startsWith('0,')), avst=k=>{const [,x,y]=k.split(',').map(Number); return Math.abs(x-korps.x)+Math.abs(y-korps.y);};
    const mal=[0,1,2,3].map(()=>velg(alle)).filter(Boolean).sort((a,b)=>avst(b)-avst(a))[0];
    if(mal) korps.sti=ruteTil(korps,n,mal)||[];
  }
  if(korps.sti.length) gaaSti(korps,dt,1.15,n);
  korps.fase+=dt*9;
  const s=korps.spor, [a,b]=s[0];
  if(Math.hypot(korps.x-a,korps.y-b)>.08){s.unshift([korps.x,korps.y]); if(s.length>90) s.pop();}
}
function korpsFolk(){ // medlemmene går etter hverandre i sporet til tamburmajoren
  if(!korps) return [];
  const ut=[{x:korps.x+.5,y:korps.y+.5,nr:0,fase:korps.fase}]; let bak=.5, l=0, forrige=[korps.x,korps.y];
  for(const p of korps.spor){
    l+=Math.hypot(p[0]-forrige[0],p[1]-forrige[1]); forrige=p;
    while(l>=bak&&ut.length<KORPS.medlemmer){ut.push({x:p[0]+.5,y:p[1]+.5,nr:ut.length,fase:korps.fase+ut.length*1.6}); bak+=.5;}
  }
  return ut;
}
function korpsist(x,y,fase,nr){
  const gull='#ffd43b';
  person(x,y,nr===0?'#1d3557':'#c1121f',fase,4);
  rekt(x-4,y-29,8,6,nr===0?'#f8f9fa':'#1d3557'); rekt(x-5,y-23.5,10,1.6,'#212529'); sirk(x,y-30,1.8,gull);        // lue med dusk
  strek([[x-3,y-14],[x+3,y-8]],gull,1.3);
  if(nr===0){const s=Math.sin(fase*.8)*4; strek([[x+7,y-8],[x+9+s,y-30]],'#adb5bd',1.6); sirk(x+9+s,y-31,2.6,gull);}
  else if(nr===1){const v=Math.sin(fase*.7)*2; strek([[x+7,y-4],[x+7,y-34]],'#6f4e37',1.4); poly([[x+7,y-34],[x+22,y-32+v],[x+22,y-23+v],[x+7,y-25]],'#e03131'); rekt(x+11,y-32,3,8,'#ffffff'); rekt(x+8,y-29.5,13,3,'#ffffff'); rekt(x+12,y-32,1.4,8,'#1d3557'); rekt(x+8,y-28.6,13,1.3,'#1d3557');}
  else if(nr%3===2){strek([[x+2,y-17],[x+13,y-18]],gull,2.4); ell(x+14,y-18,2,3.5,'#e6b800'); strek([[x+6,y-17],[x+6,y-20]],gull,1.2);}   // trompet
  else if(nr%3===0){ell(x+7,y-9,6,5,'#f8f9fa'); rekt(x+1,y-9,12,6,'#c1121f'); ell(x+7,y-9,6,2.6,'#f1f3f5'); const s=Math.sin(fase*2)*3; strek([[x+1,y-16],[x+6,y-10+s]],'#6f4e37',1); strek([[x+13,y-16],[x+8,y-10-s]],'#6f4e37',1);}   // tromme
  else{strek([[x+3,y-8],[x+9,y-14],[x+8,y-24]],'#e6b800',3.5); ell(x+8,y-27,6,4,gull); ell(x+8,y-27,3,2,'#8a5a00');}   // tuba
  if(nr%2===0){const f=(klokke*.9+nr*.3)%1; G.save(); G.globalAlpha=1-f; emoji(x+9+Math.sin(klokke*4+nr)*4,y-30-f*22,nr%4?'🎵':'🎶',9); G.restore();}
}
// ---------- nyttårsfeiringen: skjer én eneste gang for hver spiller ----------
const FEST={ned:10,slutt:45,frist:Date.UTC(2027,0,8)};
let fest=null;
const midnatt=()=>!!fest&&fest.t>=FEST.ned;
function sjekkFest(){ // vises ved første pålogging etter nyttår
  if(fest||besoker||mine.nyttar||Date.now()>FEST.frist) return;
  const knapp=el('button','🎆 Start nyttårsfeiringen','knapp gronn');
  knapp.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(110px + env(safe-area-inset-bottom));z-index:40;width:auto;white-space:nowrap;padding:16px 24px;font-size:18px';
  fest={t:-1,smell:0,knapp}; knapp.onclick=()=>{fest.t=0; seInngang(); knapp.remove(); mine.nyttar=1; endret(); toast('🥂 Hele senteret teller ned!');};
  document.body.append(knapp); seInngang();
}
function seInngang(){const [ix]=inngang(S); cam.z=1.25; [cam.x,cam.y]=iso(...snuPunkt(ix+.5,S.h-1));}
function avbrytFest(){if(fest){fest.knapp.remove(); fest=null; urTekst='';}}
function festSteg(dt){
  if(!fest||fest.t<0) return;
  const for_=fest.t; fest.t+=dt;
  if(for_<FEST.ned&&fest.t>=FEST.ned){LYD.foran('fanfare1'); toast('🎉 Godt nytt år!');}
  if(fest.t>FEST.ned&&(fest.smell-=dt)<=0){fest.smell=.35+Math.random()*.6; LYD.smell();}
  if(fest.t>=FEST.slutt){avbrytFest(); toast(mine.hus.some(u=>u.id==='trening')?'🎆 Godt nytt år!':'🏋️ Nyttårsforsett! Kundene vil ha treningssenter. Bygg det under Fasilitet.');}
}
function festFolk(){ // folkemengden foran inngangen, med stjerneskudd
  if(!fest||etasje) return;
  const [ix]=inngang(S), H=S.h, ja=midnatt();
  for(let i=0;i<22;i++){
    const dx=-3.6+(i%11)*.78+(i>10?.35:0), dy=.35+(i>10?.6:0)+(i%3)*.08;
    const [x,y]=P(...snuPunkt(ix+dx,H+dy)), hopp=ja?Math.abs(Math.sin(klokke*5+i))*5:0;
    ell(x,y,6,2.5,'#00000030'); person(x,y-hopp,'hsl('+(i*67)+' 70% 55%)',0,i*3+2);
    if(i%3===0){strek([[x+5,y-hopp-9],[x+9,y-hopp-22]],'#ced4da',1); for(let k=0;k<6;k++){const a=klokke*9+k*1.05+i, r=3+(k%3)*2.5; sirk(x+9+Math.cos(a)*r,y-hopp-23+Math.sin(a)*r,1,k%2?'#fff3bf':'#ffd43b');}}
    else if(ja&&i%3===1) emoji(x+8,y-hopp-18,'🥂',10);
  }
}
const slump=n=>{const v=Math.sin(n*127.1)*43758.5453; return v-Math.floor(v);};   // samme tall hver gang, så raketten holder banen
function festTegn(){ // raketter og tekst over hele skjermen
  if(!fest) return;
  const d=devicePixelRatio||1; ctx.save(); ctx.setTransform(d,0,0,d,0,0);
  const t=fest.t, F=['#ff6b6b','#ffd43b','#69db7c','#4dabf7','#e599f7','#ff922b','#ffffff'];
  if(t>FEST.ned){
    for(let n=0,start=FEST.ned;start<t&&start<FEST.slutt-2.5;n++,start+=.28){
      const a=t-start; if(a>2.6) continue;
      const x=VW*(.08+.84*slump(n+1)), topp=VH*(.12+.38*slump(n+2)), f=F[n%7];
      if(a<.7){const k=a/.7, y=VH-(VH-topp)*(1-(1-k)*(1-k)); ctx.strokeStyle='#ffe8a3cc'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(x,y+26); ctx.lineTo(x,y); ctx.stroke(); ctx.fillStyle=f; ctx.beginPath(); ctx.arc(x,y,3,0,7); ctx.fill(); continue;}
      const e=(a-.7)/1.9, r=(60+70*slump(n+3))*(1-Math.pow(1-e,3)), fall=e*e*45;
      ctx.globalAlpha=Math.max(0,1-e*e);
      for(let k=0;k<30;k++){const v=k/30*6.283, s=k%2?1:.62, px=x+Math.cos(v)*r*s, py=topp+Math.sin(v)*r*s+fall;
        ctx.strokeStyle=k%5?f:'#ffffff'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x+(px-x)*.75,topp+(py-topp)*.75); ctx.lineTo(px,py); ctx.stroke();
        ctx.fillStyle=ctx.strokeStyle; ctx.beginPath(); ctx.arc(px,py,2.2,0,7); ctx.fill();}
      ctx.globalAlpha=1;
    }
  }
  const skriv=(s,y,px,farge)=>{ctx.font='900 '+px+'px ui-rounded,-apple-system,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.lineWidth=px/6; ctx.strokeStyle='#1a1446'; ctx.strokeText(s,VW/2,y); ctx.fillStyle=farge; ctx.fillText(s,VW/2,y);};
  if(t>=0&&t<FEST.ned){const igjen=Math.ceil(FEST.ned-t), s=1+.35*((t%1)<.25?1-(t%1)*4:0); skriv(String(igjen),VH*.36,Math.round(120*s),'#ffd43b');}
  else if(t>=FEST.ned){skriv('Godt nytt år!',VH*.3,Math.min(46,VW/8.5),'#ffd43b'); skriv('2027',VH*.3+58,54,'#ffffff');}
  else skriv('Nyttårsaften på senteret',VH*.3,Math.min(27,VW/14),'#ffffff');
  ctx.restore();
}
// ---------- tankebobler: trykk på folk ----------
let boble=null;
const velg=l=>l[Math.random()*l.length|0];
const SESONGPRAT={jul:['Jeg mangler julegave til svigermor …','Lukter det pepperkaker her?'],vinter:['Brr! Godt å være inne.','Jeg trenger varmere sokker.'],paske:['Hvor har påskeharen gjemt egget?','Kvikk Lunsj og appelsin!'],
  vaar:['Endelig vår!','Jeg må ha blomster til balkongen.'],mai:['Gratulerer med dagen!','Dette blir min fjerde is i dag.'],sommer:['Det er så varmt! Is, takk.','Jeg burde vært på stranda.'],halloween:['BØ!','Knask eller knep?'],black:['70 % rabatt?! Unna vei!','Jeg trengte egentlig ikke en tredje TV.']};
function tankeKunde(k){
  if(!k.alarm&&!k.tyv&&!mine.hus.some(u=>u.id==='trening')&&Math.random()<.35) return velg(['Dere må få et treningssenter her!','Nyttårsforsett: trene mer. Men hvor?','Har dere ikke treningssenter?','Januar og ingen steder å løpe …']);
  if(k.alarm) return velg(['Du tar meg aldri!','Jeg bare låner den …','Oi. Er det vakter her?']);
  if(k.tyv) return velg(['*plystrer uskyldig*','Ingen ser meg vel?']);
  if(k.savn) return k.savn;
  const r=vurder(S,aapne(S,nett(S)),k.besokt||[],k.gatt||0,kunder.length);
  if(r.klager.length&&Math.random()<.55) return velg(r.klager);
  const u=k.inne||k.stopp[k.i];
  if(u&&Math.random()<.55){const navn=ITEM[u.id].navn; return k.inne?velg(['Jeg elsker '+navn+'!','Hva koster denne, mon tro?','Bare titte litt …']):'Nå skal jeg til '+navn+'.';}
  if(Math.random()<.5) return velg(SESONGPRAT[sesong().id]);
  return r.score>70?velg(['For et fint senter!','Her blir jeg lenge.','Jeg skal si det til alle vennene mine.']):velg(['Det kunne vært finere her.','Hmm. Helt greit, da.']);
}
const PERSONALPRAT=[[()=>vaskere,['Hvem sølte brus igjen?','Nyvasket gulv, ikke løp!','Pip. Gulvet er 97 % rent.']],[()=>fiksere,['Gi meg to minutter og en skiftenøkkel.','Den rulletrappen og jeg har en historie.']],
  [()=>vakter,['Jeg følger med.','Alt rolig i sektor kaffe.']],[()=>nisser,['Ho ho ho!','Har du vært snill i år?']],[()=>klovner,['Vil du ha en ballong?','Hvorfor gikk tomaten over veien?']],
  [()=>passere,['Har du sett en katt her?','Pus, pus, pus …']],[()=>bekjempere,['Rottene har ingen sjanse.','Jeg hører deg, lille venn.']]];
const PARKPRAT={taxi:['Til sentrum, takk!','Er du ledig?','Taksameteret går …'],bensin:['Fylt opp!','En pølse i lompe, takk.','Hva koster litern nå?'],lading:['18 minutter igjen.','82 %. Nesten!','Rekker akkurat en kaffe.'],tivoli:['En tur til! EN TUR TIL!','Jeg tror jeg spiste for mye sukkerspinn.','Se, der er huset mitt!','Jeg er ikke redd. Bare litt.'],bad:['Vannet er deilig!','Jeg tar den bratteste sklia.','Har noen sett solkremen?','Plask!']};
function trykkFolk(sx,sy){
  if(spok||modus) return false;
  const px=(sx-VW/2)/cam.z+cam.x, py=(sy-VH/2)/cam.z+cam.y, maks=Math.max(20,30/cam.z);
  const alle=[];
  for(const k of kunder) if(k.pos&&klokke-k.tegnet<.3) alle.push({pos:()=>k.pos,tekst:()=>tankeKunde(k),lever:()=>kunder.includes(k)});
  const staar=v=>()=>P(...snuPunkt(v.x+.5,v.y+.5));
  for(const [liste,replikker] of PERSONALPRAT) for(const v of liste()) if(!v.ri&&v.f===etasje) alle.push({pos:staar(v),tekst:()=>velg(replikker),lever:()=>liste().includes(v)});
  if(stjerne&&!stjerne.ri&&stjerne.f===etasje) alle.push({pos:staar(stjerne),tekst:()=>stjerne&&stjerne.navn+': '+velg(['Ingen bilder, takk!','Kult senter dette.','Vil du ha autografen min?']),lever:()=>!!stjerne});
  let best=null, d=maks;
  for(const a of alle){const [x,y]=a.pos(), l=Math.hypot(x-px,y-12-py); if(l<d){d=l; best=a;}}
  if(!best&&!etasje){ // gjestene i parkene
    const [x,y]=rute(sx,sy);
    for(const id of ['tivoli','bad','bensin','lading','taxi']) if((S.ute||{})[id]){const [ux,uy,b,h]=uteRute(S,id); if(x>=ux-1&&y>=uy-1&&x<ux+b&&y<uy+h){const p=[px,py+10]; best={pos:()=>p,tekst:()=>velg(PARKPRAT[id]),lever:()=>true};}}
  }
  if(!best) return false;
  boble={...best,ord:best.tekst(),til:klokke+4}; return true;
}
function tegnBoble(){
  if(!boble) return;
  if(klokke>boble.til||!boble.lever()){boble=null; return;}
  const [x,y]=boble.pos(), s=1/Math.max(.8,cam.z);
  G.save(); G.translate(x,y-30); G.scale(s,s); G.font='700 13px sans-serif'; G.textAlign='center'; G.textBaseline='middle';
  const linjer=[]; let l='';
  for(const o of boble.ord.split(' ')){const n=l?l+' '+o:o; if(G.measureText(n).width>170&&l){linjer.push(l); l=o;} else l=n;}
  linjer.push(l);
  const w=Math.max(...linjer.map(t=>G.measureText(t).width))+20, h=linjer.length*16+12;
  G.fillStyle='#ffffff'; G.strokeStyle='#1f2a44'; G.lineWidth=1.5;
  G.beginPath(); G.roundRect?G.roundRect(-w/2,-h-8,w,h,11):G.rect(-w/2,-h-8,w,h); G.fill(); G.stroke();
  poly([[-6,-9],[0,0],[6,-9]],'#ffffff'); strek([[-6,-8],[0,0],[6,-8]],'#1f2a44',1.5);
  G.fillStyle='#1f2a44'; linjer.forEach((t,i)=>G.fillText(t,0,-h-8+14+i*16)); G.restore();
}
function ferdigBygget(u){
  delete u.apner; endret();
  toast('🎀 '+ITEM[u.id].navn+' har åpnet!'); LYD.rop('nybutikk'); planleggStjerne(u);
}
function stengesenteret(){
  for(const k of kunder) if(!k.alarm){k.stopp=k.stopp.slice(0,k.i); k.framme=false; k.handlet=false; k.inne=null; k.vent=0; if(!k.ri) k.sti=[];}
  stjerne=null; stjerneVent=0; venter=0; slippInn=0;
  if(savnet) gjenforent();
  // vinslipp: annenhver kveld legger folk seg i kø utenfor
  if(aapne(mine,nett(mine)).some(u=>u.id==='vinkjeller')&&dagen(mine)-(mine.slipp||0)>=2){
    mine.slipp=dagen(mine); mine.vinko=6; toast('🍷 Nytt vinslipp i morgen! Folk legger seg i kø foran vinkjelleren.');
  }else toast('🌙 Senteret stenger. Nå tar personalet nattskiftet.');
}
function slippInnVinko(){
  const u=aapne(S,nett(S)).find(u=>u.id==='vinkjeller'), n=mine.vinko||0;
  mine.vinko=0; if(!u||!n) return;
  for(let i=0;i<n;i++){nyKunde(); const k=kunder[kunder.length-1]; if(k){k.stopp=[u]; k.tyv=null; k.farge='hsl('+(i*57)+' 40% 35%)'; k.vin=true; k.x=inngang(S)[0]; k.vent=i*.6;}}
  toast('🍷 Vinslippet er i gang hos Anders!');
}
function klokkeSteg(dt){
  if(besoker) return;
  const for_=timen(mine), dagFor=dagen(mine);
  mine.tid=(mine.tid??10)+dt/(erNatt()?NATT_SEK:TIME_SEK);
  const nå=timen(mine), passert=t=>for_<t&&nå>=t&&dagen(mine)===dagFor;
  for(const u of mine.hus) if(u.apner&&mine.tid>=u.apner) ferdigBygget(u);
  sjekkPopup();
  badeRop(dt); arrSteg(dt/TIME_SEK); flyttKorps(dt);
  if(passert(APNER)){slippInn=venter; venter=0; const se=sesong(mine); toast(se.id!==mine.sesongSett?se.ikon+' Ny årstid: '+se.navn+'!':'☀️ Senteret åpner! Dag '+dagen(mine)); mine.sesongSett=se.id; slippInnVinko(); endret();}
  if(erApent()){ // stasjonene tjener penger hver time senteret er åpent
    for(const id in UTE_TIME) mine.kasse=(mine.kasse||0)+((mine.ute||{})[id]||0)*UTE_TIME[id]*dt/TIME_SEK;
    if(mine.kasse>=10){const hele=Math.floor(mine.kasse); mine.penger+=hele; mine.kasse-=hele; hud();}
  }
  if(passert(STENGER-.4)&&dagen(mine)%2===1) LYD.rop(STENGEMELDINGER[Math.floor(dagen(mine)/2)%STENGEMELDINGER.length]);   // bare annenhver dag
  if(passert(STENGER)){stengesenteret(); endret();}
  if(passert(STENGER+.8)){kunder=[];}
  if(slippInn>0&&Math.random()<dt*3){nyKunde(); slippInn--;}
}
function visUr(){
  if(fest){const tekst='🌙 '+(midnatt()?'00:00 · 1. januar':'23:59 · Nyttårsaften'); if(tekst!==urTekst){urTekst=tekst; document.getElementById('ur').textContent=tekst;} return;}
  const t=timen(), tekst=(erNatt()?'🌙':t<APNER?'🌅':t<STENGER?'☀️':'🌆')+' '+klokkeslett(t)+' · Dag '+dagen()+' · '+(erApent()?'Åpent':t>=9&&t<APNER?'Åpner 10':'Stengt')+' · '+sesong().ikon+' '+sesong().navn;
  if(tekst!==urTekst){urTekst=tekst; document.getElementById('ur').textContent=tekst;}
}
// mørket legges over hele bildet om kvelden og natten
function morke(){
  const t=timen(), a=fest?.58:t>=22.5||t<7?.45:t<9?.45*(9-t)/2:t>21?.45*(t-21)/1.5:0;
  if(a<=0) return;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='rgba(14,20,70,'+a+')'; ctx.fillRect(0,0,cv.width,cv.height); ctx.restore();
  // lys ved inngangen og i butikkene som har vaktlys
  const lys=(x,y,r)=>{const g=G.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba(255,214,120,'+a+')'); g.addColorStop(1,'rgba(255,214,120,0)'); G.fillStyle=g; G.beginPath(); G.arc(x,y,r,0,7); G.fill();};
  if(!etasje){const [ix,iy]=inngang(S); for(const d of [-.4,1.4]) lys(...P(...snuPunkt(ix+d,iy+1),22),34);}
  for(const u of S.hus) if(iEtg(u,etasje)&&!u.apner&&ITEM[u.id].cat!=='pynt'){const v=snuHus(u), [b,h]=dims(ITEM[v.id],v.r); lys(...P(v.x+b/2,v.y+h/2,30),22);}
}
// morgenkøen står utenfor; sovekøen ligger bare inne i senteret, foran vinkjelleren
function koUtenfor(){
  if(etasje||besoker) return;
  const [ix]=inngang(S), H=S.h;
  for(let i=0;i<Math.min(10,venter);i++) person(...P(...snuPunkt(ix-.3-i*.42,H+.22+(i%2)*.1)),'hsl('+(i*83)+' 60% 45%)',0,i*3+1);
}
// plassene i køen: gangrutene fra døren til vinkjelleren og bortover
function vinkoPlasser(n){
  const antall=S.vinko||0, u=antall&&S.hus.find(u=>u.id==='vinkjeller'&&(u.f||0)===etasje&&!u.apner);
  if(!u) return [];
  const d=dor(S,n,u); if(d===null) return [];
  const [f,sx,sy]=d.split(',').map(Number), [b,h]=dims(ITEM[u.id],u.r);
  const q=[[sx,sy,null]], sett=new Set([d]);
  for(let i=0;i<q.length&&q.length<antall;i++){
    const [x,y]=q[i];
    for(const [a,c] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
      const k=key(a,c,f); if(S.gang[k]&&!sett.has(k)&&q.length<antall){sett.add(k); q.push([a,c,[x,y]]);}
    }
  }
  const perRute=Math.ceil(antall/q.length);
  return [...Array(Math.min(antall,q.length*2))].map((_,i)=>{
    const [x,y,fra]=q[Math.floor(i/perRute)]||q[q.length-1];
    // hodet mot døren: mot forrige rute, ellers langs butikkveggen
    let dx=fra?fra[0]-x:(y<u.y||y>=u.y+h?1:0), dy=fra?fra[1]-y:(dx?0:1);
    const side=perRute>1?(i%2?.24:-.24):0;
    return {x:x+.5-dy*side, y:y+.5+dx*side, dx, dy, i};
  });
}

// ---------- parkering ----------
const park=(s=S)=>({vei:0,etg:0,niv:1,vask:0,...s.park});
const parkVirker=(s=S)=>park(s).vei&&park(s).etg>0;
const parkPlasser=(s=S)=>park(s).etg*PARK.plasser;
const bilerNa=()=>kunder.filter(k=>k.bil).length;
function bilKunde(k){ // kommer kunden med bil, og hvor lang tid tar det å parkere?
  const u=mine.ute||{};
  k.bil=Math.random()<(u.tog&&u.buss?.3:u.tog?.35:u.buss?.45:.6);
  if(!k.bil) return;
  k.ventP=parkVirker(mine)?[8,4,1.5][park(mine).niv-1]+(bilerNa()>parkPlasser(mine)?15:0):14;
  k.ventP*=.7+Math.random()*.6;
  if(parkVirker(mine)&&park(mine).vask&&Math.random()<.2) mine.penger+=PARK.vask[park(mine).vask-1].inn;
}
function parkStraff(r,k){
  if(!k.bil) return;
  if(k.ventP>9&&nivaa(mine.poeng)>=3){r.score=Math.max(1,r.score-(parkVirker(mine)?10:6)); r.klager.unshift(parkVirker(mine)?'Det tok så lang tid å parkere':'Det er ingen steder å parkere');}
  else if(k.ventP<3) r.score=Math.min(100,r.score+3);
}
function parkKort(){
  const p=park(mine), l=nivaa(mine.poeng), ut=[];
  const kort=(ikon,navn,tekst,pris,lvl,ferdig,kjop)=>{
    const last=!ferdig&&lvl>l, b=el('button',undefined,'flis etasje'+(last?' last':''));
    b.append(el('span',ikon,'stor'),el('b',navn),el('small',last?'🔒 Nivå '+lvl:tekst),el('span',ferdig?'Ferdig':tall(pris)+' kr','pris'+(!ferdig&&!last&&pris>mine.penger?' dyr':'')));
    b.style.setProperty('--f','#1864ab'); b.disabled=ferdig||last||pris>mine.penger;
    b.onclick=()=>{mine.penger-=pris; const ny=park(mine); kjop(ny); mine.park=ny; LYD.spill('bygg'); endret(); lukk(); nullstill(); visEtasje(0); [cam.x,cam.y]=iso(...snuPunkt(S.w+4,S.h-8)); cam.z=.8; toast('🅿️ '+navn+' er klart!'+(parkVirker(mine)?'':ny.vei?' Bygg selve parkeringshuset også.':' Husk vei til parkeringen.'));};
    ut.push(b);
  };
  kort('🛣️','Vei til parkering',p.vei?'✅ Bygget':'Må til for at bilene kommer fram',PARK.vei.pris,PARK.vei.lvl,!!p.vei,n=>n.vei=1);
  const e=PARK.etg[p.etg];
  kort('🅿️',p.etg?'Parkeringshus: '+(e?(p.etg+1)+'. etasje':p.etg+' etasjer'):'Parkeringshus',e?PARK.plasser+' plasser til':'✅ '+parkPlasser(mine)+' plasser',e?e.pris:0,e?e.lvl:0,!e,n=>n.etg++);
  const s=PARK.system[p.niv-1];
  if(p.etg) kort('🚧',s?s.navn:'Helautomatisk parkering',s?'Raskere parkering':'✅ Høyeste nivå',s?s.pris:0,s?s.lvl:0,!s,n=>n.niv++);
  const v=PARK.vask[p.vask], naa=PARK.vask[p.vask-1];
  if(p.etg) kort(['🧽','💦','✨'][Math.min(2,p.vask)],v?'Bilvask: '+v.navn:'Bilvask: '+naa.navn,v?'Nivå '+(p.vask+1)+' av 3 · '+v.inn+' kr per vask':'✅ Høyeste nivå · '+naa.inn+' kr per vask',v?v.pris:0,v?v.lvl:0,!v,n=>n.vask++);
  return ut;
}
const parkRekt=(s=S)=>[s.w+2.3,s.h-11.5,3.6,4.2];
const vaskRekt=(s=S)=>[s.w+2.3,s.h-7,3.4,1.9];
// Biler tegnes som ekte 3D-former: karosseri, førerhus med vinduer, hjul og lys.
// (x,y) og retning (dx,dy) er i verdenskoordinater, z er høyden over bakken i piksler.
const BILFARGER=['#e03131','#1c7ed6','#f59f00','#2f9e44','#f1f3f5','#343a40','#9c36b5','#12b5a5','#adb5bd','#c2255c'];
const BILTYPER=[ // karosseri og førerhus sett fra siden: [framover (ruter), høyde]
  {k:[[-.48,4],[.48,4],[.5,9],[.44,12],[.2,13],[-.4,13],[-.49,11]], h:[[-.3,13],[.2,13],[.04,21.5],[-.2,21.5]]},   // personbil
  {k:[[-.46,4],[.47,4],[.49,10],[.4,13],[.22,13.5],[-.44,13.5],[-.48,10]], h:[[-.44,13.5],[.22,13.5],[.1,23],[-.4,23]]},  // stasjonsvogn/SUV
  {k:[[-.47,4],[.49,4],[.5,8],[.42,10.5],[.22,11.5],[-.38,12.5],[-.49,11]], h:[[-.24,12],[.18,11.5],[-.02,18.5],[-.17,19]]}];  // sportsbil
function bil(x,y,farge,dx,dy,z=0,type=0){
  const [ax,ay]=snuPunkt(x,y), [bx,by]=snuPunkt(x+dx,y+dy), ux=bx-ax, uy=by-ay, vx=-uy, vy=ux;
  const Q=(l,w,h)=>P(ax+ux*l+vx*w,ay+uy*l+vy*w,z+h);
  const T=BILTYPER[((Math.floor(type)%3)+3)%3], W=.26, naer=vx+vy>0?1:-1;
  const synlig=(a,b)=>(b[1]-a[1])*(ux+uy)-(b[0]-a[0])*32>0;
  const flater=(prof,bredde,fargeAv)=>{
    for(let i=0;i<prof.length;i++){const a=prof[i], b=prof[(i+1)%prof.length];
      if(synlig(a,b)) poly([Q(a[0],bredde,a[1]),Q(b[0],bredde,b[1]),Q(b[0],-bredde,b[1]),Q(a[0],-bredde,a[1])],fargeAv(a,b),'#00000030',.5);}
    poly(prof.map(([l,h])=>Q(l,naer*bredde,h)),tone(farge,.86),'#00000055',.7);
  };
  const skygge_=(a,b)=>Math.abs(b[1]-a[1])<Math.abs(b[0]-a[0])*14?tone(farge,1.22):tone(farge,.72);
  const hjul=(l,side)=>{const ring=(r,f)=>poly([...Array(12).keys()].map(i=>{const v=i*Math.PI/6; return Q(l+Math.cos(v)*r/44,side*(W+.012),5.2+Math.sin(v)*r);}),f);
    ring(5.6,'#111316'); ring(3.1,'#ced4da'); ring(1.2,'#495057');};
  poly([Q(-.54,-.32,0),Q(.54,-.32,0),Q(.54,.32,0),Q(-.54,.32,0)],'#00000030');
  hjul(-.3,-naer); hjul(.31,-naer);
  flater(T.k,W,skygge_);
  // lys foran og bak på den enden man ser
  const front=synlig([.5,4],[.5,12]);
  for(const s of [-1,1]) poly([Q(front?.505:-.495,s*.21,8),Q(front?.505:-.495,s*.09,8),Q(front?.505:-.495,s*.09,10.8),Q(front?.505:-.495,s*.21,10.8)],front?'#fff3bf':'#ff2d2d','#00000040',.5);
  const [c0,c1,c2,c3]=T.h;
  flater(T.h,W-.03,(a,b)=>Math.abs(b[1]-a[1])<1.5?tone(farge,1.3):'#a5d8ff');
  // sidevinduer med stolpe i midten
  const mellom=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t], s=naer*(W-.028);
  const nb=mellom(c0,c3,.14), nf=mellom(c1,c2,.14), of=mellom(c1,c2,.84), ob=mellom(c0,c3,.84);
  poly([Q(nb[0]+.035,s,nb[1]),Q(nf[0]-.035,s,nf[1]),Q(of[0]-.02,s,of[1]),Q(ob[0]+.02,s,ob[1])],'#4dabf7','#ffffffcc',.8);
  const m1=(nb[0]+nf[0])/2, m2=(ob[0]+of[0])/2; strek([Q(m1,s,nb[1]),Q(m2,s,ob[1])],tone(farge,.86),2);
  strek([Q(ob[0]+.04,s,ob[1]-1),Q(nb[0]+.1,s,nb[1]+1)],'#ffffffaa',.8);   // gjenskinn
  strek([Q(-.16,naer*(W+.004),8.5),Q(.14,naer*(W+.004),8.5)],'#00000045',.8);
  strek([Q(.0,naer*(W+.004),11),Q(.06,naer*(W+.004),11)],'#e9ecef',1.4);   // dørhåndtak
  hjul(-.3,naer); hjul(.31,naer);
}
// ---------- veien og trafikken ----------
// Veien går langs hele fronten og langt ut på begge sider, så ingen biler dukker opp midt i bildet.
// Høyrekjøring: nærmeste felt går mot venstre (bussen holder der), det andre mot høyre.
const FELT_NAER=2.08, FELT_FJERN=3.02, BUSSLOMME=1.33, VEI_UT=14, FART=1.6;
let trafikkListe=[], trafikkKlar=false, vent_={naer:0,fjern:1.5,buss:3,inn:4,ut:7}, bussVed=0;
function lagBil(rute,type,farge,ekstra){
  const v={rute,s:0,type,farge,hl:type==='buss'?1.18:.54,fart:FART,stopp:0,...ekstra};
  settPos(v); trafikkListe.push(v); return v;
}
function settPos(v){ // posisjon og retning langs ruta
  let s=v.s;
  for(let i=1;i<v.rute.length;i++){
    const [ax,ay]=v.rute[i-1], [bx,by]=v.rute[i], l=Math.hypot(bx-ax,by-ay);
    if(s<=l||i===v.rute.length-1){const k=Math.min(1,s/l); v.x=ax+(bx-ax)*k; v.y=ay+(by-ay)*k; v.dx=(bx-ax)/l; v.dy=(by-ay)/l; v.ferdig=s>l&&i===v.rute.length-1; return;}
    s-=l;
  }
}
const ruteLengde=r=>r.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-r[i][0],p[1]-r[i][1]),0);
function ruter(W,H){
  const n=H+FELT_NAER, f=H+FELT_FJERN, lom=H+BUSSLOMME;
  return {
    naer:[[W+VEI_UT,n],[-VEI_UT,n]],
    fjern:[[-VEI_UT,f],[W+VEI_UT,f]],
    buss:[[W+VEI_UT,n],[4.9,n],[4.3,n-.2],[3.6,lom+.12],[3.1,lom],[.5,lom],[0,lom+.12],[-.7,n-.2],[-1.3,n],[-VEI_UT,n]],
    // inn til garasjen øverst (krysser ikke utgående felt under), ut av garasjen lenger ned
    inn:[[W+VEI_UT,n],[W+7.95,n],[W+7.55,H+1.85],[W+7.3,H+1.45],[W+7.25,H+1],[W+7.25,H-9.35],[W+7,H-9.7],[W+6.6,H-9.8],[W+5.5,H-9.8]],
    ut:[[W+5.5,H-8.35],[W+6.2,H-8.3],[W+6.5,H-8.05],[W+6.55,H-7.55],[W+6.55,H+1.2],[W+6.45,H+1.65],[W+6.15,H+1.95],[W+5.7,n],[-VEI_UT,n]]};
}
// står noe i veien rett foran?
function blokkert(v){
  for(const o of trafikkListe){ if(o===v) continue;
    const ox=o.x, oy=o.laas??o.y, vy=v.laas??v.y, rx=ox-v.x, ry=oy-vy, foran=rx*v.dx+ry*v.dy, side=Math.abs(rx*v.dy-ry*v.dx);
    if(foran>0&&side<.56&&foran<v.hl+o.hl+.4) return true;
  }
  return false;
}
const feltLedig=(v,fra,til)=>!trafikkListe.some(o=>o!==v&&Math.abs((o.laas??o.y)-(S.h+FELT_NAER))<.45&&o.x>fra&&o.x<til);
function trafikkSteg(dt){
  const W=S.w,H=S.h, R=ruter(W,H), t=timen(), dag=t>=8.5&&t<23, pk=park(), buss=(S.ute||{}).buss;
  if(!trafikkKlar){ trafikkKlar=true; trafikkListe=[];
    if(dag) for(const [navn,pos] of [['naer',[7,15,24]],['fjern',[4,12,21,29]]]) pos.forEach((s,i)=>{const v=lagBil(R[navn],i,BILFARGER[(i*3+(navn==='naer'?1:0))%10]); v.s=s; settPos(v);});
  }
  for(const k in vent_) vent_[k]-=dt;
  const ledigStart=r=>!trafikkListe.some(o=>Math.hypot(o.x-r[0][0],o.y-r[0][1])<3);
  const ny=(navn,type,pause,ekstra)=>{ if(vent_[navn]>0) return; if(!ledigStart(R[navn])){vent_[navn]=.5; return;}
    vent_[navn]=pause; return lagBil(R[navn],type,BILFARGER[Math.random()*10|0],ekstra); };
  if(dag){
    ny('naer',Math.random()*3|0,3+Math.random()*4);
    ny('fjern',Math.random()*3|0,2.5+Math.random()*4);
    if(buss&&!trafikkListe.some(v=>v.type==='buss')) ny('buss','buss',9,{buss:true,holdt:0});
    if(parkVirker()&&pk.etg&&kunder.some(k=>k.bil)){if(trafikkListe.filter(v=>v.tilP).length<2) ny('inn',Math.random()*3|0,6+Math.random()*5,{tilP:true});
      if(trafikkListe.filter(v=>v.vikeplikt&&v.y<S.h+1.9).length<2) ny('ut',Math.random()*3|0,7+Math.random()*6,{vikeplikt:true});}
  }
  bussVed=0;
  for(const v of trafikkListe){
    if(v.buss){
      const iLomme=Math.abs(v.y-(H+BUSSLOMME))<.05;
      // framme ved holdeplassen: stå litt, og kjør ikke ut før feltet er ledig
      if(iLomme&&v.x<=1.9&&!v.kjort){
        v.holdt+=dt; bussVed=v.holdt;
        if(v.holdt<4||!feltLedig(v,v.x-2.4,v.x+5)) continue;
        v.kjort=true;
      }
      // på vei ut av lomma regnes bussen som i feltet, så bilene bak venter
      v.laas=v.kjort&&v.x>-1.3?H+FELT_NAER:undefined;
      if(v.kjort&&v.x>-1.3&&trafikkListe.some(o=>o!==v&&Math.abs(o.y-(H+FELT_NAER))<.3&&o.x<v.x&&v.x-o.x<v.hl+o.hl+.3)) continue;
      if(!v.kjort&&blokkert(v)) continue;
      v.s+=v.fart*dt; settPos(v); continue;
    }
    if(v.vikeplikt&&v.y>H+.85&&v.y<H+1.25&&!feltLedig(v,W+4.8,W+8.4)) continue;
    if(blokkert(v)) continue;
    v.s+=v.fart*dt; settPos(v);
  }
  trafikkListe=trafikkListe.filter(v=>!v.ferdig);
}
function trafikk(ut){
  for(const v of trafikkListe){
    const [x,y]=snuPunkt(v.x,v.y);
    ut.push({x:x-.3,y:y-.3,b:.6,h:.6,f:()=>v.buss?tegnBuss(v.x,v.y,v.dx,v.dy,bussVed>0&&bussVed<4):bil(v.x,v.y,v.farge,v.dx,v.dy,0,v.type)});
  }
}
function tegnBuss(x,y,dx,dy,aapen){
  const [ax,ay]=snuPunkt(x,y), [bx,by]=snuPunkt(x+dx,y+dy), ux=bx-ax, uy=by-ay, vx=-uy, vy=ux;
  const Q=(l,w,h)=>P(ax+ux*l+vx*w,ay+uy*l+vy*w,h);
  const W=.3, naer=vx+vy>0?1:-1, sw=naer*(W+.004), farge='#e03131';
  const synlig=(a,b)=>(b[1]-a[1])*(ux+uy)-(b[0]-a[0])*32>0;
  const prof=[[-1.16,5],[1.15,5],[1.19,11],[1.17,27],[1.08,32],[-1.08,32],[-1.17,28]];
  const rute=(l0,l1,h0,h1,f,k='#ffffffcc')=>poly([Q(l0,sw,h0),Q(l1,sw,h0),Q(l1,sw,h1),Q(l0,sw,h1)],f,k,.8);
  const hjul=(l,side)=>{const ring=(r,f)=>poly([...Array(14).keys()].map(i=>{const v=i*Math.PI/7; return Q(l+Math.cos(v)*r/44,side*(W+.014),6.5+Math.sin(v)*r);}),f);
    ring(7.4,'#111316'); ring(4.2,'#ced4da'); ring(1.6,'#495057');};
  poly([Q(-1.25,-.38,0),Q(1.25,-.38,0),Q(1.25,.38,0),Q(-1.25,.38,0)],'#00000033');
  hjul(-.72,-naer); hjul(.74,-naer);
  for(let i=0;i<prof.length;i++){const a=prof[i], b=prof[(i+1)%prof.length];
    if(synlig(a,b)) poly([Q(a[0],W,a[1]),Q(b[0],W,b[1]),Q(b[0],-W,b[1]),Q(a[0],-W,a[1])],a[1]>=31&&b[1]>=31?'#f8f9fa':tone(farge,.74),'#00000035',.5);}
  poly(prof.map(([l,h])=>Q(l,naer*W,h)),farge,'#00000066',.8);
  rute(-1.14,1.16,9,12,'#f8f9fa','#00000020');            // hvit stripe
  rute(-1.12,1.14,27.5,30.5,'#1f2937','#00000000');        // skiltfelt
  for(let l=-1.04;l<.5;l+=.31){rute(l,l+.27,15,26,'#4dabf7'); strek([Q(l+.04,sw,17),Q(l+.14,sw,25)],'#ffffffaa',1);}
  // dører foran, åpne når bussen står
  rute(.55,.98,6.5,26,aapen?'#111827':'#a5d8ff','#495057'); strek([Q(.765,sw,6.5),Q(.765,sw,26)],'#495057',1.2);
  rute(1.02,1.13,14,26,'#4dabf7');
  // endene: stor frontrute med rutenummer, eller baklys
  const front=synlig([1.19,11],[1.17,27]), e=front?1.195:-1.175;
  const ende=(w0,w1,h0,h1,f)=>poly([Q(e,w0,h0),Q(e,w1,h0),Q(e,w1,h1),Q(e,w0,h1)],f,'#00000050',.5);
  if(front){ende(-.26,.26,13,26,'#a5d8ff'); ende(-.24,.24,26.8,31,'#111'); for(const s of [-1,1]) ende(s*.24,s*.13,7.5,10.5,'#fff3bf');
    const [tx,ty]=Q(e,0,29); G.font='800 6px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#ffd43b'; G.fillText('500',tx,ty);}
  else{ende(-.22,.22,17,27,'#1f2937'); for(const s of [-1,1]) ende(s*.26,s*.17,8,13,'#ff2d2d');}
  poly([Q(-.5,-.18,33),Q(.3,-.18,33),Q(.3,.18,33),Q(-.5,.18,33)],'#dee2e6','#00000040',.6); // anlegg på taket
  hjul(-.72,naer); hjul(.74,naer);
}
function parkeringshus(t,p,biler,klokke){
  const G_=30, [gx,gy,gb,gh]=parkRekt(S), dekk=p.etg;
  poly(flate(t.x,t.y,t.b,t.h),'#868c96','#ffffff88',1);
  // plass til 2 × 4 biler på hver flate; øverste flate fylles først så bilene synes
  const fordelt=Array(dekk+1).fill(0); let igjen=biler;
  for(let f=dekk;f>=0;f--){fordelt[f]=Math.min(8,igjen); igjen-=fordelt[f];}
  const plasser=[]; for(let j=0;j<4;j++) for(const i of [0,1]) plasser.push([gx+.85+i*1.9,gy+.6+j*1.0,i?1:-1]);
  plasser.sort((a,b)=>{const p_=snuPunkt(a[0],a[1]), q=snuPunkt(b[0],b[1]); return p_[0]+p_[1]-q[0]-q[1];});
  const sokler=[[0,0],[t.b,0],[0,t.h],[t.b,t.h],[t.b,t.h/2],[t.b/2,t.h]];
  for(let f=0;f<=dekk;f++){
    const z=f*G_;
    if(f){poly(flate(t.x,t.y,t.b,t.h,z),'#a3a9b3','#5f636b',1);
      poly([P(t.x,t.y+t.h,z),P(t.x+t.b,t.y+t.h,z),P(t.x+t.b,t.y+t.h,z-5),P(t.x,t.y+t.h,z-5)],'#d9dde3','#00000040',.6);
      poly([P(t.x+t.b,t.y,z),P(t.x+t.b,t.y+t.h,z),P(t.x+t.b,t.y+t.h,z-5),P(t.x+t.b,t.y,z-5)],'#b4bac4','#00000040',.6);}
    for(let j=0;j<=4;j++) for(const i of [0,1]){const y=gy+.1+j*1.0, x=gx+.2+i*2.0; strek([P(...snuPunkt(x,y),z),P(...snuPunkt(x+1.2,y),z)],'#ffffffcc',1.2);}
    plasser.forEach(([x,y,r],n)=>{if(n<fordelt[f]) bil(x,y,BILFARGER[(n*3+f*7)%10],r,0,z,n+f);});
    if(f<dekk) for(const [i,j] of sokler) boks(t.x+i-.07,t.y+j-.07,z,.14,.14,G_-5,'#79818c');
  }
  // rekkverk på taket
  for(const [a,b] of [[[t.x,t.y+t.h],[t.x+t.b,t.y+t.h]],[[t.x+t.b,t.y],[t.x+t.b,t.y+t.h]]]) strek([P(...a,dekk*G_+7),P(...b,dekk*G_+7)],'#495057',1.5);
  if(p.niv===3) for(const k of [0,1]){const x=t.x+.2+k*(t.b-1.1); for(const d of [.1,.8]) strek([P(x+d,t.y+.15,dekk*G_),P(x+d,t.y+.15,dekk*G_+30)],'#495057',2); poly(flate(x,t.y,.9,.9,dekk*G_+31),'#1c3d6e','#74c0fc',1.2); poly(flate(x+.42,t.y,.04,.9,dekk*G_+31),'#74c0fc');}
  const [x,y]=P(t.x+t.b,t.y+t.h,dekk*G_+24);
  rekt(x-1,y,2,24,'#495057'); rekt(x-13,y-14,26,24,'#1864ab'); G.strokeStyle='#fff'; G.lineWidth=1.5; G.strokeRect(x-13,y-14,26,24); G.font='800 17px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#fff'; G.fillText('P',x,y-1);
  if(p.niv>1){const ledig=Math.max(0,dekk*PARK.plasser-biler); rekt(x-17,y+11,34,11,'#111'); G.font='700 8px sans-serif'; G.fillStyle=ledig?'#51cf66':'#ff6b6b'; G.fillText(ledig?'Ledig '+ledig:'FULLT',x,y+17);}
  const [bx,by]=P(t.x+t.b,t.y+t.h*.75,0), opp=Math.sin(klokke*1.5)>.3;
  rekt(bx-2,by-12,4,12,'#495057'); strek([[bx,by-11],[bx+(opp?8:22),by-(opp?30:6)]],'#fa5252',3); strek([[bx+(opp?4:11),by-(opp?20:8.5)],[bx+(opp?6:16),by-(opp?25:7.3)]],'#fff',3);
}
function bilvask(t,klokke,niv){
  const [vx,vy,vb,vh]=vaskRekt(S), liggende=t.b>=t.h;   // vaskehallen følger rekken bilen står i
  const Q=(l,w,z)=>liggende?P(t.x+l*t.b,t.y+w*t.h,z):P(t.x+w*t.b,t.y+l*t.h,z);
  const flate_=(l0,l1,w0,w1,z,f,k)=>poly([Q(l0,w0,z),Q(l1,w0,z),Q(l1,w1,z),Q(l0,w1,z)],f,k,1);
  const vegg_=(l0,l1,w,z0,z1,f,k)=>poly([Q(l0,w,z0),Q(l1,w,z0),Q(l1,w,z1),Q(l0,w,z1)],f,k,1);
  const stolpe=(l,w,h,f)=>strek([Q(l,w,0),Q(l,w,h)],f,3);
  const bilen=(farge,type)=>bil(vx+vb*.5,vy+vh*.5,farge,1,0,0,type);
  const skiltet=(tekst,bg,fg,z)=>{const [x,y]=Q(.5,.5,z); G.font='800 9px ui-rounded,sans-serif'; G.textAlign='center'; G.textBaseline='middle'; const w=G.measureText(tekst).width+14; rekt(x-w/2,y-8,w,15,bg); G.strokeStyle=fg; G.lineWidth=1.2; G.strokeRect(x-w/2,y-8,w,15); G.fillStyle=fg; G.fillText(tekst,x,y);};
  const gnist=(l,w,z,f)=>{if(Math.sin(klokke*5+f*2.1)<.2) return; const [x,y]=Q(l,w,z), r=3+Math.sin(klokke*9+f)*1.5; strek([[x-r,y],[x+r,y]],'#fff',1.2); strek([[x,y-r],[x,y+r]],'#fff',1.2);};
  if(niv===1){ // børstevask: blå hall med roterende børster
    flate_(0,1,0,1,0,'#8ecdf7','#ffffff');
    for(let k=0;k<6;k++) flate_(.08+k*.15,.13+k*.15,.25,.75,0,'#5fa8d8');
    for(const l of [.25,.75]) stolpe(l,.04,34,'#1864ab');
    vegg_(.2,.8,.02,6,30,'#e7f5ffcc','#1c7ed6');
    const børste=(l,w,c)=>{const s=Math.sin(klokke*11+w*9)*2.5; const [x,y]=Q(l,w,0); ell(x+s,y-17,6,15,c); for(let z=5;z<31;z+=5) strek([[x-6+s,y-z],[x+6+s,y-z+Math.sin(klokke*12+z)*3]],'#ffffffaa',1.2); ell(x,y-32,3,1.8,'#495057');};
    børste(.42,.12,'#e8590c'); bilen('#2f9e44',0); børste(.6,.9,'#1c7ed6'); børste(.34,.9,'#e8590c');
    for(const l of [.25,.75]) stolpe(l,.96,34,'#1864ab');
    flate_(.2,.8,0,1,35,'#1c7ed6dd','#ffffff');
    for(let k=0;k<14;k++){const [x,y]=Q(.25+((k*.37)%.5),(k*.61)%1,(klokke*16+k*9)%32); sirk(x,y,1.3+(k%3),'#ffffffcc');}
    skiltet('🧽 BØRSTEVASK','#1c7ed6','#ffffff',52);
  }else if(niv===2){ // børsteløs: blank maskin med dyser som går frem og tilbake
    flate_(0,1,0,1,0,'#ced4da','#ffffff');
    flate_(.05,.95,.18,.82,0,'#adb5bd'); for(let k=0;k<9;k++) flate_(.08+k*.1,.1+k*.1,.2,.8,0,'#6c757d');
    for(const w of [.06,.94]) strek([Q(.04,w,2),Q(.96,w,2)],'#495057',2.5);
    const l=.5+Math.sin(klokke*1.2)*.3;
    strek([Q(l,.06,0),Q(l,.06,38)],'#495057',6);
    bilen('#1c7ed6',2);
    for(let k=0;k<6;k++){const w=.2+k*.12; for(let d=0;d<3;d++){const z=36-((klokke*40+d*8+k*3)%22); const [x,y]=Q(l+(d-1)*.05,w,z); strek([[x,y],[x-1,y+4]],'#4dabf7',1.3);}}
    strek([Q(l,.94,0),Q(l,.94,38)],'#868e96',6);
    strek([Q(l,.06,38),Q(l,.94,38)],'#dee2e6',8); strek([Q(l,.06,38),Q(l,.94,38)],'#12b886',2);
    const [lx,ly]=Q(l,.94,43); sirk(lx,ly,2.6,Math.sin(klokke*6)>0?'#40c057':'#fab005');
    for(let k=0;k<8;k++){const [x,y]=Q(l+((k*.13)%.2)-.1,(k*.29)%1,4+((klokke*7+k*5)%12)); sirk(x,y,2+(k%3),'#ffffff99');}
    skiltet('💦 BERØRINGSFRI','#0c8599','#ffffff',60);
  }else{ // luksus: håndvask og polering under gullkantet tak
    flate_(0,1,0,1,0,'#2b2d42','#e9c46a'); flate_(.05,.95,.1,.9,0,'#3d405b','#e9c46a');
    for(const [l,w] of [[.03,.04],[.97,.04]]){stolpe(l,w,40,'#c99a2e');}
    vegg_(.03,.97,.02,4,38,'#1d1e2c','#e9c46a');
    for(let k=0;k<5;k++){const [x,y]=Q(.14+k*.18,.03,24); rekt(x-3,y-6,6,9,['#4dabf7','#ffd43b','#ff8787','#69db7c','#e599f7'][k]); rekt(x-1.5,y-9,3,3,'#dee2e6');}
    const arbeider=(l,w,p,klut)=>{const s=Math.sin(klokke*6+p)*3; const [x,y]=Q(l,w,0); person(x,y,'#f8f9fa',0,p); rekt(x-4,y-13,8,6,'#212529'); strek([[x+4,y-12],[x+9+s,y-10]],'#ffd9b5',2); ell(x+10+s,y-10,3,2.2,klut);};
    arbeider(.3,.2,2,'#ffd43b'); arbeider(.72,.2,5,'#4dabf7');
    bilen('#9c1c1c',2);
    arbeider(.48,.92,8,'#ffd43b');
    for(let k=0;k<6;k++) gnist(.33+k*.07,.35+(k%3)*.16,14+(k%2)*6,k);
    const [mx,my]=Q(.12,.86,0); ell(mx,my-3,5,2.6,'#adb5bd'); rekt(mx-5,my-9,10,6,'#868e96'); ell(mx,my-9,5,2.6,'#e7f5ff');
    for(const l of [.03,.97]) stolpe(l,.96,40,'#c99a2e');
    strek([Q(.03,.04,40),Q(.97,.04,40),Q(.97,.96,40),Q(.03,.96,40),Q(.03,.04,40)],'#e9c46a',3);
    for(let k=0;k<7;k++){const [x,y]=Q(.08+k*.14,.96,38); sirk(x,y,1.8,Math.sin(klokke*4+k)>0?'#fff3bf':'#e9c46a');}
    skiltet('✨ LUKSUSVASK ✨','#1d1e2c','#ffd43b',56);
  }
}
