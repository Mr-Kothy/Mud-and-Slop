// Input handlers
const tooltip=document.createElement('div');tooltip.id='ui-tip';tooltip.hidden=true;document.body.append(tooltip);
function hint(el,text){el.removeAttribute('title');try{Object.defineProperty(el,'title',{set(){},get(){return '';},configurable:true});}catch{}const T=()=>typeof text==='function'?text():text;el.setAttribute('aria-label',typeof text==='function'?'Zásoby jídla':text);el.addEventListener('mouseenter',()=>{tooltip.textContent=T();tooltip.hidden=false;const r=el.getBoundingClientRect();tooltip.style.left=Math.max(4,Math.min(innerWidth-222,r.left))+'px';tooltip.style.top=(r.bottom+5)+'px';});el.addEventListener('mouseleave',()=>tooltip.hidden=true);el.addEventListener('click',()=>tooltip.hidden=true);}
for(const el of document.querySelectorAll('[data-info]')){const pop=el.dataset.info==='population';el.insertAdjacentHTML('afterbegin',icon(pop?'<circle cx="8" cy="5" r="2.5"/><path d="M3 14v-2a5 5 0 0 1 10 0v2z"/>':'<path d="m2 14 9-9M8 3l2-2 5 5-2 2z"/>'));hint(el,pop?'Obyvatelé — prostí obyvatelé a šlechta v obydlených domech.':'Pracovníci — dostupní / požadovaní v provozech a na polích.');}
for(const el of document.querySelectorAll('[data-resource]')){const k=el.dataset.resource;el.insertAdjacentHTML('afterbegin',icon(resourceIcons[k]));hint(el,k==='food'?foodTip:resourceLabels[k]+({gold:' — pokladna města',food:' — chléb v sýpkách, na tržištích a v počáteční zásobě',timber:' — zásoba ve skladech a startovní rezervě',stone:' — zásoba ve skladech a startovní rezervě'})[k]);}

