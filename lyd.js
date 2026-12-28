'use strict';
// Lydeffekter. Legg filene i mappen lyd/ og skriv dem inn her, f.eks. bygg:'lyd/bygg.m4a'.
// Tom oppføring = stille. iPhone tillater lyd først etter at spilleren har trykket.
const LYDER={bygg:'',riv:'',salg:'',nivaa:'',klage:'',heis:'',rulletrapp:''};
// Bakgrunnslyd: kjøpesenterstemning i sløyfe. Fila har et halvt sekund ekstra i hver ende for en sømløs sløyfe.
const BAKGRUNN={url:'bakgrunn.m4a',fra:.5,lengde:90};
const LYD=(()=>{
  let ac=null, bak=null, styrkeN=null, niva=.35, av=false; const buf={};
  try{av=localStorage.getItem('kjopesenter-lydav')==='1';}catch(e){}
  function bakgrunn(){
    fetch(BAKGRUNN.url).then(r=>r.arrayBuffer()).then(a=>new Promise((ok,feil)=>ac.decodeAudioData(a,ok,feil))).then(b=>{
      bak=ac.createBufferSource(); styrkeN=ac.createGain(); bak.buffer=b; bak.loop=true;
      bak.loopStart=BAKGRUNN.fra; bak.loopEnd=BAKGRUNN.fra+BAKGRUNN.lengde;
      styrkeN.gain.value=av?0:niva; bak.connect(styrkeN).connect(ac.destination); bak.start(0,BAKGRUNN.fra);
    }).catch(()=>{});
  }
  function start(){
    if(ac){ if(ac.state!=='running'&&!document.hidden) ac.resume(); return; }
    const C=window.AudioContext||window.webkitAudioContext; if(!C) return;
    ac=new C();
    bakgrunn();
    for(const [n,url] of Object.entries(LYDER)) if(url) fetch(url).then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).then(b=>buf[n]=b).catch(()=>{});
  }
  addEventListener('pointerup',start,{capture:true});
  document.addEventListener('visibilitychange',()=>{if(ac) document.hidden?ac.suspend():ac.resume();});
  const juster=()=>{if(styrkeN) styrkeN.gain.setTargetAtTime(av?0:niva,ac.currentTime,.4);};
  return {
  get av(){return av;},
  veksle(){av=!av; try{localStorage.setItem('kjopesenter-lydav',av?'1':'0');}catch(e){} juster(); return av;},
  folk(n){const ny=.3+.6*Math.min(1,n/20); if(Math.abs(ny-niva)>.02){niva=ny; juster();}}, // flere folk = mer lyd
  spill(n,styrke=1){
    if(av||!ac||!buf[n]) return;
    const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=buf[n]; g.gain.value=styrke; s.connect(g).connect(ac.destination); s.start();
  }};
})();
