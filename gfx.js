'use strict';
// All grafikk. Koordinater i ruter (i,j) og høyde z i piksler.
const TW=64, TH=32, SS=3; // SS = oppløsning på forhåndstegnede bygg
const iso=(x,y)=>[(x-y)*TW/2,(x+y)*TH/2];
let G=null; // lerretet det tegnes på nå
const P=(i,j,z=0)=>[(i-j)*TW/2,(i+j)*TH/2-z];
function tone(hex,f){const n=parseInt(hex.slice(1),16); return 'rgb('+[n>>16,(n>>8)&255,n&255].map(v=>Math.round(f<=1?v*f:v+(255-v)*(f-1))).join(',')+')';}
function poly(pts,farge,kant,lw){G.beginPath(); pts.forEach((p,i)=>i?G.lineTo(p[0],p[1]):G.moveTo(p[0],p[1])); G.closePath(); if(farge){G.fillStyle=farge; G.fill();} if(kant){G.strokeStyle=kant; G.lineWidth=lw||1; G.stroke();}}
const flate=(x,y,b,h,z=0)=>[P(x,y,z),P(x+b,y,z),P(x+b,y+h,z),P(x,y+h,z)];
function boks(i,j,z,w,d,h,c){
  poly([P(i,j+d,z),P(i+w,j+d,z),P(i+w,j+d,z+h),P(i,j+d,z+h)],tone(c,.82));
  poly([P(i+w,j,z),P(i+w,j+d,z),P(i+w,j+d,z+h),P(i+w,j,z+h)],tone(c,.64));
  poly(flate(i,j,w,d,z+h),tone(c,1.12),'#00000022',.5);
}
function prikk(i,j,z,r,c){const [x,y]=P(i,j,z); G.fillStyle=c; G.beginPath(); G.arc(x,y,r,0,7); G.fill();}
function skygge(i,j,r){const [x,y]=P(i,j); G.fillStyle='#00000028'; G.beginPath(); G.ellipse(x,y,r,r/2,0,0,7); G.fill();}
const FARGER=['#e63946','#f4a261','#2a9d8f','#457b9d','#e9c46a','#8e6bbf','#f28ab2','#ffffff','#2b2d42','#7ab648'];
const fg=n=>FARGER[((n%FARGER.length)+FARGER.length)%FARGER.length];

