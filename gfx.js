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
// de smale konseptene: hyller fulle av én ting, en kjempeutgave på sokkel og en ekspeditør
const SMAL=Object.fromEntries(['julian','bamser','bedazzle','sokk','and','pickle','kaktus','paraply','knapp','brunost','regn','stein','magnet','slim','sukkerlab','loppis','sneaker','selfie'].map(k=>[k,1]));
const SOKKEFARGER=['#e03131','#f76707','#ffd43b','#2f9e44','#12b886','#22b8cf','#1c7ed6','#7048e8','#ae3ec9','#f06595','#8d5a2b','#212529','#f8f9fa','#adb5bd'];
function sokk(x,y,i,s=1){ // én enslig sokk, skaftet øverst i (x,y)
  const f=SOKKEFARGER[((i%14)+14)%14];
  G.save(); G.translate(x,y); G.scale(s,s);
  G.beginPath(); G.moveTo(-3,0); G.lineTo(2.5,0); G.lineTo(2.5,6); G.quadraticCurveTo(3,8,6,8.6); G.quadraticCurveTo(9,10.5,6.5,12.5); G.quadraticCurveTo(2,13.5,-2,10); G.quadraticCurveTo(-3,9,-3,7); G.closePath();
  G.fillStyle=f; G.fill(); G.strokeStyle='#00000055'; G.lineWidth=.7; G.stroke();
  rekt(-3,0,5.5,2.2,i%3===0?'#ffffff':'#00000030');
  if(i%4===1) for(const h of [3.5,6]) rekt(-3,h,5.5,1.2,'#ffffffcc');          // striper
  if(i%4===3) for(const [a,b] of [[-1,4],[1,7],[3,10.5]]) sirk(a,b,.9,'#ffffffdd'); // prikker
  G.restore();
}
function sokkInne(it,b,h,add){
  let nr=0;
  const snor=(ax,ay,bx,by,z,n)=>{const fra=nr; nr+=n; return ()=>{strek([P(ax,ay,z),P(bx,by,z)],'#6f4e37',1);
    for(let k=0;k<n;k++){const t=(k+.5)/n, [x,y]=P(ax+(bx-ax)*t,ay+(by-ay)*t,z); sokk(x,y,fra+k*3); rekt(x-1.2,y-2,2,3.5,'#c0843f');}};};
  add(.1,.1,snor(.15,.08,b-.15,.08,31,6)); add(.1,.11,snor(.15,.08,b-.15,.08,15,6));
  add(.05,h/2,snor(.08,.3,.08,h-.2,31,6)); add(.05,h/2+.01,snor(.08,.3,.08,h-.2,15,6));
  // bord med sokker i alle farger, kurv og ekspeditør
  add(b*.55,h*.55,()=>{disk(b*.5-.45,h*.55-.4,.9,.8,8,it.farge,['boker'],0,.9); for(let k=0;k<12;k++){const [x,y]=P(b*.5-.3+(k%4)*.22,h*.55-.25+Math.floor(k/4)*.24,11); G.save(); G.translate(x,y); G.rotate(-1.2); sokk(0,-5,k,.75); G.restore();}});
  add(b-.4,h-.6,()=>person(...P(b-.4,h*.45),it.farge,0,4));
  add(b*.3,h-.22,()=>{for(let k=0;k<5;k++){const [x,y]=P(.3+k*.13,h-.3,13); sokk(x,y-3+(k%2)*2,k+9,.8);} boks(.2,h-.45,0,.75,.28,8,'#c0843f');});
}
const BAMSEFARGER=['#b9774b','#8d5a2b','#f1d3a8','#f8f9fa','#f783ac','#74c0fc','#b197fc','#ffd43b','#495057','#8ce99a'];
function bamse(x,y,i,s=1){ // kosebamse som sitter, føttene i (x,y). Varierer farge, ører og pynt
  const f=BAMSEFARGER[i%BAMSEFARGER.length], type=i%5, lys='#fff3e0';
  G.save(); G.translate(x,y); G.scale(s,s);
  if(type===1) for(const d of [-1,1]){ sirk(d*2.6,-19,1.8,f); sirk(d*2.6,-22,1.8,f); sirk(d*2.6,-21,.9,'#ffc9de'); }   // kanin
  else if(type===3) for(const d of [-1,1]) poly([[d*5,-16],[d*5,-22],[d*1,-18]],f);                                       // katt
  else for(const d of [-1,1]){ sirk(d*4,-17,2.6,type===2?'#343a40':f); sirk(d*4,-17,1.2,lys); }                           // bjørn og panda
  sirk(0,-6,5.6,f); sirk(0,-5.5,3.2,lys);
  for(const d of [-1,1]){ sirk(d*5,-7,2.2,type===2?'#343a40':f); sirk(d*4,-1.2,2.6,type===2?'#343a40':f); sirk(d*4,-1.2,1.3,lys); }
  sirk(0,-14,5.2,f); sirk(0,-12.4,2.4,lys);
  if(type===2) for(const d of [-1,1]) sirk(d*2,-15,1.8,'#343a40');
  for(const d of [-1,1]) sirk(d*2,-15,.8,type===2?'#ffffff':'#212529');
  sirk(0,-13,.9,'#212529');
  if(i%3===0) for(const d of [-1,1]) poly([[0,-9.3],[d*3.6,-11],[d*3.6,-7.6]],'#e03131');     // sløyfe
  if(i%7===4) sirk(0,-5.5,1.8,'#e64980');
  G.restore();
}
function bamseInne(it,b,h,add){
  add(.1,.1,()=>{for(const z of [6,27]){boks(.15,.05,z,b-.3,.2,2,'#c0843f'); for(let x=.35,k=0;x<b-.2;x+=.36,k++) bamse(...P(x,.22,z+2),k+(z>10?3:0),.8);}});
  add(.05,h/2,()=>{for(const z of [6,27]){boks(.05,.35,z,.2,h-.6,2,'#a86f30'); for(let y=.55,k=0;y<h-.3;y+=.36,k++) bamse(...P(.22,y,z+2),k+(z>10?6:1),.8);}});
  add(b*.55,h*.55,()=>bamse(...P(b*.5,h*.55,0),0,2.1));                                       // kjempebamsen
  add(b*.3,h-.2,()=>{for(let k=0;k<5;k++) bamse(...P(.3+k*.15,h-.3,9),k*3+4,.65); boks(.2,h-.45,0,.8,.28,9,'#f783ac');});
  add(b-.4,h-.6,()=>person(...P(b-.4,h*.45),it.farge,0,3));
  add(b-.5,h-.3,()=>kasse(b-.78,h-.36));
}
const STEINER=['#ff6b6b','#ffd43b','#69db7c','#4dabf7','#b197fc','#f783ac','#63e6be','#ffffff'];
function diamant(x,y,r,f){ poly([[x-r,y],[x-r*.5,y-r*.7],[x+r*.5,y-r*.7],[x+r,y],[x,y+r]],f,'#00000044',.6); sirk(x-r*.3,y-r*.3,r*.2,'#ffffff'); }
function glimt(x,y,r){ strek([[x-r,y],[x+r,y]],'#ffffff',1); strek([[x,y-r],[x,y+r]],'#ffffff',1); }
function sett(x,y,i){ // bedazzling-sett: eske med vindu og steiner
  rekt(x-5.5,y-13,11,13,['#d6336c','#7048e8','#1c7ed6','#f76707','#12b886'][i%5]); rekt(x-4,y-11,8,7,'#fff0f6');
  for(let k=0;k<6;k++) diamant(x-2.4+(k%3)*2.4,y-9+Math.floor(k/3)*3,1.3,STEINER[(k+i)%8]);
  rekt(x-4,y-3,8,1.4,'#ffffffcc');
}
function bedazzleInne(it,b,h,add){
  add(.1,.1,()=>{for(const z of [6,24]){boks(.15,.05,z,b-.3,.18,2,'#ffdeeb'); for(let x=.35,k=0;x<b-.2;x+=.34,k++) sett(...P(x,.2,z+2),k+(z>10?2:0));}});
  add(.05,h/2,()=>{for(const z of [6,24]){boks(.05,.35,z,.18,h-.6,2,'#faa2c1'); for(let y=.55,k=0;y<h-.3;y+=.34,k++) sett(...P(.2,y,z+2),k+(z>10?4:1));}});
  // verkstedbord der man limer steiner på caps og mobildeksel
  add(b*.55,h*.55,()=>{disk(b*.5-.7,h*.55-.35,1.4,.7,9,'#f06595',['boker'],0,.9);
    for(let k=0;k<22;k++){const [x,y]=P(b*.5-.6+(k%8)*.17,h*.55-.22+Math.floor(k/8)*.2,12); diamant(x,y,1.8,STEINER[k%8]);}
    const [cx,cy]=P(b*.5+.45,h*.55,13); poly([[cx-6,cy],[cx-4,cy-6],[cx+4,cy-6],[cx+6,cy],[cx+10,cy+1],[cx-6,cy+1]],'#7048e8','#00000044',.7); for(let k=0;k<5;k++) diamant(cx-4+k*2,cy-2.5,1.1,STEINER[k]);});
  add(b*.5-.75,h*.55,()=>person(...P(b*.5-.85,h*.55),'#ae3ec9',0,1));
  add(b*.3,h-.2,()=>{boks(.2,h-.45,0,.55,.3,10,'#ffd43b'); const [x,y]=P(.48,h-.3,22); diamant(x,y,11,'#66d9e8'); glimt(x+11,y-9,3.5); glimt(x-12,y+3,2.5);});   // kjempediamanten
  add(b-.4,h-.6,()=>person(...P(b-.4,h*.45),it.farge,0,5));
  add(b-.5,h-.3,()=>kasse(b-.78,h-.36));
}
function vogn(i,j,f){ const [x,y]=P(i,j); skygge(i,j,8); for(const d of [-4,4]) sirk(x+d,y,1.6,'#343a40');
  poly([[x-7,y-12],[x+8,y-12],[x+5,y-3],[x-5,y-3]],'#ced4da88',f,1.4); strek([[x-7,y-12],[x-10,y-15]],f,1.6); rekt(x-4,y-16,5,6,'#ffd43b'); rekt(x+1,y-14,4,4,'#69db7c'); }