document.getElementById('btn-overlay').innerHTML=icon('<path d=\"M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8z\"/><circle cx=\"8\" cy=\"8\" r=\"2\"/>');hint(document.getElementById('btn-overlay'),'Pohledy na mapu: riziko požáru, zásobování, zločin, atraktivita, nemocnost.');
const resMore=document.getElementById('res-more'),resPanel=document.getElementById('res-panel');
resMore.innerHTML=icon('<path d="M2 8.5h5v5H2zM9 8.5h5v5H9zM5.5 2.5h5v5h-5z"/>')+'<b>▾</b>';hint(resMore,'Další suroviny a zboží ve městě');
function cityStocks(){
 const sum={};const add=(k,n)=>{sum[k]=(sum[k]||0)+(Number(n)||0);};
 for(const t of state.grid.flat()){
  if(!t.building||t.owner||t.construction<100)continue;
  const b=t.building;
  if(b==='farm'&&t.store)for(const c of ['rye','wheat','flax','hops','madder'])add('f_'+c,t.store[c]);
  else if(b==='mill')add('mill',t.stock);else if(b==='bakery')add('flour',t.stock);else if(b==='smoke')add('smoke',t.stock);
  else if(b==='brewery'){add('hopsIn',t.stock);add('beer',t.beer);}else if(b==='tavern')add('beer',t.stock);
  else if(b==='carpenter'){add('plank',t.stock);}else if(b==='smithy'){add('ore',t.stock);}else if(b==='potter'){add('clay',t.stock);}else if(b==='weaver'){add('flaxIn',t.stock);}
  else if(b==='armory'){add('weapons',t.out);}else if(b==='barracks'){add('weapons',t.weapons);add('soldiers',t.soldiers);}
  add('wool',t.wool);add('cloth',t.cloth);add('dye',t.dye);add('wax',t.wax);
 }
 const g=k=>cityGoods(k);
 return [
  ['Úroda na hospodářstvích',[['Ječmen / žito',sum.f_rye,'#b6a35a'],['Pšenice',sum.f_wheat,'#d6b45f'],['Len',sum.f_flax,'#8aa2c9'],['Chmel',sum.f_hops,'#78914a'],['Mořena',sum.f_madder,'#a8465a']]],
  ['Zpracování',[['Obilí v mlýnech',sum.mill,'#d1af60'],['Mouka v pekárnách',sum.flour,'#e6dcc2'],['Uzeniny',sum.smoke,'#b86a52'],['Pivo',sum.beer,'#d9a441'],['Chmel v pivovarech',sum.hopsIn,'#78914a']]],
  ['Materiály',[['Prkna',sum.plank,'#a8845a'],['Ruda',sum.ore,'#7b7f86'],['Jíl',sum.clay,'#b8744f'],['Len v tkalcovnách',sum.flaxIn,'#8aa2c9'],['Vlna',sum.wool,'#e9e4d6'],['Sukno',sum.cloth,'#c9bfa1'],['Barvivo',sum.dye,'#a8465a'],['Vosk',sum.wax,'#e6d28a']]],
  ['Zboží',[['Chléb',g('food'),GOOD_COLORS.food],...GOODS_KEYS.map(x=>[GOOD_NAMES[x],g(x),GOOD_COLORS[x]])]],
  ['Vojsko',[['Zbraně',sum.weapons,'#8a8f96'],['Vojáci',sum.soldiers,'#5a6068']]]
 ];
}
function renderResPanel(){
 resPanel.innerHTML=cityStocks().map(([h,rows])=>`<h5>${h}</h5>`+rows.map(([n,v,c])=>{const q=Math.floor(v||0);return `<div class="rrow${q?'':' zero'}"><i style="background:${c}"></i><span>${n}</span><b>${q}</b></div>`;}).join('')).join('');
}
function toggleResPanel(on){const open=on===undefined?resPanel.hidden:on;resPanel.hidden=!open;resMore.setAttribute('aria-expanded',String(open));if(open){const r=resMore.getBoundingClientRect();resPanel.style.left=Math.max(8,Math.min(innerWidth-286,r.left))+'px';resPanel.style.top=(r.bottom+6)+'px';renderResPanel();}}
resMore.onclick=e=>{e.stopPropagation();toggleResPanel();};
document.addEventListener('pointerdown',e=>{if(!resPanel.hidden&&!resPanel.contains(e.target)&&e.target!==resMore&&!resMore.contains(e.target))toggleResPanel(false);});
setInterval(()=>{if(!resPanel.hidden)try{renderResPanel();}catch{}},700);
function resize() {
  const wrap = document.getElementById('canvas-wrap');
  canvas.width = Math.max(1,Math.floor(wrap.clientWidth/2));
  canvas.height = Math.max(1,Math.floor(wrap.clientHeight/2));
}
window.addEventListener('resize', resize);

document.addEventListener('contextmenu',e=>{
 const tg=e.target;if(tg.closest?.('input,textarea'))return;e.preventDefault();
 if(tg.closest?.('#game-dialog')){gameDialog.hidden=true;return;}
 if(tg.closest?.('#detail')){closeDetail();return;}
 if(tg.closest?.('#res-panel')){toggleResPanel(false);return;}
 if(tg.closest?.('#stall-menu')){document.getElementById('stall-menu').hidden=true;return;}
},true);
canvas.addEventListener('contextmenu', e => e.preventDefault());