// ---------- småting ----------
function plante(i,j,z=0,s=1){
  boks(i-.09*s,j-.09*s,z,.18*s,.18*s,7*s,'#a5602f');
  for(const [dx,dz,r] of [[-4,10,5],[4,11,5],[0,15,6]]){const [x,y]=P(i,j,z); G.fillStyle=dz>12?'#4caf50':'#2e7d32'; G.beginPath(); G.arc(x+dx*s,y-dz*s,r*s,0,7); G.fill();}
}
function tre(i,j,s=1){
  skygge(i,j,15*s); boks(i-.05,j-.05,0,.1,.1,14*s,'#7a5230');
  const [x,y]=P(i,j);
  for(const [dx,dz,r,c] of [[-7,20,9,'#2f7d3a'],[7,21,9,'#35893f'],[0,28,11,'#43a04a'],[-3,31,6,'#62b85a']]){G.fillStyle=c; G.beginPath(); G.arc(x+dx*s,y-dz*s,r*s,0,7); G.fill();}
}
function blomster(i,j){
  boks(i-.32,j-.32,0,.64,.64,5,'#c9b79c'); poly(flate(i-.27,j-.27,.54,.54,5),'#5b3a29');
  let n=0; for(let a=-.18;a<=.2;a+=.18) for(let b=-.18;b<=.2;b+=.18){prikk(i+a,j+b,7,3,'#3d8b40'); prikk(i+a,j+b,10,2.3,['#ff4d6d','#ffd23f','#ff8fab','#ffffff','#9d4edd'][n++%5]);}
}
function benk(i,j){
  skygge(i,j,17);
  boks(i-.4,j-.15,0,.8,.3,5,'#eef1f7'); boks(i-.37,j-.12,5,.54,.24,3,'#6f8ff0'); boks(i+.2,j-.12,5,.17,.24,5,'#f4efe4'); plante(i+.29,j,10,.65);
}
function fontene(i,j){
  boks(i+.15,j+.15,0,1.7,1.7,7,'#cfd4da'); poly(flate(i+.27,j+.27,1.46,1.46,7),'#58b7e8');
  boks(i+.85,j+.85,7,.3,.3,12,'#dde2e8'); boks(i+.7,j+.7,19,.6,.6,3,'#cfd4da');
  for(let k=0;k<22;k++){const a=k*2.4, r=.12+(k%5)*.09; prikk(i+1+Math.cos(a)*r,j+1+Math.sin(a)*r,31-r*34,1.6,'#d9f3ff');}
}
const HAR=['#4a2a18','#1d1a22','#e3a84a','#a8431d','#6b4a8e','#c9c4bd'];
function person(x,y,farge,fase,pose){ // skjermkoordinater for føttene
  const s=fase?Math.sin(fase)*2.2:0, hopp=fase?Math.abs(Math.cos(fase))*1:0;
  G.fillStyle='#1e2a5030'; G.beginPath(); G.ellipse(x,y,6.5,3.2,0,0,7); G.fill();
  G.strokeStyle='#3a3f63'; G.lineWidth=2.8; G.lineCap='round'; G.beginPath(); G.moveTo(x-2,y-7); G.lineTo(x-2+s,y-1.5); G.moveTo(x+2,y-7); G.lineTo(x+2-s,y-1.5); G.stroke();
  y-=hopp;
  G.fillStyle=farge; G.beginPath(); G.moveTo(x-5,y-5.5); G.lineTo(x-4,y-13); G.quadraticCurveTo(x,y-16,x+4,y-13); G.lineTo(x+5,y-5.5); G.closePath(); G.fill(); G.strokeStyle='#00000040'; G.lineWidth=.7; G.stroke();
  const har=HAR[pose%HAR.length];
  if(pose%2){G.fillStyle=har; G.beginPath(); G.ellipse(x,y-18,7,8,0,0,7); G.fill();}
  G.fillStyle=pose%5?'#ffd9b5':'#c98e62'; G.beginPath(); G.arc(x,y-19,5.8,0,7); G.fill(); G.strokeStyle='#00000035'; G.stroke();
  G.fillStyle=har; G.beginPath(); G.arc(x,y-20,6.2,3.05,6.38); G.quadraticCurveTo(x+1,y-21,x-6.2,y-19.4); G.fill();
  G.fillStyle='#2b2036'; for(const e of [-2.1,2.1]){G.beginPath(); G.arc(x+e,y-18,1,0,7); G.fill();}
  if(pose%3===0){G.fillStyle=['#ff6f91','#ffc75f','#6c9bff'][pose%9/3|0]; G.fillRect(x+4.5,y-10,4.5,5.5); G.strokeStyle='#555'; G.beginPath(); G.arc(x+6.7,y-10,1.7,3.14,6.28); G.stroke();}
}
// rundt utstillingsbord med varer
function podium(i,j,n,r=.26){
  const [x,y]=P(i,j); const oval=(dy,rx,c)=>{G.fillStyle=c; G.beginPath(); G.ellipse(x,y-dy,rx,rx/2,0,0,7); G.fill();};
  const R=r*36; oval(0,R+1,'#1e2a5025'); oval(3,R,'#d9a86c'); oval(6,R,'#fff6e6'); oval(9,R*.55,'#ffd98a'); oval(11,R*.55,'#fffaf0');
  for(let k=0;k<6;k++){const a=k*1.05+n; G.fillStyle=fg(n+k); G.beginPath(); G.arc(x+Math.cos(a)*R*.75,y-9+Math.sin(a)*R*.36,2.6,0,7); G.fill();}
  for(let k=0;k<3;k++){G.fillStyle=fg(n*2+k*3); G.fillRect(x-6+k*4.5,y-18-(k===1)*3,3.6,6+(k===1)*3);}
}
function ballonger(i,j){
  skygge(i,j,12); boks(i-.18,j-.18,0,.36,.36,9,'#8b7bf0'); boks(i-.19,j-.19,6,.38,.38,2,'#ffd166');
  const [x,y]=P(i,j,9);
  for(const [dx,dy,c] of [[-9,26,'#ff6f91'],[8,28,'#4cc9f0'],[0,38,'#ffd166'],[-3,19,'#b388ff'],[6,17,'#7ed957']]){
    G.strokeStyle='#8886'; G.lineWidth=.7; G.beginPath(); G.moveTo(x,y); G.lineTo(x+dx,y-dy+7); G.stroke();
    G.fillStyle=c; G.beginPath(); G.ellipse(x+dx,y-dy,6,7.5,0,0,7); G.fill(); G.fillStyle='#ffffff99'; G.beginPath(); G.arc(x+dx-2,y-dy-2.5,1.8,0,7); G.fill();
  }
}
const dukke=(i,j,c)=>{skygge(i,j,6); boks(i-.03,j-.03,0,.06,.06,7,'#999999'); boks(i-.09,j-.07,7,.18,.14,10,c); prikk(i,j,20,2.8,'#e8e2da');};

