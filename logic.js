'use strict';
// Rene spillregler (ingen tegning, ingen nett)
const START_W=10, START_H=12, GANG_PRIS=100;
function newState(){
  const g={}; for(let y=START_H-4;y<START_H;y++) g['0,5,'+y]=1;
  return {v:2,kjendisNr:0,tid:10,park:{},vinko:0,slipp:0,klovn:0,dyrepasser:0,skadedyr:0,tommer:0,sop:0,robotNiv:1,navn:'',senter:'',kode:'',minkode:'',penger:20000,poeng:0,score:70,w:START_W,h:START_H,etg:1,gang:g,hus:[],sol:{},renhold:0,robot:0,nisse:0,ute:{},vaktm:0,vekter:0,t:0};
}
const inngang = s => [5, s.h-1];
const key=(x,y,f=0)=>f+','+x+','+y;
const nivaa = p => { let l=1; while(p>=kravFor(l+1)) l++; return l; };
const kravFor = l => 40*(l-1)*l;                 // 0, 80, 240, 480, 800 …
// Eldre lagrede spill beholder nivået sitt når kravene blir strengere
function oppdater(s){
  if((s.v||1)<2){
    const gml=l=>25*(l-1)*l, p=s.poeng||0; let l=1; while(p>=gml(l+1)) l++;
    s.poeng=Math.round(kravFor(l)+(p-gml(l))/(gml(l+1)-gml(l))*(kravFor(l+1)-kravFor(l))); s.v=2;
  }
  return s;
}
// ---------- fasiliteter og standard ----------
const WC_KAP={1:12,2:22,3:60};                       // så mange kunder klarer ett toalett uten kø
const wcPerEtg = s => s.w>=14?2:1;                   // stor grunnflate krever to per etasje
const wcMangler = (s,list,niv=1) => [...Array(s.etg||1).keys()].filter(f=>list.filter(u=>u.id==='wc'&&(u.f||0)===f&&u.niv>=niv).length<wcPerEtg(s));
const sopKap = s => AVFALL.kap[(s.ute||{}).avfall||0];
// Standard 1–3 avgjør hvilke butikker som vil flytte inn
function standard(s){
  const avfall=(s.ute||{}).avfall||0, info=s.hus.some(u=>u.id==='info'&&u.niv>=2);
  if(!wcMangler(s,s.hus,3).length&&avfall>=3&&info) return 3;
  if(!wcMangler(s,s.hus,2).length&&avfall>=2) return 2;
  return 1;
}
const kravStandard = it => !BUTIKKCAT.includes(it.cat)?1 : it.pris>=40000?3 : it.pris>=20000?2 : 1;
const STANDARD_TEKST={2:'toaletter og søppelanlegg på nivå 2 i alle etasjer',3:'toaletter og søppelanlegg på nivå 3, og infostand på minst nivå 2'};
const dims = (it,r) => r ? [it.h,it.b] : [it.b,it.h];
const erVei = id => ITEM[id].cat==='vei';
const BARE_NED=['sklie','stang'];
const harOpp=(s,f)=>s.hus.some(u=>erVei(u.id)&&!BARE_NED.includes(u.id)&&(u.f||0)===f);
// trapp/heis står i to etasjer: u.f (nederst) og u.f+1
const iEtg=(u,f)=>(u.f||0)===f||(erVei(u.id)&&(u.f||0)+1===f);
function husAt(s,x,y,f=0){
  return s.hus.find(u=>{const [b,h]=dims(ITEM[u.id],u.r); return iEtg(u,f)&&x>=u.x&&y>=u.y&&x<u.x+b&&y<u.y+h;});
}
const inne=(s,x,y)=>x>=0&&y>=0&&x<s.w&&y<s.h;
function kanPlassere(s,id,x,y,r,f=0){
  const [b,h]=dims(ITEM[id],r);
  const [ix,iy]=inngang(s), pynt=ITEM[id].cat==='pynt', etasjer=erVei(id)?[f,f+1]:[f];
  if(f<0||etasjer.some(e=>e>=(s.etg||1))) return false;
  if(BARE_NED.includes(id)&&!harOpp(s,f)) return false;   // først trapp eller heis opp
  for(const e of etasjer) for(let i=x;i<x+b;i++) for(let j=y;j<y+h;j++)
    if(!inne(s,i,j)||husAt(s,i,j,e)||(s.gang[key(i,j,e)]&&(!pynt||(e===0&&i===ix&&j===iy)))) return false;
  return true;
}
// gangruter inntil et bygg i en gitt etasje
function inntil(s,u,f){
  const [b,h]=dims(ITEM[u.id],u.r), ut=[];
  const prov=(x,y)=>{const k=key(x,y,f); if(s.gang[k]) ut.push(k);};
  for(let i=0;i<b;i++){prov(u.x+i,u.y-1); prov(u.x+i,u.y+h);}
  for(let j=0;j<h;j++){prov(u.x-1,u.y+j); prov(u.x+b,u.y+j);}
  return ut;
}
const TID={trapp:8,rulletrapp:3,heis:5,sklie:2,stang:1.5};   // hvor «langt» det er å bytte etasje
// Gangruter som kan nås fra inngangen: avstand, forrige rute og hvilken trapp/heis som brukes
function nett(s){
  const [ix,iy]=inngang(s), start=key(ix,iy), dist={}, fra={}, lenke={}, hopp={};
  if(!s.gang[start]) return {dist,fra,lenke,hopp};
  for(const u of s.hus) if(erVei(u.id)&&!(u.feil&&u.id==='heis')){
    const tid=u.feil?12:TID[u.id];   // stoppet rulletrapp må gås
    const f=u.f||0, ned=inntil(s,u,f), opp=inntil(s,u,f+1);
    for(const a of ned) for(const b of opp) for(const [p,q] of BARE_NED.includes(u.id)?[[b,a]]:[[a,b],[b,a]]){
      (hopp[p]=hopp[p]||[]).push([q,tid]);
      if(!lenke[p+'>'+q]||TID[u.id]<TID[lenke[p+'>'+q].id]) lenke[p+'>'+q]=u;
    }
  }
  dist[start]=0; const q=[start];
  for(let n=0;n<q.length;n++){
    const [f,x,y]=q[n].split(',').map(Number);
    const naboer=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].map(([a,b])=>[key(a,b,f),1]).concat(hopp[q[n]]||[]);
    for(const [k,pris] of naboer){
      const d=dist[q[n]]+pris;
      if(s.gang[k]&&(dist[k]===undefined||d<dist[k])){dist[k]=d; fra[k]=q[n]; q.push(k);}
    }
  }
  return {dist,fra,lenke,hopp};
}
// korteste sti fra en rute til en annen (sklie og brannstang går bare ned)
function stiMellom(s,n,her,mal){
  if(her===mal) return [];
  const d={[her]:0}, fra={}, q=[her];
  for(let i=0;i<q.length;i++){
    const [f,x,y]=q[i].split(',').map(Number);
    for(const [k,pris] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]].map(([a,b])=>[key(a,b,f),1]).concat(n.hopp[q[i]]||[])){
      const v=d[q[i]]+pris; if(s.gang[k]&&(d[k]===undefined||v<d[k])){d[k]=v; fra[k]=q[i]; q.push(k);}
    }
  }
  if(d[mal]===undefined) return null;
  const p=[mal]; while(fra[p[0]]) p.unshift(fra[p[0]]);
  return p.slice(1).map(k=>{const [f,x,y]=k.split(',').map(Number); return [x,y,f];});
}
// Nærmeste nåbare gangrute inntil et bygg, ellers null (= ingen vei dit)
function dor(s,n,u){
  let best=null;
  for(const k of inntil(s,u,u.f||0)) if(n.dist[k]!==undefined&&(best===null||n.dist[k]<n.dist[best])) best=k;
  return best;
}
// trapp/heis virker når den er nåbar nede og har gang inntil seg oppe
const virker=(s,n,u)=>{const f=u.f||0, ned=BARE_NED.includes(u.id); return inntil(s,u,ned?f+1:f).some(k=>n.dist[k]!==undefined)&&inntil(s,u,ned?f:f+1).length>0;};
function vei(n,mal){const p=[mal]; while(n.fra[p[0]]) p.unshift(n.fra[p[0]]); return p.map(k=>{const [f,x,y]=k.split(',').map(Number); return [x,y,f];});}
const aapne = (s,n) => s.hus.filter(u=>!u.apner&&!['pynt','vei'].includes(ITEM[u.id].cat)&&!u.feil&&dor(s,n,u)!==null);
const kapasitet = list => list.filter(erButikk).reduce((a,u)=>a+3+u.niv,0);
// Fornøydhet for én kunde. Returnerer score og klager.
function vurder(s,list,besokt,avstand,folk){
  const butikker=list.filter(erButikk), wc=list.filter(u=>u.id==='wc'), niva_=nivaa(s.poeng);
  const pynt=s.hus.filter(u=>ITEM[u.id].cat==='pynt'), benker=pynt.filter(u=>u.id==='benk').length;
  const cats=new Set(butikker.map(u=>ITEM[u.id].cat));
  const behov=Math.min(6,1+Math.floor(nivaa(s.poeng)/2));   // kravene øker med nivået
  const klager=[]; let p=60;
  p+=Math.min(cats.size,behov)/behov*25;
  if(cats.size<behov) klager.push('Jeg savner flere typer butikker');
  const mangler=wcMangler(s,list);
  if(!wc.length){p-=30; klager.push('Det finnes ikke toalett!');}
  else{
    if(mangler.length){p-=Math.min(24,12*mangler.length); klager.push((wcPerEtg(s)>1?'For få toaletter':'Det mangler toalett')+' i '+(mangler[0]+1)+'. etasje');}
    if(folk>wc.reduce((a,u)=>a+WC_KAP[u.niv],0)){p-=12; klager.push('Det er kø på toalettet');}
    else if(!mangler.length) p+=8+(Math.min(...wc.map(u=>u.niv))-1)*5;
  }
  const over=(s.sop||0)-sopKap(s);
  if(niva_>=2&&over>0){p-=Math.min(25,5+over/3); klager.unshift('Søppelet flyter utenfor!');}
  if((s.etg||1)>1&&((s.ute||{}).avfall||0)<Math.min(s.etg,AVFALL.navn.length)){p-=6; klager.push('Søppelanlegget er for lite for '+s.etg+' etasjer');}
  p+=Math.min(5,pynt.filter(u=>u.id==='benk').reduce((a,u)=>a+u.niv-1,0));
  if(list.some(u=>ITEM[u.id].cat==='auto')) p+=3; else if(butikker.length>3){p-=3; klager.push('Jeg er tørst! Sett opp en brusautomat');}
  if(s.klovn) p+=Math.min(6,s.klovn*3);
  if(folk>kapasitet(list)){p-=15; klager.push('Det er altfor trangt her');}
  p+=Math.min(10,pynt.length*2);
  if(butikker.length>2&&!benker){p-=5; klager.push('Jeg savner en benk å sitte på');}
  const sol=Object.keys(s.sol||{}).length;
  if(sol){p-=Math.min(30,sol*3); if(sol>2) klager.unshift('Det er skittent her! Ansett renhold');}
  p+=4*((s.ute||{}).lek||0)+3*((s.ute||{}).tivoli||0)+3*((s.ute||{}).bad||0);
  if(s.nisse) p+=6;
  if(list.some(u=>u.id==='info')){p+=5; avstand*=.7;}   // folk finner fram
  if(avstand>14){p-=Math.min(20,(avstand-14)*2); klager.push('Det var langt å gå');}
  const odelagt=s.hus.filter(u=>u.feil).length;
  if(odelagt){p-=Math.min(24,odelagt*8); klager.unshift('Noe er ødelagt! Vi trenger en vaktmester');}
  p+=besokt.reduce((a,u)=>a+(u.niv-1)*4,0);
  return {score:Math.max(1,Math.min(100,Math.round(p))),klager};
}
const OPPGR={wc:[4000,12000],info:[4000,9000],stell:[3500,8000],bonn:[4000,9000],benk:[900,2500]};
const kanOppgr = u => !!OPPGR[u.id]||(erButikk(u));
const oppgrPris = u => OPPGR[u.id]?OPPGR[u.id][u.niv-1]:Math.round(ITEM[u.id].pris*(u.niv===1?0.8:1.6));
const salg = u => Math.round(ITEM[u.id].inn*(1+0.5*(u.niv-1)));
const tomtPris = s => 8000*(1+(s.w-START_W)/2)**2;
const ETG={2:{pris:12000,lvl:2},3:{pris:35000,lvl:6},4:{pris:70000,lvl:9},5:{pris:120000,lvl:12}}, MAKS_ETG=5;
// personale: pris å ansette, lønn per minutt, høyeste antall
const STAB={renhold:{navn:'Renholdere',en:'renholder',ikon:'🧹',pris:1500,lonn:100,maks:8},
  robot:{navn:'Vaskeroboter',en:'vaskerobot',ikon:'🤖',pris:9000,lonn:25,maks:4,lvl:3,kjop:true},
  vaktm:{navn:'Vaktmestere',en:'vaktmester',ikon:'🔧',pris:2000,lonn:150,maks:3},
  vekter:{navn:'Vektere',en:'vekter',ikon:'👮',pris:2500,lonn:150,maks:3},
  nisse:{navn:'Julenisse',en:'julenisse',ikon:'🎅',pris:4000,lonn:100,maks:1,lvl:2},
  klovn:{navn:'Senterklovner',en:'senterklovn',ikon:'🤡',pris:3000,lonn:100,maks:2,lvl:2},
  tommer:{navn:'Søppeltømmere',en:'søppeltømmer',ikon:'🚛',pris:1800,lonn:100,maks:3},
  dyrepasser:{navn:'Dyrepassere',en:'dyrepasser',ikon:'🥅',pris:2500,lonn:120,maks:2,lvl:2},
  skadedyr:{navn:'Skadedyrbekjempere',en:'skadedyrbekjemper',ikon:'🪤',pris:2500,lonn:120,maks:2,lvl:3}};
const ROBOT_PRIS=[8000,20000,45000]; // nivå 4 støvsuger alt den passerer
const UHELL_NIVAA=2, REPARER_PRIS=600, MAKS_FEIL=3;
const kanRyke = u => !u.apner&&!['pynt'].includes(ITEM[u.id].cat)&&u.id!=='trapp'&&!BARE_NED.includes(u.id);
const ANSETT_PRIS=1500, LONN_MIN=100, MAKS_RENHOLD=5, MAKS_SOL=40;
if(typeof module!=='undefined') module.exports={newState,oppdater,standard,kanPlassere,nett,dor,vei,vurder,nivaa,kravFor,husAt,aapne,key,inngang,virker};
