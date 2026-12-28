'use strict';
// Rene spillregler (ingen tegning, ingen nett)
const START_W=10, START_H=12, GANG_PRIS=100;
function newState(){
  const g={}; for(let y=START_H-4;y<START_H;y++) g['0,5,'+y]=1;
  return {v:1,navn:'',senter:'',kode:'',minkode:'',penger:20000,poeng:0,score:70,w:START_W,h:START_H,gang:g,hus:[],sol:{},renhold:0,t:0};
}
const inngang = s => [5, s.h-1];
const key=(x,y,f=0)=>f+','+x+','+y;
const nivaa = p => { let l=1; while(p>=kravFor(l+1)) l++; return l; };
const kravFor = l => 25*(l-1)*l;                 // 0, 50, 150, 300, 500 …
const dims = (it,r) => r ? [it.h,it.b] : [it.b,it.h];
function husAt(s,x,y,f=0){
  return s.hus.find(u=>{const [b,h]=dims(ITEM[u.id],u.r); return (u.f||0)===f&&x>=u.x&&y>=u.y&&x<u.x+b&&y<u.y+h;});
}
const inne=(s,x,y)=>x>=0&&y>=0&&x<s.w&&y<s.h;
function kanPlassere(s,id,x,y,r){
  const [b,h]=dims(ITEM[id],r);
  const [ix,iy]=inngang(s), pynt=ITEM[id].cat==='pynt';
  for(let i=x;i<x+b;i++) for(let j=y;j<y+h;j++)
    if(!inne(s,i,j)||husAt(s,i,j)||(s.gang[key(i,j)]&&(!pynt||(i===ix&&j===iy)))) return false;
  return true;
}
// Gangruter som kan nås fra inngangen: avstand og forrige rute
function nett(s){
  const [ix,iy]=inngang(s), start=key(ix,iy), dist={}, fra={};
  if(!s.gang[start]) return {dist,fra};
  dist[start]=0; const q=[[ix,iy]];
  for(let n=0;n<q.length;n++){
    const [x,y]=q[n];
    for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
      const k=key(a,b);
      if(s.gang[k]&&dist[k]===undefined){dist[k]=dist[key(x,y)]+1; fra[k]=key(x,y); q.push([a,b]);}
    }
  }
  return {dist,fra};
}
// Nærmeste gangrute inntil et bygg, ellers null (= ingen vei dit)
function dor(s,n,u){
  const [b,h]=dims(ITEM[u.id],u.r); let best=null;
  const prov=(x,y)=>{const k=key(x,y); if(n.dist[k]!==undefined&&(best===null||n.dist[k]<n.dist[best])) best=k;};
  for(let i=0;i<b;i++){prov(u.x+i,u.y-1); prov(u.x+i,u.y+h);}
  for(let j=0;j<h;j++){prov(u.x-1,u.y+j); prov(u.x+b,u.y+j);}
  return best;
}
function vei(n,mal){const p=[mal]; while(n.fra[p[0]]) p.unshift(n.fra[p[0]]); return p.map(k=>k.split(',').slice(1).map(Number));}
const aapne = (s,n) => s.hus.filter(u=>ITEM[u.id].cat!=='pynt'&&dor(s,n,u)!==null);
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
  if(avstand>14){p-=Math.min(20,(avstand-14)*2); klager.push('Det var langt å gå');}
  if(folk>kapasitet(list)){p-=15; klager.push('Det er altfor trangt her');}
  p+=Math.min(10,pynt.length*2);
  if(butikker.length>2&&!benker){p-=5; klager.push('Jeg savner en benk å sitte på');}
  const sol=Object.keys(s.sol||{}).length;
  if(sol){p-=Math.min(30,sol*3); if(sol>2) klager.unshift('Det er skittent her! Ansett renhold');}
  p+=besokt.reduce((a,u)=>a+(u.niv-1)*4,0);
  return {score:Math.max(1,Math.min(100,Math.round(p))),klager};
}
const oppgrPris = u => Math.round(ITEM[u.id].pris*(u.niv===1?0.8:1.6));
const salg = u => Math.round(ITEM[u.id].inn*(1+0.5*(u.niv-1)));
const tomtPris = s => 8000*(1+(s.w-START_W)/2)**2;
const ANSETT_PRIS=1500, LONN_MIN=100, MAKS_RENHOLD=5, MAKS_SOL=40;
if(typeof module!=='undefined') module.exports={newState,kanPlassere,nett,dor,vei,vurder,nivaa,kravFor,husAt,aapne,key,inngang};