// ---------- innredning per butikktype ----------
function hylle(i,j,w,d,h,n,varer){
  boks(i,j,0,w,d,h,'#d9d4cb');
  const langs=w>=d, len=langs?w:d;
  for(let z=3;z<h;z+=6) for(let t=.04,k=0;t<len-.08;t+=.13,k++){
    const c=varer?varer[(k+n+z)%varer.length]:fg(k*3+n+z);
    if(langs) boks(i+t,j+d,z,.09,.02,4,c); else boks(i+w,j+t,z,.02,.09,4,c);
  }
  for(let t=.05,k=0;t<len-.1;t+=.18,k++) boks(langs?i+t:i+w*.3,langs?j+d*.3:j+t,h,.1,.1,3,fg(k+n));
}
function stativ(i,j,len,n){
  skygge(i+len/2,j+.05,len*24);
  boks(i,j+.03,0,.03,.03,17,'#777777'); boks(i+len,j+.03,0,.03,.03,17,'#777777');
  for(let t=.06,k=0;t<len-.04;t+=.09,k++) boks(i+t,j-.04,6,.06,.17,10,fg(k+n));
  boks(i,j+.03,17,len+.03,.03,1,'#999999');
}
function kasse(i,j){boks(i,j,0,.6,.3,10,'#8d6e53'); boks(i+.1,j+.07,10,.18,.14,6,'#2b2d42'); person(...P(i+.45,j-.05,0),'#1d3557',0,1);}
function bord(i,j,n){
  for(const [a,b] of [[-.24,0],[0,-.24]]){boks(i+a-.06,j+b-.06,0,.12,.12,6,'#c0843f'); boks(i+a-.06,j+b-.06,6,a?.03:.12,a?.12:.03,7,'#a86f30');}
  boks(i-.02,j-.02,0,.04,.04,9,'#555555'); boks(i-.13,j-.13,9,.26,.26,1.5,'#f5f0e6'); prikk(i,j,13,2,fg(n));
}
const rad=(fra,til,steg)=>{const r=[]; for(let v=fra;v<=til+1e-6;v+=steg) r.push(v); return r;};
function innredning(it,b,h){
  const c=it.cat, n=it.id.length, ting=[]; const add=(i,j,f)=>ting.push({d:i+j,f});
  if(c==='mat'){
    add(.1,.1,()=>hylle(.14,.1,b-.28,.2,20,n));
    add(.1,h/2,()=>hylle(.1,.45,.2,h-1,18,n+2));
    for(const [k,j] of rad(.75,h-.85,.55).entries()) add(.6+b/4,j,()=>hylle(.6,j,b-1.4,.2,12,n+k*4));
    for(let k=0;k<3;k++){const i=.2+k*.35; add(i,h-.3,()=>{boks(i,h-.4,0,.28,.24,6,'#a5713d'); for(let a=0;a<6;a++) prikk(i+.06+(a%3)*.08,h-.34+(a>2)*.1,8,2.4,['#e63946','#f77f00','#80b918'][k]);});}
    add(b-.5,h-.4,()=>kasse(b-.75,h-.45));
  }else if(c==='klar'){
    add(.1,.1,()=>hylle(.14,.1,b-.28,.16,19,n,[it.farge,'#ffffff','#a8c5da','#d8b4a0']));
    for(const [k,j] of rad(.6,h-.7,.6).entries()) for(const [m,i] of rad(.3,b-1,.8).entries()) add(i+.3,j,()=>stativ(i,j,.55,n+k*3+m*5));
    add(.3,h-.25,()=>dukke(.3,h-.28,'#e63946')); add(.65,h-.2,()=>dukke(.65,h-.22,'#457b9d'));
    add(b-.5,h-.4,()=>kasse(b-.75,h-.45));
  }else if(c==='kafe'){
    add(.1,.1,()=>{boks(.14,.1,0,b-.28,.22,16,'#5c4033'); for(let k=0;k<(b-.5)/.3;k++) boks(.22+k*.3,.12,16,.14,.14,5,fg(k+n));});
    add(b/2,.55,()=>{boks(.25,.6,0,b-.5,.22,11,'#8d6e53'); for(let k=0;k<4;k++) prikk(.45+k*(b-.9)/3,.7,13,2.5,'#e9c46a'); person(...P(b/2,.45),it.farge,0,1);});
    for(const [k,j] of rad(1.25,h-.35,.65).entries()) for(const [m,i] of rad(.5,b-.35,.75).entries()) add(i,j,()=>bord(i,j,k+m));
    add(b-.15,.9,()=>plante(b-.18,.9,0,.8));
  }else if(c==='kiosk'){
    add(.1,.1,()=>hylle(.12,.08,b-.24,.14,19,n));
    add(b/2,.5,()=>{person(...P(b*.55,.38),it.farge,0,2); boks(.25,.48,0,b-.7,.24,11,it.farge); boks(.35,.52,11,.3,.14,4,'#e8a33d'); for(let k=0;k<3;k++) boks(.4+k*.08,.55,15,.05,.05,3,'#b5121b');});
    add(b-.25,h-.3,()=>{boks(b-.32,h-.42,0,.18,.26,16,'#4a4e69'); for(let k=0;k<3;k++) boks(b-.14,h-.4,3+k*5,.02,.22,4,fg(k*2));});
  }else if(c==='sport'){
    add(.1,.1,()=>{hylle(.14,.1,b-.28,.16,17,n); for(let k=0;k<6;k++) boks(.3+k*.12,.3,0,.04,.03,24,fg(k));});
    for(const [m,i] of rad(.45,b-.6,.7).entries()) add(i,h*.45,()=>stativ(i,h*.45,.45,m*4+1));
    add(.5,h-.4,()=>{boks(.2,h-.6,0,.45,.35,7,'#555555'); for(let a=0;a<7;a++) prikk(.3+(a%3)*.13,h-.5+(a>2)*.12,10+(a>5)*4,3.6,['#f77f00','#ffffff','#80b918'][a%3]);});
    add(b*.6,h-.45,()=>{const [x,y]=P(b*.6,h-.45); G.strokeStyle='#222'; G.lineWidth=2; for(const dx of [-8,8]){G.beginPath(); G.arc(x+dx,y-6,6,0,7); G.stroke();} G.strokeStyle='#e63946'; G.beginPath(); G.moveTo(x-8,y-6); G.lineTo(x-1,y-13); G.lineTo(x+8,y-6); G.lineTo(x,y-6); G.lineTo(x-1,y-13); G.lineTo(x+6,y-15); G.stroke();});
  }else if(c==='dyr'){
    add(.1,.1,()=>{for(const [k,i] of rad(.14,b-.55,.5).entries()){boks(i,.1,0,.42,.2,8,'#5b4636'); boks(i,.1,8,.42,.2,11,'#4fb8e0'); for(let a=0;a<4;a++) prikk(i+.08+a*.09,.31,11+(a+k)%3*2.5,1.7,['#ff7b00','#ffd60a','#ff4d6d'][a%3]);}});
    add(.1,h/2,()=>hylle(.1,.45,.2,h-.9,16,n));
    add(b*.55,h*.55,()=>{boks(b*.4,h*.45,0,.4,.3,3,'#d9a066'); boks(b*.47,h*.5,3,.22,.14,7,'#a0662f'); prikk(b*.47+.22,h*.57,13,4,'#a0662f'); prikk(b*.47+.2,h*.54,16,1.8,'#5b3a1a');});
    add(b-.4,h-.3,()=>{for(let z=0;z<2;z++){boks(b-.55,h-.45,z*9,.36,.26,8,'#e9ecef'); prikk(b-.37,h-.18,z*9+4,2.6,z?'#f4a261':'#6c757d');}});
  }else if(c==='hjem'){
    add(.1,.1,()=>hylle(.14,.1,b-.28,.15,18,n,['#ffffff','#d8c3a5','#8d99ae']));
    add(.6,.8,()=>{boks(.25,.55,0,.8,.55,5,'#8d6e53'); boks(.25,.55,5,.8,.55,4,'#f8f9fa'); boks(.55,.55,9,.5,.55,2,it.farge); boks(.29,.62,9,.18,.4,3,'#ffffff'); boks(.2,.55,0,.06,.55,16,'#6f4e37');});
    add(b-.6,h*.5,()=>{const i=b-1,j=h*.45; boks(i,j,0,.75,.32,7,'#457b9d'); boks(i,j,7,.75,.09,9,'#38678a'); boks(i,j,7,.1,.32,5,'#38678a'); boks(i+.65,j,7,.1,.32,5,'#38678a');});
    add(.6,h-.4,()=>bord(.6,h-.45,3)); add(b-.3,h-.25,()=>plante(b-.3,h-.28));
    if(b>3&&h>2) add(b/2+.3,h/2+.2,()=>{boks(b/2,h/2,0,.6,.45,2,'#e9c46a'); boks(b/2+.15,h/2+.12,2,.3,.2,8,'#bc6c25');});
  }else{ // toalett
    add(.1,.1,()=>{for(const i of rad(.1,b-.6,.62)){boks(i,.1,0,.04,.5,20,'#7d93a8'); boks(i+.2,.15,0,.2,.18,7,'#ffffff'); boks(i+.2,.1,7,.2,.07,8,'#ffffff'); boks(i+.04,.58,2,.45,.03,17,'#9db4c9');}});
    add(b-.3,h-.3,()=>{boks(.2,h-.3,0,b-.5,.18,9,'#dee2e6'); for(const i of rad(.35,b-.6,.45)) prikk(i,h-.2,10,3,'#8ecae6');});
  }
  // utstillinger og kunder/ansatte, så butikken lever
  const pynt={klar:[[.5,.62]],kiosk:[],sport:[[.22,.78],[.82,.35]],dyr:[[.3,.8]],hjem:[[.55,.82]],kafe:[],mat:[],wc:[]}[c]||[];
  for(const [k,[a,d]] of pynt.entries()) add(a*b,d*h,()=>podium(a*b,d*h,n+k));
  if(c!=='wc'){const folk=Math.max(1,Math.round(b*h/3));
    for(let k=0;k<folk;k++){const i=.35+((k*.618+n*.13)%1)*(b-.7), j=.6+((k*.382+n*.29)%1)*(h-.85); add(i,j,()=>person(...P(i,j),fg(n+k*2),0,n+k*5));}}
  return ting.sort((p,q)=>p.d-q.d);
}