const buildingLore={chandler:'V dílně voní horký vosk a na šňůrách schnou zbrusu nové svíčky.',pasture:'Ovce se pasou za plotem, aspoň dokud některá nenajde skulinu.',pigyard:'V bahně se válí prasata, spokojená a nevinně špinavá.',hives:'Úly tiše hučí a včelám je jedno, kdo je pozoruje.',castle:'Na cimbuří se střídají hlídky a v příkopu se odráží zdi, které ještě včera nestály.',cathedral:'Pod lešením zní kladívka a dělníci si předávají vědra malty z ruky do ruky.',royalpalace:'Truhláři brousí dubové trámy pro sály a králův herold už zná jejich jména.',barracks:'Na dvoře se ozývá úder dřevěných mečů do slaměných panáků.',armory:'U výhně zvoní kladivo a na stěně visí řady nabroušených kopí.',tower:'Z cimbuří je daleko vidět po cestě i po okolních lesích.',medic:'Pod střechou schnou svazky bylin a na polici cinkají lahvičky s tinkturami.',manorK:'Na nádvoří cvičí zbrojnoši a na valu se leskne železo.',manorM:'Ve dvoře se přeměřují balíky látky a v síni se počítají mince.',goldsmith:'V dílně cinká kladívko a na pultě se blýskají zlaté nitky.',fisher:'Na kůlech schnou sítě a u břehu se houpe vydlabaný člun.',pigpen:'V bahně u ohrady chrochtají prasata a kolem trogu je neustálý shon.',fowler:'Mezi tyčemi se napíná síť a ve větvích se ozývá štěbetání.',workcamp:'U ohně se suší pracovní oděvy a opodál leží hromady rozbitého kamene.',guild:'Na štítu cechu je kladivo a úhelník. Uvnitř se spravují lešení a trakaře.',sheepfold:'Ovce se tísní u ohrady a z ovčince cítit vlnu a seno.',dairy:'Z chléva se ozývá bučení a v sýrárně se mačká tvaroh.',dyer:'Kádě bublají červenou, modrou a žlutou a nad nimi schnou pruhy sukna.',stall:'Pod plachtou se skládají koše a váhy čekají na zákazníka.',carpenter:'Pod střechou voní hoblované dřevo a z dílny doléhá rytmus pily.',smithy:'Žhavé uhlí syčí v džberu a kladivo rytmicky odbíjí hodiny.',orchard:'Mezi řadami jabloní se v trávě povalují spadané plody.',bathhouse:'Ve vzduchu visí pára a vůně levandule a mýdla.',scriptorium:'V klidu klenutých arkád se rodí listiny i opisy knih.',brewery:'Z komína stoupá sladká pára a ve sklepě šplouchá první várka.',tavern:'U čepu se probírají zprávy z cest i ceny obilí.',apiary:'Ve slámových košnicích bzučí včely a vzduch voní po lipách.',manor:'V horní síni jednají o pozemcích. Dole v hospodářském dvoře už chystají koně pro posla.',taxoffice:'Ve dveřích čekají svědci, zatímco písař rovná na stole účty.',hunt:'Na prahu visí lesní bláto a starý řemen. Lovci vyrážejí dřív než ostatní.',smoke:'Z nízké střechy se táhne vůně dřeva a zvěřiny.',wharf:'U kůlů voní mokré dřevo. Kupci nechávají náklad na lodi, dokud není smluvená cena.',claypit:'Vlhký jíl se těží po vrstvách. První vůz přistavují, dokud je půda ráno pevná.',potter:'Před dílnou schnou nádoby. Na trhu se dobrý džbán pozná i podle zvuku.',weaver:'Za zavřenými okenicemi klepe stav. Na bidle čekají přadena na další osnovu.',garden:'V záhonech se střídají byliny, květiny a nízké stromky. Mezi nimi se dá projít i po dešti.',statue:'Kameník nechal pod podstavcem poslední stopy dláta. Na tržišti se už přou, koho vlastně portrét připomíná.',palace:'V truhle neleží dům pánů, ale poklad města. Její víko se zvedá jen před písařem a svědky.',church:'Za kamenným portálem voní vosk a na dlažbě zůstávají mokré stopy po ranní mši.',court:'Na prahu čekají sousedé se svědky. Každý tvrdí, že spor začal ten druhý.',mill:'Mlynář pozná dobře seřízené kameny podle zvuku.',bakery:'Pec je nejteplejší ještě před svítáním.',field:'Na konci brázdy zůstává pruh, kde se oráč obrací.',yard:'Na hromadách leží zásoba pro příští stavby. Prázdné místo znamená práci pro vozky.',wood:'Kmeny se nejprve zbaví větví. Teprve pak je vozka odveze do města.',quarry:'Kameník si odkládá železné klíny do stínu. Odpoledne už pálí i samotná skála.',road:'V rozježděných kolejích po dešti stojí voda ještě dlouho potom, co dlažba u studny oschne.',wall:'Zedník ukládá největší kameny k patě. Na drobné má po ruce kladívko a pytel vápna.',well:'K ránu vrže rumpál dřív, než se otevřou první okenice.',farm:'O žních se poslední snop svazuje, až když už je sotva vidět na vlastní ruce.',granary:'Správce počítá pytle nahlas. Myši si vedou vlastní účet.',market:'Pod plachtami se smlouvá o míře obilí i o tom, čí míra je ta poctivá.',watch:'Po setmění ponocný obchází ulice a dává pozor, jestli někdo nenechal oheň bez dozoru.',chapel:'Když kaple zazvoní, na chvíli ji slyší i lidé za řekou.'};
const houseLore=['Vítr hledá spáry mezi prkny; zjara se znovu ucpávají mechem.','U prahu schne dřevo na podpal. Kdo přijde zablácený, nechá si boty venku.','Dole se jedná se zákazníky, nahoře se větrají peřiny a spí celá domácnost.','Přední světnice je k vidění jen při návštěvách, na kterých opravdu záleží.'];
const roles={candle:['Svíčkař','Veze svíčky do kostelů a škol','Dodává světlo tam, kde se modlí a učí.','Plamínky nese tak opatrně, jako by hořely.'],weapon:['Zbrojnoš','Veze zbraně do kasáren','Zásobuje vojsko meči a kopími.','Kopí nese opatrně, ať nikoho nepíchne.'],soldier:['Voják','Hlídkuje u kasáren a po ulicích','Posiluje obranu města a zklidňuje okolí.','Meč nosí spíš pro pořádek než k boji.'],laborer:['Dělník z tábora','Míří odstraňovat skálu nebo upravovat terén','Pracuje na místě, které jsi označil tlačítkem Zbourat.','Skála povolí, jen když se do ní dá správně.'],builder:['Stavitel','Míří na staveniště nebo pro výplatu','Stavitelé přivážejí materiál ze skladu a po práci jdou do paláce pro mzdu.','Bez cechu to půjde pomalu, ale půjde to.'],wool:['Pastýř','Veze vlnu do tkalcovny','Přiváží ostříhanou vlnu.','Vlna ještě voní po ovčinci.'],cloth:['Soukeník','Veze sukno do barvírny','Přiváží tkané sukno k barvení.','Sukno je těžké a hrubé.'],dye:['Vozka','Veze mořenu do barvírny','Přiváží kořeny na červené barvivo.','Ruce má až po lokty rudé.'],dyed:['Barvíř','Veze barvené sukno na tržiště','Zásobuje tržiště barevnou látkou.','Barva schne jen ve stínu.'],cheese:['Sýrař','Veze sýr na tržiště','Zásobuje tržiště sýry.','Kolo sýra má na voze přednost.'],fodder:['Rolník','Veze krmivo do chlévů','Zásobuje zvířata.','Nasypal víc, než zvířata stihnou sníst.'],plank:['Vozka','Veze trámy do truhlářství','Přiváží dřevo k výrobě nábytku.','Trámy se musí vozit suché.'],ore:['Vozka','Veze kámen do kovárny','Přiváží surovinu k výrobě nářadí.','Náklad zvoní jako železný šrot.'],furniture:['Vozka','Veze nábytek na tržiště','Zásobuje tržiště truhlami a stoly.','Každá skříň je pečlivě přivázaná.'],tools:['Vozka','Veze nářadí na tržiště','Zásobuje tržiště nářadím.','Pod plachtou cinká železo.'],fruit:['Sadař','Veze ovoce na tržiště','Zásobuje tržiště čerstvým ovocem.','Košíky s jablky nesmí nikdo převrhnout.'],bather:['Lazebník','Obchází domy s ručníky a mastmi','Podporuje čistotu a zdraví.','Nejdřív pořádně umýt, pak teprve léčit.'],scribe:['Písař','Obchází domy s knihou','Čte, píše listiny a učí děti.','Inkoust na prstech je důkaz řádné práce.'],hops:['Vozka','Veze chmel do pivovaru','Přiváží sklizeň chmele z hospodářství.','Vůz voní hořce a svěže.'],beer:['Sudař','Veze pivo do hospody','Doručuje sudy z pivovaru.','Každý sud musí dojet bez poskočení.'],honey:['Včelař','Veze med na tržiště','Doplňuje tržiště sladkou zásobou.','Med má těžší, než se zdá.'],wax:['Včelař','Veze vosk ke svíčkaři','Z vosku se u svíčkaře stanou svíce.','Vosk nesmí na slunci změknout.'],drink:['Hospodský','Roznáší zprávy i pivo','Obchází sousedy a rozhání hádky.','Kdo zaplatil, ten už nebude vyvádět.'],healer:['Lazebník','Obchází domácnosti','Pomáhá s čistotou a péčí o nemocné.','Přináším čisté plátno a teplou vodu.'],teacher:['Učitel','Obchází rodiny žáků','Nabízí výuku čtení a počtů.','Na voskové tabulce ještě zbývá místo.'],taxman:['Výběrčí daní','Obchází domy s knihou berní','Vybírá vyměřenou daň a připisuje ji paláci.','V knize má zvlášť dlužné a zaplacené.'],game:['Lovec','Veze zvěřinu do uzenářství','Přiváží úlovek z lesů, z vepřína nebo ze sítí ptáčníka.','Před setměním je třeba náklad vyložit.'],jewel:['Zlatníkův pomocník','Veze šperky na tržiště','Zásobuje tržiště zlatnickým zbožím.','Košík drží oběma rukama a nespouští ho z očí.'],fish:['Rybář','Veze ryby do sýpky','Doplňuje jídlo čerstvým úlovkem.','Z koše kape říční voda.'],meat:['Vozka','Veze uzené maso do sýpky','Doplňuje trvanlivé jídlo.','Náklad voní kouřem.'],clay:['Vozka','Veze jíl do hrnčírny','Přiváží surovinu na výrobu keramiky.','Na korbě zůstávají mokré šmouhy.'],flax:['Vozka','Veze len do tkalcovny','Přiváží sklizeň k dalšímu zpracování.','Svazky jsou lehké, ale nesmějí zmoknout.'],pottery:['Vozka','Veze keramiku na tržiště','Doplňuje zboží pro domácnosti.','Džbány jsou proložené slámou.'],linen:['Vozka','Veze plátno na tržiště','Doplňuje zboží pro domácnosti.','Role plátna jsou pod plachtou.'],reeve:['Rychtářova hlídka','Obchází zalidněné ulice','Snižuje zločin u domů, kolem nichž projde.','Po tržišti chodí pomalu. V davu se spěchem stejně nic nevypátrá.'],flour:['Vozka','Veze mouku do pekárny','Přepravuje semleté obilí z mlýna.','Prach z pytlů má i na rukávech.'],bread:['Vozka','Veze chléb do sýpky','Zásobuje městský sklad chleba.','Vůz voní dřív, než ho na ulici uvidíš.'],resident:['Obyvatel','Prochází se po ulici','Vyšel z domu za běžnou pochůzkou; nemění zásoby ani služby.','Dnes už má práci hotovou. Po cestě se ještě zastaví na kus řeči.'],timber:['Vozka','Veze dřevo do skladu','Přiváží stavební dřevo od dřevorubce.','Náklad drží dvě utažená lana.'],stone:['Vozka','Veze kámen do skladu','Přiváží kámen z lomu.','Na nerovné cestě se nespěchá.'],water:['Nosič vody','Roznáší vodu ze studny','Doplňuje vodu v domech podél cesty.','Když je sucho, musí k rumpálu dřív než ostatní.'],food:['Trhovkyně','Roznáší zásoby z tržiště','Zásobuje domácnosti podél cesty.','Koš je po ránu těžký, zato poslední kus cesty už jde lehce.'],faith:['Kněz','Obchází domy ve farnosti','Přináší duchovní péči domům podél cesty.','Někde ho zvou dál, jinde ho vyslechnou jen přes práh.'],watch:['Ponocný','Hlídkuje proti požárům','Kontroluje budovy podél cesty a hasí oheň.','Otevřený oheň pozná po čichu dřív, než ho spatří.'],cart_grain:['Vozka','Veze obilí do mlýna','Doručuje sklizeň z hospodářství.','Na svahu má raději pomalý krok než rozjetý vůz.'],buyer:['Nákupčí','Jede pro obilí do sýpky','Doplňuje zásoby tržiště.','Při přejímce vždycky sahá až do prostředku pytle.'],settlers:['Osadníci','Přijíždí se usadit','Vůz přiváží nové obyvatele do volného domu.','Na voze mají truhlu, nářadí a všechno, co se ještě vešlo pod plachtu.']};
let roadDrag=null;
function buildPlan(plan,type){
 const sig=t=>[t.building,t.defGate?1:0,t.bridge?1:0,t.paved?1:0].join('|');
 let built=0,skipped=0,stopped=false;plannedBridgeAxes=plan.bridgeAxes||new Map();
 try{
  if(plan.seed&&canPlace(plan.seed.x,plan.seed.y,'farm')){state.tool='farm';applyTool(plan.seed.x,plan.seed.y);state.tool=type;if(plan.seed.building==='farm')built++;}
  for(const t of plan.added){
   if(type==='road'){const i=plan.tiles.indexOf(t);if((t.terrain==='water'&&!plannedBridgeAxes.has(t))||(i>0&&!roadLink(plan.tiles[i-1],t))){skipped++;continue;}}
   if(!canPlace(t.x,t.y,type)){skipped++;continue;}
   const before=sig(t);applyTool(t.x,t.y);
   if(sig(t)!==before)built++;else{stopped=true;break;}
  }
 }finally{plannedBridgeAxes=null;}
 const rest=plan.tiles.length-built-skipped;
 if(!built)showToast(stopped?'Na stavbu chybí zlato nebo materiál.':'Na vybraném místě nelze stavět.');
 else if(skipped||stopped)showToast(`Postaveno ${built} polí.${skipped?` Zabraná nebo nevhodná pole (${skipped}) zůstala vynechána.`:''}${stopped?' Další stavbu zastavil nedostatek zdrojů.':''}`);
}
window.addEventListener('blur',()=>{roadDrag=null;isPainting=false;isDragging=false;keys={};});
function roadPlan(){
 const {start,end,horizontal,type}=roadDrag;const tiles=[];let {x,y}=start;
 if(type==='house'||PLOTS[type]){
   for(let j=Math.min(y,end.y);j<=Math.max(y,end.y);j++)for(let i=Math.min(x,end.x);i<=Math.max(x,end.x);i++)tiles.push(getTile(i,j));
 }else{
   tiles.push(getTile(x,y));
   for(const axis of (horizontal===false?['y','x']:['x','y'])){
     if(axis==='x')while(x!==end.x){x+=Math.sign(end.x-x);tiles.push(getTile(x,y));}
     else while(y!==end.y){y+=Math.sign(end.y-y);tiles.push(getTile(x,y));}
   }
 }
 if(PLOTS[type]){
   const cfg=PLOTS[type],origin=getTile(start.x,start.y);const seed=type==='field'&&!hostFor(origin.x,origin.y,'field')&&origin.building!=='field'&&!state.grid.flat().some(q=>q.building==='farm')&&canPlace(origin.x,origin.y,'farm')?origin:null;
   const ordered=[];let bad=0;
   for(const t of tiles){
    if(t.building===type||t===seed)continue;
    if(t.building||t.owner||t.ruin||(t.slope&&!SLOPE_OK.includes(type))||['water','rock'].includes(t.terrain)){bad++;continue;}
    const h=hostFor(t.x,t.y,type)||(seed&&Math.max(Math.abs(t.x-seed.x),Math.abs(t.y-seed.y))<=cfg.range&&t.elevation===seed.elevation?seed:null);
    if(!h){bad++;continue;}
    if(type==='hives'&&!editorMode&&meadowCount(h.x,h.y,[...ordered,t])<1){bad++;continue;}ordered.push(t);
   }
   const [wood,stone]=materials(),[ew,ek]=seed?terrainExtras(seed,'farm'):[0,0],unit=TOOLS.find(d=>d.id===type).cost,[cw,cs]=costs[type]||[0,0];
   return {tiles,added:ordered,seed,ok:!bad&&ordered.length*unit+(seed?30:0)<=state.gold&&(!seed||wood>=10+ew&&stone>=2+ek)&&wood>=cw*ordered.length&&stone>=cs*ordered.length};
 }
 const added=type==='house'?tiles:type==='stoneroad'?tiles.filter(t=>!(t.building==='road'&&t.paved)):tiles.filter(t=>t.building!==type), len=added.length;
 const [wood,stone]=materials(),[w,k]=costs[type];const [ew,ek]=added.reduce(([a,b],t)=>{const [m,n]=terrainExtras(t,type);return [a+m,b+n];},[0,0]);const bridgeAxes=type==='road'?manualBridgeAxes(tiles):new Map();const bridges=type==='road'?added.filter(t=>t.terrain==='water').length:0,gates=type==='wall'?added.filter(t=>t.building==='road').length:0;
 return {tiles,added,bridgeAxes,ok:!!bridgeAxes&&len*TOOLS.find(t=>t.id===type).cost<=state.gold&&wood>=w*(len-gates)+4*bridges+3*gates+ew&&stone>=k*(len-gates)+3*gates+ek&&added.every(t=>canPlace(t.x,t.y,type))&&(type!=='road'||tiles.every((t,i)=>!i||roadLink(tiles[i-1],t)))};
}