function stor_reol(i,j,len,langs,n){ // høyt lagerreol med paller
  const d=.3, w=langs==='i'?len:d, dp=langs==='i'?d:len, E=['#d9a066','#4dabf7','#ff8787','#f8f9fa','#69db7c','#ffd43b'];
  for(const z of [0,15,30]){ boks(i,j,z,w,dp,2,'#e8590c'); for(let t=.05,k=0;t<len-.3;t+=.42,k++){const a=langs==='i'?i+t:i+.03, b_=langs==='i'?j+.03:j+t; boks(a,b_,z+2,langs==='i'?.34:.24,langs==='i'?.24:.34,6+(k+z)%2*3,E[(k+n+z/15)%6]);} }
  for(const [a,c] of [[i,j],[i+w,j],[i,j+dp],[i+w,j+dp]]) strek([P(a,c,0),P(a,c,42)],'#1c4f8f',1.6);
}
function varehusInne(it,b,h,add){
  const id=it.id;
  if(id==='costco'){ // lagerhall: høye reoler, paller og pølsebod
    add(.1,.1,()=>stor_reol(.15,.08,b-.3,'i',0)); add(.1,h/2,()=>stor_reol(.08,.5,h-1,'j',2));
    for(const [k,j] of rad(1.3,h-1.4,.95).entries()) add(b*.55,j,()=>stor_reol(1,j,b-2.3,'i',k+3));
    add(b-.6,h*.45,()=>{disk(b-.85,h*.3,.55,.9,11,'#b0182b',['polse','brus','pizza'],0,.28); person(...P(b-.35,h*.42),'#f8f9fa',0,2);});
  }else{
    const vare_=id==='target'?['eske','flaske','bamse','lampe']:['melk','eske','hermetikk','brod','flaske'];
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',2,vare_,3,.27)); add(.1,h/2,()=>reol(.08,.45,h-1,'j',2,vare_,5));
    for(const [k,j] of rad(.95,h-1.2,.7).entries()) add(b*.6,j,()=>reol(b*.4,j,b*.45,'i',1,vare_,k*3+1));
    for(const [m,i] of rad(.4,b*.4-.5,.8).entries()) add(i+.3,h*.45,()=>stativ(i,h*.45,.6,m%2?'kjole':'tskjorte',m*3,id==='target'?['#c4101f','#f8f9fa','#212529']:['#0a6fc2','#ffc220','#495057']));
    add(.6,h-.75,()=>{const [x,y]=P(.6,h-.75); strek([[x,y],[x,y-34]],'#495057',1.5); rekt(x-23,y-47,46,15,id==='target'?'#c4101f':'#ffc220'); G.font='900 8px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle=id==='target'?'#ffffff':'#0a3d70'; G.fillText('TILBUD',x,y-39);});
    add(1.5,h-.45,()=>person(...P(1.5,h-.45),it.farge,0,3));                               // vert ved døra
  }
  const vf=id==='walmart'?'#0a6fc2':'#c4101f';
  for(let k=0;k<3;k++) add(.35+k*.28,h-.22,()=>vogn(.35+k*.28,h-.22,vf));
  add(b*.55,h-.7,()=>{person(...P(b*.55,h-.75),'#495057',0,4); vogn(b*.55+.35,h-.65,vf);});
  for(const i of rad(b-1.7,b-.6,.95)) add(i+.4,h-.3,()=>kasse(i,h-.45));
}
function veske(x,y,f,s=1){ G.save(); G.translate(x,y); G.scale(s,s); G.strokeStyle='#c9962f'; G.lineWidth=1.2; G.beginPath(); G.arc(0,-8,3.6,3.14,6.28); G.stroke();
  poly([[-6,-8],[6,-8],[7,0],[-7,0]],f,'#00000055',.7); rekt(-1.2,-8,2.4,3,'#e6c068'); G.restore(); }
function koffert(i,j,z,w,d,h){ boks(i,j,z,w,d,h,'#6b4423'); for(const a of [i+w*.25,i+w*.72]) strek([P(a,j+d,z),P(a,j+d,z+h)],'#e6c068',1.4); strek([P(i,j+d,z+h*.6),P(i+w,j+d,z+h*.6)],'#3d2412',1); }
function lvInne(it,b,h,add){
  const F=['#6b4423','#c9a27e','#2b1c10','#e9dcc9','#8d5a2b'];
  const nisje=(a,c,k)=>{poly([a(0,7),a(1,7),a(1,27),a(0,27)],'#fff3d6','#c9962f',1.4); const [x,y]=a(.5,9); veske(x,y,F[k%5]);};
  add(.02,.02,()=>{for(let x=.2,k=0;x<b-.55;x+=.55,k++) nisje((t,z)=>P(x+t*.45,.03,z),0,k);});
  add(.03,h/2,()=>{for(let y=.4,k=2;y<h-.6;y+=.55,k++) nisje((t,z)=>P(.03,y+t*.45,z),0,k);});
  add(b*.55,h*.5,()=>{poly(flate(b*.3,h*.3,b*.45,h*.4),'#7a5434','#e6c068',1.5); for(const [a,c,k] of [[.42,.42,0],[.62,.55,1],[.48,.66,3]]){boks(b*a-.14,h*c-.14,0,.28,.28,12,'#f4ead8'); const [x,y]=P(b*a,h*c,13); veske(x,y,F[k],1.15); glimt(x+9,y-12,2.5);}});
  add(b-.55,.7,()=>{koffert(b-.8,.5,0,.6,.4,9); koffert(b-.75,.53,9,.5,.34,8); koffert(b-.7,.56,17,.4,.28,7);});
  add(.45,h*.72,()=>utstillingsdukke(.45,h*.72,'kjole','#e9dcc9','#6b4423'));
  add(b*.35,h-.25,()=>{for(const x of [b*.18,b*.5]){strek([P(x,h-.25,0),P(x,h-.25,13)],'#c9962f',2); const [a,c]=P(x,h-.25,14); sirk(a,c,2,'#e6c068');} strek([P(b*.18,h-.25,12),P(b*.34,h-.25,8),P(b*.5,h-.25,12)],'#8b1e2d',2.2);});
  add(b-.35,h-.5,()=>person(...P(b-.35,h-.5),'#1b1b1b',0,3));
  add(b*.7,h*.75,()=>person(...P(b*.72,h*.76),'#c9a27e',0,6));
  add(b-.5,h*.45,()=>disk(b-.75,h*.32,.4,.8,9,'#2b1c10',['veske','parfyme'],0,.3));
}
function gamerstol(i,j,f){ const [x,y]=P(i,j); skygge(i,j,9); strek([[x-6,y],[x+6,y]],'#495057',2); rekt(x-1.2,y-7,2.4,7,'#495057');
  rekt(x-6,y-10,12,4,'#212529'); form([[x-5,y-9],[x-6,y-23],[x-3,y-27],[x+3,y-27],[x+6,y-23],[x+5,y-9]],'#212529'); rekt(x-1.5,y-25,3,15,f); }
function skjerm(x,y,i){ rekt(x-9,y-15,18,12,'#0b0b14'); rekt(x-8,y-14,16,10,['#1971c2','#7048e8','#0ca678','#e8590c'][i%4]); poly([[x-8,y-4],[x-3,y-10],[x+1,y-6],[x+4,y-9],[x+8,y-4]],'#2b8a3e'); sirk(x+4,y-11,1.6,'#ffe066'); rekt(x-1,y-3,2,3,'#495057'); rekt(x-4,y,8,1.2,'#495057'); }
function gamerPC(x,y,i){ rekt(x-5,y-16,10,16,'#111119'); rekt(x-3.6,y-14.6,7.2,13.2,'#23233a'); const R=['#ff2bd6','#22e6ff','#6bff5c','#ffd23f']; for(let k=0;k<3;k++){G.strokeStyle=R[(i+k)%4]; G.lineWidth=1.3; G.beginPath(); G.arc(x,y-11.5+k*4.2,1.7,0,7); G.stroke();} }
function konsoll(x,y,i){ const t=i%4;
  if(t===0){rekt(x-4,y-13,8,13,'#f1f3f5'); rekt(x-1.5,y-13,3,13,'#212529'); rekt(x-.5,y-12,1,11,'#22e6ff');}
  else if(t===1){rekt(x-4,y-12,8,12,'#16181d'); sirk(x,y-9.5,2,'#2b8a3e');}
  else if(t===2){rekt(x-4,y-7,8,7,'#212529'); rekt(x-7,y-7,3,7,'#22b8cf'); rekt(x+4,y-7,3,7,'#ff6b6b'); rekt(x-3,y-6,6,5,'#4dabf7');}
  else{rekt(x-7,y-4,14,4,'#adb5bd'); rekt(x-4,y-6,8,2,'#868e96'); sirk(x+4,y-2,1,'#e03131');} }
function kontroller(x,y,f,s=1){ G.save(); G.translate(x,y); G.scale(s,s); ell(-4,0,4,5,f); ell(4,0,4,5,f); rekt(-4,-4,8,6,f); rekt(-5,-2,3,1,'#212529'); rekt(-4,-3,1,3,'#212529'); sirk(3,-2,.9,'#e03131'); sirk(5,-.5,.9,'#1c7ed6'); G.restore(); }
function albertInne(it,b,h,add){
  add(0,.02,()=>{ // spillhyller og neon på veggene
    for(const z of [5,14]) for(let x=.15,k=0;x<b*.5;x+=.11,k++) poly([P(x,.03,z),P(x+.09,.03,z),P(x+.09,.03,z+8),P(x,.03,z+8)],['#e03131','#1971c2','#2f9e44','#f8f9fa','#212529','#f76707'][(k*5+z)%6]);
    strek([P(.1,.02,29),P(b-.1,.02,29)],'#22e6ff',2.5); strek([P(.02,.1,29),P(.02,h-.1,29)],'#ff2bd6',2.5);
    for(let x=b*.56,k=0;x<b-.3;x+=.55,k++){const [a,c]=P(x+.2,.05,25); skjerm(a,c,k);}
  });
  add(.1,h/2,()=>{for(const z of [2,18]){boks(.05,.4,z,.2,h-.7,2,'#4c3fb0'); for(let y=.55,k=0;y<h-.4;y+=.34,k++) konsoll(...P(.2,y,z+2),k+(z>5?2:0));}});
  // gamingplasser med PC, skjerm og stol
  for(const [k,i] of rad(.75,b-1.1,.95).entries()){ add(i+.3,1,()=>{boks(i,.75,0,.7,.32,9,'#2b2b40'); strek([P(i,1.07,9),P(i+.7,1.07,9)],k%2?'#ff2bd6':'#22e6ff',1.8); skjerm(...P(i+.25,.88,10),k); gamerPC(...P(i+.56,.9,10),k);});
    add(i+.35,1.45,()=>{gamerstol(i+.3,1.45,k%2?'#ff2bd6':'#22e6ff'); if(k%2===0) person(...P(i+.3,1.47),'#7048e8',0,1);}); }
  add(b*.55,h*.68,()=>{disk(b*.5-.3,h*.68-.3,.6,.6,9,'#4c3fb0',['boker'],0,.9); const [x,y]=P(b*.5,h*.68,20); ell(x,y,17,13,'#ffd23f33'); kontroller(x,y,'#f4b400',1.7); glimt(x+12,y-9,3.5); glimt(x-13,y+2,2.5);});
  add(b-.45,h*.55,()=>{for(let k=0;k<3;k++){const j=h*.38+k*.42; boks(b-.65,j,0,.35,.32,6,'#2b2b40'); gamerPC(...P(b-.48,j+.18,7),k+1);}});
  add(b*.25,h-.25,()=>{for(const x of [.25,b*.42]){strek([P(x,h-.2,0),P(x,h-.2,13)],'#e6c068',2); const [a,c]=P(x,h-.2,14); sirk(a,c,2,'#ffd23f');} strek([P(.25,h-.2,12),P(b*.22,h-.2,8),P(b*.42,h-.2,12)],'#c2255c',2.4);
    const [a,c]=P(b*.22,h-.2,22); rekt(a-11,c-6,22,11,'#212529'); G.font='900 8px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#ffd23f'; G.fillText('VIP',a,c);});
  add(b-.35,h-.3,()=>person(...P(b-.35,h-.3),'#111111',0,3));
  add(b-1,h-.55,()=>kasse(b-1.3,h-.62));
}
function smalInne(it,b,h,add){
  const t=it.ikon;
  add(.1,.1,()=>{for(const z of [9,21]){boks(.15,.05,z,b-.3,.16,2,'#c0843f'); for(let x=.3;x<b-.2;x+=.34) emoji(...P(x,.2,z+3),t,10);}});
  add(.05,h/2,()=>{for(const z of [9,21]){boks(.05,.35,z,.16,h-.6,2,'#a86f30'); for(let y=.5;y<h-.3;y+=.34) emoji(...P(.2,y,z+3),t,10);}});
  add(b*.55,h*.55,()=>{const x=b*.52,y=h*.55; disk(x-.34,y-.34,.68,.68,8,it.farge,['boker'],0,.9); const [px,py]=P(x,y,10); ell(px,py,15,7,'#ffffffaa'); emoji(px,py+1,t,27);});
  add(b-.4,h-.6,()=>person(...P(b-.4,h*.45),it.farge,0,it.id.length));
  add(b*.3,h-.25,()=>{boks(.2,h-.45,0,.7,.28,9,'#d9a066'); emoji(...P(.4,h-.3,9),t,11); emoji(...P(.72,h-.3,9),t,11);});
  if(it.cat==='popup') add(b-.15,h-.15,()=>{const [x,y]=P(b-.2,h-.2); strek([[x,y],[x,y-26]],'#495057',1.5); ell(x,y-32,6,8,'#ff6b6b'); ell(x+9,y-27,5,6.5,'#ffd43b'); strek([[x,y-12],[x+9,y-21]],'#868e96',.7);});
}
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
  if(id==='trening'){ treningInne(b,h,add); return ting.sort((p,q)=>p.d-q.d); }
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
  if(c==='moro'){ moroInne(id,b,h,n,add); return ting.sort((p,q)=>p.d-q.d); }
  if(id==='sokk'){ sokkInne(it,b,h,add); return ting.sort((p,q)=>p.d-q.d); }
  if(c==='varehus'){ varehusInne(it,b,h,add); return ting.sort((p,q)=>p.d-q.d); }
  if(id==='lv'){ lvInne(it,b,h,add); return ting.sort((p,q)=>p.d-q.d); }
  if(id==='albert'){ albertInne(it,b,h,add); return ting.sort((p,q)=>p.d-q.d); }
  if(id==='bamser'){ bamseInne(it,b,h,add); return ting.sort((p,q)=>p.d-q.d); }
  if(id==='bedazzle'){ bedazzleInne(it,b,h,add); return ting.sort((p,q)=>p.d-q.d); }
  if(SMAL[id]){ smalInne(it,b,h,add); return ting.sort((p,q)=>p.d-q.d); }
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
    add(b-.3,h*.55,()=>{ // photobooth med forheng og blits
      const i=b-.62,j=h*.3; skygge(i+.25,j+.3,18); boks(i,j,0,.5,.62,32,'#7048e8'); poly([P(i,j+.62,2),P(i+.36,j+.62,2),P(i+.36,j+.62,24),P(i,j+.62,24)],'#e03131'); for(let k=1;k<4;k++) strek([P(i+k*.09,j+.62,2),P(i+k*.09,j+.62,24)],'#a51111',1);
      const [x,y]=P(i+.25,j+.31,38); rekt(x-13,y-5,26,10,'#ffd43b'); G.font='900 7px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#212529'; G.fillText('FOTO',x,y+.5); sirk(x+15,y-4,2.5,'#ffffff');});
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
    const stil={gina:['kjole','tskjorte',['#e8b4bc','#d9c7ae','#222222','#f4f1ea']],massimo:['dress','kjole',['#3d342c','#c2b09a','#1d2a3a','#efe9df']],primark:['tskjorte','kjole',['#0094d4','#ff6b6b','#ffd23f','#2a9d8f']],gap:['bukse','tskjorte',['#0a2240','#5a7fb5','#f2e9e4']],riverisland:['kjole','dress',['#2d2d2d','#b5838d','#e5989b']],topshop:['kjole','tskjorte',['#111111','#f72585','#ffc8dd']],hollister:['tskjorte','bukse',['#1f3a5f','#e76f51','#f4f1de']],urban:['tskjorte','bukse',['#4a5d23','#bc6c25','#dda15e','#606c38']],abercrombie:['tskjorte','bukse',['#14213d','#8d99ae','#edf2f4']],tommy:['tskjorte','dress',['#00174f','#c1121f','#ffffff']],calvin:['bukse','tskjorte',['#2f2f2f','#ffffff','#8d8f99']],ralph:['tskjorte','dress',['#041e42','#2a7f62','#c1121f','#f2e9e4']],tedbaker:['kjole','dress',['#7a3b5e','#f4acb7','#2a9d8f']],kors:['kjole','dress',['#6b4f2a','#111111','#e9d8a6']],burberry:['dress','kjole',['#c8a97e','#8c6a43','#1d1d1d']],levis:['bukse','tskjorte',['#1f3a68','#34568b','#5a7fb5']],mango:['kjole','tskjorte',['#c9ada7','#e9c46a','#3b3029']],uniqlo:['tskjorte','bukse',['#c4001a','#f2e9e4','#457b9d','#2a9d8f']],gucci:['kjole','dress',['#0b4b37','#9a031e','#d4af37']],dressmann:['dress','bukse',['#14233c','#3a3a44','#6b5b4b']],zara:['kjole','dress',['#222222','#c9ada7','#f2e9e4','#9a031e']],hm:['kjole','tskjorte'],cubus:['tskjorte','bukse']}[id]||['tskjorte','kjole'];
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
    const v=({ulta:['leppestift','parfyme','flaske','leppestift'],nyx:['leppestift','leppestift','parfyme','leppestift'],lush:['badebombe','badebombe','flaske','badebombe'],kicks:['leppestift','parfyme','flaske','leppestift'],rituals:['flaske','parfyme','eske','flaske'],mac:['leppestift','leppestift','parfyme','leppestift'],douglas:['parfyme','leppestift','parfyme','flaske'],tilbury:['parfyme','leppestift','ring','leppestift'],samsung:['mobil','laptop','hodetelefon','mobil'],apple:['laptop','mobil','hodetelefon','laptop'],lego:['klosser','lekebil','klosser','bamse'],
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

// ---------- treningssenter: speilvegg, tredemøller, sykler, vekter og matter ----------
function treningInne(b,h,add){
  const hud='#ffd9b5';
  add(0,.01,()=>{ // speilvegg og skilt
    for(const i of rad(.25,b-1,.7)){poly([P(i,.02,5),P(i+.6,.02,5),P(i+.6,.02,28),P(i,.02,28)],'#cfe8ff','#495057',1.2); strek([P(i+.1,.02,9),P(i+.35,.02,24)],'#ffffffcc',1.4);}
    for(let j=.3;j<h-.3;j+=.5) strek([P(.02,j,6),P(.02,j+.34,6)],'#e8590c',3);
    tekst_(b*.5,.03,33,'TRENING','#fff',10,'#e8590c');});
  const molle=(i,j,f)=>add(i+.3,j+.4,()=>{skygge(i+.22,j+.4,18); boks(i,j,0,.4,.75,4,'#343a40'); poly(flate(i+.06,j+.1,.28,.6,4.2),'#6c757d');
    strek([P(i+.04,j+.06,4),P(i+.04,j+.06,22)],'#adb5bd',1.8); strek([P(i+.36,j+.06,4),P(i+.36,j+.06,22)],'#adb5bd',1.8); boks(i+.04,j+.02,21,.32,.08,6,'#212529');
    const [x,y]=P(i+.2,j+.45,5); person(x,y,f,2.2,(i*7|0)+2); sirk(x+6,y-22,1.3,'#74c0fc'); sirk(x-6,y-19,1,'#74c0fc');});
  rad(.25,b-1.4,.62).forEach((i,k)=>molle(i,.18,['#e03131','#1c7ed6','#2f9e44','#9c36b5','#f08c00'][k%5]));
  add(b-.45,.6,()=>{ // vektstativ med manualer
    const i=b-.6; boks(i,.25,0,.3,h*.45,5,'#495057'); boks(i+.06,.3,5,.18,h*.45-.1,9,'#343a40');
    for(let k=.38;k<h*.45+.1;k+=.2) for(const z of [6,15]){const [x,y]=P(i+.15,k,z); strek([[x-4,y-2],[x+4,y+2]],'#adb5bd',1.4); sirk(x-4,y-2,2.4,'#212529'); sirk(x+4,y+2,2.4,'#212529');}});
  add(1.1,h*.55,()=>{ // benkpress
    const i=.4,j=h*.48; skygge(i+.45,j+.2,20); boks(i+.1,j+.1,0,.75,.24,7,'#212529'); const [x,y]=P(i+.45,j+.22,8); ell(x,y-1,9,3.4,'#e8590c'); sirk(x-10,y-3,3.6,hud);
    for(const d of [-.02,.46]) strek([P(i+.2,j+d,0),P(i+.2,j+d,22)],'#868e96',2);
    strek([P(i+.2,j-.22,23),P(i+.2,j+.66,23)],'#ced4da',2); for(const d of [-.22,.66]){const [a,c]=P(i+.2,j+d,23); ell(a,c,3,7,'#212529'); sirk(a,c,1.5,'#868e96');}
    strek([[x-6,y-2],P(i+.2,j+.1,23)],hud,2); strek([[x-4,y],P(i+.2,j+.34,23)],hud,2);});
  rad(b*.45,b-1.35,.55).forEach((i,k)=>add(i+.25,h*.55+.2,()=>{ // spinningsykler
    const j=h*.5; skygge(i+.2,j+.2,14); const [x,y]=P(i+.2,j+.2); ell(x+7,y-6,5.5,5.5,'#212529'); sirk(x+7,y-6,2,'#e8590c');
    strek([[x-7,y],[x-3,y-12],[x+7,y-6],[x+9,y-19]],'#495057',2); strek([[x+6,y-19],[x+13,y-19]],'#212529',2); person(x-2,y-7,['#0ca678','#f03e3e','#4263eb'][k%3],1.5,k*3+5);}));
  rad(.3,b-1.1,.85).forEach((i,k)=>add(i+.4,h-.3,()=>{ // matter med styrke og yoga
    const j=h-.55, [x,y]=P(i+.35,j+.18); poly(flate(i,j,.7,.38,.5),['#845ef7','#20c997','#f06595','#339af0'][k%4],'#00000030',.7);
    if(k%2){person(x,y,['#fab005','#d6336c'][k%4>>1],0,k*5+1); for(const d of [-1,1]){strek([[x+d*4,y-12],[x+d*11,y-22]],hud,2); strek([[x+d*8,y-23],[x+d*14,y-21]],'#495057',1.6); sirk(x+d*8,y-23,2,'#212529'); sirk(x+d*14,y-21,2,'#212529');}}
    else{ell(x,y-4,9,3.4,'#0b7285'); sirk(x-10,y-7,3.8,hud); ell(x-11,y-9,3.6,2,'#5c3a21'); strek([[x+7,y-4],[x+12,y-1]],hud,2.2); strek([[x-5,y-3],[x-6,y+2]],hud,2);} }));
  add(b-.2,h-.25,()=>plante(b-.2,h-.25,0,.9));
}
// ---------- underholdning ----------
const lysring=(x,y,r,farge)=>{const g=G.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,farge+'cc'); g.addColorStop(1,farge+'00'); G.fillStyle=g; G.beginPath(); G.arc(x,y,r,0,7); G.fill();};
const neon=(p,farge)=>{strek(p,farge+'55',5); strek(p,farge,1.8);};
function automatspill(i,j,farge,skjerm){ // spillskap med lysende skjerm
  skygge(i+.17,j+.17,11); boks(i,j,0,.34,.3,20,farge); boks(i,j,20,.34,.22,9,tone(farge,.7));
  poly([P(i+.04,j+.31,13),P(i+.3,j+.31,13),P(i+.3,j+.23,25),P(i+.04,j+.23,25)],skjerm,'#ffffff',.8);
  boks(i+.02,j+.26,10,.3,.1,2,'#212529'); const [x,y]=P(i+.12,j+.33,13); sirk(x,y,1.3,'#ff6b6b'); sirk(x+5,y+2,1.3,'#ffd43b');
  lysring(...P(i+.17,j+.3,31),7,skjerm);
}
function sete(i,j,farge,person_){ skygge(i+.16,j+.14,9); boks(i,j,0,.34,.24,6,tone(farge,.8)); boks(i,j+.2,6,.34,.07,9,farge); if(person_!==undefined){const [x,y]=P(i+.17,j+.12,9); sirk(x,y-3,4,'#ffd9b5'); ell(x,y-6,4.4,2.6,HAR[person_%HAR.length]);}}
function moroInne(id,b,h,n,add){
  const F=['#ff6b6b','#ffd43b','#69db7c','#4dabf7','#e599f7','#ff922b'];
  moroEkstra(id,b,h,add,F);
  if(id==='kino'){
    add(0,.02,()=>{ // lerret med film, teppe og lyskjegle
      poly([P(.35,.03,6),P(b-.35,.03,6),P(b-.35,.03,31),P(.35,.03,31)],'#f8f9fa','#212529',2);
      poly([P(.45,.04,8),P(b-.45,.04,8),P(b-.45,.04,29),P(.45,.04,29)],'#4dabf7');
      poly([P(.45,.04,8),P(b*.4,.04,21),P(b*.55,.04,12),P(b*.72,.04,24),P(b-.45,.04,8)],'#2b8a3e');
      const [x,y]=P(b*.78,.04,25); sirk(x,y,3.5,'#ffe066');
      for(const s of [.06,b-.34]) for(let k=0;k<3;k++) poly([P(s+k*.09,.05,0),P(s+k*.09+.1,.05,0),P(s+k*.09+.1,.05,33),P(s+k*.09,.05,33)],k%2?'#c92a2a':'#a51111');
    });
    for(const [r,j] of rad(1,h-.75,.55).entries()) for(const [k,i] of rad(.3,b-1.15,.42).entries()) add(i,j,()=>sete(i,j,'#c92a2a',(k*3+r)%3?k+r*2:undefined));
    add(b-.5,h-.3,()=>{const i=b-.75,j=h-.5; skygge(i+.25,j+.15,14); boks(i,j,0,.5,.3,12,'#c92a2a'); boks(i+.03,j+.03,12,.44,.24,13,'#fff3bf99'); boks(i-.02,j-.02,25,.54,.34,3,'#c92a2a'); for(let k=0;k<9;k++){const [x,y]=P(i+.08+(k%3)*.16,j+.28,14+(k/3|0)*3); sirk(x,y,2.2,k%2?'#ffe066':'#fff9db');}});
    add(.1,h-.4,()=>{for(let k=0;k<2;k++){const y0=h-1.2+k*.5; poly([P(.03,y0,10),P(.03,y0+.34,10),P(.03,y0+.34,28),P(.03,y0,28)],F[k*3],'#e9c46a',1.5); const [x,y]=P(.04,y0+.17,20); sirk(x,y,3,'#fff');}});
  }else if(id==='spillhall'){
    add(.1,.05,()=>{neon([P(.2,.03,30),P(b-.2,.03,30)],'#f06595'); neon([P(.03,.2,30),P(.03,h-.2,30)],'#22b8cf');});
    for(const [k,i] of rad(.12,b-.5,.44).entries()) add(i+.1,.1,()=>automatspill(i,.1,F[(k+2)%6],F[(k+4)%6]));
    for(const [k,j] of rad(.65,h-.55,.46).entries()) add(.1,j,()=>automatspill(.1,j,F[(k+5)%6],F[(k+1)%6]));
    add(b*.55,h*.6,()=>{const i=b*.38,j=h*.45; skygge(i+.45,j+.25,22); boks(i+.05,j+.05,0,.8,.4,7,'#343a40'); boks(i,j,7,.9,.5,3,'#e9ecef'); poly(flate(i+.04,j+.04,.82,.42,10.5),'#a5d8ff','#e03131',1.5); strek([P(i+.45,j+.04,10.5),P(i+.45,j+.46,10.5)],'#e03131',1); const [x,y]=P(i+.6,j+.3,11); ell(x,y,3,1.5,'#212529');});
    add(b-.35,h*.45,()=>{const i=b-.55,j=h*.3; boks(i,j,0,.42,.42,11,'#c2255c'); boks(i+.02,j+.02,11,.38,.38,17,'#d0ebff66'); for(let k=0;k<5;k++){const [x,y]=P(i+.1+(k%3)*.11,j+.34,13+(k%2)*3); VARE.bamse(x,y+4);} strek([P(i+.2,j+.2,28),P(i+.2,j+.2,21)],'#495057',1.2); boks(i-.02,j-.02,28,.46,.46,5,'#c2255c');});
    add(b*.4,h-.3,()=>person(...P(b*.35,h-.3),'#4dabf7',0,2)); add(b-.5,h-.3,()=>person(...P(b-.45,h-.3),'#ffd43b',0,7));
  }else if(id==='karaoke'){
    add(.1,.05,()=>{const [x,y]=P(b*.5,.03,24); neon([P(.25,.03,30),P(b-.25,.03,30)],'#ff6bcb'); G.fillStyle='#ffd43b'; G.font='14px sans-serif'; G.textAlign='center'; G.fillText('♪',x-20,y); G.fillText('♫',x+22,y+6);
      poly([P(.5,.04,9),P(b*.62,.04,9),P(b*.62,.04,26),P(.5,.04,26)],'#1971c2','#ffffff',1.2); for(let k=0;k<3;k++) strek([P(.62,.05,22-k*5),P(b*.55-k*.15,.05,22-k*5)],k===1?'#ffd43b':'#ffffffbb',2);});
    add(.9,.7,()=>{boks(.2,.3,0,b*.55,.75,5,'#5f3dc4'); poly(flate(.28,.38,b*.55-.16,.59,5.2),'#845ef7','#ffd43b',1.2);});
    add(1.2,.85,()=>{const [x,y]=P(b*.33,.7,5); person(x,y,'#f06595',0,1); strek([[x+4,y-13],[x+7,y-18]],'#343a40',1.6); sirk(x+7.5,y-19,2.2,'#ced4da'); strek([[x+12,y],[x+12,y-17]],'#868e96',1.2);});
    for(const i of [.22,b*.55]) add(i+.3,.45,()=>{boks(i,.35,5,.22,.2,17,'#212529'); const [x,y]=P(i+.11,.55,17); sirk(x,y,3.2,'#495057'); sirk(x,y+7,4,'#495057');});
    add(b*.5,.2,()=>{const [x,y]=P(b*.62,.55,38); strek([[x,y-10],[x,y-4]],'#adb5bd',1); sirk(x,y,6,'#ced4da'); for(let k=0;k<8;k++) sirk(x-4+(k%4)*2.700,y-3+(k/4|0)*4,.9,F[k%6]); for(let k=0;k<5;k++) lysring(...P(.5+k*(b-1)/4,1+(k%2)*.6,1),9,F[k]);});
    add(b-.25,h*.55,()=>{const i=b-.45,j=h*.25; skygge(i+.17,j+.5,18); boks(i,j,0,.34,h*.55,6,'#c2255c'); boks(i+.25,j,6,.09,h*.55,9,'#a61e4d'); for(let k=0;k<2;k++){const [x,y]=P(i+.14,j+.25+k*.45,6); person(x,y+3,F[k+2],0,k*4+2);}});
    add(1,h-.3,()=>{disk(.3,h-.48,b*.45,.28,10,'#862e9c',['kopp','brus','kopp'],n,.25);});
  }else if(id==='bowling'){
    const baner=Math.max(2,h-1);
    add(0,.01,()=>{neon([P(.2,.03,30),P(b-.2,.03,30)],'#4dabf7'); for(let k=0;k<baner;k++){const y=.25+k*(h-.9)/baner; const [x,yy]=P(.03,y+.3,24); G.font='11px sans-serif'; G.textAlign='center'; G.fillText('🎳',x,yy);}});
    for(let k=0;k<baner;k++){const j=.18+k*(h-.55)/baner, w=(h-.55)/baner-.14;
      add(0,.02+k*.01,()=>{poly(flate(.15,j,b-1.15,w),'#f1d3a2','#8d5a3b',1); for(const d of [0,w-.09]) poly(flate(.15,j+d,b-1.15,.09),'#495057'); for(let t=.2;t<w-.15;t+=.13) strek([P(.2,j+.1+t,0),P(b-1.05,j+.1+t,0)],'#d9a86c',.6); for(const t of [.3,.5,.7]) poly([P(b*.55,j+w*t,0),P(b*.55+.18,j+w*t-.05,0),P(b*.55+.18,j+w*t+.05,0)],'#8d5a3b'); poly(flate(.15,j,.42,w),'#343a40');
        for(const [dx,dy] of [[.0,-.0],[-.0,.0]]) void dx;
        for(const [a,c] of [[.5,.5],[.4,.36],[.4,.64],[.3,.22],[.3,.5],[.3,.78]]){const [x,y]=P(a,j+w*c,0); ell(x,y-5,2.4,4.6,'#ffffff'); sirk(x,y-11,1.7,'#ffffff'); strek([[x-2,y-8],[x+2,y-8]],'#e03131',1.3);}
        const [x,y]=P(b*.38+k*.5,j+w/2,3); sirk(x,y,4.2,F[(k*2+3)%6]); sirk(x-1.3,y-1.5,1,'#ffffffaa');});}
    for(let k=0;k<baner;k++){const j=.18+k*(h-.55)/baner; add(b-.7,j+.4,()=>person(...P(b-.78,j+.35),F[k%6],0,k*3+1));}
    add(b-.25,h*.4,()=>{const i=b-.42; boks(i,.3,0,.3,h*.5,7,'#868e96'); for(let k=0;k<h*2;k++){const [x,y]=P(i+.15,.42+k*.22,10); if(.42+k*.22<.25+h*.5) {sirk(x,y,3.8,F[k%6]); sirk(x-1,y-1.3,.8,'#fff');}}});
    add(b-.3,h-.3,()=>{for(let i=b-2.2;i<b-.6;i+=.45) sete(i,h-.34,'#e03131'); person(...P(b-.35,h-.28),'#1864ab',0,6);});
  }else{ // casino
    add(.1,.05,()=>{neon([P(.2,.03,31),P(b-.2,.03,31)],'#ffd43b'); for(let i=.4;i<b-.3;i+=.3){const [x,y]=P(i,.03,27); sirk(x,y,1.4,'#fff3bf');}});
    for(const [k,i] of rad(.15,b-.6,.48).entries()) add(i+.1,.1,()=>{boks(i,.1,0,.36,.28,23,'#b8860b'); poly([P(i+.04,.39,11),P(i+.32,.39,11),P(i+.32,.39,20),P(i+.04,.39,20)],'#fff','#212529',1); for(let t=0;t<3;t++){const [x,y]=P(i+.09+t*.09,.4,15.5); sirk(x,y,1.8,F[(k+t*2)%6]);} strek([P(i+.36,.25,16),P(i+.44,.25,24)],'#adb5bd',1.4); const [x,y]=P(i+.44,.25,24); sirk(x,y,2,'#e03131'); lysring(...P(i+.18,.3,27),7,'#ffd43b');});
    const bordet=(i,j,w)=>{skygge(i+w/2,j+.3,24); boks(i+.1,j+.12,0,w-.2,.34,7,'#5c3a21'); boks(i,j,7,w,.58,3,'#8a5a34'); poly(flate(i+.05,j+.05,w-.1,.48,10.3),'#2b9348','#e9c46a',1.2);};
    add(1.3,h*.5,()=>{const i=.35,j=h*.36; bordet(i,j,1.25); const [x,y]=P(i+.35,j+.29,11); ell(x,y,9,4.6,'#6f4e37'); ell(x,y-1,7,3.6,'#c92a2a'); for(let k=0;k<8;k++) strek([[x,y-1],[x+Math.cos(k*Math.PI/4)*7,y-1+Math.sin(k*Math.PI/4)*3.6]],k%2?'#212529':'#fff',1); sirk(x,y-1,1.8,'#ffd43b'); for(let k=0;k<4;k++){const [a,c]=P(i+.75+k*.11,j+.2+(k%2)*.18,11); for(let z=0;z<2+k%3;z++) ell(a,c-z*1.6,2.4,1.3,F[k]);}});
    add(1,h*.36-.05,()=>person(...P(.95,h*.3),'#212529',0,3));
    add(b-.9,h*.6,()=>{const i=b-1.55,j=h*.45; bordet(i,j,1.1); for(let k=0;k<4;k++) poly(flate(i+.2+k*.2,j+.22,.13,.18,11),'#fff','#c92a2a',.6); person(...P(i+.55,j-.08),'#212529',0,9);});
    add(b*.5,h-.3,()=>{for(const [k,i] of [.7,1.3,b-1.2,b-.5].entries()) person(...P(i,h-.3-(k%2)*.12),['#212529','#9c36b5','#c92a2a','#1c7ed6'][k],0,k*3);});
    add(b,h,()=>{const [x,y]=P(b*.5,h*.45,44); strek([[x,y-9],[x,y-3]],'#e9c46a',1.2); ell(x,y,11,4,'#e9c46a'); for(let k=-9;k<=9;k+=4.500){sirk(x+k,y+4,1.4,'#fff9db');} lysring(x,y+3,16,'#fff3bf');});
    for(const [i,j] of [[.25,h-.3],[b-.2,.9]]) add(i,j,()=>plante(i,j,0,.9));
  }
}

// ---------- underholdning: detaljer og bevegelse ----------
const gulvflis=(i,j,w,d,f,k)=>poly(flate(i,j,w,d),f,k,.7);
const tekst_=(i,j,z,t,farge,px,glod)=>{const [x,y]=P(i,j,z); G.font='900 '+px+'px ui-rounded,-apple-system,sans-serif'; G.textAlign='center'; G.textBaseline='middle'; if(glod){G.lineJoin='round'; G.lineWidth=4; G.strokeStyle=glod+'66'; G.strokeText(t,x,y);} G.lineJoin='round'; G.lineWidth=1.6; G.strokeStyle=glod||'#00000080'; G.strokeText(t,x,y); G.fillStyle=farge; G.fillText(t,x,y);};
function tau(i0,j0,i1,j1){ // gullstolper med rødt fløyelstau
  const n=Math.max(1,Math.round(Math.hypot(i1-i0,j1-j0)/.45));
  for(let k=0;k<n;k++){const a=P(i0+(i1-i0)*k/n,j0+(j1-j0)*k/n,9), c=P(i0+(i1-i0)*(k+1)/n,j0+(j1-j0)*(k+1)/n,9); G.strokeStyle='#c92a2a'; G.lineWidth=2.2; G.beginPath(); G.moveTo(...a); G.quadraticCurveTo((a[0]+c[0])/2,(a[1]+c[1])/2+5,...c); G.stroke();}
  for(let k=0;k<=n;k++){const [x,y]=P(i0+(i1-i0)*k/n,j0+(j1-j0)*k/n); ell(x,y,3,1.5,'#b8860b'); strek([[x,y],[x,y-10]],'#e9b949',1.8); sirk(x,y-10.5,1.8,'#ffe066');}
}
const kryssbord=(i,j,glass)=>{skygge(i,j,10); const [x,y]=P(i,j); strek([[x,y],[x,y-10]],'#adb5bd',2); ell(x,y,4,2,'#868e96'); ell(x,y-11,8,4,'#f8f9fa'); ell(x,y-11.6,6.5,3.2,'#e599f7'); for(const [dx,c] of [[-3,glass[0]],[3,glass[1]]]){form([[x+dx-2.4,y-18],[x+dx+2.4,y-18],[x+dx,y-15]],c); strek([[x+dx,y-15],[x+dx,y-12]],'#fff',.8); strek([[x+dx+1,y-17],[x+dx+3,y-21]],'#fab005',.7);}};
function moroEkstra(id,b,h,add,F){
  if(id==='kino'){
    add(0,.015,()=>{ // mønstret vegg, vegglamper, utgangsskilt
      for(let j=.3;j<h-.2;j+=.42) strek([P(.02,j,2),P(.02,j,31)],'#5c2230',1.4);
      for(const j of [.55,h-1.6]){const [x,y]=P(.03,j,24); lysring(x,y,11,'#ffd8a8'); form([[x-3,y-1],[x+3,y-1],[x+2,y+4],[x-2,y+4]],'#e9b949');}
      const [x,y]=P(.03,h-.35,27); rekt(x-7,y-4,14,7,'#2b8a3e'); G.fillStyle='#fff'; G.font='800 5px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillText('UT ➜',x,y-.5);});
    add(.7,.6,()=>{for(let k=0;k<Math.floor((b-1)/.3);k++){const [x,y]=P(.5+k*.3,h-.12,0); sirk(x,y,1.3,'#ffe066'); lysring(x,y,5,'#ffd43b');}});
    add(b,h-.02,()=>{tau(b-.12,h-1.5,b-.12,h-.15);});
    add(.4,h-.2,()=>{const i=.12,j=h-.55; boks(i,j,0,.42,.36,15,'#a51111'); poly([P(i+.04,j+.37,6),P(i+.38,j+.37,6),P(i+.38,j+.37,13),P(i+.04,j+.37,13)],'#d0ebff','#e9b949',1.2); boks(i-.03,j-.03,15,.48,.42,3,'#e9b949'); tekst_(i+.21,j+.36,23,'🎟️','#fff',11);});
  }else if(id==='spillhall'){
    add(0,.014,()=>{ // gulvmønster og neonskilt på veggen
      for(let k=0;k<Math.floor(b*h*3);k++){const i=.2+((k*.618)%1)*(b-.4), j=.6+((k*.414)%1)*(h-.8); if(k%3===0){const [x,y]=P(i,j); strek([[x-3,y],[x,y-1.800],[x+3,y]],F[k%6]+'99',1.3);} else prikk(i,j,0,1.3,F[k%6]+'aa');}
      tekst_(.02,h*.5,29,'★ GAME ★','#fff',8,'#22b8cf');});
    add(1,h-.55,()=>{ // dansematte med piler
      const i=.25,j=h-1.15; gulvflis(i,j,.95,.8,'#141128','#f06595'); for(const [di,dj,c,t] of [[.34,.04,'#4dabf7','▲'],[.34,.52,'#ff6b6b','▼'],[.04,.28,'#69db7c','◀'],[.64,.28,'#ffd43b','▶']]){gulvflis(i+di,j+dj,.27,.24,c,'#fff'); tekst_(i+di+.135,j+dj+.12,0,t,'#fff',7);}
      const [x,y]=P(i+.47,j+.4); person(x,y-1,'#f06595',0,4);});
    add(b-.3,h*.8,()=>{ // bilspill med ratt og skjerm
      for(const j of [h*.62,h*.62+.45]){const i=b-.55; if(j>h-.35) continue; boks(i,j,0,.4,.34,6,'#c92a2a'); boks(i+.3,j,6,.1,.34,13,'#c92a2a'); boks(i-.12,j+.02,0,.12,.3,15,'#212529'); poly([P(i-.01,j+.04,11),P(i-.01,j+.3,11),P(i-.01,j+.3,21),P(i-.01,j+.04,21)],'#74c0fc','#fff',.8); const [x,y]=P(i+.06,j+.18,9); G.strokeStyle='#adb5bd'; G.lineWidth=1.6; G.beginPath(); G.ellipse(x,y,2.5,4,0,0,7); G.stroke();}});
    add(.9,h-.12,()=>{ // premiedisk
      const i=1.4,j=h-.34; if(i+.9>b) return; boks(i,j,0,.9,.22,9,'#5f3dc4'); poly(flate(i,j,.9,.22,9.3),'#d0bfff99','#fff',.8); for(let k=0;k<4;k++){const [x,y]=P(i+.14+k*.21,j+.1,10); if(k%2) VARE.bamse(x,y+3); else {sirk(x,y-3,3,F[k+1]); strek([[x,y],[x,y-2]],'#fff',.8);}}});
  }else if(id==='karaoke'){
    add(0,.012,()=>{ // lyskastere, neonskilt og flaskehylle
      for(const [i,c] of [[.6,'#ff6bcb'],[b*.45,'#ffd43b'],[b-.6,'#4dabf7']]){const [x,y]=P(i,.05,33); form([[x,y],[x-13,y+42],[x+13,y+42]],c+'2e'); boks(i-.05,.02,31,.1,.1,4,'#212529');}
      tekst_(.02,h*.45,25,'KARAOKE','#fff',7.500,'#ff6bcb');
      for(const z of [8,16]){strek([P(.04,h*.55,z),P(.04,h-.2,z)],'#e9b949',1.6); for(let j=h*.6;j<h-.25;j+=.17){const [x,y]=P(.05,j,z+1); VARE.flaske(x,y,F[Math.round(j*9)%6]);}}});
    add(1.1,.9,()=>{for(let k=0;k<Math.floor(b*.55/.22);k++) for(let r=0;r<2;r++) gulvflis(.32+k*.22,.42+r*.26,.18,.22,F[(k+r*3)%6]+'88');});
    add(b*.75,h-.3,()=>kryssbord(b*.72,h-.34,['#ff6b6b','#69db7c']));
    add(b*.5,h-.15,()=>{kryssbord(b*.47,h-.22,['#4dabf7','#ffd43b']); person(...P(b*.47-.32,h-.2),'#ffd43b',0,9);});
  }else if(id==='bowling'){
    add(0,.013,()=>{ // poengtavler over banene
      const baner=Math.max(2,h-1); for(let k=0;k<baner;k++){const j=.25+k*(h-.7)/baner, w=(h-.7)/baner-.12;
        poly([P(.04,j,17),P(.04,j+w,17),P(.04,j+w,30),P(.04,j,30)],'#10131f','#ced4da',1.3); for(let r=0;r<2;r++) for(let q=0;q<6;q++){const [x,y]=P(.05,j+.08+q*(w-.16)/5,27-r*6); rekt(x-1.5,y-1.5,3,3,(q+r+k)%3?'#40c057':'#ffd43b');}}
      tekst_(b*.5,.02,24,'STRIKE!','#ffd43b',9,'#ff6b6b');});
    add(.8,h-.2,()=>{ // skoutleie
      const i=.15,j=h-.42; boks(i,j,0,.8,.3,11,'#1864ab'); boks(i-.02,j-.02,11,.84,.34,2,'#e9ecef'); for(let k=0;k<3;k++){const [x,y]=P(i+.16+k*.24,j+.16,14); ell(x-2,y,3.4,1.8,F[k*2]); ell(x+2,y+1,3.4,1.8,F[k*2]); rekt(x-3,y-1,6,.8,'#fff');} person(...P(i+.4,j-.08),'#e03131',0,5);});
    add(b*.6,h-.3,()=>{kryssbord(b*.45,h-.3,['#ff922b','#e03131']);});
  }else if(id==='casino'){
    add(0,.011,()=>{ // gullsøyler, speil og teppemønster
      for(let j=.7;j<h-.3;j+=.8){poly([P(.03,j,6),P(.03,j+.45,6),P(.03,j+.45,27),P(.03,j,27)],'#a5d8ff55','#e9b949',1.8);}
      for(const j of [.45,h-.35]){boks(.02,j,0,.12,.12,32,'#e9b949'); boks(0,j-.02,32,.16,.16,3,'#ffe066');}
      for(let i=.45;i<b-.2;i+=.55) for(let j=.65;j<h-.2;j+=.55){const [x,y]=P(i,j); form([[x,y-3],[x+5,y],[x,y+3],[x-5,y]],'#e9b94955');}
      tekst_(b*.5,.02,31,'♠ ♥ CASINO ♦ ♣','#ffe066',7.500,'#e8590c');});
    add(b-.12,h*.45,()=>{ // kassa med gitter
      const i=b-.4,j=h*.16; boks(i,j,0,.3,.7,13,'#5c3a21'); for(let k=0;k<6;k++) strek([P(i+.3,j+.06+k*.115,13),P(i+.3,j+.06+k*.115,27)],'#e9b949',1.2); boks(i,j,27,.34,.72,3,'#e9b949'); tekst_(i+.2,j+.35,34,'💰','#fff',10);});
    add(b*.5,h-.05,()=>{tau(.5,h-.12,b*.42,h-.12); tau(b*.66,h-.12,b-.2,h-.12);});
    add(b*.52,h*.62,()=>{ // terningbord
      const i=b*.42,j=h*.66; skygge(i+.4,j+.2,18); boks(i+.1,j+.08,0,.6,.24,7,'#5c3a21'); boks(i,j,7,.8,.4,3,'#8a5a34'); poly(flate(i+.04,j+.04,.72,.32,10.3),'#2b9348','#e9c46a',1); for(const [di,dj] of [[.25,.14],[.45,.22]]){boks(i+di,j+dj,10.5,.1,.1,5,'#fff'); const [x,y]=P(i+di+.05,j+dj+.05,15.8); sirk(x,y,.9,'#c92a2a');}});
  }
}
// bevegelse oppå lokalet (i skjermkoordinater for det snudde kartet)
function moroLiv(v,t){
  const [b,h]=dims(ITEM[v.id],v.r), x0=v.x, y0=v.y, F=['#ff6b6b','#ffd43b','#69db7c','#4dabf7','#e599f7','#ff922b'];
  const Q=(i,j,z=0)=>P(x0+i,y0+j,z), glimt=(i,j,z,r,f)=>lysring(...Q(i,j,z),r,f);
  if(v.id==='kino'){
    // lerretet lever: romskip, sol og stjerner
    G.save(); G.beginPath(); [[.45,8],[b-.45,8],[b-.45,29],[.45,29]].forEach(([i,z],k)=>G[k?'lineTo':'moveTo'](...Q(i,.05,z))); G.clip();
    const scene=Math.floor(t/7)%2, a=(t*.22)%1;
    if(scene){ poly([Q(.45,.05,8),Q(b-.45,.05,8),Q(b-.45,.05,29),Q(.45,.05,29)],'#0b1233'); for(let k=0;k<14;k++){const [x,y]=Q(.5+((k*.618+t*.05)%1)*(b-1),.05,10+(k*7%18)); sirk(x,y,.8,'#fff');} const [x,y]=Q(.5+a*(b-1),.05,17+Math.sin(t*2)*3); ell(x,y,8,3,'#ced4da'); ell(x,y-2,3.5,2.500,'#74c0fc'); form([[x-8,y],[x-15,y-1.500],[x-8,y+2]],'#ff922b');
      const [px,py]=Q(b*.78,.05,22); sirk(px,py,5,'#e599f7'); ell(px,py,9,2,'#ffd43b99'); }
    else { const [x,y]=Q(.6+a*(b-1.2),.05,20); ell(x,y,4,2.5,'#212529'); form([[x-2,y],[x-10,y-4+Math.sin(t*9)*3],[x-3,y+1]],'#212529'); form([[x+2,y],[x+10,y-4+Math.sin(t*9)*3],[x+3,y+1]],'#212529'); for(const [i,z] of [[.3,25],[.6,23]]){const [cx,cy]=Q(.45+((i+t*.04)%1)*(b-1),.05,z); ell(cx,cy,9,3,'#ffffffdd'); ell(cx+5,cy-2,6,3,'#ffffffdd');} }
    G.restore();
    const flimmer=.10+Math.abs(Math.sin(t*11))*.05;
    G.globalAlpha=flimmer; poly([Q(b*.5,h-.35,26),Q(.5,.05,30),Q(b-.5,.05,9)],'#e7f5ff'); G.globalAlpha=1;
  }else if(v.id==='spillhall'){
    for(let k=0;k<Math.floor((b-.5)/.44);k++) if(Math.sin(t*5+k*2.3)>0) glimt(.12+k*.44+.17,.4,19,11,F[(Math.floor(t*3)+k)%6]);
    const [x,y]=Q(b*.38+.45+Math.sin(t*3.1)*.3,h*.45+.25+Math.sin(t*4.7)*.12,11); ell(x,y,3,1.6,'#212529');
  }else if(v.id==='karaoke'){
    for(let k=0;k<7;k++){const i=.5+((Math.sin(t*.7+k*1.9)+1)/2)*(b-1), j=.6+((Math.cos(t*.9+k*2.7)+1)/2)*(h-.9); const [x,y]=Q(i,j,1); ell(x,y,6,3,F[k%6]+'77');}
    for(let k=0;k<3;k++){const a=(t*.5+k/3)%1, [x,y]=Q(b*.34+Math.sin(a*7+k)*.2,.75,22+a*26); G.globalAlpha=1-a; G.font='700 11px sans-serif'; G.textAlign='center'; G.fillStyle=F[(k*2+1)%6]; G.fillText(k%2?'♫':'♪',x,y); G.globalAlpha=1;}
    if(Math.sin(t*4)>.4) glimt(b*.62,.55,38,10,'#ffffff');
  }else if(v.id==='bowling'){
    const baner=Math.max(2,h-1);
    for(let k=0;k<baner;k++){const j=.18+k*(h-.55)/baner+((h-.55)/baner-.14)/2, a=(t*.45+k*.5)%1;
      if(a<.8){const [x,y]=Q(b-1.25-(b-2)*(a/.8),j,3); ell(x,y+3,4.5,2,'#00000040'); sirk(x,y,4.6,F[(k*2+3)%6]); sirk(x+Math.cos(t*14)*2,y+Math.sin(t*14)*2,.8,'#fff');}
      else{const [x,y]=Q(.45,j,12); G.font='13px sans-serif'; G.textAlign='center'; G.fillText('💥',x,y-(a-.8)*40);}}
  }else if(v.id==='casino'){
    const [x,y]=Q(.7,h*.36+.29,11); for(let k=0;k<8;k++){const a=k*Math.PI/4+t*3.5; strek([[x,y-1],[x+Math.cos(a)*7,y-1+Math.sin(a)*3.6]],k%2?'#212529':'#fff',1);} sirk(x,y-1,1.8,'#ffd43b'); sirk(x+Math.cos(-t*5)*6,y-1+Math.sin(-t*5)*3,1.2,'#fff');
    for(let k=0;k<Math.floor((b-.6)/.48);k++) if(Math.sin(t*4+k*1.7)>.3) glimt(.15+k*.48+.18,.3,27,10,'#ffd43b');
    for(let k=0;k<4;k++){const a=(t*.8+k*.27)%1; if(a<.25){const [gx,gy]=Q(.6+((k*.618)%1)*(b-1),.7+((k*.37)%1)*(h-1.2),16); const r=4*Math.sin(a*4*Math.PI); strek([[gx-r,gy],[gx+r,gy]],'#fff3bf',1.200); strek([[gx,gy-r],[gx,gy+r]],'#fff3bf',1.2);}}
  }
}

// ---------- sovekø ----------
// liggeunderlag, sovepose med vatterte felter, pute og en som sover (hodet i retning dx,dy)
function soveplass(s,t,natt){
  const [ax,ay]=snuPunkt(s.x,s.y), [bx,by]=snuPunkt(s.x+s.dx,s.y+s.dy), ux=bx-ax, uy=by-ay, vx=-uy, vy=ux;
  const Q=(l,w,z=0)=>P(ax+ux*l+vx*w,ay+uy*l+vy*w,z), i=s.i;
  const farge=['#e03131','#1c7ed6','#2f9e44','#f76707','#7048e8','#0c8599'][i%6], naer=vx+vy>0?1:-1;
  const oval=(l,w,rl,rw,z,f,k)=>poly([...Array(18).keys()].map(n=>{const v=n*Math.PI/9, c=Math.cos(v), q=Math.sin(v); return Q(l+Math.sign(c)*Math.abs(c)**.7*rl,w+Math.sign(q)*Math.abs(q)**.7*rw,z);}),f,k,.8);
  poly([Q(-.46,-.21),Q(.46,-.21),Q(.46,.21),Q(-.46,.21)],['#adb5bd','#ffd43b','#74c0fc'][i%3],'#00000050',.8);   // liggeunderlag
  oval(-.08,0,.36,.17,1,'#00000033');
  const puster=Math.sin(t*1.8+i*1.3)*.7;
  oval(-.09,0,.35,.165,3,tone(farge,.68),'#00000060');
  oval(-.09,0,.34,.15,6+puster,farge);
  oval(-.1,0,.28,.085,8.500+puster,tone(farge,1.2));
  for(const l of [-.3,-.18,-.06,.06]){strek([Q(l,-.13,6+puster),Q(l,-.07,8.500+puster),Q(l,.07,8.500+puster),Q(l,.13,6+puster)],tone(farge,.72),1);}
  strek([Q(-.38,0,9+puster),Q(.1,0,9.500+puster)],'#f1f3f5aa',1);       // glidelås
  oval(.29,0,.13,.13,4,'#ffffff','#adb5bd');                              // pute
  oval(.22,0,.1,.145,6,tone(farge,.82),'#00000040');                      // hette
  const [hx,hy]=Q(.28,0,9);
  sirk(hx,hy,5.6,['#ffd9b5','#e8b089','#c68a63','#ffe3c2'][i%4]);
  ell(hx,hy-3.6,5.8,3.2,HAR[(i*2+1)%HAR.length]);
  if(i%3===1){ell(hx,hy-5.5,6,3.4,tone(farge,1.3)); sirk(hx,hy-9,2,'#fff');}   // lue
  if(!natt&&i%2){for(const d of [-2.2,2.2]) sirk(hx+d,hy,1,'#212529'); strek([[hx-1.800,hy+2.6],[hx,hy+3.4],[hx+1.800,hy+2.6]],'#9c4a3c',.8);}
  else for(const d of [-2.2,2.2]) strek([[hx+d-1.3,hy],[hx+d,hy+.9],[hx+d+1.3,hy]],'#343a40',.9);
  ell(hx-naer*3.4,hy+1.6,1.3,.8,'#ff8787aa'); ell(hx+naer*3.4,hy+1.6,1.3,.8,'#ff8787aa');
  const [tx,ty]=Q(-.3,naer*.24);
  if(i%3===0){rekt(tx-2.5,ty-10,5,10,'#c92a2a'); rekt(tx-2.5,ty-12,5,2.5,'#ced4da');}       // termos
  else if(i%3===1){ if(natt) lysring(tx,ty-6,15,'#ffd43b'); rekt(tx-3,ty-2,6,2,'#495057'); rekt(tx-2.4,ty-9,4.8,7,natt?'#fff3bf':'#e9ecef'); rekt(tx-3,ty-11,6,2,'#495057');}  // lykt
  else{rekt(tx-4,ty-4,8,4,'#f1f3f5'); rekt(tx-4,ty-5,8,1.5,'#e8590c');}                     // nistepakke
  if(natt||i%2===0){G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#364fc7'; const f=(t*7+i*6)%16; for(const [tegn,dx,dy,px] of [['z',7,-9,8],['Z',12,-16,11]]){G.font='800 '+px+'px sans-serif'; G.lineWidth=2.5; G.strokeStyle='#fff'; G.strokeText(tegn,hx+dx,hy+dy-f*.6); G.fillText(tegn,hx+dx,hy+dy-f*.6);}}
  if(i===0){ // kølappskilt ved døren
    const [sx,sy]=Q(.44,-naer*.24); strek([[sx,sy],[sx,sy-24]],'#495057',2); rekt(sx-17,sy-35,34,13,'#4a0e1c'); G.strokeStyle='#e9c46a'; G.lineWidth=1; G.strokeRect(sx-17,sy-35,34,13); G.fillStyle='#ffe8a3'; G.font='800 7px ui-rounded,sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillText('VINSLIPP',sx,sy-28.5);
  }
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
  if(c==='moro'){
    if(id==='kino'){rekt(x-5.5,y-1,11,7,'#212529'); form([[x-5.5,y-2],[x+5,y-6.5],[x+6,y-3.8],[x-4.5,y+.5]],'#212529'); for(const d of [-2.5,1.5]) strek([[x+d,y-3.2],[x+d+2,y-5.5]],'#fff',1.3);}
    else if(id==='spillhall'){ell(x,y+4,6,3,it.farge); strek([[x,y+3],[x+2,y-3]],'#495057',1.8); sirk(x+2,y-4,2.8,'#e03131'); sirk(x-3,y+3.5,1,'#ffd43b');}
    else if(id==='karaoke'){strek([[x-4,y+6],[x+1,y]],'#343a40',2.6); sirk(x+2.5,y-2.5,4,'#868e96'); sirk(x+1.4,y-3.6,1.4,'#f1f3f5');}
    else if(id==='bowling'){ell(x-2,y+2,2.8,4.4,'#f1f3f5'); sirk(x-2,y-4,2,'#f1f3f5'); strek([[x-4,y-2],[x,y-2]],'#e03131',1.4); sirk(x+3.5,y+2.5,3.6,it.farge); sirk(x+3,y+1.4,.7,'#fff');}
    else{rekt(x-6,y-6,8.5,11,'#fff'); G.strokeStyle='#495057'; G.lineWidth=.7; G.strokeRect(x-6,y-6,8.5,11); sirk(x-3.3,y-2.4,1.5,'#c92a2a'); sirk(x-.7,y-2.4,1.5,'#c92a2a'); form([[x-4.8,y-2],[x+.8,y-2],[x-2,y+1.8]],'#c92a2a'); rekt(x-.5,y-.5,6.5,6.5,'#c92a2a'); for(const [a,b_] of [[1.5,1.5],[4.5,4.5],[3,3]]) sirk(x-.5+a-.2,y-.5+b_,.8,'#fff');}
  }
  else if(c==='dyr'){ell(x,y+2.2,3.4,2.8,it.farge); for(const [dx,dy] of [[-4,-1],[-1.5,-4],[1.5,-4],[4,-1]]) ell(x+dx,y+dy,1.3,1.6,it.farge);}
  else if(id==='trening'){strek([[x-6,y],[x+6,y]],'#495057',2.2); for(const d of [-6,-3.6,3.6,6]) rekt(x+d-1.1,y-(Math.abs(d)<5?6:4),2.2,Math.abs(d)<5?12:8,it.farge);}
  else if(id==='albert') emoji(x,y+4.5,it.ikon,12);
  else if(c==='klar'&&id!=='gina'&&id!=='lv'&&id!=='levis'&&id!=='gucci'&&id!=='kors'){strek([[x,y-1],[x-6,y+3.5],[x+6,y+3.5],[x,y-1],[x,y-2.5]],it.farge,1.4); G.strokeStyle=it.farge; G.beginPath(); G.arc(x+1.2,y-3.8,1.5,2.4,6.9); G.stroke();}
  else if(id==='info'){rekt(x-1.8,y-2,3.6,8,it.farge); sirk(x,y-5,2.2,it.farge);}
  else if(id==='stell'){rekt(x-3.5,y-2,7,8,it.farge); rekt(x-2,y-5,4,3,it.farge); sirk(x,y-6,1.6,it.farge);}
  else if(id==='bonn'){sirk(x,y,5.5,it.farge); sirk(x+2.5,y-1.5,4.6,'#ffffff');}
  else if(id==='lege'){rekt(x-2,y-6,4,12,'#dc2626'); rekt(x-6,y-2,12,4,'#dc2626');}
  else if(id==='tann'){ell(x,y-2,5,4,it.farge); form([[x-4.5,y-1],[x-2.5,y+6],[x-.6,y+1],[x+.6,y+1],[x+2.5,y+6],[x+4.5,y-1]],it.farge);}
  else if(id==='fysio'){sirk(x,y-5,2.2,it.farge); strek([[x-5,y-3],[x,y],[x+5,y-4]],it.farge,1.8); strek([[x,y],[x-3,y+6]],it.farge,1.8); strek([[x,y],[x+4,y+5]],it.farge,1.8);}
  else if(c==='wc'){for(const d of [-3,3]){sirk(x+d,y-3.6,1.6,it.farge); rekt(x+d-1.6,y-1.6,3.2,6,it.farge);}}
  else if(SMAL[id]) emoji(x,y+4.5,it.ikon,12);
  else{
    const [v,f,dy]=({narvesen:['polse',null,3],deli:['croissant',null,3],espresso:['kopp','#ffffff',4],peppes:['pizza',null,3],mcd:['burger',null,4],bk:['pommes',null,4.5],
      seven:['brus','#e5631c',4.5],subway:['baguett',null,4],starbucks:['kopp','#ffffff',4],dunkin:['smultring',null,4.5],kfc:['kylling',null,4.5],dominos:['pizza',null,3],lidl:['brod',null,4],
      nike:['sko','#e63946',2.5],adidas:['sko','#0057b8',2.5],levis:['bukse','#34568b',4.5],gucci:['veske','#8b5a2b',4],lego:['klosser',null,4],samsung:['mobil',null,4.5],apple:['laptop',null,4],
      bodyshop:['parfyme','#8ac926',4.5],sephora:['leppestift',null,5],ulta:['parfyme','#f76707',4.5],target:['eple','#e5322d',4],walmart:['melk','#1d70c9',4.5],costco:['klosser',null,4],gina:['tskjorte','#e8b4bc',4],lv:['veske','#6b4423',4],nyx:['leppestift','#ff2e88',5],lush:['badebombe','#ff8fab',3.5],kicks:['leppestift','#d6006d',5],rituals:['flaske','#7a1f2b',5],mac:['leppestift','#c1121f',5],douglas:['parfyme','#5ec6bd',4.5],tilbury:['parfyme','#d9a066',4.5],kors:['veske','#6b4f2a',4],pandora:['ring',null,4],decathlon:['sykkel',null,5],
      xxl:['fotball',null,3.6],vinkjeller:['flaske','#7a1028',5],foto:['kamera',null,3.500],gutta:['ost',null,3],gsport:['ski',it.farge,9],meny:['eple','#e5322d',4],kiwi:['banan',null,5],rema:['melk','#1d70c9',4.5],ikea:['lampe','#ffd166',5.5],skeidar:['bamse',null,5],blomster:['tulipan','#ff4d8d',7]})[id]||(c==='hjem'?['pute',it.farge,3.5]:['eple','#e5322d',4]);
    G.save(); G.translate(x,y); G.scale(v==='ski'?.62:v==='sykkel'?.6:1.05,v==='ski'?.62:v==='sykkel'?.6:1.05); VARE[v](0,dy,f); G.restore();
  }
}
function skilt(it,niv,b,h){

  const [sx,sy]=P(0,0,41), midt=sx+(b-h)*TW/8, rund=['kafe','kiosk','blom','pleie','leker','moro'].includes(it.cat), stor=['mat','sport','hjem'].includes(it.cat);
  G.font=(it.cat==='klar'?'600 ':'800 ')+'11.5px ui-rounded,-apple-system,system-ui,sans-serif'; G.textAlign='left'; G.textBaseline='middle';
  const tw=G.measureText(it.navn).width, W=tw+30, H=20, x=midt-W/2, y=sy-13;
  const boks_=(dx,dy,w,hh,r)=>{G.beginPath(); G.roundRect?G.roundRect(dx,dy,w,hh,r):G.rect(dx,dy,w,hh);};
  const r=rund?H/2:stor?3:7;
  // stolper, skygge, plate og lyst felt
  for(const px of [x+10,x+W-10]) rekt(px-1,y+H,2,7,'#8d8f99');
  G.fillStyle='#00000030'; boks_(x+1,y+2.5,W,H,r); G.fill();
  const g=G.createLinearGradient(0,y,0,y+H); g.addColorStop(0,tone(it.farge,1.28)); g.addColorStop(1,it.farge);
  G.fillStyle=g; boks_(x,y,W,H,r); G.fill(); G.strokeStyle='#ffffff'; G.lineWidth=1.8; G.stroke();
  if(stor||it.cat==='moro') for(let k=x+22;k<x+W-4;k+=7){sirk(k,y,1.1,'#fff3a0'); sirk(k,y+H,1.1,'#fff3a0');}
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
    if(u.id==='heis') heisen(u.topp); else if(u.id==='stang') brannstang(u.topp); else if(u.id==='sklie') sklien(b,h,u.opp,u.topp); else trappen(u.id==='rulletrapp',b,h,u.opp,u.topp);
  }else if(it.cat==='auto'){
    automat(u);
  }else if(it.cat==='pynt'){
    if(u.id==='benk') benk(.5,.5,u.niv); else if(u.id==='blomst') blomster(.5,.5); else if(u.id==='ballong') ballonger(.5,.5); else if(u.id==='tre'){boks(.22,.22,0,.56,.56,4,'#c9b79c'); tre(.5,.5);} else fontene(0,0);
  }else{
    // gulv med teppe i midten
    const [g1,g2,t1]={mat:['#fdf1d6','#f8e6bd','#9fd39a'],klar:['#ffd9d6','#fbc9c8','#c96f73'],varehus:['#e9ecef','#dde2e8','#9aa5b1'],kafe:['#f7e0c3','#efd1ab','#d98e6a'],kiosk:['#fff0c9','#fbe3a8','#f4a261'],sport:['#cdeee2','#b7e3d4','#4f9fcf'],dyr:['#e5f4c9','#d6ecaf','#8cc0a0'],hjem:['#eadcf7','#ddcbf0','#a98bd0'],wc:['#e3f4fb','#cde9f6','#a9d6ea'],blom:['#eef8e4','#e0f0d0','#f4b6c8'],tech:['#f4f5f7','#e8eaee','#c9d1dc'],nisje:['#e9dcc3','#ddceb0','#8d6e4f'],popup:['#ffe3ec','#ffd0e0','#ff6b9d'],leker:['#fff3b8','#ffe989','#f28482'],pleie:['#fbe7ef','#f5d5e2','#c78fa9'],helse:['#eefaf8','#ddf2ef','#9fd6cd'],kino:['#4a1f2b','#431b26','#8f1d2c'],spillhall:['#2d2557','#271f4b','#4c3aa0'],karaoke:['#3b1747','#32123d','#7b2d8e'],bowling:['#d9b382','#d0a873','#c49a63'],casino:['#6e1423','#63101f','#9b1b30']}[u.id==='vinkjeller'?'vin':it.cat==='moro'?u.id:it.cat]||['#5c3d29','#503422','#3b2317'];
    poly(flate(0,0,b,h),g1);
    for(let i=0;i<b*3;i++) for(let j=0;j<h*3;j++) if((i+j)%2) poly(flate(i/3,j/3,1/3,1/3),g2);
    poly(flate(.3,.45,b-.6,h-.65),t1,'#ffffffcc',2); poly(flate(.42,.57,b-.84,h-.89),null,'#ffffff80',1);
    const d=sd=>dorside===sd?dorpos:null, mork={kino:['#3a1620','#2f111a'],spillhall:['#1f1a44','#191537'],karaoke:['#2e1038','#260d2f'],casino:['#14432b','#0f3522'],albert:['#191338','#130f2c']}[u.id], v=mork?mork[0]:u.id==='vinkjeller'?'#8a7868':tone(it.farge,1.55);
    side([0,0],[b,0],32,v,d('N'),!mork); side([0,0],[0,h],32,mork?mork[1]:u.id==='vinkjeller'?'#776656':tone(it.farge,1.45),d('V'),!mork);
    if(u.id==='albert'){poly(flate(0,0,b,h),'#1d1a33'); for(let i=0;i<b*2;i++) for(let j=0;j<h*2;j++) if((i+j)%2) poly(flate(i/2,j/2,.5,.5),'#252140'); poly(flate(.3,.45,b-.6,h-.65),'#2d2358','#22e6ff',1.5);}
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
// sklie ned: rør i samme retning som en trapp, med høyeste ende mot etasjen over
function sklien(b,h,opp,topp){
  const langsJ=h>=b, L=Math.max(b,h), pt=(t,side,z)=>langsJ?P(side,t,z):P(t,side,z);
  const z=t=>{const a=opp?1-t/L:t/L; return 3+39*(a*a*(3-2*a));}, N=18, pkt=(side,dz)=>[...Array(N+1).keys()].map(i=>{const t=.06+i*(L-.12)/N; return pt(t,side+Math.sin(i/N*Math.PI*2)*.07,(topp?0:z(t))+dz);});
  poly(flate(0,0,b,h),'#e5dbff','#ffffff',1.5);
  if(topp){ // sett ovenfra: rund åpning med røret som forsvinner ned
    poly(flate(.08,.08,b-.16,h-.16),'#2b2350');
    const t0=opp?L-.9:.1, m=[pt(t0,.15,0),pt(t0+.8,.15,0),pt(t0+.8,.85,0),pt(t0,.85,0)];
    poly(m,'#7048e8','#ffffff',1.5);
    strek([pt(opp?L-.5:.5,.5,0),pt(opp?.5:L-.5,.5,-8)],'#9775fa',10);
    for(const [i,j] of [[.05,.05],[b-.05,.05],[b-.05,h-.05],[.05,h-.05]]) boks(i-.03,j-.03,0,.06,.06,14,'#ffd43b');
    strek([P(.05,.05,14),P(b-.05,.05,14)],'#ffd43b',2.4); strek([P(.05,.05,14),P(.05,h-.05,14)],'#ffd43b',2.4);
    return;
  }
  for(const t of [L*.28,L*.72]) strek([pt(t,.5,0),pt(t,.5,z(t))],'#868e96',3);
  { const t0=opp?.1:L-.1; for(const sd of [.2,.8]) strek([pt(t0,sd,0),pt(t0,sd,z(t0))],'#5f3dc4',3.500); strek([pt(t0,.2,0),pt(t0,.8,z(t0)*.7)],'#9775fa',1.6); strek([pt(t0,.8,0),pt(t0,.2,z(t0)*.7)],'#9775fa',1.6);
    const b0=opp?L-.5:.02; poly([pt(b0,.12,1),pt(b0+.48,.12,1),pt(b0+.48,.88,1),pt(b0,.88,1)],'#ff6b6b','#ffffff',1.5); }
  poly(pkt(.78,11).concat(pkt(.78,1).reverse()),'#4c2a9e');
  poly(pkt(.22,11).concat(pkt(.78,11).reverse()),'#5f3dc4');
  poly(pkt(.3,7).concat(pkt(.7,7).reverse()),'#9775fa');
  strek(pkt(.5,7),'#d0bfff',2.2);
  strek(pkt(.22,11),'#ffd43b',3); strek(pkt(.78,11),'#ffd43b',3);
  const hoy=opp?.06:L-.06; boks(langsJ?.18:hoy-.12,langsJ?hoy-.12:.18,z(hoy),langsJ?.64:.24,langsJ?.24:.64,4,'#ffd43b');
  for(const s of [.22,.78]) strek([pt(hoy,s,z(hoy)),pt(hoy,s,z(hoy)+16)],'#ffd43b',2.4);
}
function brannstang(topp){
  poly(flate(0,0,1,1),'#ffe3e3','#ffffff',1.5);
  if(topp){
    const [x,y]=P(.5,.5,0); ell(x,y,20,10,'#2b1a1a'); ell(x,y,20,10,'#00000000');
    strek([[x,y+6],[x,y-34]],'#ffd43b',4); sirk(x,y-34,3,'#c92a2a');
    for(const [i,j] of [[.1,.1],[.9,.1],[.1,.9]]) boks(i-.03,j-.03,0,.06,.06,14,'#c92a2a');
    strek([P(.1,.1,14),P(.9,.1,14)],'#c92a2a',2.4); strek([P(.1,.1,14),P(.1,.9,14)],'#c92a2a',2.4); return;
  }
  poly(flate(.16,.16,.68,.68),'#c92a2a','#ffffff',1); poly(flate(.28,.28,.44,.44),'#868e96');
  const [x,y]=P(.5,.5,0); strek([[x,y],[x,y-56]],'#e8a800',4.5); strek([[x-1.2,y],[x-1.2,y-56]],'#ffe066',1.4);
  ell(x,y-56,14,6,'#c92a2a'); ell(x,y-57,8,3.4,'#ffd43b');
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
  person(x,y,'#1e2a4a',fase,6);
  rekt(x-4,y-13,8,2,'#facc15'); ell(x,y-23,5,2,'#111827'); rekt(x-3.6,y-26,7.2,3.4,'#111827'); sirk(x,y-24.3,1,'#facc15');
}
function robot(x,y,fase,vasking,niv=1){
  const s=vasking?Math.sin(vasking*30)*2:0, X=x+s, k=1+Math.min(niv-1,2)*.12, lys=['#e5e7eb','#bde0fe','#ffe08a','#e5dbff'][niv-1];
  G.save(); G.translate(X,y); G.scale(k,k);
  ell(0,0,11,5,'#00000030'); ell(0,-3,10,5.5,'#6b7280'); ell(0,-7,10,5.5,lys);
  ell(0,-9,6,3.2,'#1f2937'); sirk(-2,-9.2,1.2,'#22d3ee'); sirk(2,-9.2,1.2,'#22d3ee');
  strek([[5,-11],[7,-17]],'#6b7280',1.2); sirk(7,-18,1.8,vasking?'#22c55e':'#f97316');
  for(const d of [-9,9]) ell(d,-1,3.5,1.6,['#4cc9f0','#4361ee','#f4a100','#7048e8'][niv-1]);
  for(let i=0;i<niv;i++) sirk(-3+i*3,-4.6,.9,'#ffd23f');
  if(niv>3){G.strokeStyle='#7048e8aa'; G.lineWidth=1; for(const r of [13,16]){G.beginPath(); G.ellipse(0,-3,r,r*.5,0,0,7); G.stroke();}}   // sugering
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
  person(x,y,'#7048e8',fase,6);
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
// kjendisene: egne tegninger med hvert sitt kjennetegn
function kjendisFigur(navn,x,y,fase,t){
  const kvinne=['Taylor Swift','Billie Eilish','Marilyn Monroe'].includes(navn);
  const s=fase?Math.sin(fase)*2.6:0;
  const l=(a,b,c,d,f,w)=>strek([[x+a,y+b],[x+c,y+d]],f,w), p=(a,b,r,f)=>sirk(x+a,y+b,r,f), e=(a,b,rx,ry,f)=>ell(x+a,y+b,rx,ry,f);
  const m=(pkt,f,k)=>poly(pkt.map(([a,b])=>[x+a,y+b]),f,k,.6);
  const K={ // hud, hår, overdel, bukse, sko, armer
    'Michael Jackson':['#c98e62','#17131a','#d00000','#141417','#141417','#d00000'],
    'Haaland':['#ffd9b5','#f2cf6b','#c8102e','#ffffff','#ff7a00','#c8102e'],
    'Elvis':['#f7c9a0','#141118','#fdfdfd','#fdfdfd','#ffffff','#fdfdfd'],
    'Taylor Swift':['#ffd9b5','#eccb74','#b5179e','#ffd9b5','#d4af37','#ffd9b5'],
    'Freddie Mercury':['#e8b088','#17131a','#ffd000','#f8f9fa','#212529','#ffd000'],
    'Messi':['#f7c9a0','#5a3820','#75c8f0','#1d2d50','#ff4dbb','#75c8f0'],
    'Billie Eilish':['#ffd9b5','#141118','#1b1b1f','#1b1b1f','#e9ecef','#1b1b1f'],
    'Elton John':['#ffd9b5','#a86b32','#7b2cbf','#4cc9f0','#ff006e','#7b2cbf'],
    'Einstein':['#f7c9a0','#e9ecef','#8d7358','#6c757d','#3b2a20','#8d7358'],
    'Marilyn Monroe':['#ffd9b5','#fff0a8','#ffffff','#ffd9b5','#ffffff','#ffd9b5']}[navn];
  const [hud,har,topp,bukse,sko,arm]=K;
  e(0,0,7.5,3.4,'#1e2a5040');
  const storHode=tegn=>{G.save(); G.translate(x,y-14); G.scale(1.5,1.5); G.translate(-x,-(y-14)); tegn(); G.restore();};
  // langt hår bak
  storHode(()=>{
  if(navn==='Haaland'){e(0,-18,7.6,8.4,har); l(-5.5,-16,-8-s*.3,-10,har,3.2);}
  if(navn==='Taylor Swift') e(0,-16.5,8,9.6,har);
  if(navn==='Billie Eilish'){e(0,-17,8,9.2,har); e(0,-22.5,6.8,4,'#7ddf64');}
  });
  // bein og sko
  for(const [d,f] of [[-2.2,s],[2.2,-s]]){ l(d,-7.5,d+f,-2,bukse,navn==='Billie Eilish'?4.6:3.2);
    if(navn==='Michael Jackson') l(d+f*.85,-3.6,d+f,-2,'#ffffff',3.2);
    e(d+f+.5,-1.3,2.4,1.6,sko); }
  // armer
  const loftet=navn==='Freddie Mercury';
  for(const [d,f] of [[-4,-s],[4,s]]){
    if(loftet&&d>0){l(4,-12.5,8,-20,arm,2.6); l(8,-20,9,-25,hud,2.2); p(9,-25.5,1.8,hud); continue;}
    l(d,-12.6,d*1.55+f*.45,-7.6,arm,navn==='Billie Eilish'?4:2.5); p(d*1.6+f*.55,-6.8,1.4,hud);
    if(navn==='Michael Jackson'&&d>0){p(d*1.6+f*.55,-6.8,2,'#ffffff'); p(d*1.6+f*.55+1.5,-8.5,.6,'#fff');}
  }
  // kropp
  const kropp=navn==='Taylor Swift'||navn==='Marilyn Monroe'?[[-4,-13.5],[4,-13.5],[2.6,-10],[7,-4],[-7,-4],[-2.6,-10]]:navn==='Billie Eilish'?[[-6,-4.5],[-5.5,-13.5],[0,-15.5],[5.5,-13.5],[6,-4.5]]:[[-5,-6],[-4.3,-13.5],[0,-15],[4.3,-13.5],[5,-6]];
  m(kropp,topp,'#00000050');
  if(navn==='Michael Jackson'){l(-3.8,-13,0,-9,'#111',1.3); l(3.8,-13,0,-9,'#111',1.3); m([[-1.6,-14],[1.6,-14],[0,-9]],'#ffffff'); l(-5,-6.3,5,-6.3,'#c0c0c0',1.6);}
  if(navn==='Haaland'){G.font='800 6px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#fff'; G.fillText('9',x,y-9.5); l(-1.8,-14.2,0,-12.8,'#00205b',1); l(1.8,-14.2,0,-12.8,'#00205b',1);}
  if(navn==='Elvis'){m([[-2,-14.5],[2,-14.5],[0,-9]],hud); l(-5,-7,5,-7,'#e9b949',2.4); p(0,-7,1.8,'#ffd43b'); for(const [a,b] of [[-3,-11],[3,-11],[-2,-9],[2,-9]]) p(a,b,.7,'#e9b949'); l(-2.2,-14.5,-5,-18.5,'#fdfdfd',2.4); l(2.2,-14.5,5,-18.5,'#fdfdfd',2.4);}
  if(navn==='Taylor Swift'){for(let k=0;k<12;k++) p(-4.5+((k*3.7)%9),-12+((k*2.3)%7),.6,Math.sin(t*6+k)>0?'#ffffff':'#ffd6f5'); l(-8,-4,3,-11,'#8d5a2b',1.8); e(-5,-6,4,3.2,'#c8833a'); p(-5,-6,1.2,'#3b2312');}
  if(navn==='Freddie Mercury'){l(0,-14,0,-6,'#c9a400',.9); for(const a of [-2.5,2.5]) l(a,-14,a,-10,'#e0b800',1.2); l(-5,-6.5,5,-6.5,'#212529',1.6); l(-9,0,-9,-20,'#ced4da',1.3); p(-9,-21,2,'#495057');}
  if(navn==='Messi'){for(const a of [-2.6,.2,3]) l(a,-13,a*1.1,-6.5,'#ffffff',1.5); G.font='800 6px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#111'; G.fillText('10',x,y-9.5);}
  if(navn==='Billie Eilish'){l(-3,-11,3,-11,'#7ddf64',1.6); l(-2,-8,2,-8,'#7ddf64',1.2);}
  if(navn==='Elton John'){for(let k=0;k<7;k++) e(-6+k*2,-13.5+Math.abs(k-3)*.5,1.6,3,['#ff006e','#ffbe0b','#3a86ff'][k%3]); for(let k=0;k<6;k++) p(-3+(k%3)*3,-10+(k/3|0)*2.5,.7,'#fff3b0');}
  if(navn==='Einstein'){m([[-1.5,-14],[1.5,-14],[0,-8]],'#ffffff'); l(0,-13,0,-8,'#7a1f2b',1.2); l(7,-7,13,-13,'#ffffff',.1); rekt(x+7,y-17,13,9,'#1f4d3a'); G.font='700 4.5px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#fff'; G.fillText('E=mc²',x+13.5,y-12.5);}
  if(navn==='Marilyn Monroe'){const v=Math.sin(t*5)*1.2; m([[-7,-4],[7,-4],[8+v,-2.5],[3,-4.5],[0,-2.5+v*.4],[-3,-4.5],[-8-v,-2.5]],'#ffffff','#adb5bd'); l(-1,-14,0,-11,'#dee2e6',1); l(1,-14,0,-11,'#dee2e6',1);}
  // hode og ansikt
  storHode(()=>{
  p(-5.8,-19,1.3,hud); p(5.8,-19,1.3,hud); p(0,-19.2,6.1,hud);
  if(navn==='Haaland') m([[-5.9,-19],[-5,-14.6],[-2.4,-12.9],[2.4,-12.9],[5,-14.6],[5.9,-19]],hud);      // kraftig kjeve
  if(navn==='Michael Jackson') m([[-4.8,-17],[-1.6,-13],[1.6,-13],[4.8,-17]],hud);                          // smal hake
  if(!kvinne) l(.1,-17.9,.5,-16.9,'#00000040',.6); if(navn!=='Freddie Mercury'&&navn!=='Einstein'&&!kvinne) for(const d of [-2.2,2.2]) l(d-1.2,-20.3,d+1.2,navn==='Elvis'&&d>0?-21.1:-20.5,navn==='Haaland'||navn==='Marilyn Monroe'||navn==='Taylor Swift'?'#c9a04e':'#3b2a20',navn==='Michael Jackson'||kvinne?.45:.8);
  for(const d of [-2.2,2.2]){p(d,-18.4,1.15,'#fff'); p(d+.15,-18.2,.8,'#2b2036');}
  const bue=(a,b,r,f,w,fra=.35,til=2.8)=>{G.strokeStyle=f; G.lineWidth=w; G.beginPath(); G.arc(x+a,y+b,r,fra,til); G.stroke();};
  if(kvinne){ // øyevipper, rouge og tydelige lepper i stedet for en strek
    for(const d of [-2.2,2.2]){const u=Math.sign(d); bue(d,-18.4,1.6,'#17131a',.55,Math.PI*1.1,Math.PI*1.9); l(d+u*1.3,-19.3,d+u*2.3,-20.2,'#17131a',.45);}
    e(-3.6,-16.4,1.3,.8,'#ff8fa3aa'); e(3.6,-16.4,1.3,.8,'#ff8fa3aa');
    const lepp=navn==='Billie Eilish'?'#e8607f':'#d0103a';
    G.fillStyle=lepp; G.beginPath(); G.arc(x,y-16.1,1.7,.05,Math.PI-.05); G.closePath(); G.fill();   // smil
    l(-1.1,-15.7,1.1,-15.7,'#ffffff',.55);
    for(const d of [-2.2,2.2]){p(d,-18.3,1.35,'#fff'); p(d,-18.1,.95,navn==='Billie Eilish'?'#2f6f9f':'#2b2036'); p(d+.35,-18.5,.35,'#fff');}   // store øyne
    for(const d of [-6,6]){p(d,-17,.5,'#e9ecef'); G.strokeStyle='#d4af37'; G.lineWidth=.6; G.beginPath(); G.arc(x+d,y-15.6,1.3,0,7); G.stroke();}   // øreringer
  }else bue(0,-17,1.8,'#a0453a',.8);
  if(navn==='Michael Jackson'){for(const [a,b] of [[-5.5,-20],[5.5,-20],[-6,-17],[6,-17],[-5.5,-14.5]]) p(a,b,2,har); l(1.5,-23,0,-20.5,har,1.2);
    e(0,-23.5,9.5,2.4,'#17131a'); m([[-5.5,-24],[-4.5,-30],[0,-29],[4.5,-30],[5.5,-24]],'#17131a'); l(-5.3,-25.2,5.3,-25.2,'#f8f9fa',1.5);}
  else if(navn==='Haaland'){m([[-6.2,-19],[-6,-24],[0,-26.5],[6,-24],[6.2,-19],[3,-23],[-3,-23]],har); l(-7,-23,7,-23,'#111',.9); p(0,-27,2.6,har);}
  else if(navn==='Elvis'){m([[-6.3,-19],[-7,-26],[-2,-30.5],[5,-29.5],[8,-25.5],[5,-24.5],[6.3,-19],[3,-22.5],[-4,-22.5]],har); l(-4,-27,4,-28,'#4c4a63',1); l(-5.4,-20,-5,-15.5,har,2); l(5.4,-20,5,-15.5,har,2);
    for(const d of [-2.5,2.5]){e(d,-18.4,2.4,1.9,'#3b2a10cc'); G.strokeStyle='#e9b949'; G.lineWidth=.7; G.beginPath(); G.ellipse(x+d,y-18.4,2.4,1.9,0,0,7); G.stroke();} l(-.5,-19,.5,-19,'#e9b949',.8); l(.6,-15.8,2,-16.5,'#8a2f2a',.8); m([[-6,-12.5],[-4.2,-17],[-2.6,-13]],'#fdfdfd','#e9b949'); m([[6,-12.5],[4.2,-17],[2.6,-13]],'#fdfdfd','#e9b949');}
  else if(navn==='Taylor Swift'){m([[-6.6,-17],[-6.4,-24],[0,-26],[6.4,-24],[6.6,-17],[5,-21.5],[-5,-21.5]],har); for(const u of [-1,1]){m([[u*5,-22],[u*7,-19],[u*8,-14],[u*6.8,-12],[u*8.4,-8.5],[u*5.4,-8],[u*4.8,-13],[u*5.4,-18]],har);} m([[-5.6,-23.5],[5.6,-23.5],[5.2,-20.3],[-5.2,-20.3]],har); for(const a of [-3,0,3]) l(a,-22.5,a-.4,-20.4,'#c9a24a',.6);}
  else if(navn==='Freddie Mercury'){m([[-6,-20],[-5,-24.5],[0,-26],[5,-24.5],[6,-20],[3,-23],[-3,-23]],har); m([[-2,-15.2],[2,-15.2],[1.6,-13.6],[-1.6,-13.6]],'#ffffff','#8a2f2a'); m([[-4.6,-14.6],[-2.4,-17.4],[0,-16.8],[2.4,-17.4],[4.6,-14.6],[2,-15.5],[0,-15.2],[-2,-15.5]],har); l(-3.6,-20.5,-1,-20.8,har,1.1); l(3.6,-20.5,1,-20.8,har,1.1);}
  else if(navn==='Messi'){m([[-6,-20],[-5.5,-24.5],[1,-26.5],[6,-24],[6,-20],[3,-23.5],[-3,-22.5]],har); m([[-5.8,-18],[-4,-14],[0,-12.8],[4,-14],[5.8,-18],[2.5,-15.8],[0,-17],[-2.5,-15.8]],'#8a4f2a'); l(-1.3,-15.4,1.3,-15.4,'#6b2a1f',.8);}
  else if(navn==='Billie Eilish'){ // lange, sorte lokker foran skuldrene og grønn hårrot
    for(const u of [-1,1]){ m([[u*.3,-25.6],[u*5,-25],[u*7.2,-21],[u*7.6,-15],[u*8.2,-8],[u*5.6,-6.5],[u*5.2,-12],[u*4.9,-18],[u*3.6,-21.8],[u*.3,-23.4]],har);
      m([[u*.3,-25.8],[u*5,-25.2],[u*7,-21.6],[u*6.4,-20.4],[u*5,-21.4],[u*4.2,-20.8],[u*3,-22.6],[u*1.6,-22],[u*.3,-23.6]],'#8ce86a'); }
    l(0,-25.6,0,-23.6,'#3f7d2c',.6);
    m([[3.6,-24.8],[7.6,-27],[7.2,-22.6]],'#ff5fa2'); m([[3.6,-24.8],[-.2,-27.2],[.2,-22.8]],'#ff5fa2'); p(3.6,-24.8,1.1,'#c2185b'); }
  else if(navn==='Elton John'){m([[-6,-20],[-5.5,-24.5],[0,-26.5],[5.5,-24.5],[6,-20],[3,-23],[-3,-23]],har);
    for(const d of [-3.3,3.3]){const st=[...Array(10).keys()].map(k=>{const r=k%2?1.8:4.2, v=k*Math.PI/5-Math.PI/2; return [d+Math.cos(v)*r,-18.4+Math.sin(v)*r];}); m(st,'#ff006ecc','#ffd43b');} l(-.8,-18.8,.8,-18.8,'#ffd43b',1); m([[-2.6,-14.9],[2.6,-14.9],[1.4,-13.2],[-1.4,-13.2]],'#ffffff','#8a2f2a'); l(0,-14.9,0,-13.8,'#8a2f2a',.7);}
  else if(navn==='Einstein'){for(const [a,b,r] of [[-6.5,-21,3],[-7,-17.5,2.4],[-4,-24.5,3],[0,-26,2.8],[4,-24.5,3],[6.5,-21,3],[7,-17.5,2.4],[-8,-24,1.6],[8,-24.5,1.6],[2,-28,1.4],[-3,-28,1.4]]) p(a,b,r,har);
    m([[-4,-15],[0,-17.4],[4,-15],[0,-15.6]],'#dee2e6'); l(-3.6,-21,-1,-20.6,'#dee2e6',1.2); l(3.6,-21,1,-20.6,'#dee2e6',1.2);}
  else{for(const [a,b,r] of [[-6,-21,3],[-6.5,-17.5,2.8],[-3.5,-24,3.4],[1,-25,3.6],[5,-23,3.2],[6.5,-19,2.8],[5.5,-16,2.2]]) p(a,b,r,har); p(3,-16.6,.75,'#3b2312');}
  });
  if(navn==='Michael Jackson'){ p(9.5,-7.5,2.4,'#ffffff'); for(const [a,b] of [[8.6,-8.4],[10.4,-7],[9.2,-6]]) p(a,b,.45,'#adb5bd'); }
}
function superstjerne(x,y,fase,t,navn){
  ell(x,y,17,8,'#ffd23f55');
  G.save(); G.translate(x,y); G.scale(1.35,1.35); G.translate(-x,-y);
  if(navn==='Haaland'||navn==='Messi'){const b=Math.abs(Math.sin(t*4))*4; sirk(x+10,y-2-b,2.8,'#ffffff'); sirk(x+10,y-2-b,1,'#212529');}
  kjendisFigur(navn,x,y,fase,t);
  G.restore();
  for(let k=0;k<3;k++){const v=t*3+k*2.1; G.font='10px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#000'; G.fillText('✨',x+(k===1?-1:1)*(25+Math.sin(v)*2),y+[-2,-12,-24][k]+Math.cos(v)*2);}
  G.font='800 10px ui-rounded,-apple-system,sans-serif'; G.textAlign='center'; G.textBaseline='middle';
  const w=G.measureText(navn).width+18; rekt(x-w/2,y-73,w,15,'#1f2a44'); G.strokeStyle='#ffd43b'; G.lineWidth=1.3; G.strokeRect(x-w/2,y-73,w,15); G.fillStyle='#ffd43b'; G.fillText('★'+navn,x,y-65.5);
}
function paparazzo(x,y,fase,blits){
  person(x,y,'#3f3f46',fase,3);
  rekt(x+1,y-14,9,6,'#111'); sirk(x+6,y-11,2.2,'#9ca3af'); rekt(x+3,y-16,3,2,'#111');
  if(blits){G.fillStyle='#ffffffee'; G.beginPath(); for(let a=0;a<16;a++){const r=a%2?4:14, v=a*Math.PI/8; G.lineTo(x+7+Math.cos(v)*r,y-15+Math.sin(v)*r);} G.fill();}
}
// ---------- utenfor senteret ----------
// hvor uteanleggene ligger, i verdenskoordinater [x,y,bredde,dybde]
const uteRute=(S,id)=>id==='tivoli'?[-12.8,S.h-8,8,7.5]:id==='bad'?[-12.8,S.h-16.5,8,7.5]:id==='buss'?[.5,S.h+.42,2.7,.52]:id==='tog'?[-1.5,S.h+3.6,S.w+3,2.6]:id==='taxi'?[-12.4,S.h+.16,7.6,1.3]:id==='bensin'?[S.w+8.9,S.h-6,5.4,5]:id==='lading'?[S.w+8.9,S.h-12.2,5.4,5]:[S.w+2.2,Math.max(0,S.h-6),3.4,4];
function tegnUte(t,klokke){
  if(t.id==='taxi') return taxiholdeplass(klokke);
  if(t.id==='bensin') return bensinstasjon(t,klokke);
  if(t.id==='lading') return ladestasjon(t,klokke);
  if(t.id==='tivoli') return tivoli(t,klokke);
  if(t.id==='bad') return badeland(t,klokke);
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

// ---------- fornøyelsespark og badeland ----------
// parkene holder åpent lenger enn senteret, så det nesten alltid er liv der
const parkApen=()=>{const t=timen(); return t>=8&&t<23;};
function badegjest(x,y,farge,fase,pose){ // skjermkoordinater for føttene
  const s=fase?Math.sin(fase)*2.6:0, hud=HUD[pose%HUD.length], har=HAR[pose%HAR.length], jente=pose%2===0;
  const l=(x1,y1,x2,y2,c,w)=>{G.strokeStyle=c; G.lineWidth=w; G.beginPath(); G.moveTo(x1,y1); G.lineTo(x2,y2); G.stroke();};
  G.lineCap='round'; ell(x,y,6.8,3.2,'#1e2a5030');
  l(x-2,y-7,x-2+s,y-1,hud,2.8); l(x+2,y-7,x+2-s,y-1,hud,2.8);
  if(jente) ell(x,y-17,7,8.4,har);
  l(x-4,y-12.5,x-6.5-s*.4,y-7.5,hud,2.3); l(x+4,y-12.5,x+6.5+s*.4,y-7.5,hud,2.3);
  poly([[x-4.2,y-13],[x+4.2,y-13],[x+4.4,y-6],[x-4.4,y-6]],jente?farge:hud);
  rekt(x-4.5,y-8.4,9,3.4,farge);
  sirk(x,y-19,5.8,hud); G.fillStyle=har; G.beginPath(); G.arc(x,y-20,5.9,Math.PI,0); G.fill();
  sirk(x-2,y-18.6,.8,'#2b2036'); sirk(x+2,y-18.6,.8,'#2b2036'); l(x-1.5,y-16,x+1.5,y-16,'#a0453a',.9);
  if(pose%5===0){ell(x,y-9,8,3.6,'#ffd43b'); ell(x,y-9.6,4.6,1.7,farge);}   // badering
}
// felles tegneflate: alt plasseres som andeler av tomta og sorteres bakfra og fram
function tomtFlate(t){
  const B=t.b, H=t.h, X=f=>t.x+f*B, Y=f=>t.y+f*H, ting=[];
  const pkt=(fx,fy,z=0)=>P(X(fx),Y(fy),z);
  const F={B,H,X,Y,pkt,
    legg:(fx,fy,f,ekstra=0)=>ting.push({k:X(fx)+Y(fy)+ekstra,f}),
    kl:(fx,fy,z,b,h,hz,farge)=>boks(X(fx)-b/2,Y(fy)-h/2,z,b,h,hz,farge),
    folk:(fx,fy,z,farge,fase,pose,s=.62,figur=person)=>{if(!parkApen())return; const [x,y]=pkt(fx,fy,z); G.save(); G.translate(x,y); G.scale(s,s); figur(0,0,farge,fase,pose); G.restore();},
    // gjester som går fram og tilbake mellom to punkter
    gaende:(ruter,klokke,figur,s=.9)=>ruter.forEach(([ax,ay,bx,by],i)=>{const u=(klokke*(.07+(i%3)*.02)+i*.37)%2, k=u<1?u:2-u, fx=ax+(bx-ax)*k, fy=ay+(by-ay)*k;
      F.legg(fx,fy,()=>F.folk(fx,fy,0,REGNBUE[(i*5+2)%6],klokke*9+i,i+1,i%4===3?s*.72:s,figur));}),
    // kø: folk på rekke og rad som tripper
    ko:(fx,fy,dx,dy,n,klokke,figur,s=.82)=>{for(let i=0;i<n;i++){const a=fx+dx*i, b=fy+dy*i; F.legg(a,b,()=>F.folk(a,b,Math.max(0,Math.sin(klokke*3+i*1.7))*1.5,REGNBUE[(i*2+1)%6],0,i+3,i%3===1?s*.72:s,figur),.05);}},
    disk:(fx,fy,rx,ry,z,farge,kant,lw)=>poly([...Array(24).keys()].map(i=>{const v=i*Math.PI/12; return pkt(fx+Math.cos(v)*rx/B,fy+Math.sin(v)*ry/H,z);}),farge,kant,lw),
    tegn:()=>ting.sort((a,b)=>a.k-b.k).forEach(o=>o.f()),
    gjerde:(farger)=>{ for(let i=0;i<=16;i++){const f=i/16; for(const [fx,fy] of [[f,0],[0,f],[1,f],[f,1]]){ if(fy===1&&f>.4&&f<.6) continue; F.legg(fx,fy,()=>{F.kl(fx,fy,0,.07,.07,14,farger[i%farger.length]);});}}
      for(const [a,b] of [[[0,0],[1,0]],[[0,0],[0,1]],[[1,0],[1,1]],[[0,1],[.4,1]],[[.6,1],[1,1]]]) strek([pkt(...a,11),pkt(...b,11)],'#f8f9fa',2); },
    skilt:(fx,fy,z,tekst,farge)=>{const [x,y]=pkt(fx,fy,z); G.font='900 13px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; const w=G.measureText(tekst).width+18; rekt(x-w/2,y-11,w,22,farge); rekt(x-w/2,y+9,w,2,'#00000033'); G.fillStyle='#fff'; G.fillText(tekst,x,y);}
  };
  return F;
}
// en bil på tomta: (fx,fy) er andeler, og den peker langs tomtas x- eller y-akse
function tomtBil(F,fx,fy,farge,type,langsY,retning=-1){
  const vx=F.X(fx), vy=F.Y(fy), a=tilbakePunkt(vx,vy), b=tilbakePunkt(vx+(langsY?0:retning),vy+(langsY?retning:0));
  bil(a[0],a[1],farge,b[0]-a[0],b[1]-a[1],0,type);
}
// kjører inn, står en stund og kjører ut igjen
function besok(klokke,i,maal,fart=.05){
  const u=(klokke*fart+i*.37)%1;
  if(u<.12) return {p:1.15-(1.15-maal)*(u/.12),staar:false};
  if(u<.86) return {p:maal,staar:true,andel:(u-.12)/.74};
  return {p:maal-(maal+.15)*((u-.86)/.14),staar:false};
}
function bensinstasjon(t,klokke){
  const niv=(S.ute||{}).bensin||1, F=tomtFlate(t), {X,Y,B,H,pkt,legg,kl,folk}=F;
  poly(flate(t.x,t.y,B,H),'#9aa0ab','#6c727d',3);
  for(let i=1;i<6;i++) strek([pkt(0,i/6),pkt(1,i/6)],'#ffffff14',1);
  // kiosk med vinduer og markise
  const bredde=[2.6,3.6,4.8][niv-1];
  legg(.5,.1,()=>{const x=X(.5)-bredde/2, y=Y(.03);
    boks(x,y,0,bredde,.8,34,'#f8f9fa'); boks(x-.05,y-.05,34,bredde+.1,.9,7,'#e03131');
    for(let i=.18;i<bredde-.5;i+=.62) poly([P(x+i,y+.8,6),P(x+i+.46,y+.8,6),P(x+i+.46,y+.8,24),P(x+i,y+.8,24)],'#a5d8ff','#495057',1);
    for(let i=0;i<bredde*5;i++) poly([P(x+i/5,y+.8,30),P(x+(i+1)/5,y+.8,30),P(x+(i+1)/5,y+1.02,25),P(x+i/5,y+1.02,25)],i%2?'#ffffff':'#e03131');
    const [a,b]=P(x+bredde/2,y+.8,37); G.font='900 9px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#fff'; G.fillText(niv>1?'KIOSK · KAFFE · PØLSER':'KIOSK',a,b);},-.6);
  const rader=[.46,.69,.92].slice(0,niv);
  rader.forEach((fy,r)=>{
    legg(.5,fy,()=>{boks(X(.18),Y(fy)-.12,0,B*.66,.24,4,'#e9ecef');
      for(const fx of [.3,.68]){kl(fx,fy,4,.34,.2,26,'#e03131'); kl(fx,fy,30,.4,.26,5,'#212529'); const [x,y]=pkt(fx,fy+.02,22); rekt(x-5,y-4,10,7,'#d3f9d8');}},-.05);
    [.3,.68].forEach((fx,i)=>{const n=r*2+i, v=besok(klokke,n,fx+.02), by=fy-.1;
      legg(v.p,by,()=>{if(parkApen()) tomtBil(F,v.p,by,BILFARGER[(n*3+Math.floor(klokke*.05+n*.37))%BILFARGER.length],n,false);});
      if(v.staar) legg(fx-.08,fy+.02,()=>{if(!parkApen()) return; folk(fx-.09,fy+.015,0,REGNBUE[(n+2)%6],0,n+1,.85); const a=pkt(fx-.02,fy,18), b=pkt(fx-.07,fy-.07,11); G.strokeStyle='#212529'; G.lineWidth=2; G.beginPath(); G.moveTo(...a); G.quadraticCurveTo((a[0]+b[0])/2,Math.max(a[1],b[1])+12,...b); G.stroke();},.1);});
  });
  F.gaende([[.5,.24,.12,.3],[.85,.24,.9,.55],[.12,.56,.14,.24]].slice(0,niv),klokke,person,.85);
  // luft og vann, og ansatt i gul vest
  legg(.93,.3,()=>{kl(.93,.3,0,.3,.3,20,'#1c7ed6'); const [x,y]=pkt(.93,.3,28); G.font='11px sans-serif'; G.textAlign='center'; G.fillText('💨',x,y); folk(.86,.33,0,'#fab005',0,6,.85);});
  // prismast
  legg(.05,.93,()=>{strek([pkt(.05,.93,0),pkt(.05,.93,58)],'#495057',4); const [x,y]=pkt(.05,.93,74); rekt(x-24,y-20,48,40,'#212529'); rekt(x-24,y-20,48,10,'#e03131');
    G.textAlign='center'; G.textBaseline='middle'; G.font='800 8px sans-serif'; G.fillStyle='#fff'; G.fillText('BENSIN',x,y-15); G.fillStyle='#8ce99a'; G.font='800 9px monospace'; G.fillText('95  21,49',x,y-2); G.fillText('D   20,95',x,y+11);});
  F.tegn();
  // tak over pumpene
  for(const [fx,fy] of [[.14,.34],[.86,.34]]) strek([pkt(fx,fy,0),pkt(fx,fy,62)],'#ced4da',5);
  const tak=(z,f,kant)=>poly([pkt(.12,.32,z),pkt(.88,.32,z),pkt(.88,.52,z),pkt(.12,.52,z)],f,kant,1.5);
  tak(62,'#e03131cc','#ffffff'); tak(68,'#f8f9fad0','#e03131');
  F.skilt(.5,1,30,'⛽ BENSIN '+'★'.repeat(niv),'#c92a2a');
}
function ladestasjon(t,klokke){
  const niv=(S.ute||{}).lading||1, F=tomtFlate(t), {X,Y,B,H,pkt,legg,kl,folk}=F;
  poly(flate(t.x,t.y,B,H),'#868e9a','#5f6670',3);
  const plasser=[.14,.35,.56,.77], rader=niv>1?[.3,.72]:[.3];
  rader.forEach((fy,r)=>{
    for(let i=0;i<=4;i++) strek([pkt(.035+i*.21,fy-.12),pkt(.035+i*.21,fy+.13)],'#ffffffaa',1.5);
    plasser.forEach((fx,i)=>{const n=r*4+i, borte=(klokke*.03+n*.29)%1>.82, andel=((klokke*.03+n*.29)%1)/.82;
      legg(fx-.06,fy-.14,()=>{kl(fx-.06,fy-.14,0,.22,.14,30,'#f8f9fa'); kl(fx-.06,fy-.14,30,.24,.16,6,'#c92a2a'); const [x,y]=pkt(fx-.06,fy-.13,20); sirk(x,y,2.4,borte?'#adb5bd':'#40c057');},-.2);
      if(!borte&&parkApen()) legg(fx+.02,fy+.02,()=>{
        tomtBil(F,fx+.02,fy+.02,['#f1f3f5','#c92a2a','#343a40','#1c7ed6','#adb5bd'][n%5],n%3===2?1:0,true);
        const a=pkt(fx-.06,fy-.13,24), b=pkt(fx-.01,fy-.06,11); G.strokeStyle=andel<1?'#40c057':'#495057'; G.lineWidth=2.2; G.beginPath(); G.moveTo(...a); G.quadraticCurveTo(a[0]+4,b[1]+10,...b); G.stroke();
        const [x,y]=pkt(fx+.02,fy+.02,36); rekt(x-13,y-5,26,9,'#212529'); rekt(x-11,y-3,22*Math.min(1,andel),5,andel>.95?'#40c057':'#94d82d');});
      if(!borte&&(n%3===0)) legg(fx+.1,fy+.08,()=>folk(fx+.1,fy+.08,0,REGNBUE[(n+1)%6],0,n+2,.85),.2);
    });
  });
  F.gaende([[.92,.15,.94,.9],[.1,.5,.8,.52],[.1,.95,.6,.93]].slice(0,niv),klokke,person,.85);
  if(niv>2){
    // lounge med kafébord og folk som venter
    legg(.93,.5,()=>{kl(.92,.5,0,.7,1.3,4,'#a7682f'); for(const fy of [.42,.58]){kl(.92,fy,4,.3,.3,9,'#f8f9fa'); const [x,y]=pkt(.92,fy,18); G.font='10px sans-serif'; G.textAlign='center'; G.fillText('☕',x,y); folk(.87,fy+.02,4,'#7048e8',0,(fy*10|0)+1,.8);}
      strek([pkt(.95,.5,4),pkt(.95,.5,46)],'#868e96',2); const [x,y]=pkt(.95,.5,46); for(let i=0;i<8;i++) poly([[x,y-10],[x+Math.cos(i*.785)*24,y+Math.sin(i*.785)*11],[x+Math.cos((i+1)*.785)*24,y+Math.sin((i+1)*.785)*11]],i%2?'#fff':'#c92a2a');},.3);
  }
  F.tegn();
  if(niv>2){ // soltak over den bakerste raden
    for(const fx of [.04,.86]) strek([pkt(fx,.16,0),pkt(fx,.16,52)],'#ced4da',4);
    poly([pkt(.02,.08,62),pkt(.88,.08,62),pkt(.88,.24,50),pkt(.02,.24,50)],'#1c3f73dd','#dee2e6',2);
    for(let i=1;i<9;i++) strek([pkt(.02+i*.095,.08,62),pkt(.02+i*.095,.24,50)],'#74c0fc',1);
  }
  F.skilt(.5,1,30,'⚡ TESLA-LADING '+'★'.repeat(niv),'#c92a2a');
}
// taxiene står i kø, den fremste får passasjer og kjører, og resten ruller fram
function taxiholdeplass(klokke){
  const niv=(S.ute||{}).taxi||1, antall=1+niv*2, [x0,y0,b,h]=uteRute(S,'taxi');
  const Q=(x,y,z=0)=>P(...snuPunkt(x,y),z), flate_=(x,y,bb,hh,f,kant)=>poly([Q(x,y),Q(x+bb,y),Q(x+bb,y+hh),Q(x,y+hh)],f,kant,1.5);
  flate_(x0,y0,b,h,'#8d929c','#c3c7cf'); flate_(x0,y0,b,.34,'#d9d2c3');          // oppstillingsplass og fortau
  flate_(x0+.2,y0+1.2,b-.4,.05,'#ffd43b');
  const ting=[], legg=(x,y,f)=>{const [a,c]=snuPunkt(x,y); ting.push({k:a+c,f});};
  const T=9, runde=(klokke/T)%1, plass=i=>x0+.75+i*1.03, apen=parkApen();
  for(let i=0;i<antall;i++){
    let x=plass(i), y=y0+.8;
    if(i===0&&runde>.6){const k=(runde-.6)/.4; x-=k*k*5; y+=Math.min(1,k*2)*1.1;}          // kjører ut
    else if(i>0&&runde>.72){const k=Math.min(1,(runde-.72)/.25); x-=1.03*k*k*(3-2*k);}      // ruller fram
    if(apen) legg(x,y,()=>{bil(x,y,'#ffd43b',-1,0,0,i%2);
      const [a,c]=Q(x+.06,y,25); rekt(a-10,c-5,20,9,'#212529'); G.font='900 7px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#ffd43b'; G.fillText('TAXI',a,c);});
  }
  if(apen){
    // passasjerer med koffert; den første går til taxien og setter seg inn
    const n=2+niv;
    for(let i=0;i<n;i++){
      let x=plass(0)+.3+i*.42, y=y0+.18, synlig=true;
      if(i===0){const k=Math.max(0,Math.min(1,(runde-.3)/.25)); x-=.3*k; y+=.45*k; synlig=runde<.56;}
      else if(runde>.6) x-=.42*Math.min(1,(runde-.6)/.2);
      if(synlig) legg(x,y,()=>{const [a,c]=Q(x,y); G.save(); G.translate(a,c); G.scale(.85,.85); person(0,0,REGNBUE[(i+Math.floor(klokke/T))%6],i===0&&runde>.3?klokke*9:0,i*2+1); G.restore(); if(i%2===0){rekt(a+6,c-8,6,8,'#8d5a2b'); rekt(a+8,c-10,2,2,'#495057');}});
    }
    legg(x0+b-.5,y0+.2,()=>{const [a,c]=Q(x0+b-.5,y0+.2); G.save(); G.translate(a,c); G.scale(.85,.85); person(0,0,'#212529',0,6); G.restore();});   // sjåfør som venter
  }
  if(niv>1) legg(x0+2.2,y0+.05,()=>{for(const x of [x0+1,x0+3.4]) strek([Q(x,y0+.05),Q(x,y0+.05,34)],'#495057',2.5);
    poly([Q(x0+.9,y0-.2,38),Q(x0+3.5,y0-.2,38),Q(x0+3.5,y0+.3,32),Q(x0+.9,y0+.3,32)],'#ffd43bdd','#212529',1.2);});
  legg(x0+.15,y0+.9,()=>{strek([Q(x0+.15,y0+.15),Q(x0+.15,y0+.15,46)],'#495057',3); const [a,c]=Q(x0+.15,y0+.15,54); rekt(a-24,c-10,48,19,'#ffd43b'); G.font='900 11px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; G.fillStyle='#212529'; G.fillText('🚕 TAXI',a,c);});
  ting.sort((p,q)=>p.k-q.k).forEach(o=>o.f());
}
const REGNBUE=['#e03131','#f59f00','#ffd43b','#2f9e44','#1c7ed6','#ae3ec9'];
function tivoli(t,klokke){
  const niv=(S.ute||{}).tivoli||1, F=tomtFlate(t), {X,Y,B,H,pkt,legg,kl,folk,disk}=F;
  poly(flate(t.x,t.y,B,H),'#e9d8b4','#a8763e',3);
  poly(flate(X(.42),Y(.45),B*.16,H*.55),'#d9b98a'); disk(.5,.5,1.5,1.5,0,'#d9b98a','#c49a63',2);
  F.gjerde(REGNBUE);
  // karusell med hester og stripete tak
  legg(.52,.5,()=>{const r=1.15, v0=klokke*.9, pt=(v,rr,z)=>P(X(.52)+Math.cos(v)*rr,Y(.5)+Math.sin(v)*rr,z);
    disk(.52,.5,r+.12,r+.12,3,'#c92a2a'); disk(.52,.5,r,r,7,'#ffd8a8','#e8590c',2);
    const hester=[...Array(6).keys()].map(i=>({i,v:v0+i*Math.PI/3}));
    const hest=({i,v})=>{const z=20+Math.sin(klokke*3+i*2)*5; strek([pt(v,.85,7),pt(v,.85,56)],'#f1c40f',2.5); const [x,y]=pt(v,.85,z);
      ell(x,y,11,6,i%2?'#f8f9fa':'#a7682f'); ell(x+8,y-7,4.5,5,i%2?'#f8f9fa':'#a7682f'); rekt(x-7,y+4,3,8,'#495057'); rekt(x+4,y+4,3,8,'#495057'); rekt(x-3,y-7,7,4,REGNBUE[i]); folk(.52+Math.cos(v)*.85/B,.5+Math.sin(v)*.85/H,z+4,REGNBUE[(i+3)%6],0,i,.45);};
    const bakfra=hester.sort((a,b)=>Math.cos(a.v)+Math.sin(a.v)-Math.cos(b.v)-Math.sin(b.v));
    bakfra.filter(h=>Math.cos(h.v)+Math.sin(h.v)<0).forEach(hest);
    strek([pt(0,0,7),pt(0,0,62)],'#e9ecef',8);
    bakfra.filter(h=>Math.cos(h.v)+Math.sin(h.v)>=0).forEach(hest);
    const topp=pt(0,0,98);
    [...Array(16).keys()].map(i=>({i,a:i*Math.PI/8,b:(i+1)*Math.PI/8})).sort((p,q)=>Math.cos(p.a)+Math.sin(p.a)-Math.cos(q.a)-Math.sin(q.a))
      .forEach(s=>{poly([pt(s.a,r+.15,58),pt(s.b,r+.15,58),topp],s.i%2?'#e03131':'#fff3bf','#00000025',.6); const [x,y]=pt(s.a,r+.15,55); sirk(x,y,2.4,Math.floor(klokke*3+s.i)%2?'#ffd43b':'#ffffff');});
    strek([topp,pt(0,0,112)],'#495057',1.5); const [fx,fy]=pt(0,0,112); poly([[fx,fy],[fx+14,fy+4],[fx,fy+8]],'#1c7ed6');});
  // boder: popkorn, sukkerspinn og lykkehjul
  for(const [fx,fy,farge,tekst] of [[.88,.62,'#e03131','🍿'],[.88,.8,'#e64980','🍭'],[.2,.88,'#1c7ed6','🎯']]) legg(fx,fy,()=>{
    kl(fx,fy,0,.8,.6,18,'#f8f9fa'); kl(fx,fy,18,.86,.66,3,farge); for(const d of [-.36,.36]) strek([P(X(fx)+d,Y(fy)+.3,20),P(X(fx)+d,Y(fy)+.3,40)],'#adb5bd',2);
    for(let i=0;i<5;i++) poly([P(X(fx)-.45+i*.18,Y(fy)-.35,44),P(X(fx)-.27+i*.18,Y(fy)-.35,44),P(X(fx)-.27+i*.18,Y(fy)+.4,38),P(X(fx)-.45+i*.18,Y(fy)+.4,38)],i%2?'#ffffff':farge);
    const [x,y]=pkt(fx,fy,54); G.font='15px sans-serif'; G.textAlign='center'; G.fillText(tekst,x,y); folk(fx-.07,fy+.02,0,'#2a9d8f',0,fx*9|0);});
  // radiobiler
  legg(.16,.62,()=>{disk(.16,.62,1,1.15,2,'#495057','#ffd43b',3);
    [0,1,2,3].map(i=>{const v=klokke*(i%2?1.1:-.8)+i*1.7; return {i,fx:.16+Math.cos(v)*.6/B,fy:.62+Math.sin(v*1.3)*.7/H};}).sort((a,b)=>X(a.fx)+Y(a.fy)-X(b.fx)-Y(b.fy))
      .forEach(c=>{kl(c.fx,c.fy,3,.38,.3,8,REGNBUE[c.i]); folk(c.fx,c.fy,9,'#f4a261',0,c.i,.42);});},-.3);
  if(niv>1) pariserhjul(F,klokke);
  if(niv>2) bergbane(F,klokke);
  // mange besøkende: gående, kø ved karusellen og de andre tingene
  F.gaende([[.05,.93,.36,.9],[.64,.93,.96,.9],[.32,.76,.68,.8],[.04,.4,.3,.42],[.72,.34,.96,.4],[.35,.12,.7,.08],[.44,.98,.56,.7],[.66,.55,.76,.74],[.34,.62,.3,.8],[.72,.12,.95,.22]].slice(0,6+niv*2),klokke,person);
  F.ko(.36,.66,-.035,.035,5,klokke,person);
  F.ko(.83,.66,-.045,0,3,klokke,person);
  if(niv>1) F.ko(.36,.24,.04,.012,5,klokke,person);
  if(niv>2) F.ko(.66,.62,.04,-.02,5,klokke,person);
  // folk og ballonger
  for(const [i,fx0,fy0] of [[0,.36,.82],[1,.62,.86],[2,.7,.66],[3,.34,.34],[4,.52,.72]]){const fx=fx0+Math.sin(klokke*.5+i*2)*.05, fy=fy0+Math.cos(klokke*.4+i)*.04;
    legg(fx,fy,()=>{folk(fx,fy,0,REGNBUE[(i+2)%6],klokke*8+i,i+1,.9); if(i%2&&parkApen()){const [x,y]=pkt(fx,fy,16); strek([[x+5,y],[x+10,y-22]],'#666',.7); ell(x+10,y-28,5,6.5,REGNBUE[i]);}});}
  F.tegn();
  // inngangsportal
  for(const f of [.4,.6]){kl(f,1,0,.16,.16,46,'#c92a2a'); const [x,y]=pkt(f,1,52); sirk(x,y,5,'#ffd43b');}
  G.lineWidth=7; ['#e03131','#ffd43b','#1c7ed6'].forEach((f,i)=>{G.strokeStyle=f; const [ax,ay]=pkt(.4,1,44-i*5), [bx,by]=pkt(.6,1,44-i*5); G.beginPath(); G.moveTo(ax,ay); G.quadraticCurveTo((ax+bx)/2,(ay+by)/2-34,bx,by); G.stroke();});
  F.skilt(.5,1,80,'🎪 TIVOLI '+'★'.repeat(niv),'#c92a2a');
}
function pariserhjul(F,klokke){
  const {X,Y,pkt,legg,folk,B}=F, fx=.24, fy=.2, R=1.55, RZ=R*30, C=RZ+26, v0=klokke*.35;
  const pt=(v,k=1,dy=0)=>P(X(fx)+Math.cos(v)*R*k,Y(fy)+dy,C+Math.sin(v)*RZ*k);
  legg(fx,fy,()=>{
    const ben=dy=>{for(const s of [-1,1]) strek([P(X(fx)+s*.75,Y(fy)+dy,0),P(X(fx),Y(fy)+dy,C)],'#495057',5);};
    ben(-.3);
    for(let i=0;i<12;i++) strek([pkt(fx,fy,C),pt(v0+i*Math.PI/6)],'#adb5bd',1.6);
    for(const [k,f,l] of [[1,'#e8590c',4],[.82,'#ffd43b',2]]) strek([...Array(33).keys()].map(i=>pt(i*Math.PI/16,k)),f,l);
    for(let i=0;i<24;i++){const [x,y]=pt(v0+i*Math.PI/12); sirk(x,y,2,Math.floor(klokke*4+i)%2?'#fff':'#ffd43b');}
    for(let i=0;i<8;i++){const v=v0+i*Math.PI/4, [x,y]=pt(v), f=REGNBUE[i%6]; strek([[x,y],[x,y+7]],'#495057',1.5);
      ell(x,y+8,11,5,f); rekt(x-9,y+10,18,11,'#e7f5ff'); folk(fx+Math.cos(v)*R/B,fy,C+Math.sin(v)*RZ-18,REGNBUE[(i+2)%6],0,i,.38); rekt(x-10,y+17,20,7,f);}
    ben(.3); const [x,y]=pkt(fx,fy,C); sirk(x,y,7,'#c92a2a'); sirk(x,y,3,'#ffd43b');},.2);
}
function bergbane(F,klokke){
  const {X,Y,pkt,legg,folk,B,H}=F, N=110;
  // banen går rundt hele parken med to topper
  const punkt=s=>{const v=s*Math.PI*2, c=Math.cos(v), d=Math.sin(v), k=q=>Math.sign(q)*Math.pow(Math.abs(q),.55);
    const topp=(m,br,h)=>h*Math.exp(-Math.pow((((s-m+1.5)%1)-.5)/br,2));
    return {fx:.5+k(c)*.45, fy:.47+k(d)*.42, z:14+topp(.73,.085,118)+topp(.14,.06,62)+topp(.42,.05,40)};};
  const sporY=(p,dz=0)=>pkt(p.fx,p.fy,p.z+dz);
  for(let i=0;i<N;i++){const a=punkt(i/N), b=punkt((i+1)/N);
    legg((a.fx+b.fx)/2,(a.fy+b.fy)/2,()=>{
      if(i%5===0){strek([pkt(a.fx,a.fy,0),sporY(a)],'#f8f9fa',3); if(a.z>40) strek([pkt(a.fx,a.fy,0),sporY(a,-a.z/2)],'#ced4da',5);}
      strek([sporY(a,-3),sporY(b,-3)],'#862e9c',6); strek([sporY(a,1),sporY(b,1)],'#da77f2',2.5); if(i%2) strek([sporY(a,-6),sporY(b,1)],'#862e9c',1.5);});}
  const s0=(klokke*.075)%1;
  for(let n=0;n<4;n++){const s=(s0-n*.022+1)%1, p=punkt(s);
    legg(p.fx,p.fy,()=>{const [x,y]=sporY(p,4), [x2,y2]=sporY(punkt((s+.012)%1),4), v=Math.atan2(y2-y,x2-x);
      G.save(); G.translate(x,y); G.rotate(Math.abs(v)>Math.PI/2?v+Math.PI:v); rekt(-10,-7,20,11,n===0?'#ffd43b':'#e03131'); rekt(-10,-7,20,3,'#ffffffaa'); sirk(-6,5,2.6,'#212529'); sirk(6,5,2.6,'#212529');
      if(parkApen()){for(const d of [-4,4]){sirk(d,-11,3.6,'#ffd8b5'); strek([[d-2,-10],[d-5,-18]],'#ffd8b5',1.6); strek([[d+2,-10],[d+5,-18]],'#ffd8b5',1.6);}} G.restore();},.15);}
}
function badeland(t,klokke){
  const niv=(S.ute||{}).bad||1, F=tomtFlate(t), {X,Y,B,H,pkt,legg,kl,folk,disk}=F;
  poly(flate(t.x,t.y,B,H),'#f1e3c6','#1098ad',3);
  for(let i=1;i<8;i++){strek([pkt(i/8,0),pkt(i/8,1)],'#00000012',1); strek([pkt(0,i/8),pkt(1,i/8)],'#00000012',1);}
  F.gjerde(['#1098ad','#66d9e8']);
  const bolger=(fx,fy,rx,ry)=>{for(let i=0;i<9;i++){const a=fx+Math.sin(i*2.4)*rx*.7/B, b=fy+Math.cos(i*3.1)*ry*.7/H, d=Math.sin(klokke*2+i)*.008; strek([pkt(a-.02+d,b,3),pkt(a+d,b-.008,3),pkt(a+.02+d,b,3)],'#ffffffbb',1.3);}};
  const basseng=(fx,fy,rx,ry)=>{disk(fx,fy,rx+.18,ry+.18,2,'#f8f9fa','#ced4da',1.5); disk(fx,fy,rx,ry,3,'#22b8cf','#0b7285',2); disk(fx,fy,rx*.65,ry*.65,3,'#3bc9db'); bolger(fx,fy,rx,ry);};
  // hovedbasseng med badende
  basseng(.58,.7,2.4,1.45);
  [...Array(8+niv*2).keys()].forEach(i=>{const fx=.58+Math.cos(klokke*(i%2?.35:-.25)+i*1.3)*(.6+(i%5)*.36)/B, fy=.7+Math.sin(klokke*.5+i*2)*(.3+(i%4)*.27)/H; legg(fx,fy,()=>{if(!parkApen())return; const [x,y]=pkt(fx,fy,4); ell(x,y+1,9,4,'#ffffff99'); if(i===1) ell(x,y,11,5.5,'#ff6b6b'); sirk(x,y-4,4.6,'#ffd8b5'); ell(x,y-7,4.8,2.6,['#5c3d2e','#e8b923','#212529'][i%3]); strek([[x-7,y-1],[x-3,y-4]],'#ffd8b5',2);});});
  legg(.72,.72,()=>{const [x,y]=pkt(.72+Math.sin(klokke*.3)*.04,.74,5); ell(x,y,13,6,'#f783ac'); strek([[x+8,y-2],[x+12,y-18]],'#f783ac',4); sirk(x+12,y-19,4,'#f783ac'); poly([[x+15,y-20],[x+21,y-17],[x+15,y-16]],'#ffa94d');});
  // parasoller og solsenger
  for(const [fx,fy,f] of [[.1,.62,'#e03131'],[.1,.8,'#f59f00'],[.93,.5,'#1c7ed6'],[.3,.93,'#2f9e44']]) legg(fx,fy,()=>{kl(fx+.03,fy,0,.7,.3,5,'#ffffff'); kl(fx+.06,fy,5,.22,.3,4,f);
    strek([pkt(fx-.02,fy,0),pkt(fx-.02,fy,34)],'#868e96',2); const [x,y]=pkt(fx-.02,fy,34); for(let i=0;i<8;i++) poly([[x,y-9],[x+Math.cos(i*.785)*19,y+Math.sin(i*.785)*9],[x+Math.cos((i+1)*.785)*19,y+Math.sin((i+1)*.785)*9]],i%2?'#fff':f);
    folk(fx+.07,fy+.03,0,f,0,(fx*20|0)+1,.8,badegjest);});
  const palme=(fx,fy,s=1)=>legg(fx,fy,()=>{strek([pkt(fx,fy,0),pkt(fx+.012,fy,26*s),pkt(fx+.008,fy,48*s)],'#a7682f',5); const [x,y]=pkt(fx+.008,fy,48*s);
    for(let i=0;i<6;i++){const v=i*1.047+.4; strek([[x,y],[x+Math.cos(v)*14*s,y+Math.sin(v)*7*s-7*s],[x+Math.cos(v)*24*s,y+Math.sin(v)*12*s]],'#2f9e44',4);} sirk(x,y,3.5,'#7a4a21');});
  palme(.95,.93); palme(.06,.95,.85); if(niv>1) palme(.94,.08); 
  // badegjester rundt bassenget, og badevakt
  F.gaende([[.2,.95,.5,.97],[.62,.97,.9,.94],[.16,.45,.18,.7],[.4,.44,.62,.46],[.9,.62,.93,.88],[.3,.38,.12,.42],[.7,.42,.92,.34],[.45,.95,.14,.9],[.55,.06,.82,.08],[.04,.3,.1,.5]].slice(0,6+niv*2),klokke,badegjest);
  F.ko(.34,.48,.04,-.012,4,klokke,badegjest);
  legg(.9,.72,()=>{for(const d of [-.012,.012]) strek([pkt(.9+d,.72,0),pkt(.9,.72,26)],'#f8f9fa',3); kl(.9,.72,26,.4,.4,4,'#e03131'); folk(.9,.72,30,'#e03131',0,4,.8,badegjest);});
  // sklier: rør satt sammen av biter, så de sorteres riktig mot tårnet
  const sklie=(vei,farge,mork,fart,ant=2)=>{
    const N=48, p=[...Array(N+1).keys()].map(i=>vei(i/N));
    for(let i=0;i<N;i++){const a=p[i], b=p[i+1];
      legg((a[0]+b[0])/2,(a[1]+b[1])/2,()=>{ if(i%8===4&&a[2]>16) strek([pkt(a[0],a[1],0),pkt(...a)],'#adb5bd',3);
        const A=pkt(...a), C=pkt(...b); strek([A,C],mork,13); strek([A,C],farge,9); strek([[A[0],A[1]-1],[C[0],C[1]-1]],'#c5f6fa',3);},a[2]*.001);}
    if(parkApen()) for(let n=0;n<ant+1;n++){const s=(klokke*fart+n/(ant+1))%1, [a,b,c]=vei(s); legg(a,b,()=>{const [x,y]=pkt(a,b,c+6); ell(x,y+4,7,3.5,'#ffd43b'); sirk(x,y-3,4.4,'#ffd8b5'); strek([[x-3,y-2],[x-8,y-9]],'#ffd8b5',1.8); strek([[x+3,y-2],[x+8,y-9]],'#ffd8b5',1.8);},.4);}
    const [a,b]=p[N]; legg(a,b,()=>{for(let i=0;i<7;i++){const k=(klokke*2+i/7)%1, [x,y]=pkt(a,b,3); sirk(x+Math.cos(i*.9)*14*k,y+Math.sin(i*.9)*7*k-12*Math.sin(k*Math.PI),2.2,'#e3fafc');}},.3);
  };
  const tarn=(fx,fy,hz,farge,tak)=>legg(fx,fy,()=>{
    for(const [dx,dy] of [[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]) strek([P(X(fx)+dx,Y(fy)+dy,0),P(X(fx)+dx,Y(fy)+dy,hz)],'#868e96',4);
    for(let z=12;z<hz;z+=22){strek([P(X(fx)-.4,Y(fy)+.4,z),P(X(fx)+.4,Y(fy)+.4,z+20)],'#adb5bd',1.6); strek([P(X(fx)+.4,Y(fy)-.4,z),P(X(fx)+.4,Y(fy)+.4,z+20)],'#adb5bd',1.6);}
    kl(fx,fy,hz,1,1,5,farge); kl(fx,fy,hz+5,1,.08,9,'#f8f9fa');
    for(const [dx,dy] of [[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]]) strek([P(X(fx)+dx,Y(fy)+dy,hz+5),P(X(fx)+dx,Y(fy)+dy,hz+30)],'#495057',2);
    const top=P(X(fx),Y(fy),hz+48), h=(dx,dy)=>P(X(fx)+dx,Y(fy)+dy,hz+30);
    poly([h(-.55,-.55),h(.55,-.55),top],tone(tak,.7)); poly([h(-.55,-.55),h(-.55,.55),top],tone(tak,.8)); poly([h(.55,-.55),h(.55,.55),top],tone(tak,.9)); poly([h(-.55,.55),h(.55,.55),top],tak);
    for(const [n,dx,dy] of [[0,-.25,.2],[1,.05,.25],[2,.3,.05]]) folk(fx+dx/B,fy+dy/H,hz+5,REGNBUE[n*2],0,n+2,.66,badegjest);},.1);
  const jevn=k=>k*k*(3-2*k);
  if(niv===1){ // liten sklie
    tarn(.3,.55,34,'#ffa94d','#e8590c');
    sklie(s=>[.33+s*.17, .56+s*.1, 34*(1-s)+4],'#4dabf7','#1864ab',.28,1);
  }else{
    // høyt tårn med svingete sklie
    tarn(.2,.2,niv>2?92:74,'#ffa94d','#e8590c');
    const h2=niv>2?92:74;
    sklie(s=>[.25+s*.28+Math.sin(s*Math.PI*3)*.13, .22+s*.38, h2*(1-jevn(s))+5],'#ff922b','#d9480f',.17,3);
  }
  if(niv>2){
    // monstertårnet: spiral og stupbratt kamikaze
    tarn(.7,.17,150,'#da77f2','#862e9c');
    sklie(s=>[.7+Math.cos(s*Math.PI*5-1.6)*(.95+s*.35)/B, .25+s*.16+Math.sin(s*Math.PI*5-1.6)*(.95+s*.35)/H, 150*(1-s)+5],'#40c057','#2b8a3e',.12,3);
    sklie(s=>[.66-s*.19, .2+s*.4, 150*Math.pow(1-s,2.2)+6],'#f03e3e','#a61e1e',.33,1);
  }
  F.tegn();
  F.skilt(.8,1,34,'🏊 BADELAND '+'★'.repeat(niv),'#1098ad');
}
