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
  if(c==='mat'){
    add(.1,.1,()=>reol(.12,.08,b-.24,'i',2,['melk','eske','flaske','hermetikk','brod'],n));
    add(.1,.5,()=>reol(.08,.45,h-1.05,'j',2,['flaske','hermetikk','eske','ost'],n+2));
    for(const [k,j] of rad(.95,h-.95,.62).entries()) add(.7+b/4,j,()=>reol(.62,j,b-1.3,'i',1,k%2?['eske','hermetikk','brod','ost']:['flaske','melk','eske'],n+k*4));
    const frukt=[['eple','#e5322d'],['banan'],['gulrot'],['eple','#8ac926'],['ost']];
    for(let k=0;k<Math.min(5,Math.floor((b-.95)/.46));k++){const i=.2+k*.46; add(i+.2,h-.3,()=>kurv(i,h-.46,...frukt[k]));}
    kass();
  }else if(c==='klar'){
    const stil={primark:['tskjorte','kjole',['#0094d4','#ff6b6b','#ffd23f','#2a9d8f']],gap:['bukse','tskjorte',['#0a2240','#5a7fb5','#f2e9e4']],riverisland:['kjole','dress',['#2d2d2d','#b5838d','#e5989b']],topshop:['kjole','tskjorte',['#111111','#f72585','#ffc8dd']],hollister:['tskjorte','bukse',['#1f3a5f','#e76f51','#f4f1de']],urban:['tskjorte','bukse',['#4a5d23','#bc6c25','#dda15e','#606c38']],abercrombie:['tskjorte','bukse',['#14213d','#8d99ae','#edf2f4']],tommy:['tskjorte','dress',['#00174f','#c1121f','#ffffff']],calvin:['bukse','tskjorte',['#2f2f2f','#ffffff','#8d8f99']],ralph:['tskjorte','dress',['#041e42','#2a7f62','#c1121f','#f2e9e4']],tedbaker:['kjole','dress',['#7a3b5e','#f4acb7','#2a9d8f']],kors:['kjole','dress',['#6b4f2a','#111111','#e9d8a6']],burberry:['dress','kjole',['#c8a97e','#8c6a43','#1d1d1d']],levis:['bukse','tskjorte',['#1f3a68','#34568b','#5a7fb5']],mango:['kjole','tskjorte',['#c9ada7','#e9c46a','#3b3029']],uniqlo:['tskjorte','bukse',['#c4001a','#f2e9e4','#457b9d','#2a9d8f']],gucci:['kjole','dress',['#0b4b37','#9a031e','#d4af37']],dressmann:['dress','bukse',['#14233c','#3a3a44','#6b5b4b']],zara:['kjole','dress',['#222222','#c9ada7','#f2e9e4','#9a031e']],hm:['kjole','tskjorte'],cubus:['tskjorte','bukse']}[id]||['tskjorte','kjole'];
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
      xxl:['fotball',null,3.6],gsport:['ski',it.farge,9],meny:['eple','#e5322d',4],kiwi:['banan',null,5],rema:['melk','#1d70c9',4.5],ikea:['lampe','#ffd166',5.5],skeidar:['bamse',null,5],blomster:['tulipan','#ff4d8d',7]})[id]||(c==='hjem'?['pute',it.farge,3.5]:['eple','#e5322d',4]);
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
  const it=ITEM[u.id], [b,h]=dims(it,u.r), nokkel=[u.id,u.r,u.niv,dorside,dorpos,!!u.opp,!!u.topp].join();
  let s=spriter.get(nokkel); if(s) return s;
  const c=document.createElement('canvas'), mx=14, topp=84;
  const w=(b+h)*TW/2+mx*2, ht=(b+h)*TH/2+topp+12, ox=h*TW/2+mx, oy=topp;
  c.width=w*SS; c.height=ht*SS; const forrige=G; G=c.getContext('2d'); G.setTransform(SS,0,0,SS,ox*SS,oy*SS);
  if(it.cat==='vei'){
    if(u.id==='heis') heisen(u.topp); else trappen(u.id==='rulletrapp',b,h,u.opp,u.topp);
  }else if(it.cat==='pynt'){
    if(u.id==='benk') benk(.5,.5); else if(u.id==='blomst') blomster(.5,.5); else if(u.id==='ballong') ballonger(.5,.5); else if(u.id==='tre'){boks(.22,.22,0,.56,.56,4,'#c9b79c'); tre(.5,.5);} else fontene(0,0);
  }else{
    // gulv med teppe i midten
    const [g1,g2,t1]={mat:['#fdf1d6','#f8e6bd','#9fd39a'],klar:['#ffd9d6','#fbc9c8','#c96f73'],kafe:['#f7e0c3','#efd1ab','#d98e6a'],kiosk:['#fff0c9','#fbe3a8','#f4a261'],sport:['#cdeee2','#b7e3d4','#4f9fcf'],dyr:['#e5f4c9','#d6ecaf','#8cc0a0'],hjem:['#eadcf7','#ddcbf0','#a98bd0'],wc:['#e3f4fb','#cde9f6','#a9d6ea'],blom:['#eef8e4','#e0f0d0','#f4b6c8'],tech:['#f4f5f7','#e8eaee','#c9d1dc'],leker:['#fff3b8','#ffe989','#f28482'],pleie:['#fbe7ef','#f5d5e2','#c78fa9'],helse:['#eefaf8','#ddf2ef','#9fd6cd']}[it.cat];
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
    // store butikker får større skilt
    const k=1+Math.max(0,b+h-4)*.11, [ax,ay]=P(0,0,34), mx_=ax+(b-h)*TW/8;
    G.save(); G.translate(mx_,ay); G.scale(k,k); G.translate(-mx_,-ay); skilt(it,u.niv,b,h); G.restore();
  }
  G=forrige; s={c,dx:-ox,dy:-oy,w,h:ht}; spriter.set(nokkel,s); return s;
}

