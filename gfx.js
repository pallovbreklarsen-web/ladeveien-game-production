'use strict';
// All grafikk. Koordinater i ruter (i,j) og høyde z i piksler.
const TW=64, TH=32, SS=4; // SS = oppløsning på forhåndstegnede bygg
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
  boks(i-.36,j-.36,0,.72,.72,6,'#c9b79c'); poly(flate(i-.31,j-.31,.62,.62,6),'#5b3a29');
  const liste=[['tulipan','#ff4d6d'],['solsikke'],['rose','#d00033'],['prestekrage'],['tulipan','#ffd23f'],['rose','#ff8fab'],['tulipan','#9d4edd']];
  let n=0; for(const [a,b] of [[-.2,-.2],[0,-.2],[-.2,0],[.2,-.2],[0,0],[-.2,.2],[.2,0],[0,.2],[.2,.2]]){const [t,c]=liste[n++%liste.length]; const [x,y]=P(i+a,j+b,6); VARE[t](x,y,c);}
}
function benk(i,j,niv=1){
  const [tre_,pute]=[['#eef1f7','#6f8ff0'],['#8b5a2b','#e8590c'],['#c9a227','#9c36b5']][niv-1];
  skygge(i,j,niv>1?20:17);
  if(niv>1){boks(i-.4,j-.2,5,.62,.07,11,tre_); for(const d of [-.44,.18]) boks(i+d,j-.18,5,.05,.34,6,tre_);}   // rygg og armlener
  boks(i-.4,j-.15,0,.8,.3,5,tre_); boks(i-.37,j-.12,5,.54,.24,3,pute); boks(i+.2,j-.12,5,.17,.24,5,'#f4efe4'); plante(i+.29,j,10,niv>2?.95:.65);
  if(niv>2){plante(i-.45,j+.2,0,.6); for(const d of [-.2,0]) prikk(i+d,j-.17,19,1.6,'#ffe066');}
}
function automat(u){
  const it=ITEM[u.id]; skygge(.5,.5,20);
  boks(.18,.24,0,.64,.52,42,it.farge); boks(.16,.22,42,.68,.56,4,tone(it.farge,1.45));
  poly([P(.24,.77,36),P(.62,.77,36),P(.62,.77,14),P(.24,.77,14)],'#e7f5ff','#ffffff',1);
  for(let r=0;r<3;r++) for(let k=0;k<3;k++) prikk(.3+k*.12,.77,31-r*7,2,u.id==='kaffeaut'?'#8b5a2b':fg(r*3+k+u.id.length));
  poly([P(.68,.77,34),P(.77,.77,34),P(.77,.77,22),P(.68,.77,22)],'#343a40');
  poly([P(.28,.77,9),P(.66,.77,9),P(.66,.77,4),P(.28,.77,4)],'#212529');
  const [x,y]=P(.5,.5,56); sirk(x,y,9,'#ffffff'); G.font='11px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#000'; G.fillText(it.ikon,x,y+1);
}
function fontene(i,j){
  boks(i+.15,j+.15,0,1.7,1.7,7,'#cfd4da'); poly(flate(i+.27,j+.27,1.46,1.46,7),'#58b7e8');
  boks(i+.85,j+.85,7,.3,.3,12,'#dde2e8'); boks(i+.7,j+.7,19,.6,.6,3,'#cfd4da');
  for(let k=0;k<22;k++){const a=k*2.4, r=.12+(k%5)*.09; prikk(i+1+Math.cos(a)*r,j+1+Math.sin(a)*r,31-r*34,1.6,'#d9f3ff');}
}
const HAR=['#4a2a18','#1d1a22','#e3a84a','#a8431d','#6b4a8e','#c9c4bd'];
const HUD=['#ffd9b5','#f7c9a0','#e8b088','#c98e62','#9c6b45'], BUKSE=['#3a3f63','#2f4858','#5b4636','#24262e','#4a6fa5','#7a5c8e'], SKO=['#2b2b33','#ffffff','#8b3a2b','#1f4e79'];
let utenFolk=false; // når senteret er stengt, tegnes butikkene uten folk
function person(x,y,farge,fase,pose){ // skjermkoordinater for føttene
  if(utenFolk) return;
  const skurk=farge==='skurk'; if(skurk) farge='#f4f4f4';
  const s=fase?Math.sin(fase)*2.6:0, hopp=fase?Math.abs(Math.cos(fase))*1.1:0;
  const hud=HUD[pose%5===0?3:pose%11===0?4:pose%3===0?1:pose%7===0?2:0], bukse=skurk?'#f4f4f4':BUKSE[pose%BUKSE.length], sko=skurk?'#111111':SKO[pose%SKO.length];
  const linje=(x1,y1,x2,y2,c,w)=>{G.strokeStyle=c; G.lineWidth=w; G.beginPath(); G.moveTo(x1,y1); G.lineTo(x2,y2); G.stroke();};
  const prikk_=(a,b,r,c)=>{G.fillStyle=c; G.beginPath(); G.arc(a,b,r,0,7); G.fill();};
  G.lineCap='round';
  G.fillStyle='#1e2a5030'; G.beginPath(); G.ellipse(x,y,6.8,3.2,0,0,7); G.fill();
  // bein og sko
  for(const [d,f] of [[-2.1,s],[2.1,-s]]){
    linje(x+d,y-7.5,x+d+f,y-2,bukse,3);
    if(skurk) for(const h of [.3,.7]) linje(x+d+f*h-1.4,y-7.5+5.5*h,x+d+f*h+1.4,y-7.5+5.5*h,'#111',1.1);
    G.fillStyle=sko; G.beginPath(); G.ellipse(x+d+f+.5,y-1.3,2.1,1.4,0,0,7); G.fill();
  }
  y-=hopp;
  const har=HAR[pose%HAR.length], stil=pose%6;
  if(!skurk&&stil===1){G.fillStyle=har; G.beginPath(); G.ellipse(x,y-17,7.2,8.6,0,0,7); G.fill();}   // langt hår
  if(!skurk&&stil===3){prikk_(x-6.4,y-17.5,2.6,har); linje(x-6.4,y-16,x-7-s*.3,y-11,har,2.6);}       // hestehale
  // armer bak overkroppen
  for(const [d,f] of [[-4,-s],[4,s]]){linje(x+d,y-12.6,x+d*1.45+f*.45,y-7.6,skurk?'#f4f4f4':farge,2.4); prikk_(x+d*1.5+f*.55,y-6.8,1.35,hud);}
  // overkropp
  const kropp=()=>{G.beginPath(); G.moveTo(x-5,y-6); G.lineTo(x-4.3,y-13); G.quadraticCurveTo(x,y-16.2,x+4.3,y-13); G.lineTo(x+5,y-6); G.closePath();};
  G.fillStyle=farge; kropp(); G.fill();
  if(skurk){G.save(); kropp(); G.clip(); G.fillStyle='#111'; for(let h=-15;h<-6;h+=3.2) G.fillRect(x-7,y+h,14,1.6); G.restore();}
  else{
    G.fillStyle='#ffffff30'; G.fillRect(x-4,y-13,2.2,6.2);   // lys på siden
    if(pose%4===0){linje(x,y-13.5,x,y-6.5,'#00000055',.8); for(const k of [-11.5,-9,-6.8]) prikk_(x+1.2,y+k,.55,'#fff');}  // jakke
    else if(pose%4===1) for(const h of [-11.5,-8.8]) linje(x-4.2,y+h,x+4.2,y+h,'#ffffffaa',1);                              // striper
    else if(pose%4===2) prikk_(x,y-10,1.9,'#ffffffcc');                                                                      // trykk
    linje(x-4.6,y-6.3,x+4.6,y-6.3,'#00000050',1.2);                                                                          // belte
  }
  G.strokeStyle='#00000040'; G.lineWidth=.7; kropp(); G.stroke();
  G.fillStyle=hud; G.fillRect(x-1.5,y-15.6,3,2);             // hals
  prikk_(x-5.6,y-18.8,1.3,hud); prikk_(x+5.6,y-18.8,1.3,hud);
  G.fillStyle=hud; G.beginPath(); G.arc(x,y-19,5.8,0,7); G.fill(); G.strokeStyle='#00000035'; G.lineWidth=.7; G.stroke();
  if(skurk){
    G.fillStyle='#111'; G.beginPath(); G.roundRect?G.roundRect(x-6,y-21,12,4.6,2.2):G.rect(x-6,y-21,12,4.6); G.fill();   // skurkemaske
    for(const e of [-2.2,2.2]){prikk_(x+e,y-18.7,1.35,'#fff'); prikk_(x+e,y-18.7,.65,'#111');}
    G.fillStyle='#22252e'; G.beginPath(); G.arc(x,y-21,5.9,Math.PI,0); G.fill(); G.fillRect(x-6.2,y-21.6,12.4,1.4);       // lue
    linje(x-1.6,y-15.6,x+1.8,y-15.9,'#7a3b2e',.8);
    return;
  }
  for(const e of [-2.1,2.1]){prikk_(x+e,y-18.2,1.15,'#fff'); prikk_(x+e+.15,y-18,.8,'#2b2036'); linje(x+e-1,y-20,x+e+1,y-20.2,har,.6);}
  linje(x,y-17.8,x+.3,y-16.8,'#00000030',.7);
  G.strokeStyle='#a0453a'; G.lineWidth=.8; G.beginPath(); G.arc(x,y-16.6,1.6,.35,2.8); G.stroke();
  prikk_(x-3.7,y-16.7,1,'#ff7b7b55'); prikk_(x+3.7,y-16.7,1,'#ff7b7b55');
  if(stil===4){const lue=fg(pose); G.fillStyle=lue; G.beginPath(); G.arc(x,y-21,6,Math.PI,0); G.fill(); G.fillRect(x-1,y-21.8,8.4,1.6); prikk_(x,y-27,1,'#fff');}  // caps
  else{
    G.fillStyle=har; G.beginPath(); G.arc(x,y-20,6.3,3.05,6.38); G.quadraticCurveTo(x+1,y-21.5,x-6.3,y-19.4); G.fill();
    if(stil===2) prikk_(x,y-26.5,2.6,har);                                                     // hårtopp
    if(stil===5) for(let a=0;a<6;a++) prikk_(x-5+a*2,y-23.6-Math.sin(a*.63)*2,2.1,har);        // krøller
  }
  if(pose%8===3){G.strokeStyle='#333'; G.lineWidth=.6; for(const e of [-2.2,2.2]){G.beginPath(); G.arc(x+e,y-18.1,1.9,0,7); G.stroke();} linje(x-.3,y-18.2,x+.3,y-18.2,'#333',.6);}  // briller
  if(pose%3===0){const c=['#ff6f91','#ffc75f','#6c9bff'][pose%9/3|0]; G.strokeStyle='#555'; G.lineWidth=.7; G.beginPath(); G.arc(x+7.4,y-7.4,1.8,3.14,6.28); G.stroke(); G.fillStyle=c; G.fillRect(x+5.2,y-7.2,4.6,5.4); G.fillStyle='#ffffff88'; G.fillRect(x+6,y-5.6,3,1);}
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

// ---------- gjenkjennelige varer (tegnes rett mot spilleren; x,y = bunnen av varen) ----------
const ell=(x,y,rx,ry,c,rot=0)=>{G.fillStyle=c; G.beginPath(); G.ellipse(x,y,rx,ry,rot,0,7); G.fill();};
const sirk=(x,y,r,c)=>ell(x,y,r,r,c);
const rekt=(x,y,w,h,c)=>{G.fillStyle=c; G.fillRect(x,y,w,h);};
const strek=(pts,c,lw=.8)=>{G.strokeStyle=c; G.lineWidth=lw; G.lineCap='round'; G.beginPath(); pts.forEach((p,i)=>i?G.lineTo(...p):G.moveTo(...p)); G.stroke();};
const form=(pts,c,kant='#0000003a')=>poly(pts,c,kant,.35);
function blomst1(x,y,type,c){ // én blomst med stilk og blader
  strek([[x,y],[x,y-7]],'#2e8b3a',.8); ell(x-1.6,y-3,1.9,.8,'#3fa34d',.6); ell(x+1.6,y-4,1.9,.8,'#3fa34d',-.6);
  if(type===0){form([[x-2.4,y-11],[x-1.1,y-9.4],[x,y-11.4],[x+1.1,y-9.4],[x+2.4,y-11],[x+2,y-7.4],[x,y-6.4],[x-2,y-7.4]],c);} // tulipan
  else if(type===1){sirk(x,y-9,2.8,c); strek([[x-1.4,y-9.4],[x,y-10.6],[x+1.4,y-9],[x,y-7.8],[x-.8,y-9],[x+.3,y-9.4]],'#00000055',.5);} // rose
  else{const n=type===2?10:8, k=type===2?'#ffd21f':'#ffffff'; for(let a=0;a<n;a++){const v=a*6.283/n; ell(x+Math.cos(v)*2.5,y-9+Math.sin(v)*2.5,1.9,.9,k,v);} sirk(x,y-9,1.6,type===2?'#6b3f17':'#ffc400');} // solsikke, prestekrage
}
const VARE={
  tskjorte:(x,y,c)=>form([[x-2,y-8],[x-4.5,y-6.4],[x-3.4,y-4.4],[x-2.4,y-5],[x-2.4,y],[x+2.4,y],[x+2.4,y-5],[x+3.4,y-4.4],[x+4.5,y-6.4],[x+2,y-8],[x,y-7]],c),
  kjole:(x,y,c)=>{form([[x-1.8,y-9],[x+1.8,y-9],[x+1.2,y-5.6],[x+4,y],[x-4,y],[x-1.2,y-5.6]],c); rekt(x-1.3,y-6,2.6,.8,'#ffffffcc');},
  bukse:(x,y,c)=>{form([[x-2.6,y-9],[x+2.6,y-9],[x+3,y],[x+.8,y],[x,y-5.6],[x-.8,y],[x-3,y]],c); rekt(x-2.6,y-9,5.2,1,'#5a3b22');},
  dress:(x,y,c)=>{form([[x-3.4,y-8],[x,y-9],[x+3.4,y-8],[x+3,y],[x-3,y]],c); form([[x-1.4,y-8.6],[x,y-4],[x+1.4,y-8.6]],'#ffffff'); strek([[x,y-7.8],[x,y-4]],'#c1121f',1);},
  brettet:(x,y,c)=>{for(let k=0;k<3;k++){rekt(x-3.4,y-2-k*2.1,6.8,1.9,k===1?tone(c,1.4):c); rekt(x-1,y-2-k*2.1,2,.7,'#ffffffaa');}},
  sko:(x,y,c)=>{form([[x-4,y],[x-4,y-3.6],[x-1.6,y-4],[x,y-2.4],[x+3.8,y-1.8],[x+4.2,y]],c); rekt(x-4,y-.8,8.2,.9,'#ffffff'); strek([[x-1.4,y-3],[x+.2,y-2.2]],'#fff',.5);},
  eple:(x,y,c='#e5322d')=>{sirk(x-1.1,y-2.8,2.5,c); sirk(x+1.1,y-2.8,2.5,c); strek([[x,y-4.8],[x+.6,y-6.6]],'#5b3a1a',.7); ell(x+1.8,y-6.2,1.5,.8,'#3fa34d',-.4); sirk(x-1.8,y-3.6,.7,'#ffffff99');},
  banan:(x,y)=>{for(const d of [0,1.6]){G.strokeStyle=d?'#f4c20d':'#ffe135'; G.lineWidth=2; G.lineCap='round'; G.beginPath(); G.arc(x-.5+d*.4,y-6.4+d,4.6,.35,2.2); G.stroke();} sirk(x+3.8,y-5,.7,'#5b3a1a');},
  gulrot:(x,y)=>{for(const d of [-2,1.4]){form([[x+d-1.3,y-5],[x+d+1.3,y-5],[x+d+.2,y]],'#f77f00'); strek([[x+d,y-5],[x+d-1.2,y-7.6]],'#3fa34d',.8); strek([[x+d,y-5],[x+d+1.2,y-7.6]],'#3fa34d',.8);}},
  melk:(x,y,c='#1d70c9')=>{rekt(x-2.4,y-7,4.8,7,'#ffffff'); form([[x-2.4,y-7],[x,y-9],[x+2.4,y-7]],'#e9ecef'); rekt(x-2.4,y-4.6,4.8,2.6,c); sirk(x,y-3.3,.8,'#fff');},
  brod:(x,y)=>{ell(x,y-2.6,4.2,2.8,'#c8833a'); ell(x,y-3.4,3.6,1.8,'#e0a458'); for(const d of [-1.8,0,1.8]) strek([[x+d-.6,y-4.4],[x+d+.6,y-2.6]],'#9c5f22',.7);},
  flaske:(x,y,c)=>{rekt(x-1.6,y-6.6,3.2,6.6,c); rekt(x-.7,y-9.2,1.4,2.8,c); rekt(x-.8,y-10,1.6,1,'#e63946'); rekt(x-1.6,y-4.6,3.2,2.2,'#fff8');},
  kamera:(x,y)=>{rekt(x-4.500,y-6,9,6,'#212529'); rekt(x-2.500,y-7.500,4,1.6,'#212529'); sirk(x+.5,y-3,2.6,'#495057'); sirk(x+.5,y-3,1.5,'#74c0fc'); sirk(x-3,y-4.800,.6,'#fa5252');},
  objektiv:(x,y)=>{rekt(x-2.600,y-7,5.2,7,'#1a1b1e'); rekt(x-2.600,y-5,5.2,1,'#adb5bd'); ell(x,y-7,2.6,1.2,'#74c0fc');},
  skinke:(x,y)=>{strek([[x,y-14],[x,y-10]],'#8d6e53',.8); ell(x,y-5,3.4,5.500,'#a8453a'); ell(x-.6,y-6,1.6,3,'#d9756a'); rekt(x-1,y-11.500,2,2.6,'#f1e3c6');},
  eske:(x,y,c)=>{rekt(x-2.8,y-8,5.6,8,c); rekt(x-2.8,y-8,5.6,1.8,'#ffffffcc'); sirk(x,y-3.2,1.7,'#ffe066'); sirk(x+.5,y-3.6,.6,'#c8833a');},
  hermetikk:(x,y,c)=>{rekt(x-2.3,y-5,4.6,5,'#c9ced6'); rekt(x-2.3,y-3.9,4.6,2.8,c); ell(x,y-5,2.3,.9,'#eef1f4');},
  ost:(x,y)=>{form([[x-4,y],[x-4,y-3],[x+4,y-6],[x+4,y]],'#ffd23f'); sirk(x-1.5,y-1.8,.9,'#d99a00'); sirk(x+2,y-3,.7,'#d99a00');},
  tulipan:(x,y,c)=>blomst1(x,y,0,c), rose:(x,y,c)=>blomst1(x,y,1,c), solsikke:(x,y)=>blomst1(x,y,2), prestekrage:(x,y)=>blomst1(x,y,3),
  fisk:(x,y,c='#ff7b00')=>{ell(x-.5,y-2.5,3,1.9,c); form([[x+2,y-2.5],[x+4.6,y-4.6],[x+4.6,y-.4]],c); sirk(x-2,y-3,.55,'#111');},
  hund:(x,y,c='#b5762e')=>{ell(x,y-3,3.6,3,c); sirk(x-1,y-7.4,2.9,c); ell(x-3.6,y-7.2,1.2,2.4,'#6f4518',.3); ell(x+1.6,y-7.2,1.2,2.4,'#6f4518',-.3); ell(x-1,y-6.3,1.6,1.2,'#f3ddbd'); sirk(x-1,y-6.8,.6,'#111'); sirk(x-2,y-8.2,.5,'#111'); sirk(x,y-8.2,.5,'#111'); strek([[x+3.2,y-3],[x+5,y-6]],c,1.2);},
  katt:(x,y,c='#8d8f99')=>{ell(x,y-3,3,3,c); sirk(x,y-7,2.7,c); form([[x-2.6,y-8],[x-2.2,y-11],[x-.6,y-9.4]],c); form([[x+2.6,y-8],[x+2.2,y-11],[x+.6,y-9.4]],c); sirk(x-1,y-7.3,.55,'#1b4332'); sirk(x+1,y-7.3,.55,'#1b4332'); sirk(x,y-6.3,.45,'#ff8fab'); strek([[x+2.6,y-1.5],[x+4.8,y-4],[x+4,y-6]],c,1.2);},
  kanin:(x,y)=>{ell(x,y-2.8,3,2.8,'#f1ede8'); sirk(x,y-6.6,2.4,'#f1ede8'); ell(x-1.1,y-10,1,2.8,'#f1ede8',-.15); ell(x+1.1,y-10,1,2.8,'#f1ede8',.15); ell(x-1.1,y-10,.4,1.8,'#ffafc5',-.15); sirk(x-.9,y-7,.5,'#111'); sirk(x+.9,y-7,.5,'#111');},
  sekk:(x,y,c)=>{form([[x-3.4,y],[x-3,y-8],[x+3,y-8],[x+3.4,y]],c); rekt(x-3,y-8.8,6,1.2,'#00000055'); sirk(x,y-3.8,2,'#fff'); sirk(x,y-3.4,.8,'#6f4518'); for(const d of [-1,0,1]) sirk(x+d,y-4.9,.4,'#6f4518');},
  bein:(x,y)=>{strek([[x-2.6,y-2.6],[x+2.6,y-2.6]],'#f8f1e0',1.8); for(const dx of [-2.9,2.9]){sirk(x+dx,y-3.6,1.2,'#f8f1e0'); sirk(x+dx,y-1.6,1.2,'#f8f1e0');}},
  fotball:(x,y)=>{sirk(x,y-3.6,3.6,'#ffffff'); form([[x,y-5.2],[x+1.5,y-4],[x+.9,y-2.3],[x-.9,y-2.3],[x-1.5,y-4]],'#111'); for(let a=0;a<5;a++){const v=a*1.257-1.57; sirk(x+Math.cos(v)*3.1,y-3.6+Math.sin(v)*3.1,.7,'#111');} G.strokeStyle='#333'; G.lineWidth=.4; G.beginPath(); G.arc(x,y-3.6,3.6,0,7); G.stroke();},
  basket:(x,y)=>{sirk(x,y-3.6,3.6,'#f77f00'); strek([[x-3.6,y-3.6],[x+3.6,y-3.6]],'#3a1f00',.5); strek([[x,y-7.2],[x,y]],'#3a1f00',.5);},
  manual:(x,y)=>{strek([[x-3,y-2.6],[x+3,y-2.6]],'#aeb4bd',1.4); for(const dx of [-3.6,3.6]){rekt(x+dx-1,y-5,2,4.8,'#2b2d42');}},
  ski:(x,y,c)=>{for(const d of [-1.6,1.6]){strek([[x+d,y],[x+d,y-17],[x+d+1,y-19]],c,1.5); rekt(x+d-.9,y-8,1.8,1.6,'#222');}},
  sykkel:(x,y,c='#e63946')=>{G.strokeStyle='#222'; G.lineWidth=1.3; for(const dx of [-6,6]){G.beginPath(); G.arc(x+dx,y-4.5,4.5,0,7); G.stroke(); sirk(x+dx,y-4.5,.8,'#888');} strek([[x-6,y-4.5],[x-1,y-11],[x+5,y-10],[x,y-4.5],[x-6,y-4.5]],c,1.2); strek([[x-1,y-11],[x,y-4.5]],c,1.2); strek([[x+6,y-4.5],[x+4,y-13],[x+6.5,y-13.5]],c,1.2); strek([[x-3,y-12],[x+.5,y-12]],'#222',1.5);},
  bamse:(x,y,c='#c68642')=>{ell(x,y-3,3,3.2,c); sirk(x,y-7.6,2.7,c); sirk(x-2.2,y-9.6,1.2,c); sirk(x+2.2,y-9.6,1.2,c); ell(x,y-6.8,1.3,1,'#f3ddbd'); sirk(x-.9,y-8.3,.45,'#111'); sirk(x+.9,y-8.3,.45,'#111'); sirk(x,y-7.1,.45,'#111'); sirk(x-2.4,y-1,1.3,c); sirk(x+2.4,y-1,1.3,c);},
  lampe:(x,y,c='#ffd166')=>{ell(x,y-.6,2.4,.9,'#555'); strek([[x,y-.6],[x,y-7]],'#555',1); form([[x-2,y-11],[x+2,y-11],[x+3.6,y-6.4],[x-3.6,y-6.4]],c); ell(x,y-6.2,3.4,1,'#fff3b0aa');},
  pute:(x,y,c)=>{form([[x-4,y-7],[x,y-6],[x+4,y-7],[x+3,y-3.5],[x+4,y],[x,y-1],[x-4,y],[x-3,y-3.5]],c); sirk(x,y-3.5,.8,'#ffffffcc');},
  vase:(x,y,c)=>{blomst1(x-1,y-3,0,'#ff4d6d'); blomst1(x+1.4,y-4,3); form([[x-1.4,y-6],[x+1.4,y-6],[x+1,y-4.6],[x+2.8,y-2],[x+1.6,y],[x-1.6,y],[x-2.8,y-2],[x-1,y-4.6]],c);},
  boker:(x,y)=>{['#c1121f','#1d3557','#2a9d8f','#e9c46a'].forEach((c,k)=>rekt(x-3.6+k*1.9,y-7+(k%2),1.7,7-(k%2),c));},
  burger:(x,y)=>{ell(x,y-1.4,4,1.5,'#d98c3f'); rekt(x-4,y-3.6,8,1.6,'#6b3419'); rekt(x-4.2,y-4.4,8.4,.9,'#59b32c'); rekt(x-4,y-5,8,.8,'#ffd23f'); G.fillStyle='#e9a04f'; G.beginPath(); G.arc(x,y-5,4,Math.PI,0); G.fill(); for(const d of [-2,0,2]) sirk(x+d,y-7.4+Math.abs(d)*.3,.4,'#fff3d0');},
  pommes:(x,y)=>{for(let k=0;k<5;k++) rekt(x-2.8+k*1.2,y-9+(k%2)*1.4,.9,5,'#ffd23f'); form([[x-3.2,y-5.6],[x+3.2,y-5.6],[x+2,y],[x-2,y]],'#d62828'); sirk(x,y-2.8,1,'#ffd23f');},
  brus:(x,y,c='#d62828')=>{form([[x-2.4,y-7],[x+2.4,y-7],[x+1.7,y],[x-1.7,y]],c); ell(x,y-7,2.5,.9,'#fff'); strek([[x+.4,y-7],[x+1.6,y-10.6]],'#fff',.9); rekt(x-2,y-4.6,4,1.6,'#fff');},
  pizza:(x,y)=>{ell(x,y-2.5,5.4,2.9,'#d98c3f'); ell(x,y-2.7,4.4,2.2,'#ffd23f'); for(const [a,b] of [[-2,-.4],[1.4,-1],[.2,.9],[2.6,.4],[-.6,-1.1]]) ell(x+a,y-2.7+b,.9,.6,'#c1121f'); strek([[x,y-2.7],[x+4.4,y-2.7]],'#b5651d',.5);},
  kopp:(x,y,c='#ffffff')=>{ell(x,y-.5,3.8,1.2,'#e9ecef'); form([[x-2.6,y-5],[x+2.6,y-5],[x+1.8,y-.8],[x-1.8,y-.8]],c); ell(x,y-5,2.6,.9,'#6f4518'); G.strokeStyle=c; G.lineWidth=1; G.beginPath(); G.arc(x+3,y-3,1.3,-1.4,1.6); G.stroke(); strek([[x-1,y-6.4],[x,y-8],[x-.6,y-9.4]],'#ffffffcc',.6);},
  kake:(x,y,c='#ff8fab')=>{form([[x-3,y-3.6],[x+3,y-3.6],[x+2.2,y],[x-2.2,y]],'#c8833a'); sirk(x-1.6,y-4.6,1.9,c); sirk(x+1.6,y-4.6,1.9,c); sirk(x,y-6.2,2,c); sirk(x,y-8.4,1,'#d00000');},
  croissant:(x,y)=>{for(const [dx,dy,r] of [[-3.4,-1.6,1.3],[-1.8,-2.8,1.9],[0,-3.2,2.3],[1.8,-2.8,1.9],[3.4,-1.6,1.3]]) sirk(x+dx,y+dy,r,'#d9933d'); strek([[x-1,y-4.8],[x-.4,y-1.4]],'#a5662a',.5); strek([[x+1.2,y-4.6],[x+.6,y-1.4]],'#a5662a',.5);},
  polse:(x,y)=>{ell(x,y-2.6,4.6,2,'#e0a458'); strek([[x-4,y-3.6],[x+4,y-3.6]],'#b23a1f',2.2); strek([[x-3,y-4],[x-1.5,y-3.2],[x,y-4],[x+1.5,y-3.2],[x+3,y-4]],'#ffd23f',.6);},
  godteri:(x,y,c)=>{sirk(x,y-3,2.2,c); form([[x-2,y-3],[x-4.4,y-4.8],[x-4.4,y-1.2]],c); form([[x+2,y-3],[x+4.4,y-4.8],[x+4.4,y-1.2]],c); sirk(x-.7,y-3.7,.6,'#fff8');},
  is:(x,y,c='#ff8fab')=>{form([[x-2.2,y-5.4],[x+2.2,y-5.4],[x,y]],'#d9933d'); sirk(x,y-7,2.6,c); sirk(x,y-9.8,2.1,'#fff1c1'); sirk(x,y-11.8,.8,'#d00000');},
  avis:(x,y,c)=>{rekt(x-3,y-8,6,8,'#fdfdfd'); rekt(x-3,y-8,6,2.4,c); for(let k=0;k<3;k++) rekt(x-2.2,y-4.6+k*1.4,4.4,.6,'#777');},
  mobil:(x,y,c='#4cc9f0')=>{rekt(x-2.2,y-8.6,4.4,8.6,'#222'); rekt(x-1.7,y-7.9,3.4,6.8,c); sirk(x,y-.6,.45,'#888');},
  laptop:(x,y,c='#90caf9')=>{rekt(x-4,y-7.4,8,5.6,'#9aa0a8'); rekt(x-3.4,y-6.8,6.8,4.4,c); form([[x-4,y-1.8],[x+4,y-1.8],[x+5,y],[x-5,y]],'#c9ced6');},
  hodetelefon:(x,y,c='#222222')=>{G.strokeStyle=c; G.lineWidth=1.3; G.beginPath(); G.arc(x,y-4,3.6,Math.PI,0); G.stroke(); ell(x-3.6,y-2.8,1.4,2.2,c); ell(x+3.6,y-2.8,1.4,2.2,c);},
  klosser:(x,y)=>{const k=(dx,dy,w,c)=>{rekt(x+dx,y+dy,w,3,c); for(let t=1.2;t<w;t+=2.4) rekt(x+dx+t-.7,y+dy-1,1.4,1,c);}; k(-4.6,-3,4.4,'#d01012'); k(.2,-3,4.4,'#0057b8'); k(-2.4,-7,4.8,'#ffd500');},
  lekebil:(x,y,c='#e63946')=>{rekt(x-4.4,y-4.4,8.8,3,c); form([[x-2.4,y-4.4],[x-1.4,y-7],[x+1.8,y-7],[x+3,y-4.4]],c); rekt(x-1,y-6.4,2.4,1.8,'#cfe9f7'); sirk(x-2.6,y-1.2,1.4,'#222'); sirk(x+2.6,y-1.2,1.4,'#222');},
  leppestift:(x,y,c='#d6336c')=>{rekt(x-1.5,y-4.6,3,4.6,'#222'); rekt(x-1.1,y-6,2.2,1.4,'#d4af37'); form([[x-1,y-6],[x-1,y-8.4],[x+1,y-9.6],[x+1,y-6]],c);},
  parfyme:(x,y,c='#f4a6c8')=>{rekt(x-2.8,y-5.6,5.6,5.6,c); rekt(x-.9,y-7,1.8,1.4,'#d4af37'); rekt(x-1.6,y-8.8,3.2,1.8,'#555'); rekt(x-2,y-4.8,1,3.8,'#ffffff88');},
  ring:(x,y,c='#d4af37')=>{ell(x,y-.8,3.6,1.3,'#3d3450'); G.strokeStyle=c; G.lineWidth=1.3; G.beginPath(); G.arc(x,y-3.8,2.4,0,7); G.stroke(); form([[x-1.4,y-6.8],[x,y-8.6],[x+1.4,y-6.8],[x,y-5.8]],'#bde9ff');},
  veske:(x,y,c='#8b5a2b')=>{G.strokeStyle=c; G.lineWidth=1; G.beginPath(); G.arc(x,y-6,2.4,Math.PI,0); G.stroke(); form([[x-4,y],[x-3.2,y-6],[x+3.2,y-6],[x+4,y]],c); sirk(x,y-4,.8,'#d4af37');},
  smultring:(x,y,c='#ff8fab')=>{ell(x,y-2.8,4,2.8,'#c8833a'); ell(x,y-3.3,3.6,2.2,c); ell(x,y-3.3,1.2,.7,'#7a4a20'); for(const [a,b] of [[-2,-.6],[1.8,-1],[.4,1],[-1,1.1]]) sirk(x+a,y-3.3+b,.35,'#fff');},
  kylling:(x,y)=>{for(const [a,b] of [[-2,-6.8],[0,-7.8],[2,-6.8]]) ell(x+a,y+b,1.9,1.5,'#c8833a'); form([[x-3.4,y-6],[x+3.4,y-6],[x+2.4,y],[x-2.4,y]],'#ffffff'); for(const d of [-2,0,2]) rekt(x+d-.45,y-5.6,.9,5.4,'#c1121f');},
  baguett:(x,y)=>{ell(x,y-2.6,5,2.1,'#e0a458'); strek([[x-4.2,y-2.8],[x+4.2,y-2.8]],'#59b32c',1.4); strek([[x-3.8,y-2],[x+3.8,y-2]],'#e63946',1); for(const d of [-2,0,2]) strek([[x+d-.6,y-4.6],[x+d+.6,y-3.6]],'#9c5f22',.6);},
  badebombe:(x,y,c='#ff8fab')=>{sirk(x,y-3.2,3.2,c); sirk(x-1,y-4.2,.9,'#ffffffaa'); sirk(x+1.2,y-2.4,.7,'#4cc9f0'); sirk(x-.6,y-1.8,.5,'#ffd166');},
  dorull:(x,y)=>{rekt(x-2,y-5,4,5,'#ffffff'); ell(x,y-5,2,.8,'#e9ecef'); ell(x,y-5,.7,.3,'#999');}
};
const vare=(i,j,z,type,c)=>{const [x,y]=P(i,j,z); VARE[type](x,y,c);};
// ---------- møbler ----------
const KULORT=['#e63946','#f4a261','#2a9d8f','#457b9d','#ff4d8d','#8e6bbf','#ffd23f','#ffffff','#2b2d42','#59b32c'];
const fargevalg=n=>KULORT[((n%KULORT.length)+KULORT.length)%KULORT.length];
// reol langs bakveggen (langs='i') eller sideveggen (langs='j'), med varer på hver hylle
function reol(i,j,len,langs,nivaer,varer,n,avst=.25){
  const d=.17, w=langs==='i'?len:d, dp=langs==='i'?d:len, H=nivaer*12+2;
  if(langs==='i') boks(i,j,0,len,.03,H,'#b9a189'); else boks(i,j,0,.03,len,H,'#b9a189');
  for(let niv=0;niv<nivaer;niv++){
    const z=2+niv*12;
    boks(i,j,z-2,w,dp,1.6,'#e9dcc6');
    for(let t=avst/2+.02,k=0;t<len-.06;t+=avst,k++){
      const v=varer[(niv+Math.floor(k/2))%varer.length];
      vare(langs==='i'?i+t:i+d*.7, langs==='i'?j+d*.7:j+t, z, v, fargevalg(n+niv*3+Math.floor(k/2)));
    }
  }
}
// disk/bord med varer oppå
function disk(i,j,w,d,h,c,varer,n,avst=.26){
  skygge(i+w/2,j+d/2,(w+d)*14); boks(i,j,0,w,d,h,c); boks(i-.02,j-.02,h,w+.04,d+.04,1.5,'#fff7ea');
  const rader=d>.34?2:1;
  for(let r=0;r<rader;r++) for(let t=avst/2,k=0;t<w-.04;t+=avst,k++){
    const v=varer[(k+r)%varer.length]; vare(i+t,j+d*(r+.65)/rader,h+1.5,v,fargevalg(n+k+r*4));
  }
}
// skråstilt kasse med frukt o.l.
function kurv(i,j,type,c){
  skygge(i+.2,j+.16,12); boks(i,j,0,.42,.32,7,'#a5713d'); boks(i+.02,j+.02,7,.38,.28,.6,'#6f4a22');
  for(const [a,b] of [[.09,.08],[.21,.08],[.33,.08],[.15,.17],[.27,.17],[.09,.27],[.21,.27],[.33,.27]]) vare(i+a,j+b,6,type,c);
}
// blomsterbøtte med en bukett av én sort
function botte(i,j,type,c){
  const [x,y]=P(i,j); skygge(i,j,7);
  for(const [dx,dy] of [[-3.5,-10],[3.5,-10],[-1.5,-13],[2,-13],[0,-9]]) VARE[type](x+dx,y+dy+4,c);
  form([[x-5.5,y-8],[x+5.5,y-8],[x+4,y+1],[x-4,y+1]],'#8fb8c9'); ell(x,y-8,5.5,1.6,'#cfe6ee55');
}
// klesstativ med plagg på hengere
function stativ(i,j,len,type,n,farger){
  skygge(i+len/2,j,len*22);
  boks(i,j,0,.03,.03,20,'#9aa0aa'); boks(i+len,j,0,.03,.03,20,'#9aa0aa'); boks(i,j,20,len+.03,.03,1,'#c3c8d0');
  for(let t=.11,k=0;t<len-.04;t+=.17,k++){const [x,y]=P(i+t,j,20); strek([[x,y],[x,y+2]],'#777',.5); VARE[type](x,y+11,farger?farger[(k+n)%farger.length]:fargevalg(n+k*3));}
}
function utstillingsdukke(i,j,type,c,c2){
  const [x,y]=P(i,j); skygge(i,j,7); strek([[x,y],[x,y-9]],'#8d8f99',1.4);
  if(type==='kjole') VARE.kjole(x,y-7,c); else{VARE.bukse(x,y-4,c2||'#34568b'); VARE[type](x,y-11,c);}
  sirk(x,y-21,3,'#e8ddd0');
}
function akvarium(i,j,w,n){
  boks(i,j,0,w,.24,9,'#5b4636'); boks(i,j,9,w,.24,13,'#63c3ee'); boks(i,j,22,w,.24,2,'#2b2d42');
  for(let t=.09,k=0;t<w-.05;t+=.17,k++){vare(i+t,j+.25,10+(k%3)*3.5,'fisk',['#ff7b00','#ffd60a','#ff4d6d','#ffffff'][(k+n)%4]);
    const [x,y]=P(i+t+.07,j+.25,10); strek([[x,y],[x-1,y-4],[x+1,y-7]],'#2e9e55',.9);}
  for(let t=.12;t<w;t+=.22) prikk(i+t,j+.25,18+(t*7%3),.8,'#ffffffaa');
}
function kasse(i,j){
  person(...P(i+.4,j-.08,0),'#1d3557',0,1);
  boks(i,j,0,.62,.28,11,'#8d6e53'); boks(i-.02,j-.02,11,.66,.32,1.5,'#f1e6d2'); boks(i+.12,j+.05,12.5,.14,.12,5,'#2b2d42');
}
function bord(i,j,mat,n){
  for(const [a,b] of [[-.26,.02],[.02,-.26]]){boks(i+a-.07,j+b-.07,0,.13,.13,5,'#c0843f'); boks(i+a-(a<0?.07:.07),j+b-.07,5,a<0?.03:.13,a<0?.13:.03,8,'#a86f30');}
  boks(i-.025,j-.025,0,.05,.05,9,'#555555'); const [x,y]=P(i,j,10); ell(x,y,11,5.6,'#f7f1e6'); ell(x,y+1,11,5,'#00000010');
  VARE[mat](x-3.5,y+1,fargevalg(n)); VARE[mat==='kopp'?'kake':'brus'](x+4.5,y+2,mat==='kopp'?'#ff8fab':'#d62828');
}
function menytavle(i,j,len,varer){ // lysende meny høyt på bakveggen
  poly([P(i,j,38),P(i+len,j,38),P(i+len,j,24),P(i,j,24)],'#1f2a37','#ffffff',.8);
  for(let t=.16,k=0;t<len-.08;t+=.32,k++) vare(i+t,j,27,varer[k%varer.length],fargevalg(k));
}
const rad=(fra,til,steg)=>{const r=[]; for(let v=fra;v<=til+1e-6;v+=steg) r.push(v); return r;};
function innredning(it,b,h){
  const c=it.cat, id=it.id, n=id.length, ting=[]; const add=(i,j,f)=>ting.push({d:i+j,f});
  if(id==='info'){
    add(.3,.2,()=>{boks(.2,.08,0,b-.4,.08,30,'#2563eb'); const [x,y]=P(b/2,.18,21); sirk(x,y,8,'#ffffff'); rekt(x-1.5,y-2,3,7,'#2563eb'); sirk(x,y-4.5,1.7,'#2563eb');});
    add(b/2,.45,()=>person(...P(b/2,.4),'#2563eb',0,3));
    add(b/2,.75,()=>disk(.25,.55,b-.5,.28,11,'#1d4ed8',['boker','boker','kopp'],n,.3));
    add(b-.3,h-.2,()=>plante(b-.3,h-.22,0,.8));
    return ting.sort((p,q)=>p.d-q.d);
  }
  if(id==='stell'){
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',2,['flaske','bamse','dorull','eske'],n,.27));
    add(.5,.6,()=>{boks(.2,.45,0,.6,.36,9,'#d9a066'); boks(.22,.47,9,.56,.32,3,'#ffd6e7'); const [x,y]=P(.5,.63,12); ell(x,y-2,5,3,'#ffd9b5'); sirk(x+4,y-4,3,'#ffd9b5');});
    add(b-.4,h-.35,()=>{barnevogn(...P(b-.45,h-.35)); person(...P(b-.8,h-.3),'#d9739f',0,3);});
    return ting.sort((p,q)=>p.d-q.d);
  }
  if(id==='bonn'){ // nøytralt, stille rom
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',1,['boker','vase','boker'],n,.27));
    for(const i of rad(.3,b-.7,.55)) add(i+.6,h*.5,()=>poly(flate(i,h*.35,.4,h*.45),'#7f9cbd','#e8d9a8',1.5));
    add(b-.2,.3,()=>plante(b-.2,.3,0,1)); add(.2,h-.2,()=>{const [x,y]=P(.22,h-.22); VARE.lampe(x,y,'#ffe9a8');});
    add(b*.6,h*.55,()=>{const [x,y]=P(b*.6,h*.55); ell(x,y-3,6,4,'#4b5d7a'); sirk(x,y-10,4.5,'#c98e62');});
    return ting.sort((p,q)=>p.d-q.d);
  }
  if(c==='helse'){
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',2,id==='fysio'?['manual','flaske','basket']:['flaske','eske','boker','hermetikk'],n,.3));
    const benk=(i,j,farge)=>{skygge(i+.4,j+.2,20); boks(i,j,0,.8,.38,7,'#adb5bd'); boks(i,j,7,.8,.38,3,farge);};
    if(id==='tann'){
      add(1,1,()=>{benk(.5,.7,'#22d3ee'); boks(.5,.7,10,.16,.38,9,'#0891b2'); strek([P(1.3,.6,0),P(1.3,.6,28),P(.95,.85,28)],'#8d99ae',1.6); const [x,y]=P(.95,.85,28); sirk(x,y,4,'#fff3b0'); person(...P(1.55,1.15),'#ffffff',0,2);});
    }else if(id==='lege'){
      add(1,1,()=>{benk(.3,.7,'#7dd3c0'); boks(.32,.72,10,.2,.34,3,'#ffffff'); person(...P(1.45,1),'#ffffff',0,5);});
      add(.3,h-.3,()=>{boks(.15,h-.5,0,.5,.3,9,'#d9a066'); const [x,y]=P(.4,h-.35,9); VARE.laptop(x,y);});
    }else{
      add(1,1,()=>{benk(.3,.7,'#60a5fa'); person(...P(1.45,1),'#2563eb',0,7);});
      add(.4,h-.3,()=>{const [x,y]=P(.45,h-.35); sirk(x,y-8,8,'#f97316'); sirk(x-2.5,y-10.5,2,'#ffffff66');});
      add(b-.5,.9,()=>{for(const d of [0,.4]) strek([P(b-.7+d,.9,0),P(b-.7+d,.9,30)],'#c8833a',2); for(let z=6;z<30;z+=6) strek([P(b-.7,.9,z),P(b-.3,.9,z)],'#c8833a',1.4);});
    }
    add(b-.4,h-.3,()=>{const [x,y]=P(b-.45,h-.35); boks(b-.65,h-.5,0,.45,.3,5,'#4a90d9'); person(x,y-4,'#f28ab2',0,4);});
    add(b-.15,h*.5,()=>plante(b-.18,h*.5,0,.9));
    return ting.sort((p,q)=>p.d-q.d);
  }
  const kass=()=>add(b-.5,h-.3,()=>kasse(b-.78,h-.36));
  if(id==='vinkjeller'){
    // mursteinsvegger, vinreoler, fat, smaksbord og levende lys
    const stein=(i,j,langs)=>{for(let r=0;r<4;r++) for(let k=0;k<(langs==='i'?b:h)*3;k++){const s=k/3+(r%2)*.16; if(s>(langs==='i'?b:h)-.3) continue; const z=3+r*7; strek(langs==='i'?[P(s,.01,z),P(s+.24,.01,z)]:[P(.01,s,z),P(.01,s+.24,z)],'#5d4f43',1);}};
    add(0,0,()=>{stein(0,0,'i'); stein(0,0,'j');});
    const vinreol=(i,j,len,langs)=>{const w=langs==='i'?len:.2, dp=langs==='i'?.2:len; boks(i,j,0,w,dp,26,'#5a3a22'); for(let r=0;r<4;r++) for(let t=.1;t<len-.05;t+=.14){const [x,y]=langs==='i'?P(i+t,j+dp,4+r*6):P(i+w,j+t,4+r*6); sirk(x,y,2.3,'#2a150c'); sirk(x,y,1.3,(r+Math.round(t*9))%5?'#3f7d4a':'#9d2235');} boks(i-.02,j-.02,26,w+.04,dp+.04,2,'#8a5a34');};
    add(.2,.1,()=>vinreol(.25,.05,b-.5,'i')); add(.1,h/2,()=>vinreol(.05,.4,h-.8,'j'));
    const fat=(i,j)=>{skygge(i,j,13); const [x,y]=P(i,j); ell(x,y-1,9,4.5,'#4a2c17'); rekt(x-9,y-15,18,14,'#8a5a34'); for(const d of [-4,0,4]) strek([[x+d,y-15],[x+d,y-1]],'#6b4226',.8); for(const z of [-13,-5]) strek([[x-9.4,y+z],[x+9.4,y+z]],'#2b2b2b',1.6); ell(x,y-15,9,4.5,'#a86f42'); sirk(x+2,y-15,1,'#3b2312');};
    add(b-.35,.6,()=>fat(b-.32,.55)); add(b-.35,1.15,()=>{fat(b-.3,1.1); const [x,y]=P(b-.3,1.1,15); VARE.flaske(x-3,y,'#3f7d4a'); VARE.flaske(x+3,y+1,'#5a1220');});
    add(1.4,h-.6,()=>{disk(.7,h-.85,1.1,.42,9,'#5a3a22',['flaske','flaske','ost'],3,.3); const [x,y]=P(1.25,h-.65,11); for(const dx of [-9,9]){strek([[x+dx,y],[x+dx,y-4]],'#dee2e6',.8); ell(x+dx,y-6,2.2,2.6,'#ffffff88'); ell(x+dx,y-5.4,1.7,1.6,'#9d2235');} rekt(x-1,y-8,2,8,'#f8f0d8'); const g=G.createRadialGradient(x,y-10,0,x,y-10,11); g.addColorStop(0,'#ffd43bcc'); g.addColorStop(1,'#ffd43b00'); G.fillStyle=g; G.beginPath(); G.arc(x,y-10,11,0,7); G.fill(); sirk(x,y-10,1.6,'#ffec99');});
    add(b*.6,h*.5,()=>{const [x,y]=P(b*.62,h*.48); person(x,y,'#2b2b2b',0,8); rekt(x-3.500,y-12,7,7,'#5a1220'); VARE.flaske(x+8,y-6,'#3f7d4a');});
    add(b-.3,h-.25,()=>{for(const d of [0,.02]) boks(b-.55,h-.45,d*400,.34,.34,8,'#a9794a'); const [x,y]=P(b-.38,h-.28,16); VARE.flaske(x-3,y,'#3f7d4a'); VARE.flaske(x+3,y,'#9d2235');});
    return ting.sort((p,q)=>p.d-q.d);
  }
  if(id==='foto'){
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',2,['kamera','objektiv','kamera','eske'],n,.3));
    add(.05,h/2,()=>{for(let k=0;k<3;k++){const y0=.35+k*.45; if(y0>h-.5) continue; poly([P(.03,y0,14),P(.03,y0+.34,14),P(.03,y0+.34,29),P(.03,y0,29)],'#fff','#222',1.2); poly([P(.04,y0+.04,16),P(.04,y0+.3,16),P(.04,y0+.3,27),P(.04,y0+.04,27)],['#74c0fc','#ffa94d','#8ce99a'][k]);}});
    const stativet=(i,j,f)=>{skygge(i,j,9); const [x,y]=P(i,j); for(const dx of [-7,0,7]) strek([[x,y-17],[x+dx,y+(dx?0:3)]],'#495057',1.3); f(x,y-17);};
    add(b*.35,h*.6,()=>stativet(b*.35,h*.6,(x,y)=>VARE.kamera(x,y+1)));
    add(b-.35,h*.5,()=>stativet(b-.35,h*.5,(x,y)=>{rekt(x-8,y-14,16,14,'#212529'); rekt(x-6,y-12,12,10,'#fff9db');}));
    add(.8,h-.35,()=>disk(.25,h-.55,b-1,.34,9,'#1f2d3d',['objektiv','kamera','mobil'],n,.32));
    add(b-.4,h-.25,()=>person(...P(b-.4,h-.25),'#495057',0,3));
    return ting.sort((p,q)=>p.d-q.d);
  }
  if(id==='gutta'){
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',2,['hermetikk','flaske','brod','ost'],n+3,.25));
    add(.6,.45,()=>{strek([P(.3,.35,30),P(b-.3,.35,30)],'#6f4e37',1.6); for(let i=.45;i<b-.4;i+=.4){const [x,y]=P(i,.35,30); VARE.skinke(x,y+14);}});
    add(b/2,.75,()=>person(...P(b*.45,.68),'#2f5d3a',0,9));
    add(b/2,1,()=>disk(.3,.85,b-.6,.34,10,'#6f4e37',['ost','polse','ost','brod'],n,.28));
    const frukt=[['eple','#e5322d'],['gulrot'],['eple','#8ac926'],['banan'],['brod']];
    for(let k=0;k<Math.min(5,Math.floor((b-.3)/.5));k++) add(.3+k*.5+.2,h-.28,()=>kurv(.2+k*.5,h-.48,...frukt[k]));
    add(b-.2,1.5,()=>disk(b-.5,h*.55,.34,.34,7,'#a9794a',['ost','flaske'],n,.2));
    return ting.sort((p,q)=>p.d-q.d);
  }
  if(c==='mat'){
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',2,['melk','eske','flaske','hermetikk','brod'],n));
    add(.1,.5,()=>reol(.08,.45,h-1.05,'j',2,['flaske','hermetikk','eske','ost'],n+2));
    for(const [k,j] of rad(.95,h-.95,.62).entries()) add(.7+b/4,j,()=>reol(.62,j,b-1.3,'i',1,k%2?['eske','hermetikk','brod','ost']:['flaske','melk','eske'],n+k*4));
    const frukt=[['eple','#e5322d'],['banan'],['gulrot'],['eple','#8ac926'],['ost']];
    for(let k=0;k<Math.min(5,Math.floor((b-.95)/.46));k++){const i=.2+k*.46; add(i+.2,h-.3,()=>kurv(i,h-.46,...frukt[k]));}
    kass();
  }else if(c==='klar'){
    const stil={massimo:['dress','kjole',['#3d342c','#c2b09a','#1d2a3a','#efe9df']],primark:['tskjorte','kjole',['#0094d4','#ff6b6b','#ffd23f','#2a9d8f']],gap:['bukse','tskjorte',['#0a2240','#5a7fb5','#f2e9e4']],riverisland:['kjole','dress',['#2d2d2d','#b5838d','#e5989b']],topshop:['kjole','tskjorte',['#111111','#f72585','#ffc8dd']],hollister:['tskjorte','bukse',['#1f3a5f','#e76f51','#f4f1de']],urban:['tskjorte','bukse',['#4a5d23','#bc6c25','#dda15e','#606c38']],abercrombie:['tskjorte','bukse',['#14213d','#8d99ae','#edf2f4']],tommy:['tskjorte','dress',['#00174f','#c1121f','#ffffff']],calvin:['bukse','tskjorte',['#2f2f2f','#ffffff','#8d8f99']],ralph:['tskjorte','dress',['#041e42','#2a7f62','#c1121f','#f2e9e4']],tedbaker:['kjole','dress',['#7a3b5e','#f4acb7','#2a9d8f']],kors:['kjole','dress',['#6b4f2a','#111111','#e9d8a6']],burberry:['dress','kjole',['#c8a97e','#8c6a43','#1d1d1d']],levis:['bukse','tskjorte',['#1f3a68','#34568b','#5a7fb5']],mango:['kjole','tskjorte',['#c9ada7','#e9c46a','#3b3029']],uniqlo:['tskjorte','bukse',['#c4001a','#f2e9e4','#457b9d','#2a9d8f']],gucci:['kjole','dress',['#0b4b37','#9a031e','#d4af37']],dressmann:['dress','bukse',['#14233c','#3a3a44','#6b5b4b']],zara:['kjole','dress',['#222222','#c9ada7','#f2e9e4','#9a031e']],hm:['kjole','tskjorte'],cubus:['tskjorte','bukse']}[id]||['tskjorte','kjole'];
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',2,['brettet','brettet','sko','brettet'],n,.27));
    for(const [k,j] of rad(.62,h-.85,.62).entries()) for(const [m,i] of rad(.22,b-.85,.82).entries()) add(i+.3,j,()=>stativ(i,j,.6,stil[(k+m)%2],n+k*2+m*5,stil[2]));
    add(.3,h-.22,()=>utstillingsdukke(.3,h-.24,stil[0],stil[2]?stil[2][0]:'#e63946'));
    add(.68,h-.18,()=>utstillingsdukke(.68,h-.2,stil[1]==='bukse'?'tskjorte':stil[1],stil[2]?stil[2][1]:'#457b9d','#2b2d42'));
    if(h>2) add(.14,h*.55,()=>reol(.08,h*.4,h*.35,'j',2,['sko'],n+1,.24));
    kass();
  }else if(c==='blom'){
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',2,['vase','tulipan','rose','prestekrage'],n,.27));
    const sorter=[['tulipan','#ff4d6d'],['rose','#d00033'],['solsikke'],['prestekrage'],['tulipan','#ffd23f'],['rose','#ff8fab'],['tulipan','#9d4edd'],['rose','#ff7b00']];
    let k=0; for(const j of rad(.62,h-.25,.45)) for(const i of rad(.26,b-.25,.42)){const s=sorter[(k++*3)%sorter.length]; if(i>b-1&&j>h-.6) continue; add(i,j,()=>botte(i,j,...s));}
    kass();
  }else if(c==='kafe'){
    const mat={starbucks:['kopp','kake','croissant'],dunkin:['smultring','kopp','smultring'],subway:['baguett','brus','baguett'],kfc:['kylling','pommes','brus'],dominos:['pizza','brus','pizza'],espresso:['kopp','kake','croissant'],mcd:['burger','pommes','brus'],bk:['burger','pommes','brus'],peppes:['pizza','brus','pizza']}[id]||['kopp','kake'];
    add(.1,.1,()=>menytavle(.2,.04,b-.4,mat));
    add(b/2,.35,()=>{person(...P(b*.35,.26),it.farge,0,1); person(...P(b*.68,.26),it.farge,0,3);});
    add(b/2,.62,()=>disk(.2,.45,b-.4,.3,11,'#8d5a3b',mat,n,.34));
    for(const [k,j] of rad(1.25,h-.35,.68).entries()) for(const [m,i] of rad(.55,b-.35,.82).entries()) add(i,j,()=>bord(i,j,mat[id==='peppes'||id==='dominos'?0:(k+m)%2?0:mat.length>2?0:1],k+m));
    add(b-.18,.95,()=>plante(b-.2,.95,0,.9));
  }else if(c==='kiosk'){
    add(.1,.1,()=>reol(.1,.07,b-.2,'i',2,id==='deli'?['flaske','kake','brod']:id==='seven'?['flaske','godteri','brus','eske']:['avis','flaske','godteri','eske'],n,.24));
    add(b/2,.45,()=>person(...P(b*.4,.38),it.farge,0,2));
    add(b/2,.66,()=>disk(.16,.5,b-.55,.28,11,it.farge,id==='deli'?['croissant','kopp','kake']:['polse','godteri','polse','brus'],n,.3));
    add(b-.2,h-.2,()=>{const [x,y]=P(b-.2,h-.22); skygge(b-.2,h-.22,7); boks(b-.3,h-.32,0,.2,.2,8,'#457b9d'); VARE.is(x,y-7);});
  }else if(c==='sport'){
    add(.1,.1,()=>reol(.12,.08,b*.55,'i',2,['fotball','sko','basket','sko'],n,.27));
    for(const [k,i] of rad(b*.55+.3,b-.2,.22).entries()) add(i,.2,()=>vare(i,.2,0,'ski',fargevalg(k*3)));
    if(id==='nike'||id==='adidas') add(.2,h*.45,()=>reol(.08,h*.32,h*.4,'j',2,['sko'],n,.24));
    if(id==='gsport') add(.2,h*.45,()=>reol(.08,h*.32,h*.4,'j',2,['sko'],n,.24));
    for(const [m,i] of rad(.4,b-.9,.85).entries()) add(i+.3,h*.45,()=>stativ(i,h*.45,.6,m%2?'bukse':'tskjorte',m*4+1,['#e63946','#0057b8','#111111','#59b32c']));
    add(.4,h-.3,()=>kurv(.18,h-.5,'fotball'));
    add(.95,h-.3,()=>kurv(.72,h-.5,'basket'));
    add(b*.62,h-.3,()=>{skygge(b*.62,h-.3,12); vare(b*.62,h-.3,0,'sykkel');});
    if(h>2) add(b*.6,h*.68,()=>disk(b*.45,h*.64,.7,.3,5,'#555555',['manual','sko','manual'],n));
    kass();
  }else if(c==='dyr'){
    add(.1,.1,()=>{for(const [k,i] of rad(.12,b-.62,.58).entries()) akvarium(i,.08,.5,k);});
    add(.1,h/2,()=>reol(.08,.45,h-.95,'j',2,['sekk','bein','sekk','hermetikk'],n));
    const dyr=[['hund'],['katt'],['kanin'],['hund','#e9d8a6'],['katt','#f4a261']];
    let k=0; for(const j of rad(.75,h-.35,.62)) for(const i of rad(.75,b-.45,.62)){const s=dyr[k++%5]; if(i>b-1&&j>h-.75) continue;
      add(i,j,()=>{const [x,y]=P(i,j); ell(x,y,10,5,'#e9c99a'); VARE[s[0]](x,y+1,s[1]); strek([[x-10,y],[x-10,y-5],[x,y],[x,y+5],[x+10,y],[x+10,y-5]],'#c9a25f',.8); strek([[x-10,y-3],[x,y+2],[x+10,y-3]],'#c9a25f',.8);});}
    kass();
  }else if(c==='tech'||c==='leker'||c==='pleie'){
    const v=({nyx:['leppestift','leppestift','parfyme','leppestift'],lush:['badebombe','badebombe','flaske','badebombe'],kicks:['leppestift','parfyme','flaske','leppestift'],rituals:['flaske','parfyme','eske','flaske'],mac:['leppestift','leppestift','parfyme','leppestift'],douglas:['parfyme','leppestift','parfyme','flaske'],tilbury:['parfyme','leppestift','ring','leppestift'],samsung:['mobil','laptop','hodetelefon','mobil'],apple:['laptop','mobil','hodetelefon','laptop'],lego:['klosser','lekebil','klosser','bamse'],
      sephora:['leppestift','parfyme','leppestift','parfyme'],bodyshop:['flaske','parfyme','flaske','hermetikk'],pandora:['ring','veske','ring','parfyme']})[id];
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',2,v,n,.27));
    add(.1,h/2,()=>reol(.08,.45,h-.95,'j',2,[v[1],v[0],v[2]],n+2));
    let k=0; for(const j of rad(.9,h-.45,.7)) for(const i of rad(.6,b-.75,.95)){const m=k++; add(i+.3,j,()=>disk(i,j-.1,.68,.34,7,c==='tech'?'#e9ecef':c==='leker'?'#ffd500':'#f3d9e4',[v[m%4],v[(m+1)%4]],n+m));}
    kass();
  }else if(c==='hjem'){
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',2,['pute','vase','lampe','bamse','boker'],n,.28));
    add(.6,.8,()=>{skygge(.65,.85,30); boks(.2,.52,0,.06,.62,17,'#6f4e37'); boks(.25,.55,0,.85,.56,5,'#8d6e53'); boks(.25,.55,5,.85,.56,4,'#f8f9fa'); boks(.58,.55,9,.52,.56,1.5,it.farge); vare(.4,.72,9,'pute','#ffffff'); vare(.4,1,9,'pute','#ffd166'); vare(.85,.85,10.5,'bamse');});
    add(b-.55,h*.5,()=>{const i=b-1.05,j=h*.42; skygge(i+.4,j+.2,24); boks(i,j,0,.8,.34,6,'#457b9d'); boks(i,j,6,.8,.09,9,'#38678a'); boks(i,j,6,.1,.34,5,'#38678a'); boks(i+.7,j,6,.1,.34,5,'#38678a'); vare(i+.24,j+.2,6,'pute','#ffd23f'); vare(i+.55,j+.2,6,'pute','#e63946');});
    add(.55,h-.35,()=>disk(.2,h-.55,.75,.36,7,'#bc6c25',['lampe','vase','boker'],n));
    add(b-.3,h-.2,()=>vare(b-.3,h-.22,0,'lampe','#f4a261'));
    if(b>3) add(b/2+.3,h/2+.3,()=>{disk(b/2-.1,h/2+.1,.7,.34,8,'#e9c46a',['vase','kopp','boker'],n+2);});
    if(h>2) add(1.3,h-.3,()=>{const [x,y]=P(1.35,h-.35); skygge(1.35,h-.35,8); boks(1.25,h-.45,0,.22,.22,7,'#d9a066'); boks(1.25,h-.45,7,.22,.04,10,'#c0843f'); VARE.bamse(x,y-7);});
  }else{ // toalett
    add(.1,.1,()=>{for(const i of rad(.1,b-.6,.62)){boks(i,.1,0,.04,.55,21,'#7d93a8'); boks(i+.2,.1,4,.2,.07,11,'#ffffff'); boks(i+.21,.17,0,.18,.18,6,'#ffffff'); const [x,y]=P(i+.3,.27,6.5); ell(x,y,4,2,'#cfe9f7'); vare(i+.5,.14,8,'dorull');}});
    add(b-.3,h-.25,()=>{boks(.2,h-.3,0,b-.45,.2,10,'#dee2e6'); for(const i of rad(.36,b-.55,.45)){const [x,y]=P(i,h-.2,10.5); ell(x,y,4.5,2.2,'#8ecae6'); strek([[x,y-1],[x,y-5],[x+2,y-5]],'#8d8f99',1); vare(i+.18,h-.2,10,'flaske','#59b32c');}});
  }
  // kunder og ansatte, så butikken lever
  if(c!=='wc'&&c!=='kiosk'){const folk=Math.max(1,Math.round(b*h/5));
    for(let k=0;k<folk;k++){const i=.45+((k*.618+n*.13)%1)*(b-.9), j=.9+((k*.382+n*.29)%1)*(h-1.3); add(i,j,()=>person(...P(i,j),fargevalg(n+k*2),0,n+k*5));}}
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
// eget, tegnet symbol for hver butikktype (ikke kjedenes logoer)
function symbol(it,x,y){
  const id=it.id, c=it.cat;
  if(c==='dyr'){ell(x,y+2.2,3.4,2.8,it.farge); for(const [dx,dy] of [[-4,-1],[-1.5,-4],[1.5,-4],[4,-1]]) ell(x+dx,y+dy,1.3,1.6,it.farge);}
  else if(c==='klar'&&id!=='levis'&&id!=='gucci'&&id!=='kors'){strek([[x,y-1],[x-6,y+3.5],[x+6,y+3.5],[x,y-1],[x,y-2.5]],it.farge,1.4); G.strokeStyle=it.farge; G.beginPath(); G.arc(x+1.2,y-3.8,1.5,2.4,6.9); G.stroke();}
  else if(id==='info'){rekt(x-1.8,y-2,3.6,8,it.farge); sirk(x,y-5,2.2,it.farge);}
  else if(id==='stell'){rekt(x-3.5,y-2,7,8,it.farge); rekt(x-2,y-5,4,3,it.farge); sirk(x,y-6,1.6,it.farge);}
  else if(id==='bonn'){sirk(x,y,5.5,it.farge); sirk(x+2.5,y-1.5,4.6,'#ffffff');}
  else if(id==='lege'){rekt(x-2,y-6,4,12,'#dc2626'); rekt(x-6,y-2,12,4,'#dc2626');}
  else if(id==='tann'){ell(x,y-2,5,4,it.farge); form([[x-4.5,y-1],[x-2.5,y+6],[x-.6,y+1],[x+.6,y+1],[x+2.5,y+6],[x+4.5,y-1]],it.farge);}
  else if(id==='fysio'){sirk(x,y-5,2.2,it.farge); strek([[x-5,y-3],[x,y],[x+5,y-4]],it.farge,1.8); strek([[x,y],[x-3,y+6]],it.farge,1.8); strek([[x,y],[x+4,y+5]],it.farge,1.8);}
  else if(c==='wc'){for(const d of [-3,3]){sirk(x+d,y-3.6,1.6,it.farge); rekt(x+d-1.6,y-1.6,3.2,6,it.farge);}}
  else{
    const [v,f,dy]=({narvesen:['polse',null,3],deli:['croissant',null,3],espresso:['kopp','#ffffff',4],peppes:['pizza',null,3],mcd:['burger',null,4],bk:['pommes',null,4.5],
      seven:['brus','#e5631c',4.5],subway:['baguett',null,4],starbucks:['kopp','#ffffff',4],dunkin:['smultring',null,4.5],kfc:['kylling',null,4.5],dominos:['pizza',null,3],lidl:['brod',null,4],
      nike:['sko','#e63946',2.5],adidas:['sko','#0057b8',2.5],levis:['bukse','#34568b',4.5],gucci:['veske','#8b5a2b',4],lego:['klosser',null,4],samsung:['mobil',null,4.5],apple:['laptop',null,4],
      bodyshop:['parfyme','#8ac926',4.5],sephora:['leppestift',null,5],nyx:['leppestift','#ff2e88',5],lush:['badebombe','#ff8fab',3.5],kicks:['leppestift','#d6006d',5],rituals:['flaske','#7a1f2b',5],mac:['leppestift','#c1121f',5],douglas:['parfyme','#5ec6bd',4.5],tilbury:['parfyme','#d9a066',4.5],kors:['veske','#6b4f2a',4],pandora:['ring',null,4],decathlon:['sykkel',null,5],
      xxl:['fotball',null,3.6],vinkjeller:['flaske','#7a1028',5],foto:['kamera',null,3.500],gutta:['ost',null,3],gsport:['ski',it.farge,9],meny:['eple','#e5322d',4],kiwi:['banan',null,5],rema:['melk','#1d70c9',4.5],ikea:['lampe','#ffd166',5.5],skeidar:['bamse',null,5],blomster:['tulipan','#ff4d8d',7]})[id]||(c==='hjem'?['pute',it.farge,3.5]:['eple','#e5322d',4]);
    G.save(); G.translate(x,y); G.scale(v==='ski'?.62:v==='sykkel'?.6:1.05,v==='ski'?.62:v==='sykkel'?.6:1.05); VARE[v](0,dy,f); G.restore();
  }
}
function skilt(it,niv,b,h){
  const [sx,sy]=P(0,0,41), midt=sx+(b-h)*TW/8, rund=['kafe','kiosk','blom','pleie','leker'].includes(it.cat), stor=['mat','sport','hjem'].includes(it.cat);
  G.font=(it.cat==='klar'?'600 ':'800 ')+'11.5px ui-rounded,-apple-system,system-ui,sans-serif'; G.textAlign='left'; G.textBaseline='middle';
  const tw=G.measureText(it.navn).width, W=tw+30, H=20, x=midt-W/2, y=sy-13;
  const boks_=(dx,dy,w,hh,r)=>{G.beginPath(); G.roundRect?G.roundRect(dx,dy,w,hh,r):G.rect(dx,dy,w,hh);};
  const r=rund?H/2:stor?3:7;
  // stolper, skygge, plate og lyst felt
  for(const px of [x+10,x+W-10]) rekt(px-1,y+H,2,7,'#8d8f99');
  G.fillStyle='#00000030'; boks_(x+1,y+2.5,W,H,r); G.fill();
  const g=G.createLinearGradient(0,y,0,y+H); g.addColorStop(0,tone(it.farge,1.28)); g.addColorStop(1,it.farge);
  G.fillStyle=g; boks_(x,y,W,H,r); G.fill(); G.strokeStyle='#ffffff'; G.lineWidth=1.8; G.stroke();
  if(stor) for(let k=x+22;k<x+W-4;k+=7){sirk(k,y,1.1,'#fff3a0'); sirk(k,y+H,1.1,'#fff3a0');}
  sirk(x+10,y+H/2,10.5,'#ffffff'); G.strokeStyle=it.farge; G.lineWidth=1.2; G.beginPath(); G.arc(x+10,y+H/2,10.5,0,7); G.stroke();
  symbol(it,x+10,y+H/2);
  G.fillStyle='#00000055'; G.fillText(it.navn,x+23.5,y+H/2+1.3); G.fillStyle='#ffffff'; G.fillText(it.navn,x+23,y+H/2+.5);
  for(let k=0;k<niv-1;k++){G.font='9px sans-serif'; G.fillStyle='#ffd23f'; G.strokeStyle='#8a5a00'; G.lineWidth=.6; G.textAlign='center'; G.strokeText('★',midt-5+k*10+(niv===2?5:0),y-5); G.fillText('★',midt-5+k*10+(niv===2?5:0),y-5);}
}
function sprite(u,dorside,dorpos){
  const it=ITEM[u.id], [b,h]=dims(it,u.r), nokkel=[u.id,u.r,u.niv,dorside,dorpos,!!u.opp,!!u.topp,!erApent()].join();
  let s=spriter.get(nokkel); if(s) return s;
  const c=document.createElement('canvas'), mx=14, topp=84;
  const w=(b+h)*TW/2+mx*2, ht=(b+h)*TH/2+topp+12, ox=h*TW/2+mx, oy=topp;
  c.width=w*SS; c.height=ht*SS; const forrige=G; G=c.getContext('2d'); G.setTransform(SS,0,0,SS,ox*SS,oy*SS);
  if(it.cat==='vei'){
    if(u.id==='heis') heisen(u.topp); else trappen(u.id==='rulletrapp',b,h,u.opp,u.topp);
  }else if(it.cat==='auto'){
    automat(u);
  }else if(it.cat==='pynt'){
    if(u.id==='benk') benk(.5,.5,u.niv); else if(u.id==='blomst') blomster(.5,.5); else if(u.id==='ballong') ballonger(.5,.5); else if(u.id==='tre'){boks(.22,.22,0,.56,.56,4,'#c9b79c'); tre(.5,.5);} else fontene(0,0);
  }else{
    // gulv med teppe i midten
    const [g1,g2,t1]={mat:['#fdf1d6','#f8e6bd','#9fd39a'],klar:['#ffd9d6','#fbc9c8','#c96f73'],kafe:['#f7e0c3','#efd1ab','#d98e6a'],kiosk:['#fff0c9','#fbe3a8','#f4a261'],sport:['#cdeee2','#b7e3d4','#4f9fcf'],dyr:['#e5f4c9','#d6ecaf','#8cc0a0'],hjem:['#eadcf7','#ddcbf0','#a98bd0'],wc:['#e3f4fb','#cde9f6','#a9d6ea'],blom:['#eef8e4','#e0f0d0','#f4b6c8'],tech:['#f4f5f7','#e8eaee','#c9d1dc'],nisje:['#e9dcc3','#ddceb0','#8d6e4f'],leker:['#fff3b8','#ffe989','#f28482'],pleie:['#fbe7ef','#f5d5e2','#c78fa9'],helse:['#eefaf8','#ddf2ef','#9fd6cd']}[u.id==='vinkjeller'?'vin':it.cat]||['#5c3d29','#503422','#3b2317'];
    poly(flate(0,0,b,h),g1);
    for(let i=0;i<b*3;i++) for(let j=0;j<h*3;j++) if((i+j)%2) poly(flate(i/3,j/3,1/3,1/3),g2);
    poly(flate(.3,.45,b-.6,h-.65),t1,'#ffffffcc',2); poly(flate(.42,.57,b-.84,h-.89),null,'#ffffff80',1);
    const d=sd=>dorside===sd?dorpos:null, v=u.id==='vinkjeller'?'#8a7868':tone(it.farge,1.55);
    side([0,0],[b,0],32,v,d('N'),true); side([0,0],[0,h],32,u.id==='vinkjeller'?'#776656':tone(it.farge,1.45),d('V'),true);
    utenFolk=!erApent(); for(const t of innredning(it,b,h)) t.f(); utenFolk=false;
    side([b,0],[b,h],13,'#c4ecff66',d('O'),false); side([0,h],[b,h],13,'#d8f4ff66',d('S'),false);
    for(const [i,j] of [[b,0],[b,h],[0,h]]) boks(i-.035,j-.035,0,.07,.07,15,'#f4f6fb');
    // dørmatte
    const m={N:[dorpos+.2,-.12,.6,.2],S:[dorpos+.2,h-.08,.6,.2],V:[-.12,dorpos+.2,.2,.6],O:[b-.08,dorpos+.2,.2,.6]}[dorside];
    poly(flate(...m),it.farge);
    // store butikker får større skilt
    const k=1+Math.max(0,b+h-4)*.11, [ax,ay]=P(0,0,34), mx_=ax+(b-h)*TW/8;
    G.save(); G.translate(mx_,ay); G.scale(k,k); G.translate(-mx_,-ay); skilt(it,u.niv,b,h); G.restore();
  }
  G=forrige; s={c,dx:-ox,dy:-oy,w,h:ht}; spriter.set(nokkel,s); return s;
}

// ---------- trapper og heis ----------
function byggeplass(x,y,b,h,it,dager,t,natt){
  poly(flate(x,y,b,h),'#c9a77a','#8d6e4f',1.5);
  for(let k=0;k<b*h*5;k++) prikk(x+((k*.618)%1)*b,y+((k*.414)%1)*h,0,1.4,'#a8875c');
  const hy=[[x+.15,y+.15],[x+b-.15,y+.15],[x+b-.15,y+h-.15],[x+.15,y+h-.15]];
  const stang=(i,j)=>strek([P(i,j,0),P(i,j,34)],'#868e96',2);
  stang(...hy[0]); stang(...hy[1]); stang(...hy[3]);
  for(const z of [16,34]){strek([P(...hy[0],z),P(...hy[1],z)],'#d9a441',3); strek([P(...hy[0],z),P(...hy[3],z)],'#d9a441',3);}
  boks(x+.25,y+.25,0,b-.5,.14,13,'#c96f4a');   // halvferdig vegg
  boks(x+.3,y+h*.55,0,.5,.4,5,'#adb5bd'); boks(x+.36,y+h*.6,5,.38,.3,5,'#ced4da');   // sementsekker
  boks(x+b-.8,y+.55,0,.55,.4,4,'#a9794a'); boks(x+b-.76,y+.58,4,.47,.34,4,'#c0843f');
  if(!natt) for(const [a,c,p] of [[.4,.55,1],[.68,.75,4]]){const [px,py]=P(x+b*a,y+h*c); const sl=Math.sin(t*7+p)*4; person(px,py,'#ff922b',0,p); ell(px,py-24,6,2.4,'#ffd43b'); rekt(px-4,py-28,8,4,'#ffd43b'); strek([[px+5,py-11],[px+11,py-16+sl]],'#6f4e37',1.6); rekt(px+9,py-19+sl,5,4,'#495057');}
  // kran
  const [kx,ky]=P(x+b-.2,y+.2); const sv=Math.sin(t*.5)*8;
  strek([[kx,ky],[kx,ky-70]],'#fab005',3.500); strek([[kx+14,ky-70],[kx-44,ky-70]],'#fab005',3); rekt(kx+9,ky-73,8,7,'#495057'); strek([[kx-34+sv,ky-70],[kx-34+sv,ky-44]],'#495057',1); rekt(kx-40+sv,ky-44,12,7,'#c96f4a');
  // sperringer foran
  for(const [p,q] of [[[x,y+h],[x+b,y+h]],[[x+b,y],[x+b,y+h]]]){const L=Math.hypot(q[0]-p[0],q[1]-p[1]); for(let k=0;k<L*4;k++){const a=k/(L*4), c=Math.min(1,(k+1)/(L*4)); strek([P(p[0]+(q[0]-p[0])*a,p[1]+(q[1]-p[1])*a,8),P(p[0]+(q[0]-p[0])*c,p[1]+(q[1]-p[1])*c,8)],k%2?'#fff':'#fa5252',4);} for(let k=0;k<=L;k++) strek([P(p[0]+(q[0]-p[0])*k/L,p[1]+(q[1]-p[1])*k/L,0),P(p[0]+(q[0]-p[0])*k/L,p[1]+(q[1]-p[1])*k/L,9)],'#495057',1.6);}
  const [sx,sy]=P(x+b/2,y+h/2,54); G.font='800 11px ui-rounded,sans-serif'; G.textAlign='center'; G.textBaseline='middle';
  const tekst='Åpner om '+dager+(dager===1?' dag':' dager'), w=Math.max(G.measureText(it.navn).width,G.measureText(tekst).width)+16;
  rekt(sx-w/2,sy-16,w,30,'#ffd43b'); G.strokeStyle='#212529'; G.lineWidth=1.5; G.strokeRect(sx-w/2,sy-16,w,30);
  G.fillStyle='#212529'; G.fillText(it.navn,sx,sy-8); G.fillText(tekst,sx,sy+6);
}
function trappen(rulle,b,h,opp,topp){
  const langsJ=h>=b, L=Math.max(b,h), n=L*(rulle?7:5), d=L/n;
  const flis=(t,len,z,hh,c,inn=.14)=>langsJ?boks(inn,t,z,1-inn*2,len,hh,c):boks(t,inn,z,len,1-inn*2,hh,c);
  const pt=(t,side,z)=>langsJ?P(side,t,z):P(t,side,z);
  const hoyde=k=>(opp?n-k:k+1)/n;   // 0–1 langs trappa
  poly(flate(0,0,b,h),rulle?'#cfd6e4':'#f1e4d0','#ffffff',1.5);
  if(topp){ // sett ovenfra: åpning i gulvet med trinn nedover og rekkverk rundt
    poly(flate(.08,.08,b-.16,h-.16),'#2b3040');
    for(let k=0;k<n;k++) flis(k*d,d*.8,0,1,tone(rulle?'#8d96a8':'#c0843f',.3+hoyde(k)*.7));
    const e=[[.05,.05],[b-.05,.05],[b-.05,h-.05],[.05,h-.05]];
    for(const [i,j] of e) boks(i-.03,j-.03,0,.06,.06,14,'#e9ecef');
    for(const [a,c] of [[0,1],[0,3],[1,2]]) strek([P(...e[a],14),P(...e[c],14)],rulle?'#2f6fd0':'#8b5a2b',2);
    return;
  }
  const vange=side=>{ const a=opp?42:0, c=opp?0:42;
    poly([pt(0,side,a),pt(L,side,c),pt(L,side,c+12),pt(0,side,a+12)],rulle?'#cfeaff88':'#ffffff55','#ffffff',.8);
    strek([pt(0,side,a+13),pt(L,side,c+13)],rulle?'#1f2a37':'#8b5a2b',2.4); };
  vange(.1);
  for(let k=0;k<n;k++){const z=hoyde(k)*42; flis(k*d,d,0,z,rulle?'#8d96a8':'#c0843f'); if(rulle) flis(k*d,d*.18,z,.8,'#ffd23f');}
  vange(.9);
}
function heisen(topp){
  poly(flate(0,0,1,1),'#cfd6e4','#ffffff',1.5);
  const H=topp?40:58;
  boks(.1,.1,0,.8,.08,H,'#5b6478'); boks(.1,.1,0,.08,.8,H,'#6b748a');
  boks(.2,.2,0,.6,.6,4,'#8d96a8');
  for(const t of [.2,.5]) poly([P(t+.01,.82,4),P(t+.29,.82,4),P(t+.29,.82,32),P(t+.01,.82,32)],'#bfe6ff99','#ffffff',1.2);
  poly([P(.84,.2,4),P(.84,.8,4),P(.84,.8,32),P(.84,.2,32)],'#cfeaff77','#ffffff',1);
  for(const [i,j] of [[.86,.14],[.14,.86],[.86,.86]]) boks(i-.04,j-.04,0,.08,.08,H,'#2a9d8f');
  poly(flate(.08,.08,.84,.84,H),'#3bbfb0cc','#ffffff',1.2);
  const [x,y]=P(.5,.5,H+9); sirk(x,y,8,'#2a9d8f'); G.fillStyle='#fff'; G.font='bold 11px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillText('↕',x,y+.5);
}
// under etasjen man ser på: veggene til etasjene nedenfor
function underEtasjer(S){
  const W=S.w+.6,H=S.h+.6, z=-30*S.etasje-14;
  for(const [a,b,c] of [[[-.6,H],[W,H],'#d9c3b4'],[[W,-.6],[W,H],'#c4ac9d']]){
    poly([P(...a,z),P(...b,z),P(...b,0),P(...a,0)],c,'#00000030',1);
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let e=0;e<S.etasje;e++) for(let t=.4;t+.6<len;t+=1.2){
      const q=(s,hz)=>P(a[0]+(b[0]-a[0])*s/len,a[1]+(b[1]-a[1])*s/len,hz), y=-30*(e+1);
      poly([q(t,y),q(t+.6,y),q(t+.6,y+18),q(t,y+18)],'#bfe6ff','#ffffff',1);
    }
  }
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
  side([0,0],[W,0],30,'#f6e3d0',S.side==='N'?S.pos:null,true); side([0,0],[0,H],30,'#ead2c4',S.side==='V'?S.pos:null,true);
  if(S.side==='N'||S.side==='V') portal(S);
}
// S er det snudde kartet: S.side sier hvilken kant inngangen er på, S.pos hvor langs kanten
const kant=(S,side)=>({N:[[0,0],[S.w,0]],V:[[0,0],[0,S.h]],S:[[0,S.h],[S.w,S.h]],O:[[S.w,0],[S.w,S.h]]})[side];
const langs=(a,b,t)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]); return [a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l];};
function portal(S){
  const [a,b]=kant(S,S.side), p=langs(a,b,S.pos-.1), q=langs(a,b,S.pos+1.1);
  for(const [i,j] of [p,q]) boks(i-.05,j-.05,0,.1,.1,38,'#1f2a37');
  poly([P(...p,38),P(...q,38),P(...q,28),P(...p,28)],'#1f2a37');
  const [x,y]=P((p[0]+q[0])/2,(p[1]+q[1])/2,33); G.save(); G.translate(x,y); G.rotate((p[1]===q[1]?1:-1)*Math.atan2(TH,TW)); G.fillStyle='#ffd166'; G.font='bold 8px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillText('INNGANG',0,0); G.restore();
  const ut=S.side==='N'?[0,-.55]:S.side==='V'?[-.55,0]:S.side==='S'?[0,.55]:[.55,0];
  for(const t of [-.55,1.55]){const [i,j]=langs(a,b,S.pos+t); blomster(i+ut[0],j+ut[1]);}
  const [i,j]=langs(a,b,S.pos-1.8); benk(i+ut[0],j+ut[1]);
}
function front(S){ // lav glassvegg foran (og inngangsportal hvis den er på en forside)
  for(const side of ['S','O']){
    const [a,b]=kant(S,side), farge=side==='S'?'#b8d8e8':'#a9cbdd';
    if(S.side===side){vegg(a,langs(a,b,S.pos-.05),6,farge,false); vegg(langs(a,b,S.pos+1.05),b,6,farge,false);} else vegg(a,b,6,farge,false);
  }
  if(S.side==='S'||S.side==='O') portal(S);
}

