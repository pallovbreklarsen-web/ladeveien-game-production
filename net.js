// Skylagring og besøk. Spillet virker også uten nett (lagrer da bare på telefonen).
const cfg={apiKey:"AIzaSyBZ34eTHPEyq0doQPf8Ouh0GCm04WNhLfE",authDomain:"ladeveien-game-production.firebaseapp.com",databaseURL:"https://ladeveien-game-production-default-rtdb.europe-west1.firebasedatabase.app",projectId:"ladeveien-game-production",appId:"1:994528247741:web:7d1afde59fbeaf34b7dcd4"};
const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
window.NET=(async()=>{
  const [{initializeApp},A,D]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'database.js')]);
  const app=initializeApp(cfg), auth=A.getAuth(app), db=D.getDatabase(app);
  await auth.authStateReady();
  const uid=(auth.currentUser||(await A.signInAnonymously(auth)).user).uid;
  const get=async p=>(await D.get(D.ref(db,p))).val();
  return {
    async erMedlem(){return (await get('members/'+uid))!==null;},
    async bliMedlem(k){await D.set(D.ref(db,'members/'+uid),k);},
    async hent(){const v=await get('players/'+uid); return v?JSON.parse(v.d):null;},
    async lagre(s){
      await D.set(D.ref(db,'players/'+uid),{d:JSON.stringify(s)});
      if(s.minkode) await D.set(D.ref(db,'rescue/'+s.minkode),{owner:uid,d:JSON.stringify(s)});
      if(s.kode) await D.set(D.ref(db,'centers/'+s.kode),{owner:uid,name:s.navn,score:Math.round(s.score),
        d:JSON.stringify({senter:s.senter,w:s.w,h:s.h,gang:s.gang,hus:s.hus,etg:s.etg,ute:s.ute,nisse:s.nisse,klovn:s.klovn,tid:s.tid,park:s.park,vinko:s.vinko,poeng:s.poeng,score:s.score,sol:s.sol,skilt:s.skilt})});
      // knytter vennekoden til den hemmelige koden, så senteret kan flyttes til ny telefon (kan bare settes én gang)
      if(s.kode&&s.minkode) await D.set(D.ref(db,'eier/'+s.kode),s.minkode).catch(()=>{});
    },
    async gjenopprett(k){const v=await get('rescue/'+k); return v?JSON.parse(v.d):null;},
    async besok(kode){const v=await get('centers/'+kode); return v?{...JSON.parse(v.d),navn:v.name}:null;}
  };
})();
window.NET.catch(()=>{});
