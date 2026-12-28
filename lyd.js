'use strict';
// Lydeffekter. Legg filene i mappen lyd/ og skriv dem inn her, f.eks. bygg:'lyd/bygg.m4a'.
// Tom oppføring = stille. iPhone tillater lyd først etter at spilleren har trykket.
const LYDER={bygg:'',riv:'',salg:'',nivaa:'',klage:'',heis:'',rulletrapp:''};
const LYD=(()=>{
  let ac=null; const buf={};
  function start(){
    if(ac){ if(ac.state!=='running') ac.resume(); return; }
    const C=window.AudioContext||window.webkitAudioContext; if(!C) return;
    ac=new C();
    for(const [n,url] of Object.entries(LYDER)) if(url) fetch(url).then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).then(b=>buf[n]=b).catch(()=>{});
  }
  addEventListener('pointerup',start,{capture:true});
  return {spill(n,styrke=1){
    if(!ac||!buf[n]) return;
    const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=buf[n]; g.gain.value=styrke; s.connect(g).connect(ac.destination); s.start();
  }};
})();
