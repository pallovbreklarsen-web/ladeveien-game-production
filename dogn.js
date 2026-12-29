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
  if(!besoker) for(let i=0;i<Math.min(10,venter);i++) person(...P(...snuPunkt(ix-.3-i*.42,H+.5+(i%2)*.12)),'hsl('+(i*83)+' 60% 45%)',0,i*3+1);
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
// biler som kjører på veien, og opp til parkeringen
function trafikk(ut,pk,W,H,klokke){
  const kjor=(x,y,farge,dx,dy,type)=>(farge||(farge=BILFARGER[0]),ut.push({...snuRekt([x-.3,y-.3,.6,.6]),f:()=>bil(x,y,farge,dx,dy,0,type)}));
  const t=timen();
  if(!(t>=8.5&&t<23)) return;
  const slutt=pk.vei?W+7.4:W+1.4, L=slutt+1.6;
  for(const [fart,start,bane,r,nr] of [[1.5,0,H+2.78,1,0],[1.2,L*.55,H+1.98,-1,4]]){
    const s=(klokke*fart+start)%L, x=r>0?-1.4+s:slutt-.2-s;
    kjor(x,bane,BILFARGER[(nr+Math.floor((klokke*fart+start)/L))%10],r,0,nr+Math.floor((klokke*fart+start)/L));
  }
  if(parkVirker()&&pk.etg&&kunder.some(k=>k.bil)){const s=(klokke*1.3)%9; kjor(W+6.5,H+1.2-s,BILFARGER[(Math.floor(klokke*1.3/9)*3+1)%10],0,-1,Math.floor(klokke*1.3/9));}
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
