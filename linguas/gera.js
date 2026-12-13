// Gera linguas/xx.js a partir de textos.js, frases.txt (textos fixos) e modelos.txt (frases com números e equipas).
// Uso: node linguas/gera.js   Avisa se faltar alguma tradução.
const fs=require('fs'),R=__dirname,s=fs.readFileSync(R+'/../textos.js','utf8');
const L=['de','it','nl','pl','ro','tr','ru','zh','ar'];
const X={
 de:{r:'#.',c:['Siege','Remis','Niederlagen'],u:' (n. V.)'},it:{r:'#ª',c:['vittorie','pareggi','sconfitte'],u:' (d.t.s.)'},
 nl:{r:'#e',c:['zeges','gelijk','nederlagen'],u:' (n.v.)'},pl:{r:'#.',c:['wygrane','remisy','porażki'],u:' (po dogrywce)'},
 ro:{r:'a #-a',c:['victorii','egaluri','înfrângeri'],u:' (după prelungiri)'},tr:{r:'#.',c:['galibiyet','beraberlik','yenilgi'],u:' (uzatmada)'},
 ru:{r:'#',c:['победы','ничьи','поражения'],u:' (в доп. время)'},zh:{r:'#',c:['胜','平','负'],u:'（加时）',p:'。'},
 ar:{r:'رقم #',c:['فوز','تعادل','خسارة'],u:' (بعد الوقت الإضافي)'}};
const NOME=`Serie A italiana¦Serie A¦Serie A¦Serie A¦Serie A¦Serie A¦Serie A¦Serie A¦意甲¦الدوري الإيطالي
Liga dos Campeões¦Champions League¦Champions League¦Champions League¦Liga Mistrzów¦Liga Campionilor¦Şampiyonlar Ligi¦Лига чемпионов¦欧冠¦دوري أبطال أوروبا
Bayern Munique¦Bayern München¦Bayern Monaco¦Bayern München¦Bayern Monachium¦Bayern München¦Bayern Münih¦Бавария¦拜仁慕尼黑¦بايرن ميونخ
Colónia¦Köln¦Colonia¦Köln¦Köln¦Köln¦Köln¦Кёльн¦科隆¦كولن
Internacional¦International¦Internazionale¦Internationaal¦Międzynarodowe¦Internațional¦Uluslararası¦Международные¦国际¦دولي
Inglaterra¦England¦Inghilterra¦Engeland¦Anglia¦Anglia¦İngiltere¦Англия¦英格兰¦إنجلترا
Escócia¦Schottland¦Scozia¦Schotland¦Szkocja¦Scoția¦İskoçya¦Шотландия¦苏格兰¦اسكتلندا
País de Gales¦Wales¦Galles¦Wales¦Walia¦Țara Galilor¦Galler¦Уэльс¦威尔士¦ويلز
Irlanda do Norte¦Nordirland¦Irlanda del Nord¦Noord-Ierland¦Irlandia Północna¦Irlanda de Nord¦Kuzey İrlanda¦Северная Ирландия¦北爱尔兰¦أيرلندا الشمالية
Turquia¦Türkei¦Turchia¦Turkije¦Turcja¦Turcia¦Türkiye¦Турция¦土耳其¦تركيا
Mianmar (Birmânia)¦Myanmar¦Myanmar¦Myanmar¦Mjanma¦Myanmar¦Myanmar¦Мьянма¦缅甸¦ميانمار
Côte d’Ivoire (Costa do Marfim)¦Elfenbeinküste¦Costa d'Avorio¦Ivoorkust¦Wybrzeże Kości Słoniowej¦Coasta de Fildeș¦Fildişi Sahili¦Кот-д’Ивуар¦科特迪瓦¦ساحل العاج
Congo-Brazzaville¦Kongo¦Congo¦Congo¦Kongo¦Congo¦Kongo¦Конго¦刚果（布）¦الكونغو
Congo-Kinshasa¦DR Kongo¦RD Congo¦DR Congo¦DR Konga¦RD Congo¦KDC¦ДР Конго¦刚果（金）¦الكونغو الديمقراطية`.split('\n').map(l=>l.split('¦'));
const bl=n=>s.split('var '+n+'=`')[1].split('`')[0].trim().split('\n').map(l=>l.split('¦'));
const FX=bl('FIXOS'),MD=bl('MODELOS'),NM=bl('NOMES');
let mau=0;const av=m=>{mau++;console.log('FALTA',m)};
const F=new Map(fs.readFileSync(R+'/frases.txt','utf8').trim().split('\n').map(l=>l.split('¦')).map(c=>{if(c.length!==10)av('colunas '+c[0]);return[c[0],c.slice(1)]}));
const grupos=[[],[]];let g=-1,q=null;
for(const l of fs.readFileSync(R+'/modelos.txt','utf8').split('\n')){if(l[0]==='#')g++;else if(l[0]==='=')q=l.slice(1);else if(l.trim()){const c=l.split('¦');if(c.length!==9)av('colunas '+q);grupos[g].push([q,c])}}
const fixo=c=>F.get(c[0])||(grupos[0].find(([a])=>a.split('|').some(x=>c[0].startsWith(x)))||[])[1]||(av('frase: '+c[0]),null);
const mod=c=>(grupos[1].find(([a])=>new RegExp(a).test(c[3]))||[])[1]||(av('modelo: '+c[3]),null);
const marcas=t=>[...t.matchAll(/\{(\w\d?)/g)].map(m=>m[1]);
const fx=FX.map(c=>/^Football data provided/.test(c[0])?[c[0],Array(9).fill(c[0])]:[c[0],fixo(c)]),md=MD.map(c=>{const t=mod(c);if(t){const h=new Set(marcas(c[0]));t.forEach((x,i)=>marcas(x).forEach(m=>{if(!h.has(m))av('marca {'+m+'} '+L[i]+': '+c[3])}))}return[c[0],t]});
// Três modelos podem trocar o sentido do número: avisa quando a ordem das equipas muda e a do resultado não.
if(mau){console.log(mau+' problemas');process.exitCode=1}
const motor=s.slice(s.indexOf('var parte='));
L.forEach((l,i)=>{const j=t=>'`'+t.map(([a,b])=>a+'¦'+(b?b[i]:a)).join('\n')+'`';
 const nm=NM.map(c=>[c[0],Array(9).fill(c[3])]).filter(c=>!NOME.some(x=>x[0]===c[0])).concat(NOME.map(c=>[c[0],c.slice(1)]));
 fs.writeFileSync(R+'/'+l+'.js','// Gerado por linguas/gera.js: não editar à mão.\n(function(){\nvar G="'+l+'",I=1,X='+JSON.stringify(X[l])+';window.LOCAL="'+(l==='zh'?'zh-Hans':l)+'";\nvar FIXOS='+j(fx)+';\nvar MODELOS='+j(md)+';\nvar NOMES='+j(nm)+';\n'+motor)});