// ---------- butikklokale: gulv, vegger, dør, skilt ----------
const spriter=new Map();
function vegg(a,b,h,c,vinduer){ // a,b = [i,j]
  const q=(t,z)=>P(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z), len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(len<.02) return;
  poly([q(0,0),q(1,0),q(1,h),q(0,h)],c,'#00000030',.6);
  G.strokeStyle='#ffffffcc'; G.lineWidth=2; G.beginPath(); G.moveTo(...q(0,h)); G.lineTo(...q(1,h)); G.stroke();
  if(vinduer) for(let k=.25;k+.45<len;k+=.8) poly([q(k/len,h*.45),q((k+.45)/len,h*.45),q((k+.45)/len,h*.82),q(k/len,h*.82)],'#bfe6ff','#ffffff',1);
}
function side(a,b,h,c,dor,vinduer){
  if(dor===null) return vegg(a,b,h,c,vinduer);
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]), t0=Math.max(0,(dor+.1)/len), t1=Math.min(1,(dor+.9)/len);
  const m=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  vegg(a,m(t0),h,c,false); vegg(m(t1),b,h,c,false);
  for(const t of [t0,t1]){const [i,j]=m(t); boks(i-.04,j-.04,0,.08,.08,22,'#e9ecef');}
  poly([P(...m(t0),22),P(...m(t1),22),P(...m(t1),18),P(...m(t0),18)],'#e9ecef','#00000030',.5);
}
function sprite(u,dorside,dorpos){
  const it=ITEM[u.id], [b,h]=dims(it,u.r), nokkel=[u.id,u.r,u.niv,dorside,dorpos].join();
  let s=spriter.get(nokkel); if(s) return s;
  const c=document.createElement('canvas'), mx=14, topp=66;
  const w=(b+h)*TW/2+mx*2, ht=(b+h)*TH/2+topp+12, ox=h*TW/2+mx, oy=topp;
  c.width=w*SS; c.height=ht*SS; const forrige=G; G=c.getContext('2d'); G.setTransform(SS,0,0,SS,ox*SS,oy*SS);
  if(it.cat==='pynt'){
    if(u.id==='benk') benk(.5,.5); else if(u.id==='blomst') blomster(.5,.5); else if(u.id==='ballong') ballonger(.5,.5); else if(u.id==='tre'){boks(.22,.22,0,.56,.56,4,'#c9b79c'); tre(.5,.5);} else fontene(0,0);
  }else{
    // gulv med teppe i midten
    const [g1,g2,t1]={mat:['#fdf1d6','#f8e6bd','#9fd39a'],klar:['#ffd9d6','#fbc9c8','#c96f73'],kafe:['#f7e0c3','#efd1ab','#d98e6a'],kiosk:['#fff0c9','#fbe3a8','#f4a261'],sport:['#cdeee2','#b7e3d4','#4f9fcf'],dyr:['#e5f4c9','#d6ecaf','#8cc0a0'],hjem:['#eadcf7','#ddcbf0','#a98bd0'],wc:['#e3f4fb','#cde9f6','#a9d6ea']}[it.cat];
    poly(flate(0,0,b,h),g1);
    for(let i=0;i<b*3;i++) for(let j=0;j<h*3;j++) if((i+j)%2) poly(flate(i/3,j/3,1/3,1/3),g2);
    poly(flate(.3,.45,b-.6,h-.65),t1,'#ffffffcc',2); poly(flate(.42,.57,b-.84,h-.89),null,'#ffffff80',1);
    const d=sd=>dorside===sd?dorpos:null, v=tone(it.farge,1.55);
    side([0,0],[b,0],32,v,d('N'),true); side([0,0],[0,h],32,tone(it.farge,1.45),d('V'),true);
    for(const t of innredning(it,b,h)) t.f();
    side([b,0],[b,h],13,'#c4ecff66',d('O'),false); side([0,h],[b,h],13,'#d8f4ff66',d('S'),false);
    for(const [i,j] of [[b,0],[b,h],[0,h]]) boks(i-.035,j-.035,0,.07,.07,15,'#f4f6fb');
    // dørmatte
    const m={N:[dorpos+.2,-.12,.6,.2],S:[dorpos+.2,h-.08,.6,.2],V:[-.12,dorpos+.2,.2,.6],O:[b-.08,dorpos+.2,.2,.6]}[dorside];
    poly(flate(...m),it.farge);
    // skilt
    const [sx,sy]=P(0,0,40), midt=sx+(b-h)*TW/8;
    G.font='bold 10px -apple-system,system-ui,sans-serif'; G.textAlign='center'; G.textBaseline='middle';
    const tekst=it.navn+(u.niv>1?' '+'★'.repeat(u.niv-1):''), tw=G.measureText(tekst).width+14;
    G.fillStyle=it.farge; G.strokeStyle='#ffffff'; G.lineWidth=1.5; G.beginPath();
    G.roundRect?G.roundRect(midt-tw/2,sy-10,tw,16,5):G.rect(midt-tw/2,sy-10,tw,16); G.fill(); G.stroke();
    G.fillStyle='#ffffff'; G.fillText(tekst,midt,sy-1.5);
  }
  G=forrige; s={c,dx:-ox,dy:-oy,w,h:ht}; spriter.set(nokkel,s); return s;
}

