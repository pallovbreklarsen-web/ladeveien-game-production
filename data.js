'use strict';
// Butikker: b,h = ruter; pris i kr; lvl = nivå som låser opp; inn = salg per kunde
const CATS = {popup:'Pop-up · 5 dager', mat:'Mat', klar:'Klær', blom:'Blomster', kafe:'Spisesteder', kiosk:'Kiosk', tech:'Elektronikk', leker:'Leker', pleie:'Skjønnhet og smykker', sport:'Sport', dyr:'Dyr', hjem:'Møbler og senger', nisje:'Nisjebutikker', moro:'Underholdning', wc:'Fasiliteter', helse:'Helse', ute:'Utendørs', vei:'Trapper og heis', auto:'Automater', pynt:'Pynt og trivsel'};
const ITEMS = [
 ['wc','Toalett','wc',2,1,1500,1,0,'#8aa4b8','🚻'],
 ['trapp','Trapp','vei',1,2,1000,2,0,'#a7682f','🪜'],
 ['rulletrapp','Rulletrapp','vei',1,3,8000,4,0,'#4a5568','↗️'],
 ['heis','Heis','vei',1,1,15000,6,0,'#2a9d8f','🛗'],
 ['stang','Brannstang ned','vei',1,1,6000,3,0,'#c92a2a','🚒'],
 ['sklie','Sklie ned','vei',1,3,12000,4,0,'#7048e8','🛝'],
 ['info','Infostand','wc',2,1,2500,2,0,'#2563eb','ℹ️'],
 ['stell','Stellerom','wc',2,1,3000,2,0,'#d9739f','🍼'],
 ['bonn','Bønnerom','wc',2,2,4000,3,0,'#5b7fa6','🕊️'],
 ['fysio','Fysioterapeut','helse',3,2,18000,4,360,'#2563eb','🏃'],
 ['lege','Legekontor','helse',3,2,22000,4,420,'#0f766e','🩺'],
 ['tann','Tannlege','helse',3,2,26000,5,480,'#0891b2','🦷'],
 ['brus','Brusautomat','auto',1,1,1800,1,25,'#d62828','🥤'],
 ['snacks','Snacksautomat','auto',1,1,2500,2,35,'#e8871e','🍫'],
 ['kaffeaut','Kaffeautomat','auto',1,1,3500,3,45,'#6b3b24','☕'],
 ['isaut','Ismaskin','auto',1,1,5000,4,60,'#2a9fd0','🍦'],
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
 ['seven','7-Eleven','kiosk',2,1,3500,2,75,'#0b7a4b','🥤'],
 ['subway','Subway','kafe',2,2,7000,2,140,'#00693c','🥖'],
 ['bodyshop','The Body Shop','pleie',2,2,7500,3,180,'#0f5c3f','🧴'],
 ['starbucks','Starbucks','kafe',2,2,9500,3,180,'#00704a','☕'],
 ['lego','LEGO Store','leker',3,2,13000,3,290,'#d01012','🧱'],
 ['dunkin','Dunkin\'','kafe',2,2,10500,4,190,'#e5631c','🍩'],
 ['pandora','Pandora','pleie',2,2,12000,4,260,'#5a4a63','💍'],
 ['lidl','Lidl','mat',3,2,11000,5,260,'#0050aa','🛒'],
 ['nike','Nike','sport',3,2,16000,5,380,'#111111','👟'],
 ['levis','Levi\'s','klar',2,2,12500,5,310,'#a6192e','👖'],
 ['kfc','KFC','kafe',3,2,18000,6,350,'#a3001b','🍗'],
 ['adidas','Adidas','sport',3,2,19000,6,400,'#1c2b4a','👟'],
 ['dominos','Domino\'s','kafe',3,2,20000,7,360,'#006491','🍕'],
 ['sephora','Sephora','pleie',3,2,26000,7,480,'#1a1a1a','💄'],
 ['samsung','Samsung','tech',3,2,30000,8,560,'#1428a0','📱'],
 ['mango','Mango','klar',3,2,27000,8,500,'#3b3029','👚'],
 ['uniqlo','Uniqlo','klar',3,3,38000,10,700,'#c4001a','🧶'],
 ['decathlon','Decathlon','sport',4,3,48000,11,850,'#0a6ebd','🏕️'],
 ['apple','Apple Store','tech',4,3,65000,11,1100,'#55565a','💻'],
 ['gucci','Gucci','klar',3,3,75000,13,1250,'#0b4b37','👜'],
 ['nyx','NYX','pleie',2,2,9000,3,210,'#111111','💄'],
 ['lush','Lush','pleie',2,2,11500,4,250,'#2b2b2b','🧼'],
 ['kicks','KICKS','pleie',3,2,15000,5,330,'#d6006d','💋'],
 ['rituals','Rituals','pleie',2,2,17000,6,350,'#7a1f2b','🕯️'],
 ['mac','MAC Cosmetics','pleie',3,2,24000,7,460,'#000000','💄'],
 ['douglas','Douglas','pleie',3,2,28000,8,520,'#00736b','🌸'],
 ['tilbury','Charlotte Tilbury','pleie',3,2,42000,10,760,'#5c1a2e','✨'],
 ['primark','Primark','klar',4,3,28000,6,540,'#0094d4','🛍️'],
 ['gap','GAP','klar',3,2,16000,5,360,'#0a2240','👕'],
 ['riverisland','River Island','klar',3,2,21000,6,420,'#2d2d2d','👗'],
 ['topshop','Topshop','klar',3,2,23000,7,450,'#1d1d1d','👚'],
 ['hollister','Hollister','klar',3,2,26000,8,500,'#1f3a5f','🏄'],
 ['urban','Urban Outfitters','klar',3,3,33000,9,610,'#4a5d23','🧢'],
 ['abercrombie','Abercrombie & Fitch','klar',3,3,39000,10,720,'#14213d','🦌'],
 ['tommy','Tommy Hilfiger','klar',3,2,36000,10,660,'#00174f','⛵'],
 ['calvin','Calvin Klein','klar',3,2,40000,11,720,'#2f2f2f','👖'],
 ['ralph','Ralph Lauren','klar',3,3,52000,11,900,'#041e42','🏇'],
 ['tedbaker','Ted Baker','klar',3,2,46000,12,800,'#7a3b5e','🎀'],
 ['kors','Michael Kors','klar',3,2,55000,12,950,'#6b4f2a','👜'],
 ['burberry','Burberry','klar',3,3,80000,14,1350,'#8c6a43','🧥'],
 ['massimo','Massimo Dutti','klar',3,2,32000,7,600,'#3d342c','🧥'],
 ['gutta','Gutta på Haugen','nisje',3,2,9500,2,240,'#2f5d3a','🧀'],
 ['foto','Fotobutikken','nisje',2,2,14000,3,330,'#1f2d3d','📷'],
 ['vinkjeller','Vinkjelleren til Anders','nisje',3,2,28000,4,620,'#4a0e1c','🍷'],
 ['spillhall','Spillhall','moro',3,2,16000,4,320,'#6741d9','🕹️'],
 ['karaoke','Karaokebar','moro',3,2,22000,5,390,'#c2255c','🎤'],
 ['bowling','Bowlinghall','moro',4,3,32000,6,520,'#1864ab','🎳'],
 ['kino','Kino','moro',4,3,38000,8,700,'#a51111','🎬'],
 ['casino','Casino','moro',4,3,70000,11,1150,'#0b6b3a','🎰'],
 ['sokk','Den Ene Sokken','nisje',2,2,5000,1,130,'#7048a8','🧦'],
 ['and','Bare Badeender','nisje',2,2,6500,2,170,'#d99a00','🦆'],
 ['pickle','Sylteagurkbaren','nisje',2,2,7500,2,190,'#3b7a2a','🥒'],
 ['kaktus','Kaktusklinikken','nisje',2,2,8500,3,220,'#1f7a5a','🌵'],
 ['paraply','Paraplysykehuset','nisje',2,2,10000,3,250,'#2456a6','☂️'],
 ['knapp','Knappeloftet','nisje',2,2,11000,4,270,'#8a3f6b','🔘'],
 ['brunost','Kun Brunost','nisje',2,2,12500,4,310,'#8a5220','🧇'],
 ['regn','Lukten av Regn','nisje',2,2,14000,5,340,'#3f6f8f','🌧️'],
 ['stein','Kun Runde Steiner','nisje',2,2,15500,6,370,'#5f6670','🪨'],
 ['magnet','Magnetmuseet','nisje',2,2,17000,7,400,'#b0302a','🧲'],
 ['julian','Julians Vannmeloner','nisje',2,2,9000,2,240,'#2f9e44','🍉'],
 ['bamser','Josefines bamser','nisje',2,2,8000,2,220,'#b9774b','🧸'],
 ['bedazzle','Sofias Bedazzling Megastore','nisje',3,2,14000,3,340,'#d6336c','💎'],
 ['slim','Slimfabrikken','popup',2,2,6000,2,520,'#37b24d','🧪'],
 ['sukkerlab','Sukkerspinnlab','popup',2,2,7500,3,620,'#e64980','🍭'],
 ['loppis','Retrospill-loppis','popup',2,2,9000,4,720,'#5f3dc4','👾'],
 ['sneaker','Sneakerdroppet','popup',2,2,12000,5,900,'#212529','👟'],
 ['selfie','Selfiestudio 3000','popup',2,2,15000,7,1100,'#f76707','🤳'],
 ['ikea','IKEA','hjem',5,4,90000,12,1500,'#0058a3','🔩']
].map(a=>({id:a[0],navn:a[1],cat:a[2],b:a[3],h:a[4],pris:a[5],lvl:a[6],inn:a[7],farge:a[8],ikon:a[9]}));
// det som bygges utenfor senteret (fast plass, ett av hver)
const UTE={buss:{navn:'Bussholdeplass',ikon:'🚌',pris:8000,lvl:2,tekst:'25 % flere kunder'},
  lek:{navn:'Lekeplass',ikon:'🛝',pris:6000,lvl:2,tekst:'Gladere kunder',
    niva:[{pris:12000,lvl:4,tekst:'Klatretårn og sandkasse'},{pris:25000,lvl:6,tekst:'Karusell og trampoline'}]},
  tog:{navn:'Togstasjon',ikon:'🚆',pris:40000,lvl:5,tekst:'40 % flere kunder'},
  tivoli:{navn:'Fornøyelsespark',ikon:'🎡',pris:30000,lvl:5,tekst:'Karusell og boder · flere kunder',
    niva:[{pris:55000,lvl:7,tekst:'Pariserhjul'},{pris:90000,lvl:10,tekst:'Berg-og-dal-bane'}]},
  bad:{navn:'Badeland',ikon:'🏊',pris:35000,lvl:5,tekst:'Basseng og sklie · flere kunder',
    niva:[{pris:60000,lvl:8,tekst:'Høyere og svingete sklie'},{pris:95000,lvl:11,tekst:'Monstertårn med tre sklier'}]}};
