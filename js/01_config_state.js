const ASSET_DIR='';
const GAME_VERSION='0.121';

let mapW=36,mapH=36;
const TILE_W = 64;
const TILE_H = 32;
const MONTH_TIME=30;
const GRANARY_LIMIT=1000;
const YARD_LIMIT=2000;

const HOMES=['house','manor','manorK','manorM'],MANOR_CAP={manorM:6,manor:8,manorK:10},MANOR_TAX={manorM:4,manor:6,manorK:8};
function isManor(b){return b==='manor'||b==='manorK'||b==='manorM';}
const MONTHS = ['Leden','Únor','Březen','Duben','Květen','Červen','Červenec','Srpen','Září','Říjen','Listopad','Prosinec'];

const TOOLS = [
 {id:'chandler',name:'Svíčkař',cost:30,workers:2,desc:'Z vosku od včelaře lije svíčky pro kostely, kaple, školy a skriptoria'},
 {id:'pasture',name:'Pastvina',cost:3,desc:'Ohrazená pastvina pro ovce do 2 polí od ovčína; víc pastvin = víc ovcí i vlny. Tažením'},
 {id:'pigyard',name:'Prasečí výběh',cost:3,desc:'Bahnitý výběh pro prasata do 2 polí od vepřína; víc výběhů = víc masa. Tažením'},
 {id:'hives',name:'Úly',cost:3,desc:'Včelí úly na políčkách sousedících se včelínem; víc úlů = víc medu a vosku. Tažením'},
 {id:'stoneroad',name:'Dlážděná cesta',cost:6,workers:0,desc:'Kamenná dlažba: lidé po ní chodí o polovinu rychleji a vozy s dřevem, kamenem, moukou, chlebem a nákupem jídla vozí o polovinu víc, když je dlážděná většina trasy. Lze položit na existující cestu'},
 {id:'castle',name:'Velký hrad',cost:120,workers:8,desc:'Monument 3 × 3 ve čtyřech fázích; obrana a prestiž města. Jen jeden ve městě.'},
 {id:'cathedral',name:'Katedrála',cost:150,workers:8,desc:'Monument 4 × 3 ve čtyřech fázích; víra, poutníci a krása okolí. Jen jedna ve městě.'},
 {id:'royalpalace',name:'Královský palác',cost:200,workers:10,desc:'Monument 4 × 4 ve čtyřech fázích; králova přízeň a věhlas. Jen jeden ve městě.'},
 {id:'barracks',name:'Kasárna',cost:90,workers:4,desc:'Cvičí vojáky ze zbraní od zbrojíře; vojáci berou měsíční žold a chrání město před nájezdy (2 × 2)'},
 {id:'armory',name:'Zbrojíř',cost:48,workers:3,desc:'Kuje zbraně pro kasárna; za dávku čtyř zbraní zaplatí město 8 zl.'},
 {id:'tower',name:'Strážní věž',cost:55,workers:0,desc:'Kamenná věž u hradby; dva vojáci z kasáren ji obsadí a zvýší obranu města'},
 {id:'medic',name:'Felčar',cost:30,workers:2,desc:'Felčar obchází nejbližší ulice a léčí domy, ve kterých se šíří nemoc'},
 {id:'fisher',name:'Rybář',cost:24,workers:2,desc:'Loví ryby z břehu a vozí je ke zpracování do udírny; musí stát u vody'},
 {id:'pigpen',name:'Vepřín',cost:40,workers:3,desc:'Vepřín 1 × 1: prasata krmená obilím z hospodářství. Postav kolem až do 2 polí prasečí výběhy; v lese žírují lépe'},
 {id:'fowler',name:'Ptáčník',cost:22,workers:2,desc:'Chytá ptáky do sítí poblíž lesa a zásobuje uzenářství'},
 {id:'workcamp',name:'Pracovní tábor',cost:55,workers:4,desc:'Dělníci odstraňují skály a snižují terén tam, kde to označíš tlačítkem Zbourat (2 × 2)'},
 {id:'guild',name:'Cech stavitelů',cost:70,workers:3,desc:'Cechovní stavitelé staví čtyřikrát rychleji než vesničané'},
 {id:'sheepfold',name:'Ovčín',cost:36,workers:3,desc:'Ovčín 1 × 1: ovce dávají vlnu pro tkalcovnu. Postav kolem až do 2 polí pastviny; krmivo vozí hospodářství'},
 {id:'dairy',name:'Mlékárna',cost:44,workers:3,desc:'Krávy a sýrárna; sýr jde na tržiště (2 × 2)'},
 {id:'dyer',name:'Barvírna',cost:52,workers:3,desc:'Barví sukno z tkalcovny mořenou z polí (2 × 2)'},
 {id:'stall',name:'Stánek',cost:14,workers:1,desc:'Jeden pult tržiště; vybereš, co prodává'},
 {id:'carpenter',name:'Truhlářství',cost:46,workers:3,desc:'Z trámů od dřevorubce dělá nábytek pro tržiště'},
 {id:'smithy',name:'Kovárna',cost:52,workers:3,desc:'Z kamene z lomu kuje nářadí pro tržiště'},
 {id:'orchard',name:'Sad',cost:24,workers:2,desc:'Ovoce pro tržiště a vyšší stupně bydlení'},
 {id:'bathhouse',name:'Lázně',cost:48,workers:3,desc:'Hygiena a zdraví; potřebují studnu do 6 polí'},
 {id:'scriptorium',name:'Skriptorium',cost:70,workers:3,desc:'Písaři a mniši; potřebují kostel nebo kapli do 8 polí'},
 {id:'brewery',name:'Pivovar',cost:55,workers:3,desc:'Vaří pivo z chmele, který přiváží hospodářství'},
 {id:'tavern',name:'Hospoda',cost:38,workers:2,desc:'Čepuje pivo, snižuje zločin a vydělává zlato'},
 {id:'apiary',name:'Včelín',cost:22,workers:2,desc:'Med pro tržiště a vosk pro svíčkaře. Potřebuje louky do 3 políček; úly se staví na sousední políčka'},
 {id:'infirmary',name:'Špitál',cost:52,workers:3,desc:'Lazebník obchází domácnosti; po návštěvě pomaleji ztrácejí pokrytí vodou a jídlem.'},
 {id:'school',name:'Farní škola',cost:58,workers:2,desc:'Učitel roznáší pokrytí vzděláním, které odemyká nejvyšší stupeň bydlení.'},
  { id: 'demolish', name: 'Zbourat', cost: 2, desc: 'Vyčistí pole' },
  {id:'claypit',name:'Hliniště',cost:18,workers:2,desc:'Těží jíl z nivy a mokré louky'},
  {id:'potter',name:'Hrnčíř',cost:32,workers:3,desc:'Z jílu vyrábí keramiku pro lepší domy'},
  {id:'weaver',name:'Tkalcovna',cost:38,workers:3,desc:'Z lnu vyrábí plátno pro vyšší stupně bydlení'},
  {id:'wharf',name:'Přístaviště',cost:50,desc:'Kupecké lodě zastavují na břehu u cesty'},
  {id:'hunt',name:'Lovecká chata',cost:26,workers:3,desc:'Loví poblíž lesů a zásobuje uzenářství'},
  {id:'smoke',name:'Uzenářství',cost:34,workers:3,desc:'Zvěřinu zpracuje na trvanlivější jídlo'},
  {id:'taxoffice',name:'Berní úřad',cost:65,workers:3,desc:'Výběrčí obcházejí domy a odvádějí daň do paláce'},
  {id:'manorK',name:'Rytířská tvrz',cost:190,workers:0,desc:'Nejvyšší stupeň panského bydlení: pevné sídlo válečné šlechty, chce ponocné, nářadí, pivo i šperky (2 × 2)'},
 {id:'manorM',name:'Kupecké sídlo',cost:100,workers:0,desc:'První stupeň panského bydlení: zámožní kupci, kterým stačí voda, jídlo, keramika a plátno (2 × 2)'},
 {id:'goldsmith',name:'Zlatník',cost:58,workers:2,desc:'Z městských grošů zhotovuje šperky pro tržiště a bohaté domy'},
 {id:'manor',name:'Panský dvorec',cost:140,desc:'Samostatné bydlení pro šlechtu; vyžaduje rozvinuté město'},
  {id:'garden',name:'Zahrada',cost:18,desc:'Zvyšuje atraktivitu v okolí'},
  {id:'statue',name:'Socha',cost:30,desc:'Zvyšuje atraktivitu v okolí'},
  {id:'palace',name:'Palác',cost:0,desc:'Jediné sídlo správy a městská pokladna'},
  {id:'yard',name:'Sklad',cost:16,desc:'Skladuje dřevo a kámen (po 250 ks od každého); další sklady jsou placené'},
  {id:'wood',name:'Dřevorubec',cost:12,workers:2,desc:'Těží u lesa'},
  {id:'quarry',name:'Kamenolom',cost:18,workers:3,desc:'Těží u skály'},
  {id:'wall',name:'Kamenná zeď',cost:6,desc:'Zabírá parcelu; přes cestu vznikne průjezdná brána. Obléhání zatím není.'},
  { id: 'road', name: 'Cesta', cost: 2, desc: 'Spojuje budovy' },

  { id: 'house', name: 'Dům', cost: 10, workers: 0, desc:'Bydlení (9 úrovní)' },
  { id: 'well', name: 'Studna', cost: 15, workers: 2, desc: 'Zásobuje domy do 4 polí kolem' },
  {id:'field',name:'Pole',cost:2,desc:'Pole s vybranou plodinou do 2 polí od hospodářství (bez limitu počtu). Tažením'},
  { id: 'farm', name: 'Hospodářství', cost: 30, workers: 5, desc: 'Hospodářství 1 × 1: kolem něj postav libovolně polí do vzdálenosti 2 políček; sklizeň rozváží podle plodin' },
  {id:'mill',name:'Mlýn',cost:32,workers:3,desc:'Mele obilí na mouku'},
  {id:'bakery',name:'Pekárna',cost:28,workers:3,desc:'Peče chléb z mouky'},
  { id: 'granary', name: 'Sýpka', cost: 40, workers: 4, desc: 'Skladuje obilí (400)' },
  { id: 'market', name: 'Tržiště', cost: 35, workers: 4, desc: 'Roznáší jídlo domům' },
  { id: 'watch', name: 'Strážnice', cost: 25, workers: 3, desc: 'Ponocný (proti požáru)' },
  {id:'court',name:'Rychta',cost:42,workers:3,desc:'Rychtářova hlídka potlačuje zločin'},
  {id:'church',name:'Kostel',cost:85,workers:5,desc:'Rozsáhlejší duchovní péče a patrocinium'},
  { id: 'chapel', name: 'Kaple', cost: 50, workers: 3, desc: 'Kněz (víra pro domy)' }
];

