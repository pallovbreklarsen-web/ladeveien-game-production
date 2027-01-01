'use strict';
// Lydeffekter. Legg filene i mappen lyd/ og skriv dem inn her, f.eks. bygg:'lyd/bygg.m4a'.
// Tom oppføring = stille. iPhone tillater lyd først etter at spilleren har trykket.
const LYDER={bygg:'',riv:'',salg:'',nivaa:'',klage:'',heis:'',rulletrapp:'',
  nybutikk:'nybutikk.m4a',kare:'kare.m4a',honda1:'honda1.m4a',honda2:'honda2.m4a',honda3:'honda3.m4a',
  stenger1:'stenger1.m4a', stenger2:'stenger2.m4a', stenger3:'stenger3.m4a', stenger4:'stenger4.m4a', stenger5:'stenger5.m4a', stenger6:'stenger6.m4a',
  bade1:'bade1.m4a',bade2:'bade2.m4a',bade3:'bade3.m4a',print:'print.m4a',champagne:'champagne.m4a',
  fanfare1:'fanfare1.m4a',fanfare2:'fanfare2.m4a',fanfare3:'fanfare3.m4a',igelkott:'igelkott.m4a',korps:'korps.m4a'};
// Stengemeldingene. Flere opptak legges til her og i LYDER; de går på rundgang.
const BADEMELDINGER=['bade1','bade2','bade3'];
const STENGEMELDINGER=[1,2,3,4,5,6].map(i=>'stenger'+i);
// Bakgrunnslyd på dagen: 15 utdrag fra tre opptak, spilt i tilfeldig rekkefølge med kryssfade.
// Alle spilles én gang før noen kommer igjen. Bare ett eller to utdrag holdes i minnet av gangen.
const SORL=[...Array(15)].map((_,i)=>'sorl'+String(i+1).padStart(2,'0')+'.m4a'), KRYSS=3;
const NATTLYD={url:'natt.m4a',fra:.5,lengde:39.8};
const LYD=(()=>{
  let ac=null, styrkeN=null, niva=.35, av=false; const buf={};
  try{av=localStorage.getItem('kjopesenter-lydav')==='1';}catch(e){}
  let nattN=null, natta=false;
  const dagNiva=()=>av||natta?0:niva, nattNiva=()=>av||!natta?0:.6;
  function sloyfe(def,styrke,klar){
    fetch(def.url).then(r=>r.arrayBuffer()).then(a=>new Promise((ok,feil)=>ac.decodeAudioData(a,ok,feil))).then(b=>{
      const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=b; s.loop=true; s.loopStart=def.fra; s.loopEnd=def.fra+def.lengde;
      g.gain.value=styrke(); s.connect(g).connect(ac.destination); s.start(0,def.fra); klar(g);
    }).catch(()=>{});
  }
  function bakgrunn(){
    sloyfe(NATTLYD,nattNiva,g=>nattN=g);
    styrkeN=ac.createGain(); styrkeN.gain.value=dagNiva(); styrkeN.connect(ac.destination);
    nesteSorl(); setInterval(()=>{if(ac.state==='running'&&ac.currentTime>sorlSlutt-12) nesteSorl();},1000);
  }
  let pose=[], nylig=[], sorlSlutt=0, henter=false;
  function trekk(){
    if(!pose.length){pose=SORL.slice(); for(let i=pose.length-1;i>0;i--){const j=Math.random()*(i+1)|0; [pose[i],pose[j]]=[pose[j],pose[i]];}
      nylig.forEach(u=>{const i=pose.indexOf(u); if(i>=0) pose.unshift(...pose.splice(i,1));});}   // de sist spilte legges bakerst i køen
    const u=pose.pop(); nylig.push(u); if(nylig.length>4) nylig.shift(); return u;
  }
  const kurve=f=>Float32Array.from({length:32},(_,i)=>f(i/31*Math.PI/2));   // jevn styrke gjennom overgangen
  function nesteSorl(){
    if(henter) return; henter=true;
    fetch(trekk()).then(r=>{if(!r.ok) throw 0; return r.arrayBuffer();}).then(a=>new Promise((ok,feil)=>ac.decodeAudioData(a,ok,feil))).then(b=>{
      const s=ac.createBufferSource(), g=ac.createGain(), t=Math.max(ac.currentTime+.05,sorlSlutt-KRYSS), ut=t+b.duration-KRYSS;
      s.buffer=b; s.connect(g).connect(styrkeN);
      g.gain.setValueCurveAtTime(kurve(Math.sin),t,KRYSS); g.gain.setValueCurveAtTime(kurve(Math.cos),ut,KRYSS);
      s.start(t); sorlSlutt=t+b.duration; henter=false;
    }).catch(()=>{henter=false;});
  }
  function start(){
    if(ac){ if(ac.state!=='running'&&!document.hidden) ac.resume(); return; }
    const C=window.AudioContext||window.webkitAudioContext; if(!C) return;
    ac=new C();
    bakgrunn();
    for(const [n,url] of Object.entries(LYDER)) if(url) fetch(url).then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).then(b=>buf[n]=b).catch(()=>{});
  }
  // Meldinger (lengre lydklipp) spilles én om gangen, og bakgrunnen dempes mens de går
  let opptatt=null; const ko=[];
  function neste(){
    if(opptatt||!ko.length) return;
    const n=ko.shift(); if(av||!ac||!buf[n]) return neste();
    const s=ac.createBufferSource(); s.buffer=buf[n]; s.connect(ac.destination); opptatt=s;
    if(styrkeN) styrkeN.gain.setTargetAtTime(dagNiva()*.4,ac.currentTime,.2);
    s.onended=()=>{opptatt=null; juster(); neste();}; s.start();
  }
  addEventListener('pointerup',start,{capture:true});
  document.addEventListener('visibilitychange',()=>{if(ac) document.hidden?ac.suspend():ac.resume();});
  const juster=()=>{if(styrkeN) styrkeN.gain.setTargetAtTime(dagNiva(),ac.currentTime,.4); if(nattN) nattN.gain.setTargetAtTime(nattNiva(),ac.currentTime,1.2);};
  return {
  natt(n){if(n!==natta){natta=n; if(ac) juster();}},
  get av(){return av;},
  veksle(){av=!av; try{localStorage.setItem('kjopesenter-lydav',av?'1':'0');}catch(e){} juster(); if(av){ko.length=0; if(opptatt) opptatt.stop();} return av;},
  foran(n){if(!av&&ac){ko.unshift(n); if(opptatt) opptatt.stop(); else neste();}},   // går foran køen og avbryter det som spilles
  rop(n){if(!av&&ac&&!ko.includes(n)){ko.push(n); neste();}},
  folk(n){const ny=.3+.6*Math.min(1,n/20); if(Math.abs(ny-niva)>.02){niva=ny; juster();}}, // flere folk = mer lyd
  smell(){ // rakettsmell laget av støy
    if(av||!ac||ac.state!=='running') return;
    const t=ac.currentTime, b=ac.createBuffer(1,ac.sampleRate*.8|0,ac.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)*(i>d.length*.15&&Math.random()<.004?6:1);
    const s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain(); s.buffer=b; f.type='lowpass'; f.frequency.value=600+Math.random()*1800; g.gain.value=.25+Math.random()*.25;
    s.connect(f).connect(g).connect(ac.destination); s.start(t);
  },
  spill(n,styrke=1){
    if(av||!ac||!buf[n]) return;
    const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=buf[n]; g.gain.value=styrke; s.connect(g).connect(ac.destination); s.start();
  }};
})();