function soppel(x,y,type){
  const [px,py]=P(x+.42,y+.55);
  G.fillStyle=type===2?'#7a4a21aa':'#8d7b4aaa'; for(const [dx,dy,r] of [[0,0,7],[7,2,4],[-6,3,3]]){G.beginPath(); G.ellipse(px+dx,py+dy,r,r*.5,0,0,7); G.fill();}
  if(type===1){G.fillStyle='#e63946'; G.fillRect(px+2,py-6,5,7); G.fillStyle='#fff'; G.fillRect(px+2,py-4,5,2);}
  if(type===3){poly([[px-7,py-2],[px,py-7],[px+3,py-1]],'#ffffff','#999999',.7);}
}
function merke(x,y,tegn){sirk(x,y,11,'#ffffff'); G.strokeStyle='#dc2626'; G.lineWidth=2.5; G.beginPath(); G.arc(x,y,11,0,7); G.stroke(); G.font='13px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#000'; G.fillText(tegn,x,y+1);}
function vaktmester(x,y,fase,fikser){
  person(x,y,'#d97706',fase,4);
  rekt(x+6,y-7,8,6,'#b91c1c'); rekt(x+8,y-9,4,2,'#555');   // verktøykasse
  if(fikser){const s=Math.sin(fikser*14)*3; strek([[x+5,y-14],[x+12,y-18+s]],'#9aa0a8',2.2); sirk(x+13,y-18+s,2.4,'#9aa0a8'); sirk(x+15,y-21,1,'#ffd23f'); sirk(x+10,y-23+s,.8,'#ffd23f');}
}
function vekter(x,y,fase){
  person(x,y,'#1e2a4a',fase,4);
  rekt(x-4,y-13,8,2,'#facc15'); ell(x,y-23,5,2,'#111827'); rekt(x-3.6,y-26,7.2,3.4,'#111827'); sirk(x,y-24.3,1,'#facc15');
}
function robot(x,y,fase,vasking,niv=1){
  const s=vasking?Math.sin(vasking*30)*2:0, X=x+s, k=1+(niv-1)*.12, lys=['#e5e7eb','#bde0fe','#ffe08a'][niv-1];
  G.save(); G.translate(X,y); G.scale(k,k);
  ell(0,0,11,5,'#00000030'); ell(0,-3,10,5.5,'#6b7280'); ell(0,-7,10,5.5,lys);
  ell(0,-9,6,3.2,'#1f2937'); sirk(-2,-9.2,1.2,'#22d3ee'); sirk(2,-9.2,1.2,'#22d3ee');
  strek([[5,-11],[7,-17]],'#6b7280',1.2); sirk(7,-18,1.8,vasking?'#22c55e':'#f97316');
  for(const d of [-9,9]) ell(d,-1,3.5,1.6,['#4cc9f0','#4361ee','#f4a100'][niv-1]);
  for(let i=0;i<niv;i++) sirk(-3+i*3,-4.6,.9,'#ffd23f');
  G.restore();
}
function klovn(x,y,fase,t){
  person(x,y,'#ff4d8d',fase,2);
  for(const [a,c] of [[-6.4,'#ff9f1c'],[6.4,'#ff9f1c'],[-4.6,'#2ec4b6'],[4.6,'#2ec4b6']]) sirk(x+a,y-22+Math.abs(a)*.3,2.8,c);
  sirk(x,y-17.4,1.7,'#e5171f');
  form([[x-4,y-24.5],[x+4,y-24.5],[x,y-35]],'#4361ee'); sirk(x,y-35,2,'#ffd23f'); sirk(x-.8,y-28,1,'#ffd23f');
  for(const [d,c] of [[-1,'#ffd23f'],[1,'#2ec4b6']]) ell(x+d*3.6,y-1.4,3.4,1.7,'#e5171f');
  for(const [a,b] of [[0,-11.6],[0,-8]]) sirk(x+a,y+b,1.2,'#ffd23f');
  const sv=Math.sin(t*2)*2;
  for(const [dx,h,c] of [[11,34,'#e5171f'],[15,40,'#4cc9f0'],[18,31,'#ffd23f']]){strek([[x+7,y-8],[x+dx+sv,y-h+5]],'#666',.5); ell(x+dx+sv,y-h,3.6,4.4,c);}
}
function dyrepasser(x,y,fase){
  person(x,y,'#2f9e44',fase,4);
  strek([[x+6,y-7],[x+12,y-20]],'#8b5a2b',1.6); ell(x+13.5,y-23,4.6,3.6,'#ffffff66'); G.strokeStyle='#444'; G.lineWidth=1; G.beginPath(); G.ellipse(x+13.5,y-23,4.6,3.6,0,0,7); G.stroke();
  ell(x,y-24,7,2.2,'#7a5c2e'); rekt(x-3.8,y-28,7.6,4,'#7a5c2e');
}
function bekjemper(x,y,fase){
  person(x,y,'#7048e8',fase,4);
  rekt(x-9,y-14,4,8,'#adb5bd'); strek([[x-7,y-14],[x+6,y-13],[x+11,y-9]],'#495057',1.1); sirk(x+12,y-8,1.4,'#b2f2bb'); sirk(x+15,y-7,1,'#b2f2bb');
  ell(x,y-24,5.6,2.2,'#343a40'); rekt(x-3.6,y-27,7.2,3,'#343a40');
}
function rommling(type,x,y,fase,t){
  if(type==='rotte'){
    const v=Math.sin(fase)*.8; ell(x,y,6,2.4,'#00000030'); ell(x,y-3,5,2.9,'#6c6660'); sirk(x+4.6,y-4,2.4,'#6c6660'); sirk(x+4,y-6.4,1.3,'#d9a0a0'); sirk(x+5.8,y-4.4,.55,'#111'); sirk(x+7,y-3.4,.7,'#e08a8a');
    strek([[x-4.6,y-2.6],[x-8,y-3+v],[x-11,y-1.6-v]],'#d9a0a0',1); return;
  }
  if(type==='fugl'){
    const h=16+Math.sin(t*5)*3, v=Math.sin(t*16)*3.6; ell(x,y,4,1.8,'#00000025');
    ell(x,y-h,4,3.2,'#2fb4e8'); sirk(x+3,y-h-2.4,2.4,'#ffd23f'); sirk(x+3.8,y-h-2.8,.55,'#111'); form([[x+5,y-h-2.4],[x+8,y-h-1.6],[x+5,y-h-.8]],'#f77f00');
    form([[x-1,y-h-1],[x-6,y-h-3-v],[x+1.6,y-h-1.4]],'#1d7fb0'); form([[x-3.4,y-h],[x-8.6,y-h+2],[x-3,y-h+2]],'#1d7fb0'); return;
  }
  const hopp=Math.abs(Math.sin(fase*.5))*(type==='kanin'?5:1.6);
  ell(x,y,6,2.6,'#00000028'); VARE[type](x,y-hopp,type==='katt'?'#e8a15c':undefined);
}
// søppelanlegget utenfor: dunker (1), container (2) eller komprimator (3), med sekker når det flyter over
function soppelplass(t,niv,fyll,over,tommer,klokke){
  const cx=t.x+t.b/2, cy=t.y+t.h/2; poly(flate(t.x,t.y,t.b,t.h),'#b9bdc4','#8d929b',1);
  if(niv===1) for(const [a,c] of [[-.55,'#2b8a3e'],[0,'#1c7ed6'],[.55,'#495057']]){const i=cx+a-.2, j=cy-.3; boks(i,j,0,.4,.5,14,c); boks(i-.02,j-.02,14,.44,.54,3,tone(c,1.3));}
  if(niv===2){boks(cx-.85,cy-.5,2,1.7,1,18,'#2b8a3e'); boks(cx-.88,cy-.53,20,1.76,1.06,2,'#1f6b30'); for(const [a,b] of [[-.7,.5],[.7,.5]]) prikk(cx+a,cy+b,2,3,'#222');}
  if(niv===3){boks(cx-.9,cy-.55,0,1.8,1.1,24,'#f08c00'); boks(cx-.9,cy-.55,24,1.8,1.1,4,'#d9730d'); boks(cx-.5,cy+.45,6,.6,.12,11,'#343a40'); prikk(cx+.5,cy+.56,16,2.2,fyll<.7?'#40c057':fyll<1?'#fab005':'#fa5252'); prikk(cx+.66,cy+.56,16,1.4,'#fff');}
  if(niv&&fyll>.5) for(let k=0;k<(fyll>.85?4:2);k++) sekk(cx-.5+k*.32,cy-.1+(k%2)*.2,niv===1?17:niv===2?23:29,k);
  const antall=Math.min(18,Math.ceil(over/4));
  for(let k=0;k<antall;k++) sekk(t.x+.2+(k%6)*.36+(k%2)*.07,t.y+t.h-.25+Math.floor(k/6)*.34,0,k);
  if(antall>5) for(let k=0;k<5;k++) prikk(cx-.7+k*.37,cy+.8,20+Math.sin(klokke*4+k*2)*5,1,'#333');   // fluer
  if(tommer){const g=Math.sin(klokke*.8), [x,y]=P(t.x+t.b+.25,cy+g*.8); person(x,y,'#fd7e14',klokke*7,4); ell(x,y-24,5,2,'#ffd43b'); rekt(x-3.6,y-27,7.2,3,'#ffd43b'); const [a,b]=[x+8,y-6]; ell(a,b,3.6,4,'#2b2d33'); strek([[a,b-4],[a,b-6]],'#2b2d33',1.6);}
}
function sekk(i,j,z,n){const [x,y]=P(i,j,z), c=['#2b2d33','#1f4d2b','#2b2d33','#4a4e57'][n%4]; ell(x,y-4,5,4.8,c); form([[x-1.8,y-8],[x,y-10.6],[x+1.8,y-8]],c); strek([[x-1.6,y-8.4],[x+1.6,y-8.4]],'#f1c40f',.8); sirk(x-1.8,y-5.4,1,'#ffffff30');}
function barnevogn(x,y){
  ell(x,y,7,2.6,'#00000025'); for(const d of [-3.5,3.5]){sirk(x+d,y-2,2.2,'#222'); sirk(x+d,y-2,.8,'#aaa');}
  form([[x-5,y-9],[x+5,y-9],[x+4,y-4],[x-4,y-4]],'#4a90d9'); G.fillStyle='#2f6fb8'; G.beginPath(); G.arc(x-1,y-9,4.5,Math.PI,0); G.fill(); sirk(x+2.5,y-10,2,'#ffd9b5'); strek([[x+5,y-9],[x+8,y-13]],'#555',1.2);
}
function julenisse(x,y,fase){
  person(x,y,'#c1121f',fase,4);
  rekt(x-5,y-9,10,2,'#111'); sirk(x,y-8,1.4,'#ffd23f');
  form([[x-5,y-18],[x+5,y-18],[x+3,y-12],[x,y-9.5],[x-3,y-12]],'#ffffff');
  form([[x-6,y-23],[x+6,y-23],[x+1,y-33],[x+8,y-30]],'#c1121f'); rekt(x-6.5,y-25,13,3,'#ffffff'); sirk(x+8.5,y-30,2.2,'#ffffff');
  form([[x-9,y-3],[x-13,y-12],[x-6,y-13]],'#8b5a2b');   // gavesekk
}
function superstjerne(x,y,fase,t){
  ell(x,y,13,6,'#ffd23f55');
  person(x,y,'#ec4899',fase,1);
  rekt(x-5,y-20.5,4,2.4,'#111'); rekt(x+1,y-20.5,4,2.4,'#111'); strek([[x-1,y-19.5],[x+1,y-19.5]],'#111',.8);
  G.font='13px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#000'; G.fillText('👑',x,y-31);
  for(let k=0;k<3;k++){const v=t*3+k*2.1; G.font='9px sans-serif'; G.fillText('✨',x+Math.cos(v)*14,y-14+Math.sin(v)*10);}
}
function paparazzo(x,y,fase,blits){
  person(x,y,'#3f3f46',fase,3);
  rekt(x+1,y-14,9,6,'#111'); sirk(x+6,y-11,2.2,'#9ca3af'); rekt(x+3,y-16,3,2,'#111');
  if(blits){G.fillStyle='#ffffffee'; G.beginPath(); for(let a=0;a<16;a++){const r=a%2?4:14, v=a*Math.PI/8; G.lineTo(x+7+Math.cos(v)*r,y-15+Math.sin(v)*r);} G.fill();}
}
// ---------- utenfor senteret ----------
// hvor uteanleggene ligger, i verdenskoordinater [x,y,bredde,dybde]
const uteRute=(S,id)=>id==='buss'?[.5,S.h+.42,2.7,.52]:id==='tog'?[-1.5,S.h+3.6,S.w+3,2.6]:[S.w+2.2,Math.max(0,S.h-6),3.4,4];
function tegnUte(t,klokke){
  const {x,y,b,h}=t, langsI=b>=h;
  const snu=(c,dc=0)=>t.inv?D-c-dc:c;
  const pt=(a,c,z)=>(c=snu(c),langsI)?P(x+a,y+c,z):P(x+c,y+a,z), L=Math.max(b,h), D=Math.min(b,h);
  const kloss=(a,c,z,la,dc,hh,farge)=>(c=snu(c,dc),langsI)?boks(x+a,y+c,z,la,dc,hh,farge):boks(x+c,y+a,z,dc,la,hh,farge);
  const plate=(a,c,la,dc,farge,z=0)=>poly([pt(a,c,z),pt(a+la,c,z),pt(a+la,c+dc,z),pt(a,c+dc,z)],farge);
  const skiltet=(tekst,a,c,z,farge)=>{const [px,py]=pt(a,c,z); G.font='800 10px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; const w=G.measureText(tekst).width+12; rekt(px-w/2,py-8,w,16,farge); G.fillStyle='#fff'; G.fillText(tekst,px,py+.5);};
  if(t.id==='buss'){
    // leskur med glassvegger, buet tak, benk, rutetabell og holdeplasskilt
    for(const a of [.12,1.95]) kloss(a,.06,0,.06,.06,32,'#495057');
    kloss(.15,.04,5,1.82,.03,24,'#bfe6ff'); kloss(.15,.06,5,.03,.3,24,'#bfe6ff');
    kloss(.45,.12,7,1.2,.14,3,'#a7682f'); for(const a of [.5,1.55]) kloss(a,.14,0,.05,.08,7,'#343a40');
    kloss(.05,0,32,2.05,.46,3,'#1c7ed6'); kloss(.12,.03,35,1.9,.38,2,'#74c0fc');
    for(const a of [.12,1.95]) kloss(a,D-.14,0,.05,.05,32,'#495057');
    kloss(1.62,.08,13,.24,.03,13,'#fff');
    kloss(L-.3,D-.2,0,.06,.06,36,'#495057'); skiltet('🚌 BUSS',L-.27,D-.17,44,'#1c7ed6');
    if(!(bussVed>1.5)) for(const [a2,f] of [[.65,'#2a9d8f'],[1.05,'#e9c46a'],[1.5,'#8e6bbf']]) person(...pt(a2,D-.18,0),f,0,a2>1?2:5);
  }else if(t.id==='tog'){
    plate(0,0,L,D,'#b9a58c');
    plate(0,.1,L,.85,'#d9dde6'); plate(0,.9,L,.08,'#ffd23f');
    for(let a=.15;a<L;a+=.45) plate(a,1.35,.14,.85,'#6b4f3a');
    for(const c of [1.5,2.05]) strek([pt(0,c,2),pt(L,c,2)],'#6b7280',2.5);
    const tog=togStilling(), m=L/2-2.5;
    // står toget bak plattformtaket sett fra kameraet, tegnes det først
    const bak=(()=>{const [a0,b0]=snuPunkt(0,0), [a1,b1]=snuPunkt(0,1); return a1+b1<a0+b0;})();
    if(bak) tegnTog(tog);
    for(const a of [m,m+4]) kloss(a,.05,0,.08,.08,32,'#4b5563'); // glasstak, så man ser bilene gjennom det
    poly([pt(m-.2,0,33),pt(m+4.3,0,33),pt(m+4.3,.75,33),pt(m-.2,.75,33)],'#bfe6ff55','#b23a48',2.5); for(let k=.7;k<4.4;k+=.9) strek([pt(m-.2+k,0,33),pt(m-.2+k,.75,33)],'#b23a4899',1);
    kloss(m+.5,.2,0,1,.22,7,'#a7682f'); kloss(m+2.8,.2,0,1,.22,7,'#a7682f');
    skiltet('🚆 TOGSTASJON',L/2,.4,50,'#1f2a37');
    if(!(tog.staar>2)) for(const [a2,f] of [[L/2-1,'#457b9d'],[L/2,'#f4a261'],[L/2+1.3,'#8e6bbf'],[L/2+2.1,'#2a9d8f']]) person(...pt(a2,.62,0),f,0,a2|0);
    if(!bak) tegnTog(tog);
  }else lekepark(t,klokke);
}
// toget kommer inn, bremser, står og kjører videre
function togStilling(){
  const t=timen(), p=(klokke%30)/30, midt=S.w/2, fra=-VEI_UT-6, til=S.w+VEI_UT+6;
  if(t<6) return {x:null,staar:0};
  if(p<.32){const k=1-p/.32; return {x:midt+(fra-midt)*k*k,staar:0};}
  if(p<.58) return {x:midt,staar:(p-.32)*30};
  if(p<.9){const k=(p-.58)/.32; return {x:midt+(til-midt)*k*k,staar:0};}
  return {x:null,staar:0};
}
function tegnTog(tog){
  if(tog.x===null) return;
  const y=S.h+5.375, dorer=tog.staar>1&&tog.staar<6.5;
  [0,1,2].map(i=>({i,x:tog.x+(1-i)*2.95})).filter(v=>Math.abs(v.x-S.w/2)<S.w/2+VEI_UT-.5)
    .sort((a,b)=>{const p=snuPunkt(a.x,y), q=snuPunkt(b.x,y); return p[0]+p[1]-q[0]-q[1];})
    .forEach(v=>togvogn(v.x,y,v.i,dorer));
}
function togvogn(x,y,nr,dorer){
  const [ax,ay]=snuPunkt(x,y), [bx,by]=snuPunkt(x+1,y), ux=bx-ax, uy=by-ay, vx=-uy, vy=ux;
  const Q=(l,w,h)=>P(ax+ux*l+vx*w,ay+uy*l+vy*w,h);
  const W=.32, naer=vx+vy>0?1:-1, sw=naer*(W+.004);
  const synlig=(a,b)=>(b[1]-a[1])*(ux+uy)-(b[0]-a[0])*32>0;
  // lokomotivet foran og bakerste vogn har strømlinjet nese
  const prof=nr===0?[[-1.42,6],[1.25,6],[1.62,11],[1.45,19],[.9,32],[-1.42,32]]
    :nr===2?[[-1.25,6],[1.42,6],[1.42,32],[-.9,32],[-1.45,19],[-1.62,11]]:[[-1.42,6],[1.42,6],[1.42,32],[-1.42,32]];
  const rute=(l0,l1,h0,h1,f,k='#ffffffcc')=>poly([Q(l0,sw,h0),Q(l1,sw,h0),Q(l1,sw,h1),Q(l0,sw,h1)],f,k,.8);
  const hjul=(l,side)=>{poly([Q(l-.3,side*W,6),Q(l+.3,side*W,6),Q(l+.26,side*W,2),Q(l-.26,side*W,2)],'#343a40');
    for(const d of [-.17,.17]){const ring=(r,f)=>poly([...Array(12).keys()].map(i=>{const v=i*Math.PI/6; return Q(l+d+Math.cos(v)*r/44,side*(W+.01),4+Math.sin(v)*r);}),f); ring(3.8,'#111316'); ring(1.6,'#adb5bd');}};
  for(const l of [-.95,.95]) hjul(l,-naer);
  for(let i=0;i<prof.length;i++){const a=prof[i], b=prof[(i+1)%prof.length];
    if(synlig(a,b)){const glass=(a[1]===19&&b[1]===32)||(a[1]===32&&b[1]===19);
      poly([Q(a[0],W,a[1]),Q(b[0],W,b[1]),Q(b[0],-W,b[1]),Q(a[0],-W,a[1])],a[1]===32&&b[1]===32?'#ced4da':glass?'#74c0fc':Math.abs(a[0]-b[0])<.1?'#c92a2a':'#f1f3f5','#00000040',.6);}}
  poly(prof.map(([l,h])=>Q(l,naer*W,h)),'#f1f3f5','#00000066',.8);
  rute(-1.42,nr===0?1.3:1.42,7,13,'#c92a2a','#00000000'); rute(-1.42,1.42,27.5,29,'#c92a2a','#00000000');
  rute(nr===2?-.95:-1.25,nr===0?.85:1.25,17,26,'#22304a','#00000000');
  for(let l=nr===2?-.9:-1.2;l<(nr===0?.6:1.05);l+=.34){rute(l,l+.27,18,25,'#8fd3ff'); strek([Q(l+.04,sw,19),Q(l+.14,sw,24)],'#ffffffaa',1);}
  for(const l of [-.62,.5]){rute(l,l+.36,8,26,dorer?'#111827':'#e03131','#ffffff'); strek([Q(l+.18,sw,8),Q(l+.18,sw,26)],'#ffffffaa',1);}
  if(nr!==1){const f=nr===0?1:-1; for(const s of [-1,1]){const [px,py]=Q(f*1.6,s*.17,11.5); if(synlig([1.62,11],[1.45,19])===(f>0)) sirk(px,py,2.2,f>0?'#fff3bf':'#ff2d2d');}
    const [tx,ty]=Q(f*-.1,sw,30.5); G.font='800 5px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#c92a2a'; G.fillText('VY',tx,ty);}
  poly([Q(-.7,-.2,33.5),Q(.6,-.2,33.5),Q(.6,.2,33.5),Q(-.7,.2,33.5)],'#adb5bd','#00000040',.6);
  if(nr===1) strek([Q(-.3,0,33.5),Q(0,0,41),Q(.3,0,33.5)],'#495057',1.5);
  for(const l of [-.95,.95]) hjul(l,naer);
}
// lekeparken: nivå 1 sklie og huske, nivå 2 klatretårn og sandkasse, nivå 3 karusell og trampoline
function lekepark(t,klokke){
  const niv=(S.ute||{}).lek||1, B=t.b, H=t.h, X=f=>t.x+f*B, Y=f=>t.y+f*H, ting=[];
  const pkt=(fx,fy,z=0)=>P(X(fx),Y(fy),z), kl=(fx,fy,z,b,h,hz,farge)=>boks(X(fx),Y(fy),z,b,h,hz,farge);
  const leggTil=(fx,fy,f)=>ting.push({k:X(fx)+Y(fy),f});
  const liten=(x,y,farge,fase,pose,s=.7)=>{G.save(); G.translate(x,y); G.scale(s,s); person(0,0,farge,fase,pose); G.restore();};
  const barn=(fx,fy,z,farge,fase,pose)=>liten(...pkt(fx,fy,z),farge,fase,pose);
  const ring=(fx,fy,r,z,farge,strekF,br)=>poly([...Array(16).keys()].map(i=>{const v=i*Math.PI/8; return P(X(fx)+Math.cos(v)*r,Y(fy)+Math.sin(v)*r,z);}),farge,strekF,br);
  // underlag
  poly(flate(t.x,t.y,B,H),niv===1?'#f2d492':niv===2?'#8fce6a':'#7cc66a','#a7682f',3);
  if(niv>1){poly(flate(X(.05),Y(.05),B*.55,H*.45),'#f29e7d','#ffffffaa',1.5); poly(flate(X(.05),Y(.55),B*.55,H*.4),'#7fb8f0','#ffffffaa',1.5); ring(.77,.3,.62,0,'#ffd86b','#ffffffaa',1.5);}
  if(niv>2){ring(.77,.77,.66,0,'#c9a7f0','#ffffff',2); for(let i=0;i<9;i++) ring(.64+(i%3)*.04-i*.004,.04+i*.105,.09,0,'#e9ecef','#adb5bd',1);}
  // gjerde
  const stolpe=(fx,fy,i)=>leggTil(fx,fy,()=>{kl(fx-.008,fy-.008,0,.06,.06,13,niv>2?['#e03131','#f59f00','#2f9e44','#1c7ed6'][i%4]:niv>1?'#f8f9fa':'#a7682f');});
  for(let i=0;i<=8;i++){stolpe(i/8,0,i); stolpe(0,i/8,i+1); stolpe(1,i/8,i+2); if(i<3||i>5) stolpe(i/8,1,i+3);}
  for(const [a,b] of [[[0,0],[1,0]],[[0,0],[0,1]],[[1,0],[1,1]],[[0,1],[.3,1]],[[.7,1],[1,1]]]) strek([pkt(...a,10),pkt(...b,10)],niv>1?'#f8f9fa':'#a7682f',2);
  // sklie
  leggTil(.2,.2,()=>{for(const fx of [.1,.2]) kl(fx,.14,0,.07,.07,28,'#2563eb'); kl(.09,.11,24,.5,.5,3,'#f97316');
    for(let z=5;z<24;z+=6) strek([pkt(.1,.15,z),pkt(.2,.15,z)],'#2563eb',2);
    poly([pkt(.14,.23,26),pkt(.24,.23,26),pkt(.24,.45,2),pkt(.14,.45,2)],'#ef4444','#b91c1c',1.5);
    barn(.19,.33,13,'#22c55e',0,1);});
  // huske
  leggTil(.3,.75,()=>{const yy=.76; for(const fx of [.1,.48]) kl(fx,yy,0,.07,.07,36,'#16a34a'); strek([pkt(.11,yy+.01,36),pkt(.49,yy+.01,36)],'#16a34a',3.5);
    for(const [fx,fase,f] of [[.21,0,'#ec4899'],[.37,2,'#3b82f6']]){const s=Math.sin(klokke*2.4+fase)*.09; strek([pkt(fx,yy,36),pkt(fx,yy+s,10)],'#555',1); barn(fx,yy+s,7,f,0,fase+1);}});
  if(niv>1){
    // klatretårn med tak
    leggTil(.78,.3,()=>{for(const [dx,dy] of [[0,0],[.16,0],[0,.14],[.16,.14]]) kl(.68+dx,.2+dy,0,.07,.07,44,'#8b5a2b');
      kl(.68,.2,22,B*.18,H*.16,3,'#c8813a'); kl(.68,.2,30,B*.18,.05,6,'#e9c46a');
      poly([pkt(.66,.18,44),pkt(.88,.18,44),pkt(.775,.28,62)],'#c92a2a','#00000040',.8); poly([pkt(.88,.18,44),pkt(.88,.38,44),pkt(.775,.28,62)],'#e03131','#00000040',.8); poly([pkt(.66,.38,44),pkt(.88,.38,44),pkt(.775,.28,62)],'#fa5252','#00000040',.8); poly([pkt(.66,.18,44),pkt(.66,.38,44),pkt(.775,.28,62)],'#e03131','#00000040',.8);
      poly([pkt(.73,.36,24),pkt(.82,.36,24),pkt(.82,.54,2),pkt(.73,.54,2)],'#ffd43b','#e8a200',1.5);
      barn(.775,.3,25,'#f97316',0,2);});
    // sandkasse
    leggTil(.45,.35,()=>{const s=[X(.36),Y(.28),B*.2,H*.18]; boks(s[0],s[1],0,s[2],s[3],4,'#c8813a'); poly(flate(s[0]+.08,s[1]+.08,s[2]-.16,s[3]-.16,4.5),'#f7e0a3');
      barn(.43,.36,3,'#06b6d4',0,3); const [x,y]=pkt(.51,.4,6); rekt(x-3,y-5,6,6,'#e03131'); sirk(x+9,y+1,2.5,'#1c7ed6');});
    // benk med voksne og et tre
    leggTil(.93,.55,()=>{kl(.9,.46,0,.22,H*.14,8,'#a7682f'); barn(.93,.5,7,'#495057',0,4); barn(.93,.57,7,'#be4bdb',0,5);});
    leggTil(.5,.08,()=>{const [a,b]=[X(.52),Y(.06)]; tre(a,b,.8);});
  }
  if(niv>2){
    // karusell
    leggTil(.77,.77,()=>{const v0=klokke*1.4; ring(.77,.77,.52,5,'#e03131','#7f1d1d',1.5); ring(.77,.77,.36,8,'#ffd43b');
      const [mx,my]=pkt(.77,.77,8); strek([[mx,my],pkt(.77,.77,34)],'#495057',3); sirk(...pkt(.77,.77,36),4,'#ffd43b');
      [0,1,2,3].map(i=>v0+i*Math.PI/2).map(v=>({v,x:X(.77)+Math.cos(v)*.4,y:Y(.77)+Math.sin(v)*.4})).sort((a,b)=>a.x+a.y-b.x-b.y)
        .forEach((s,i)=>{strek([pkt(.77,.77,30),P(s.x,s.y,18)],'#868e96',1.2); liten(...P(s.x,s.y,8),['#22c55e','#ec4899','#3b82f6','#f97316'][i],0,i,.62);});});
    // trampoline med nett
    leggTil(.22,.52,()=>{const r=.42; ring(.22,.52,r,8,'#212529','#1c7ed6',4); const hopp=Math.abs(Math.sin(klokke*3.3))*22;
      for(let i=0;i<6;i++){const v=i*Math.PI/3, x=X(.22)+Math.cos(v)*r, y=Y(.52)+Math.sin(v)*r; strek([P(x,y,0),P(x,y,28)],'#495057',1.5);}
      barn(.22,.52,8+hopp,'#a855f7',0,2); ring(.22,.52,r,28,null,'#1c7ed6aa',1.5);});
    // vippehuske
    leggTil(.52,.62,()=>{const s=Math.sin(klokke*2.1)*8; kl(.5,.6,0,.14,.14,9,'#495057'); strek([pkt(.4,.62,10+s),pkt(.66,.62,10-s)],'#f59f00',4); barn(.41,.62,9+s,'#14b8a6',0,1); barn(.65,.62,9-s,'#ef4444',0,2);});
  }
  // barn som løper rundt
  for(const [k,f] of niv>2?[[0,'#facc15'],[2,'#8b5cf6'],[4,'#10b981']]:[[0,'#facc15'],[3,'#8b5cf6']]){const v=klokke*1.6+k, fx=.52+Math.cos(v)*.09, fy=.86+Math.sin(v)*.06; leggTil(fx,fy,()=>barn(fx,fy,0,f,klokke*14,k+2));}
  ting.sort((a,b)=>a.k-b.k).forEach(o=>o.f());
  // inngangsportal og skilt
  const [ax,ay]=pkt(.3,1,0), [bx,by]=pkt(.7,1,0);
  if(niv>2){for(const [x,y] of [[ax,ay],[bx,by]]) rekt(x-2,y-38,4,38,'#495057');
    G.lineWidth=6; ['#e03131','#f59f00','#2f9e44'].forEach((f,i)=>{G.strokeStyle=f; G.beginPath(); G.moveTo(ax,ay-38+i*4); G.quadraticCurveTo((ax+bx)/2,(ay+by)/2-66+i*4,bx,by-38+i*4); G.stroke();});
    for(const [x,y,f] of [[ax,ay,'#ff6b6b'],[bx,by,'#4dabf7']]){ell(x,y-50+Math.sin(klokke*2+x)*2,5,6.5,f); strek([[x,y-44],[x,y-38]],'#555',.8);}}
  const [sx,sy]=pkt(.5,.5,niv>2?84:70), tekst='🛝 LEKEPARK '+'★'.repeat(niv); G.font='800 10px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; const w=G.measureText(tekst).width+12; rekt(sx-w/2,sy-8,w,16,'#2f7d3a'); G.fillStyle='#fff'; G.fillText(tekst,sx,sy+.5);
}
function vasker(x,y,fase,vasking){
  person(x,y,'#ffc300',fase,4);
  const s=vasking?Math.sin(vasking*12)*4:0;
  G.strokeStyle='#8b5a2b'; G.lineWidth=1.8; G.beginPath(); G.moveTo(x+4,y-13); G.lineTo(x+11+s,y-1); G.stroke();
  G.fillStyle='#4cc9f0'; G.beginPath(); G.ellipse(x+11+s,y,5,2.5,0,0,7); G.fill();
}