const HOUSE_LEVELS=[
 {name:'Polozemnice',maxPop:4,tax:1},{name:'Roubená chalupa',maxPop:6,tax:2},{name:'Sloupový dům',maxPop:8,tax:3},
 {name:'Dům na podezdívce',maxPop:10,tax:4},{name:'Hrázděný dům',maxPop:13,tax:5},{name:'Patrový hrázděný dům',maxPop:16,tax:6},
 {name:'Síňový kupecký dům',maxPop:19,tax:8},{name:'Kamenný měšťanský dům',maxPop:23,tax:10},{name:'Patricijský dům',maxPop:28,tax:13}
];
const stages=[
 [['Voda ze studny',t=>t.water>10]],
 [['Chléb z tržiště',t=>t.food>10]],
 [['Duchovní péče z kaple',t=>t.faith>10]],
 [['Dohled ponocného',t=>t.fireRisk<45&&t.watchCover>0]],
 [['Pravidelné zásobování chlebem',t=>t.food>65],['Ovoce z tržiště',t=>t.fruitCover>10],['Sýr z tržiště',t=>t.cheeseCover>10]],
 [['Pravidelná dodávka vody',t=>t.water>65],['Nářadí z tržiště',t=>t.toolsCover>10]],
 [['Keramika z tržiště',t=>t.potteryCover>10],['Dobře udržovaná čtvrť: riziko požáru pod 20 %',t=>t.fireRisk<20],['Atraktivita místa alespoň +10',t=>appeal(t)>=10],['Nábytek z tržiště',t=>t.furnitureCover>10],['Lázně v okolí',t=>t.bathCover>10]],
 [['Vzdělání z farní školy',t=>t.educationCover>25],['Plátno z tržiště',t=>t.linenCover>10],['Nadstandardní péče kaple',t=>t.faith>65],['Atraktivita místa alespoň +20',t=>appeal(t)>=20],['Pivo z hospody',t=>t.tavernCover>10],['Písař ze skriptoria',t=>t.scriptCover>10],['Barvené sukno z tržiště',t=>t.dyedCover>10]]
];
function nextNeeds(t,stage){return (stages[stage]||[]).filter(([,ok])=>!ok(t)).map(([label])=>label);}
const OVERLAYS = ['normal', 'fire', 'supply','crime','beauty','health'];
const OVERLAY_LABELS = { normal: 'Normální', fire: 'Riziko požáru', supply: 'Voda & Jídlo',crime:'Zločin',beauty:'Atraktivita',health:'Nemocnost' };