// pop-up-butikkene står i fem spilldager og pakker så sammen
const POPUP_DAGER=5;
// årstidene går på rundgang, tre spilldager hver
const SESONG_DAGER=3;
const SESONGER=[
  {id:'jul',navn:'Jul',ikon:'🎄',flere:1.3,bonus:.4,cats:['leker','klar','pleie','nisje'],tekst:'Julegavehandel: 30 % flere kunder og bedre salg i leker, klær, skjønnhet og nisje.',gress:'#dfe9f0',dryss:'sno',pynt:['🎄','⛄','🎁'],lys:['#e03131','#2f9e44','#ffd43b']},
  {id:'vinter',navn:'Vinter',ikon:'❄️',flere:1,bonus:.3,cats:['sport','kafe'],tekst:'Kaldt ute: sport og spisesteder selger mer.',gress:'#e6eef6',dryss:'sno',pynt:['⛄','🎿'],lys:['#a5d8ff','#ffffff','#74c0fc']},
  {id:'paske',navn:'Påske',ikon:'🐣',flere:1.15,bonus:.4,cats:['mat','kiosk','nisje'],tekst:'Påskehandel: mat, kiosk og nisje selger mer.',gress:'#9ccc65',dryss:null,pynt:['🐣','🥚','🐰'],lys:['#ffd43b','#fff3bf','#b197fc']},
  {id:'vaar',navn:'Vår',ikon:'🌸',flere:1.1,bonus:.5,cats:['blom','hjem','klar'],tekst:'Vårfornyelse: blomster, møbler og klær selger mer.',gress:'#7ec862',dryss:'blad',farge:['#ffc9de','#fff0f6'],pynt:['🌷','🌸','🌼'],lys:['#ffc9de','#b2f2bb','#fff3bf']},
  {id:'mai',navn:'17. mai',ikon:'🇳🇴',flere:1.35,bonus:.4,cats:['mat','kafe','kiosk'],tekst:'Gratulerer med dagen! Folk vil ha is og pølser.',gress:'#74b85c',dryss:'konfetti',farge:['#e03131','#ffffff','#1c4fb0'],pynt:['🇳🇴','🎈','🌭'],lys:['#e03131','#ffffff','#1c4fb0']},
  {id:'sommer',navn:'Sommer',ikon:'☀️',flere:1.1,bonus:.6,cats:['kiosk','auto','sport'],tekst:'Varmt! Is, drikke og sportsutstyr går unna.',gress:'#8fbe4f',dryss:null,pynt:['⛱️','🌻','🍦'],lys:['#ffd43b','#ff922b','#66d9e8']},
  {id:'halloween',navn:'Halloween',ikon:'🎃',flere:1.2,bonus:.5,cats:['leker','kiosk','moro'],tekst:'Skumle dager: leker, godteri og underholdning selger mer.',gress:'#8a7a4a',dryss:'blad',farge:['#e8590c','#d9480f','#862e9c'],pynt:['🎃','👻','🕸️'],lys:['#ff922b','#9c36b5','#ff922b']},
  {id:'black',navn:'Black Friday',ikon:'🏷️',flere:1.7,bonus:-.15,cats:null,tekst:'Salg! 70 % flere kunder, men litt lavere pris på alt. Pass på renholdet.',gress:'#5f7f52',dryss:'konfetti',farge:['#111111','#ffd43b','#e03131'],pynt:['🏷️','🛍️','📢'],lys:['#111111','#ffd43b','#111111']}];
