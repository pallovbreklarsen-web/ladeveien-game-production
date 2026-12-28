'use strict';
// Butikker: b,h = ruter; pris i kr; lvl = nivå som låser opp; inn = salg per kunde
const CATS = {mat:'Mat', klar:'Klær', blom:'Blomster', kafe:'Spisesteder', kiosk:'Kiosk', sport:'Sport', dyr:'Dyr', hjem:'Møbler og senger', wc:'Fasiliteter', pynt:'Pynt og trivsel'};
const ITEMS = [
 ['wc','Toalett','wc',2,1,1500,1,0,'#8aa4b8','🚻'],
 ['benk','Benk','pynt',1,1,400,1,0,'#a7682f','🪑'],
 ['blomst','Blomsterkasse','pynt',1,1,300,1,0,'#d6336c','🌷'],
 ['tre','Innetre','pynt',1,1,800,2,0,'#2f7d3a','🌳'],
 ['ballong','Ballongstativ','pynt',1,1,900,2,0,'#8b7bf0','🎈'],
 ['fontene','Fontene','pynt',2,2,7000,4,0,'#3a9bd5','⛲'],
 ['narvesen','Narvesen','kiosk',2,1,2000,1,60,'#d62b2b','🌭'],
 ['rema','Rema 1000','mat',3,2,6000,1,180,'#1d3f94','🛒'],
 ['cubus','Cubus','klar',2,2,4500,1,170,'#333f4f','👕'],
 ['espresso','Espresso House','kafe',2,2,5000,2,110,'#6b3b24','☕'],
 ['blomster','Mester Grønn','blom',2,2,5000,2,150,'#1f6b3a','💐'],
 ['musti','Musti','dyr',2,2,5500,2,160,'#e0701b','🐶'],
 ['hm','H&M','klar',3,2,9000,3,260,'#c8102e','👗'],
 ['mcd','McDonald\'s','kafe',3,2,12000,3,220,'#b5121b','🍔'],
 ['kiwi','Kiwi','mat',3,2,9000,4,220,'#5a9e1f','🥝'],
 ['xxl','XXL','sport',3,3,18000,4,420,'#1a1a1a','⚽'],
 ['kid','Kid Interiør','hjem',3,2,14000,5,330,'#7a2e5d','🛏️'],
 ['dressmann','Dressmann','klar',2,2,11000,5,300,'#14233c','👔'],
 ['peppes','Peppes Pizza','kafe',3,2,16000,6,330,'#c0392b','🍕'],
 ['gsport','G-Sport','sport',3,2,17000,6,360,'#0057b8','🎿'],
 ['jysk','Jysk','hjem',3,3,24000,7,500,'#00407a','🛋️'],
 ['deli','Deli de Luca','kiosk',2,1,9000,7,110,'#2f5d50','🥐'],
 ['zoo','Buddy Dyrebutikk','dyr',3,2,19000,8,340,'#2b8c7e','🐠'],
 ['meny','Meny','mat',4,3,32000,8,520,'#9b1b30','🍎'],
 ['zara','Zara','klar',3,3,34000,9,620,'#222222','🧥'],
 ['bk','Burger King','kafe',3,2,24000,9,380,'#8a4b14','🍟'],
 ['skeidar','Skeidar','hjem',4,3,45000,10,800,'#5b4a3a','🪑'],
 ['ikea','IKEA','hjem',5,4,90000,12,1500,'#0058a3','🔩']
].map(a=>({id:a[0],navn:a[1],cat:a[2],b:a[3],h:a[4],pris:a[5],lvl:a[6],inn:a[7],farge:a[8],ikon:a[9]}));
const ITEM = Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const erButikk = u => !['wc','pynt'].includes(ITEM[u.id].cat);