// ---------- trapper og heis ----------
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
function robot(x,y,fase,vasking){
  const s=vasking?Math.sin(vasking*30)*2:0, X=x+s;
  ell(X,y,11,5,'#00000030'); ell(X,y-3,10,5.5,'#6b7280'); ell(X,y-7,10,5.5,'#e5e7eb');
  ell(X,y-9,6,3.2,'#1f2937'); sirk(X-2,y-9.2,1.2,'#22d3ee'); sirk(X+2,y-9.2,1.2,'#22d3ee');
  strek([[X+5,y-11],[X+7,y-17]],'#6b7280',1.2); sirk(X+7,y-18,1.8,vasking?'#22c55e':'#f97316');
  for(const d of [-9,9]) ell(X+d,y-1,3.5,1.6,'#4cc9f0');
}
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
const uteRute=(S,id)=>id==='buss'?[.3,S.h+.9,3,.9]:id==='tog'?[-1.5,S.h+3.6,S.w+3,2.6]:[S.w+2.2,Math.max(0,S.h-6),3.4,4];
function tegnUte(t,klokke){
  const {x,y,b,h}=t, langsI=b>=h;
  const snu=(c,dc=0)=>t.inv?D-c-dc:c;
  const pt=(a,c,z)=>(c=snu(c),langsI)?P(x+a,y+c,z):P(x+c,y+a,z), L=Math.max(b,h), D=Math.min(b,h);
  const kloss=(a,c,z,la,dc,hh,farge)=>(c=snu(c,dc),langsI)?boks(x+a,y+c,z,la,dc,hh,farge):boks(x+c,y+a,z,dc,la,hh,farge);
  const plate=(a,c,la,dc,farge,z=0)=>poly([pt(a,c,z),pt(a+la,c,z),pt(a+la,c+dc,z),pt(a,c+dc,z)],farge);
  const skiltet=(tekst,a,c,z,farge)=>{const [px,py]=pt(a,c,z); G.font='800 10px sans-serif'; G.textAlign='center'; G.textBaseline='middle'; const w=G.measureText(tekst).width+12; rekt(px-w/2,py-8,w,16,farge); G.fillStyle='#fff'; G.fillText(tekst,px,py+.5);};
  if(t.id==='buss'){
    plate(0,0,L,D,'#cbd0da');
    for(const a of [.3,1.5]) kloss(a,.1,0,.06,.06,30,'#4b5563');
    kloss(.3,.08,6,1.26,.04,20,'#bfe6ff'); kloss(.5,.2,0,.8,.22,7,'#a7682f'); kloss(.2,.05,30,1.5,.6,4,'#2f6fd0');
    kloss(L-.3,D-.3,0,.07,.07,34,'#4b5563'); skiltet('BUSS',L-.3,D-.3,40,'#2f6fd0');
    const p=(klokke%14)/14, a=p<.3?-6+p/.3*6.4:p<.7?.4:.4+(p-.7)/.3*9;   // bussen kommer, venter, kjører
    kloss(a,D+.15,3,2.1,.6,22,'#e63946'); for(let k=.15;k<1.9;k+=.42) kloss(a+k,D+.74,12,.3,.02,9,'#d7f0ff');
    for(const k of [.3,1.6]){const [px,py]=pt(a+k,D+.75,3); sirk(px,py,5,'#1f2937'); sirk(px,py,2,'#9ca3af');}
    for(const [a2,f] of [[.7,'#2a9d8f'],[1.15,'#e9c46a']]) person(...pt(a2,.55,0),f,0,a2>1?2:5);
  }else if(t.id==='tog'){
    plate(0,0,L,D,'#b9a58c');
    plate(0,.1,L,.85,'#d9dde6'); plate(0,.9,L,.08,'#ffd23f');
    for(let a=.15;a<L;a+=.45) plate(a,1.35,.14,.85,'#6b4f3a');
    for(const c of [1.5,2.05]) strek([pt(0,c,2),pt(L,c,2)],'#6b7280',2.5);
    const m=L/2-2.5; kloss(m,.05,0,.08,.08,32,'#4b5563'); kloss(m+4,.05,0,.08,.08,32,'#4b5563'); kloss(m-.2,0,32,4.5,.75,4,'#b23a48');
    skiltet('TOGSTASJON',L/2,.4,46,'#1f2a37');
    const p=(klokke%22)/22, a=p<.3?-14+p/.3*(14+L/2-4.2):p<.65?L/2-4.2:L/2-4.2+(p-.65)/.35*(L+10);
    for(let v=0;v<3;v++){const s=a+v*2.9; kloss(s,1.45,4,2.7,.65,24,v===2?'#c1121f':'#e5e7eb'); kloss(s,1.45,28,2.7,.65,3,'#c1121f'); for(let k=.2;k<2.4;k+=.5) kloss(s+k,2.09,14,.34,.02,10,'#9fd8fb');}
    for(const [a2,f] of [[L/2-1,'#457b9d'],[L/2,'#f4a261'],[L/2+1.3,'#8e6bbf']]) person(...pt(a2,.62,0),f,0,a2|0);
  }else{
    plate(0,0,L,D,'#f2d492'); poly([pt(0,0,0),pt(L,0,0),pt(L,D,0),pt(0,D,0)],null,'#a7682f',3);
    // sklie
    for(const c of [.4,.8]) kloss(.4,c,0,.07,.07,26,'#2563eb'); kloss(.35,.4,22,.5,.5,3,'#f97316');
    poly([pt(.85,.45,24),pt(.85,.85,24),pt(2.1,.85,2),pt(2.1,.45,2)],'#ef4444','#b91c1c',1);
    // huske
    for(const a of [.4,1.9]) kloss(a,D-1,0,.07,.07,34,'#16a34a'); strek([pt(.4,D-.97,34),pt(1.97,D-.97,34)],'#16a34a',3);
    for(const [a,fase,f] of [[.85,0,'#ec4899'],[1.45,2,'#3b82f6']]){const s=Math.sin(klokke*2.4+fase)*.35; strek([pt(a,D-.97,34),pt(a,D-.97+s,9)],'#555',1); person(...pt(a,D-.97+s,7),f,0,fase+1);}
    // barn som løper rundt
    for(const [k,f] of [[0,'#facc15'],[3,'#8b5cf6']]){const v=klokke*1.6+k; person(...pt(L-1+Math.cos(v)*.6,D/2+Math.sin(v)*.6,0),f,klokke*14,k+2);}
  }
}
function vasker(x,y,fase,vasking){
  person(x,y,'#ffc300',fase,4);
  const s=vasking?Math.sin(vasking*12)*4:0;
  G.strokeStyle='#8b5a2b'; G.lineWidth=1.8; G.beginPath(); G.moveTo(x+4,y-13); G.lineTo(x+11+s,y-1); G.stroke();
  G.fillStyle='#4cc9f0'; G.beginPath(); G.ellipse(x+11+s,y,5,2.5,0,0,7); G.fill();
}
