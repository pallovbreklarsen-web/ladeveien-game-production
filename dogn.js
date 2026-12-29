'use strict';
// Døgnet (åpningstider, byggetid, natt), vinslippkø og parkering
let venter=0, slippInn=0, urTekst='';
const timen=(s=S)=>(s.tid??10)%24, dagen=(s=S)=>Math.floor((s.tid??10)/24)+1;
const erNatt=()=>{const t=timen(); return t>=23||t<9;};
const erApent=()=>{const t=timen(); return t>=APNER&&t<STENGER;};
const klokkeslett=t=>String(Math.floor(t)).padStart(2,'0')+':'+String(Math.floor(t%1*6))+'0';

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
    mine.slipp=dagen(mine); mine.vinko=6; toast('🍷 Nytt vinslipp i morgen! Folk legger seg i kø utenfor.');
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
  if(passert(APNER)){slippInn=venter; venter=0; toast('☀️ Senteret åpner! Dag '+dagen(mine)); slippInnVinko(); endret();}
  if(passert(STENGER)){stengesenteret(); endret();}
  if(passert(STENGER+.8)){kunder=[];}
  if(slippInn>0&&Math.random()<dt*3){nyKunde(); slippInn--;}
}
function visUr(){
  const t=timen(), tekst=(erNatt()?'🌙':t<APNER?'🌅':t<STENGER?'☀️':'🌆')+' '+klokkeslett(t)+' · Dag '+dagen()+' · '+(erApent()?'Åpent':t>=9&&t<APNER?'Åpner 10':'Stengt');
  if(tekst!==urTekst){urTekst=tekst; document.getElementById('ur').textContent=tekst;}
}
// mørket legges over hele bildet om kvelden og natten
function morke(){
  const t=timen(), a=t>=22.5||t<7?.45:t<9?.45*(9-t)/2:t>21?.45*(t-21)/1.5:0;
  if(a<=0) return;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='rgba(14,20,70,'+a+')'; ctx.fillRect(0,0,cv.width,cv.height); ctx.restore();
  // lys ved inngangen og i butikkene som har vaktlys
  const lys=(x,y,r)=>{const g=G.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba(255,214,120,'+a+')'); g.addColorStop(1,'rgba(255,214,120,0)'); G.fillStyle=g; G.beginPath(); G.arc(x,y,r,0,7); G.fill();};
  if(!etasje){const [ix,iy]=inngang(S); for(const d of [-.4,1.4]) lys(...P(...snuPunkt(ix+d,iy+1),22),34);}
  for(const u of S.hus) if(iEtg(u,etasje)&&!u.apner&&ITEM[u.id].cat!=='pynt'){const v=snuHus(u), [b,h]=dims(ITEM[v.id],v.r); lys(...P(v.x+b/2,v.y+h/2,30),22);}
}
// folk som venter utenfor: morgenkø og vinslippkø med soveposer
function koUtenfor(){
  if(etasje) return;
  const [ix]=inngang(S), H=S.h;
  if(!besoker) for(let i=0;i<Math.min(10,venter);i++) person(...P(...snuPunkt(ix-.3-i*.42,H+.22+(i%2)*.1)),'hsl('+(i*83)+' 60% 45%)',0,i*3+1);
  for(let i=0;i<(S.vinko||0);i++){
    const [x,y]=P(...snuPunkt(ix+1.7+i*.72,H+.45)), farge=['#c92a2a','#1864ab','#2b8a3e','#e8590c','#5f3dc4','#0b7285'][i%6];
    ell(x,y,14,6,'#00000030'); ell(x,y-3,13,6,farge); ell(x-2,y-4.5,9,3.5,tone(farge,1.3));
    sirk(x+9,y-7,4.6,'#ffd9b5'); ell(x+9,y-10,4.8,2.6,HAR[i%HAR.length]); strek([[x+7,y-7],[x+8.5,y-6.6]],'#333',.7); strek([[x+10,y-6.6],[x+11.5,y-7]],'#333',.7);
    if(erNatt()){G.font='9px sans-serif'; G.textAlign='center'; G.fillStyle='#fff'; const s=(klokke*8+i*5)%14; G.fillText('z',x+12,y-12-s); G.fillText('Z',x+17,y-17-s);}
  }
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
  if(parkVirker(mine)&&park(mine).vask&&Math.random()<.2) mine.penger+=PARK.vask.inn;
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
  if(p.etg) kort('🧽','Bilvask',p.vask?'✅ '+PARK.vask.inn+' kr per vask':'Tjen '+PARK.vask.inn+' kr på noen av bilene',PARK.vask.pris,PARK.vask.lvl,!!p.vask,n=>n.vask=1);
  return ut;
}
const parkRekt=(s=S)=>[s.w+2.3,s.h-11.5,3.6,4.2];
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
function bilvask(t,klokke){
  poly(flate(t.x,t.y,t.b,t.h),'#74c0fc');
  boks(t.x,t.y,0,t.b,.1,30,'#e7f5ff'); bil(S.w+4,S.h-6.6,'#e03131',1,0,0,2);
  for(const d of [.2,.8]){const [x,y]=P(t.x+t.b*d,t.y+t.h*.75,4); const s=Math.sin(klokke*9+d*7)*2; ell(x+s,y-10,4.500,11,d<.5?'#ff6b6b':'#4dabf7'); ell(x-s,y-10,2,11,'#ffffff55');}
  boks(t.x,t.y,30,t.b,t.h,4,'#1c7ed6');
  for(let k=0;k<9;k++){const [x,y]=P(t.x+((k*.37)%1)*t.b,t.y+t.h,(klokke*14+k*9)%34); sirk(x,y,1.5+(k%3),'#ffffffbb');}
  const [x,y]=P(t.x+t.b/2,t.y+t.h/2,46); G.font='13px sans-serif'; G.textAlign='center'; G.fillText('🧽',x,y);
}