// bensinstasjon og lading gir flere kunder og litt penger hver time senteret er åpent
UTE.bensin={navn:'Bensinstasjon',ikon:'⛽',pris:28000,lvl:4,tekst:'Flere kunder · 150 kr i timen',
  niva:[{pris:45000,lvl:7,tekst:'Fire pumper til og større kiosk'},{pris:70000,lvl:9,tekst:'Stor stasjon med seks pumper'}]};
UTE.lading={navn:'Tesla-lading',ikon:'⚡',pris:32000,lvl:5,tekst:'4 ladere · 120 kr i timen',
  niva:[{pris:50000,lvl:7,tekst:'8 ladere'},{pris:75000,lvl:10,tekst:'Soltak og ladelounge'}]};
UTE.taxi={navn:'Taxiholdeplass',ikon:'🚕',pris:14000,lvl:3,tekst:'3 taxier i kø · flere kunder',
  niva:[{pris:24000,lvl:5,tekst:'5 taxier og venteskur'},{pris:40000,lvl:8,tekst:'7 taxier'}]};
const UTE_TIME={bensin:150,lading:120,taxi:60};
// kjendisene kommer på rundgang i denne rekkefølgen
const STJERNER=['Michael Jackson','Haaland','Elvis','Taylor Swift','Freddie Mercury','Messi','Billie Eilish','Elton John','Einstein','Marilyn Monroe'];
// tatt ut av menyen. Definisjonene beholdes, så butikker som alt er bygget ikke ødelegger lagrede spill
const UTGATT=['and','pickle','kaktus','paraply','knapp','brunost','regn','stein','magnet'];
const ITEM = Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const erButikk = u => !['wc','pynt','vei','auto'].includes(ITEM[u.id].cat);
// det som ligger under «Butikk» i menyen (butikker og spisesteder), resten er fasiliteter
const BUTIKKCAT=['popup','nisje','moro','mat','klar','blom','kafe','kiosk','tech','leker','pleie','sport','dyr','hjem'];
// døgnet: åpent 10–22, kundene kommer fra 09, natten går fortere
const APNER=10, STENGER=22, TIME_SEK=20, NATT_SEK=8, BYGGETID=72;
const PARK={plasser:14,vei:{pris:5000,lvl:2},etg:[{pris:15000,lvl:2},{pris:25000,lvl:4},{pris:40000,lvl:6}],
  system:[{navn:'Bom og ledig-skilt',pris:12000,lvl:3},{navn:'Helautomatisk parkering',pris:28000,lvl:6}],vask:[{navn:'Børstevask',pris:14000,lvl:4,inn:150},{navn:'Børsteløs vaskehall',pris:30000,lvl:7,inn:260},{navn:'Luksus håndvask og polering',pris:60000,lvl:10,inn:450}]};
// søppelanlegget bygges utenfor og oppgraderes i tre nivåer
const AVFALL={navn:['Søppeldunker','Søppelcontainer','Komprimator'],pris:[3000,9000,22000],lvl:[1,3,5],kap:[10,35,80,160]};
