'use strict';
// Rene spillregler (ingen tegning, ingen nett)
const START_W=10, START_H=12, GANG_PRIS=100;
function newState(){
  const g={}; for(let y=START_H-4;y<START_H;y++) g['0,5,'+y]=1;
  return {v:1,navn:'',senter:'',kode:'',minkode:'',penger:20000,poeng:0,score:70,w:START_W,h:START_H,etg:1,gang:g,hus:[],sol:{},renhold:0,robot:0,nisse:0,ute:{},vaktm:0,vekter:0,t:0};
}
const inngang = s => [5, s.h-1];
const key=(x,y,f=0)=>f+','+x+','+y;
const nivaa = p => { let l=1; while(p>=kravFor(l+1)) l++; return l; };
const kravFor = l => 25*(l-1)*l;                 // 0, 50, 150, 300, 500 …
const dims = (it,r) => r ? [it.h,it.b] : [it.b,it.h];
const erVei = id => ITEM[id].cat==='vei';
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
const TID={trapp:8,rulletrapp:3,heis:5};   // hvor «langt» det er å bytte etasje
// Gangruter som kan nås fra inngangen: avstand, forrige rute og hvilken trapp/heis som brukes
function nett(s){
  const [ix,iy]=inngang(s), start=key(ix,iy), dist={}, fra={}, lenke={}, hopp={};
  if(!s.gang[start]) return {dist,fra,lenke};
  for(const u of s.hus) if(erVei(u.id)&&!(u.feil&&u.id==='heis')){
    const tid=u.feil?12:TID[u.id];   // stoppet rulletrapp må gås
    const f=u.f||0, ned=inntil(s,u,f), opp=inntil(s,u,f+1);
    for(const a of ned) for(const b of opp) for(const [p,q] of [[a,b],[b,a]]){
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
  return {dist,fra,lenke};
}
// Nærmeste nåbare gangrute inntil et bygg, ellers null (= ingen vei dit)
function dor(s,n,u){
  let best=null;
  for(const k of inntil(s,u,u.f||0)) if(n.dist[k]!==undefined&&(best===null||n.dist[k]<n.dist[best])) best=k;
  return best;
}
// trapp/heis virker når den er nåbar nede og har gang inntil seg oppe
const virker=(s,n,u)=>inntil(s,u,u.f||0).some(k=>n.dist[k]!==undefined)&&inntil(s,u,(u.f||0)+1).length>0;
function vei(n,mal){const p=[mal]; while(n.fra[p[0]]) p.unshift(n.fra[p[0]]); return p.map(k=>{const [f,x,y]=k.split(',').map(Number); return [x,y,f];});}
const aapne = (s,n) => s.hus.filter(u=>!['pynt','vei'].includes(ITEM[u.id].cat)&&!u.feil&&dor(s,n,u)!==null);
const kapasitet = list => list.filter(erButikk).reduce((a,u)=>a+3+u.niv,0);
// Fornøydhet for én kunde. Returnerer score og klager.
function vurder(s,list,besokt,avstand,folk){
  const butikker=list.filter(erButikk), wc=list.filter(u=>u.id==='wc').length;
  const pynt=s.hus.filter(u=>ITEM[u.id].cat==='pynt'), benker=pynt.filter(u=>u.id==='benk').length;
  const cats=new Set(butikker.map(u=>ITEM[u.id].cat));
  const behov=Math.min(6,1+Math.floor(nivaa(s.poeng)/2));   // kravene øker med nivået
  const klager=[]; let p=60;
  p+=Math.min(cats.size,behov)/behov*25;
  if(cats.size<behov) klager.push('Jeg savner flere typer butikker');
  const wcBehov=Math.max(1,Math.ceil(butikker.length/5));
  if(wc<wcBehov){p-=wc?12:30; klager.push(wc?'Det er kø på toalettet':'Det finnes ikke toalett!');} else p+=8;
  if(folk>kapasitet(list)){p-=15; klager.push('Det er altfor trangt her');}
  p+=Math.min(10,pynt.length*2);
  if(butikker.length>2&&!benker){p-=5; klager.push('Jeg savner en benk å sitte på');}
  const sol=Object.keys(s.sol||{}).length;
  if(sol){p-=Math.min(30,sol*3); if(sol>2) klager.unshift('Det er skittent her! Ansett renhold');}
  if((s.ute||{}).lek) p+=4;
  if(s.nisse) p+=6;
  if(list.some(u=>u.id==='info')){p+=5; avstand*=.7;}   // folk finner fram
  if(avstand>14){p-=Math.min(20,(avstand-14)*2); klager.push('Det var langt å gå');}
  const odelagt=s.hus.filter(u=>u.feil).length;
  if(odelagt){p-=Math.min(24,odelagt*8); klager.unshift('Noe er ødelagt! Vi trenger en vaktmester');}
  p+=besokt.reduce((a,u)=>a+(u.niv-1)*4,0);
  return {score:Math.max(1,Math.min(100,Math.round(p))),klager};
}
const oppgrPris = u => Math.round(ITEM[u.id].pris*(u.niv===1?0.8:1.6));
const salg = u => Math.round(ITEM[u.id].inn*(1+0.5*(u.niv-1)));
const tomtPris = s => 8000*(1+(s.w-START_W)/2)**2;
const ETG={2:{pris:12000,lvl:2},3:{pris:35000,lvl:6}}, MAKS_ETG=3;
// personale: pris å ansette, lønn per minutt, høyeste antall
const STAB={renhold:{navn:'Renholdere',en:'renholder',ikon:'🧹',pris:1500,lonn:100,maks:8},
  robot:{navn:'Vaskeroboter',en:'vaskerobot',ikon:'🤖',pris:9000,lonn:25,maks:4,lvl:3,kjop:true},
  vaktm:{navn:'Vaktmestere',en:'vaktmester',ikon:'🔧',pris:2000,lonn:150,maks:3},
  vekter:{navn:'Vektere',en:'vekter',ikon:'👮',pris:2500,lonn:150,maks:3},
  nisse:{navn:'Julenisse',en:'julenisse',ikon:'🎅',pris:4000,lonn:100,maks:1,lvl:2}};
const UHELL_NIVAA=2, REPARER_PRIS=600, MAKS_FEIL=3;
const kanRyke = u => !['pynt'].includes(ITEM[u.id].cat)&&u.id!=='trapp';
const ANSETT_PRIS=1500, LONN_MIN=100, MAKS_RENHOLD=5, MAKS_SOL=40;
if(typeof module!=='undefined') module.exports={newState,kanPlassere,nett,dor,vei,vurder,nivaa,kravFor,husAt,aapne,key,inngang,virker};