let state = {
  gold: 2000,
  month: 2,
  year: 1270,
  dayTick: 0,
  speed: 1,
  overlay: 'normal',
  tool: null,
  grid: [],
  walkers: [],
  selected: null
};

let cam = { x: 0, y: 80, zoom: 1 };
let hoverTile = null;
let isDragging = false;
let dragStart = { x: 0, y: 0 };
let isPainting = false;
let keys = {};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let lastLog='';
function showToastRaw(msg,where=null,urgent=false) {
  let flav=null;if(typeof msg==='string'&&msg.includes('\u0001'))[msg,flav]=msg.split('\u0001');
  const log=document.getElementById('log'),place=where?{x:where.x,y:where.y}:null;
  if(log){
    const key=msg+(place?`${place.x},${place.y}`:'');
    if(lastLog!==key){
      let row=[...log.children].find(r=>r._msg===msg);
      if(row){row._places.push(place);row._count++;log.prepend(row);}
      else{
        row=document.createElement('div');row.className='log-row'+(urgent?' urgent':'');row._msg=msg;row._count=1;row._places=[place];row._open=false;
        const text=document.createElement('button');text.className='jump';row._text=text;
        const remove=document.createElement('button');remove.className='remove';remove.textContent='−';remove.title='Smazat zprávu';remove.setAttribute('aria-label','Smazat zprávu');remove.onclick=()=>{for(const p of row._places)dismissLog(row._msg,p);row.remove();lastLog='';syncLog();};
        const sub=document.createElement('div');sub.className='log-sub';sub.hidden=true;row._sub=sub;
        row.append(text,remove,sub);log.prepend(row);
      }
      const jump=p=>{if(!p)return;const q=gridToScreen(p.x,p.y);cam.x+=canvas.width/2-q.x;cam.y+=canvas.height/2-q.y;showTile({x:p.x,y:p.y});};
      row._text.textContent=msg+(row._count>1?` ×${row._count}`:'');
      row._text.title=row._count>1?'Rozbalit seznam míst':'Přejít na místo';
      row._text.onclick=()=>{if(row._count>1){row._open=!row._open;row._sub.hidden=!row._open;}else jump(row._places[0]);};
      row._sub.replaceChildren();
      row._places.forEach((p,i)=>{if(!p)return;const b=document.createElement('button');b.textContent=`${i+1}. ${placeLabel(p)}`;b.onclick=()=>jump(p);row._sub.append(b);});
      row._sub.hidden=!(row._open&&row._count>1);
      while(log.children.length>24)log.lastChild.remove();
      lastLog=key;syncLog();
    }
  }
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2200);
}