// ---------- tomt, ganger og omgivelser ----------
function bakken(S){
  const W=S.w,H=S.h;
  poly(flate(-.6,-.6,W+1.2,H+1.2),'#e8e4f2','#b9b3d0',1.5);
  const gang=(x,y)=>S.gang[key(x,y)];
  for(let x=0;x<W;x++) for(let y=0;y<H;y++){
    if(gang(x,y)){
      poly(flate(x,y,1,1),(x+y)%2?'#bfe3f8':'#c9e9fb','#ffffffb0',.8);
      poly([P(x+.5,y+.3),P(x+.7,y+.5),P(x+.5,y+.7),P(x+.3,y+.5)],'#ffffff70');
      G.strokeStyle='#6fa8dc'; G.lineWidth=2.5;
      for(const [nx,ny,a,b] of [[x-1,y,[x,y],[x,y+1]],[x+1,y,[x+1,y],[x+1,y+1]],[x,y-1,[x,y],[x+1,y]],[x,y+1,[x,y+1],[x+1,y+1]]])
        if(!gang(nx,ny)){G.beginPath(); G.moveTo(...P(...a)); G.lineTo(...P(...b)); G.stroke();}
    }else{ // ledig lokale
      poly(flate(x,y,1,1),(x+y)%2?'#efeaf6':'#f4f0fa','#d5cfe6',.6);
    }
  }
  // bakvegger med vinduer
  vegg([0,0],[W,0],30,'#f6e3d0',true); vegg([0,0],[0,H],30,'#ead2c4',true);
}
function omgivelser(S){
  const W=S.w,H=S.h;
  poly(flate(-1.6,H+1.6,W+3.2,1.6),'#6b7078');
  for(let x=-1.4;x<W+1.4;x+=1) poly(flate(x,H+2.37,.5,.07),'#ffffffaa');
  for(let y=.5;y<H;y+=2.2) tre(-1.3,y,1.1);
  for(let x=.8;x<W;x+=2.2) tre(x,-1.3,1.1);
  for(let y=1;y<H;y+=2.5) tre(W+1.3,y,.9);
}
function front(S){ // lav glassvegg foran og inngangsportal
  const [ix]=inngang(S), H=S.h, W=S.w;
  vegg([0,H],[ix-.05,H],6,'#b8d8e8',false); vegg([ix+1.05,H],[W,H],6,'#b8d8e8',false); vegg([W,0],[W,H],6,'#a9cbdd',false);
  for(const i of [ix-.12,ix+1.02]) boks(i,H-.05,0,.1,.1,38,'#1f2a37');
  poly([P(ix-.12,H,38),P(ix+1.12,H,38),P(ix+1.12,H,28),P(ix-.12,H,28)],'#1f2a37');
  const [x,y]=P(ix+.5,H,33); G.save(); G.translate(x,y); G.rotate(Math.atan2(TH,TW)); G.fillStyle='#ffd166'; G.font='bold 8px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillText('INNGANG',0,0); G.restore();
  for(const i of [ix-.55,ix+1.55]) blomster(i,H+.55);
  benk(ix-1.8,H+.6); tre(ix+3,H+.8,.8);
}

function soppel(x,y,type){
  const [px,py]=P(x+.42,y+.55);
  G.fillStyle=type===2?'#7a4a21aa':'#8d7b4aaa'; for(const [dx,dy,r] of [[0,0,7],[7,2,4],[-6,3,3]]){G.beginPath(); G.ellipse(px+dx,py+dy,r,r*.5,0,0,7); G.fill();}
  if(type===1){G.fillStyle='#e63946'; G.fillRect(px+2,py-6,5,7); G.fillStyle='#fff'; G.fillRect(px+2,py-4,5,2);}
  if(type===3){poly([[px-7,py-2],[px,py-7],[px+3,py-1]],'#ffffff','#999999',.7);}
}
function vasker(x,y,fase,vasking){
  person(x,y,'#ffc300',fase,4);
  const s=vasking?Math.sin(vasking*12)*4:0;
  G.strokeStyle='#8b5a2b'; G.lineWidth=1.8; G.beginPath(); G.moveTo(x+4,y-13); G.lineTo(x+11+s,y-1); G.stroke();
  G.fillStyle='#4cc9f0'; G.beginPath(); G.ellipse(x+11+s,y,5,2.5,0,0,7); G.fill();
}
