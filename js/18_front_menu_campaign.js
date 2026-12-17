let frontSession=false;


let demoMode=false,demoClock=0;
function freshDemo(){let ok=false;for(let n=0;n<4&&!ok;n++){try{buildDemoTown();}catch(e){}ok=state.grid.some(r=>r.some(t=>t.building==='house'));}demoMode=ok;if(!ok){try{initMap();}catch(e){}}}
function buildDemoTown(){
 instantBuild=true;try{buildDemoTownInner();}finally{instantBuild=false;}
}
function buildDemoTownInner(){
 missionId=null;freeMode=Math.floor(Math.random()*mapModes.length);editorMode=false;missionWon=false;initMap((Math.random()*4294967296)>>>0);
 state.gold=900000;state.starter={timber:90000,stone:90000,food:900};state.prizes={hundred:true};state.month=3;state.year=1294;state.dayTick=0;
 let seed=77;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const put=(id,t)=>{if(!t||!canPlace(t.x,t.y,id))return null;state.tool=id;applyTool(t.x,t.y);return t.building===id?t:null;};
 const roads=()=>state.grid.flat().filter(t=>t.building==='road'&&!t.bridge&&!t.gate);
 const main=roads();if(!main.length)return;
 const hub=main[Math.floor(main.length*.45)];
 const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
 for(const [i,r] of main.entries()){
  if(i%6!==2||Math.hypot(r.x-hub.x,r.y-hub.y)>16)continue;
  const nb=dirs.filter(([dx,dy])=>getTile(r.x+dx,r.y+dy)?.building==='road');
  const alongX=nb.some(([dx])=>dx),alongY=nb.some(([,dy])=>dy);
  const side=alongX&&!alongY?[[0,1],[0,-1]]:alongY&&!alongX?[[1,0],[-1,0]]:[];
  for(const [dx,dy] of side){for(let n=1;n<=9;n++){const q=getTile(r.x+dx*n,r.y+dy*n);if(!q||!canPlace(q.x,q.y,'road')||q.terrain==='water')break;state.tool='road';applyTool(q.x,q.y);}}
 }
 const nearHub=(a,b)=>Math.hypot(a.x-hub.x,a.y-hub.y)-Math.hypot(b.x-hub.x,b.y-hub.y);
 const edgeRoad=t=>area(t.x,t.y,t.building||'house').some(c=>c&&neighbors(c.x,c.y).some(n=>n.building==='road'));
 const place=(id,count,minR=0,maxR=99,roadOnly=true)=>{
  let done=0;const cand=state.grid.flat().filter(t=>!t.building&&!t.owner&&Math.hypot(t.x-hub.x,t.y-hub.y)>=minR&&Math.hypot(t.x-hub.x,t.y-hub.y)<=maxR).sort(nearHub);
  for(const t of cand){if(done>=count)break;if(roadOnly&&!area(t.x,t.y,id).every(Boolean))continue;
   if(roadOnly&&!area(t.x,t.y,id).some(c=>neighbors(c.x,c.y).some(n=>n.building==='road')))continue;
   if(put(id,t)){done++;}}
  return done;
 };
 place('palace',1,0,10);place('yard',1,3,14);place('granary',1,3,14);
 place('market',2,2,14);place('well',6,2,16);place('chapel',2,3,14);place('church',1,4,14);place('taxoffice',1,2,14);place('watch',2,3,15);place('court',1,3,14);
 place('school',1,3,14);place('infirmary',1,3,14);place('bathhouse',1,3,14);place('scriptorium',1,4,14);place('tavern',2,2,14);place('brewery',1,6,18);
 place('mill',1,5,18);place('dyer',1,7,22);place('sheepfold',1,8,24);place('dairy',1,8,24);place('stall',2,3,14);place('bakery',1,4,16);place('smoke',1,6,20);place('potter',1,6,20);place('weaver',1,6,20);place('carpenter',1,6,20);place('smithy',1,6,20);place('orchard',2,6,22);
 place('wood',2,9,24);place('apiary',1,8,24);place('hunt',1,10,26);
 const farms=[];for(let n=0;n<3;n++){const f=place('farm',1,10+n*3,26);if(f){const fa=state.grid.flat().filter(t=>t.building==='farm'&&!farms.includes(t))[0];if(fa)farms.push(fa);}}
 for(const [i,f] of farms.entries()){selectedCrop=['rye','wheat','flax'][i%3];state.tool='field';let n=0;const q=[f];for(let j=0;j<q.length&&n<9;j++)for(const nb of neighbors(q[j].x,q[j].y)){if(n>=9)break;if(canPlace(nb.x,nb.y,'field')){applyTool(nb.x,nb.y);if(nb.building==='field'){n++;q.push(nb);}}}}
 selectedCrop='rye';
 const wr=roads().filter(t=>Math.hypot(t.x-hub.x,t.y-hub.y)<=20);
 for(const r of wr)for(const n of neighbors(r.x,r.y)){if(rnd()<.92&&canPlace(n.x,n.y,'house')){state.tool='house';applyTool(n.x,n.y);if(n.building==='house'){n.level=Math.max(0,Math.min(7,Math.round(6-Math.hypot(n.x-hub.x,n.y-hub.y)*.45+rnd()*2)));n.pop=Math.floor(capacity(n)*.7);n.water=70;n.food=70;n.faith=60;}}}
 for(const t of state.grid.flat()){if(['granary','market'].includes(t.building))t.stock=Math.min(t.building==='granary'?400:90,(t.stock||0)+200);if(t.building==='house'&&t.estate)t.pop=Math.floor(capacity(t)*.7);}
 selectedCrop='rye';state.tool=null;clearTool();
 for(let i=0;i<900;i++)stepSimulation(.12);
 state.speed=2;for(const t of state.grid.flat())if(t.building==='house')t.demoLevel=t.level;centerCamera();cam.zoom=.9;cam.x=canvas.width*.5-gridToScreen(hub.x,hub.y).x+cam.x;cam.y=canvas.height*.45-gridToScreen(hub.x,hub.y).y+cam.y;
}
function frontOpen(){return !document.getElementById('front').hidden;}
function hideFront(){if(demoMode){prizeQueue=[];const lg=document.getElementById('log');lg&&lg.replaceChildren();}frontSession=true;demoMode=false;document.getElementById('front').hidden=true;document.body.classList.remove('front-open');resize();}
function frontButtons(html){document.getElementById('front').classList.toggle('centered',html.includes('campaign-wide'));const c=document.getElementById('front-content');c.classList.toggle('compact',!html.includes('mission-list'));c.innerHTML=html;return c;}
function renderFront(){
 document.getElementById('front').hidden=false;document.body.classList.add('front-open');resize();gameDialog.hidden=true;closeDetail();
 const c=frontButtons(`<svg class="front-logo" viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Znak Purkrabí"><defs><clipPath id="lg-c"><path d="M10 10H110V70C110 105 82 124 60 134C38 124 10 105 10 70Z"/></clipPath><linearGradient id="lg-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d5128"/><stop offset="1" stop-color="#232f1b"/></linearGradient></defs><path d="M10 10H110V70C110 105 82 124 60 134C38 124 10 105 10 70Z" fill="url(#lg-s)"/><g clip-path="url(#lg-c)"><path d="M0 104Q60 78 120 104V140H0Z" fill="#5f7a3a"/><path d="M0 116Q60 96 120 116V140H0Z" fill="#4a6230"/><g fill="#d9c9a0" stroke="#2b2218" stroke-width="2"><rect x="22" y="62" width="18" height="38"/><rect x="80" y="62" width="18" height="38"/><rect x="40" y="46" width="40" height="56"/></g><g fill="#d9c9a0" stroke="#2b2218" stroke-width="2"><rect x="20" y="56" width="5" height="6"/><rect x="29" y="56" width="5" height="6"/><rect x="38" y="56" width="3" height="6" stroke="none"/><rect x="78" y="56" width="5" height="6"/><rect x="87" y="56" width="5" height="6"/><rect x="38" y="40" width="6" height="6"/><rect x="48" y="40" width="6" height="6"/><rect x="58" y="40" width="6" height="6"/><rect x="68" y="40" width="6" height="6"/><rect x="77" y="40" width="4" height="6" stroke="none"/></g><path d="M52 102V82a8 8 0 0 1 16 0V102Z" fill="#2b2218"/><path d="M60 76V102M52 90H68" stroke="#6b5a3a" stroke-width="1.4"/><g fill="#2b2218"><rect x="29" y="72" width="3" height="9"/><rect x="87" y="72" width="3" height="9"/><rect x="46" y="58" width="3" height="10"/><rect x="71" y="58" width="3" height="10"/></g><path d="M60 46V24" stroke="#2b2218" stroke-width="2"/><path d="M60 25L78 31L60 37Z" fill="#c9462f" stroke="#2b2218" stroke-width="1.6" stroke-linejoin="round"/></g><path d="M10 10H110V70C110 105 82 124 60 134C38 124 10 105 10 70Z" fill="none" stroke="#e6c068" stroke-width="4" stroke-linejoin="round"/><path d="M15 15H105V70C105 100 80 118 60 127C40 118 15 100 15 70Z" fill="none" stroke="#e6c068" stroke-opacity=".45" stroke-width="1.2"/></svg><h1 class="brand-title">Purkrabí</h1><div class="front-stack main-menu">${frontSession?'<button id="front-return">Pokračovat</button>':''}<button id="front-play">Kampaň</button><button id="front-free">Volná hra</button><button id="front-editor">Editor map</button>${customMaps().length?`<button id="front-custom">Vlastní mapy (${customMaps().length})</button>`:''}<button id="front-load">Načíst pozici</button>${frontSession?'<button id="front-save">Uložit rozehranou hru</button>':''}</div>`);
 c.querySelector('#front-play').onclick=showCampaign;c.querySelector('#front-free').onclick=showFreeMaps;c.querySelector('#front-load').onclick=showFrontLoad;c.querySelector('#front-editor').onclick=showEditorStart;const cm=c.querySelector('#front-custom');if(cm)cm.onclick=showCustomMaps;
 const save=c.querySelector('#front-save'),resume=c.querySelector('#front-return');if(save)save.onclick=()=>{hideFront();saveGame();};if(resume)resume.onclick=hideFront;
}
function showFrontLoad(){const c=frontButtons('<h1>Načíst město</h1><button id="load-local">Pozice v prohlížeči</button><button id="load-file">Uložený soubor</button><button id="front-back">Zpět</button><p id="front-status"></p>');c.querySelector('#front-back').onclick=showFront;c.querySelector('#load-file').onclick=()=>document.getElementById('save-file').click();c.querySelector('#load-local').onclick=()=>{let raw=localBackup;try{raw=localStorage.getItem(SAVE_KEY)||raw;}catch{} editorMode=false;if(raw&&restore(raw))hideFront();else c.querySelector('#front-status').textContent='Místní pozice není k dispozici nebo je neplatná.';};}
function campaignDone(){try{return JSON.parse(localStorage.getItem('hre_campaign_done')||'{}');}catch{return {};}}
function showCampaign(){const done=campaignDone();const c=frontButtons(`<h1>Kampaň</h1><div class="campaign-wide campaign-intro"><p>Pán Barnabáš dostal od krále listinu k osídlení pohraničí. Dvanáct kapitol můžeš hrát postupně nebo samostatně. Rady najdeš v nabídce po Esc pod Tipy.</p></div><div id="mission-list">${missions.map((m,i)=>`<button data-m="${i}">${i+1}. ${m[0]}${done[i]?' ✓':''}<small>${m[2]} lidí · ${m[3]} jídla</small></button>`).join('')}</div><button id="custom-play">Vlastní mapa</button><button id="front-back">Zpět</button>`);for(const b of c.querySelectorAll('[data-m]'))b.onclick=()=>startMission(Number(b.dataset.m));c.querySelector('#custom-play').onclick=()=>chooseScenario(false);c.querySelector('#front-back').onclick=showFront;}
const mapModes=[['Říční nivy','Zákruty a širší pás úrodné půdy.',[0,1,4]],['Lesní újezdy','Hustší porosty, mýtiny a cesty okolo kopců.',[2,5,7]],['Kamenité vrchoviny','Vyšší hřbety a lomy; polovina mapy je rovná plocha ke stavění.',[3,8,10]],['Pohraniční údolí','Střídání otevřených kotlin, svahů a užších říčních pasáží.',[6,9,11]],['Úrodná pláň','Rovná otevřená krajina, široká pole a jen drobné háje.',[12,12,12]],['Jezerní kraj','Velké jezero uprostřed a cesty v oblouku kolem něj.',[13,13,13]],['Horský průsmyk','Úzké údolí mezi strmými svahy, skalami a potokem.',[14,14,14]],['Mokřady','Několik ramen řeky, rašeliniště a ostrůvky pevné půdy.',[15,15,15]],['Rozdělená řekou','Řeka dělí krajinu napůl a stáčí se do rohu. Přes ni vedou mosty.',[6,9,11]],['Stolová hora','Velká plošina uprostřed s několika přístupovými svahy.',[6,9,11]]];
function showFreeMaps(){
 const c=frontButtons(`<h1>Volná hra</h1><div class="map-grid">${mapModes.map(([n,d],i)=>`<button data-free="${i}">${n}<br><small>${d}</small></button>`).join('')}</div><div class="map-extra"><button id="cg-gen">Generátor map</button><button id="cg-load">Nahrát vlastní mapu</button><button id="front-back">Zpět</button></div>`);
 c.classList.remove('compact');
 for(const b of c.querySelectorAll('[data-free]'))b.onclick=()=>startMission(null,Number(b.dataset.free));
 c.querySelector('#cg-gen').onclick=showCustomGen;c.querySelector('#cg-load').onclick=()=>chooseScenario(false);c.querySelector('#front-back').onclick=showFront;
}

let freeMode=0;
const missionStartHooks=[]; // volá se po založení mapy (tutoriál)
const frontMenuHooks=[];    // volá se po sestavení hlavního menu
function launchMission(id,mode=0){editorReturn=null;freeMode=mode;missionId=id;missionWon=false;missionClock=0;editorMode=false;editorBrush=null;clearTool();initMap(id===null?null:missions[id][5]);buildToolUI();hideFront();setSpeed(1);if(id!==null)missionBrief();for(const hook of missionStartHooks)hook();}
const missionLetters=[
 'Na místě budoucí radnice zatím rostou jen kopřivy. Králův posel složil listinu na stůl pod širým nebem a vydal se zpátky. Barnabáš má do příští návštěvy ukázat, že se u zemské cesty najdou lidé ochotní přezimovat.',
 'U vody zůstalo několik prázdných stavení. Formani tu kdysi nocovali, dnes kolem nich jen projíždějí. Barnabáš chce znovu otevřít tržiště: kdo složí náklad a koupí si chléb, možná se příště zdrží déle.',
 'Podél stezky jsou na kmenech dosud vidět značky prvních měřičů. Za mýtinou se les znovu zavírá. Barnabáš dává dřevorubcům místo u cesty; jejich trámy mají vystačit i na domy pro ty, kdo přijdou po nich.',
 'Na stráni zůstaly zdi bez střech a v trávě leží kameny po starých stavitelích. Barnabáš nechce vozit každý kvádr zdaleka. Usaď kameníky u zdejší skály a postarej se, aby cesta sloužila i jejich vozům.',
 'Kupci na Labi znají zdejší břeh, ale jejich lodě zatím míjejí osadu bez zastávky. Barnabáš jim slíbil molo a cestu do města. Nejdřív však naplň sýpku: obchodní den nesmí vyprázdnit stoly místních.',
 'Kola vozů se na mokré louce boří do jílu. Hrnčíř si z téže koleje nabral zkušební hroudu a přinesl Barnabášovi první vypálený džbán. Najdi ve městě místo pro dílnu a přiveď k ní surovinu.',
 'Několik starých domků v kotlině ještě stojí. Když do nich přišly nové rodiny, začaly se scházet pod širým nebem. Barnabáš slíbil kostel, aby se obec nemusela na každou slavnost vydávat přes kopce.',
 'Na mezích se suší první snopy lnu. Zatím odcházejí ze vsi nezpracované a plátno se kupuje zpátky od kupců. Barnabáš dal tkalcům příslib vlastní dílny, pokud město dokáže uživit další rodiny.',
 'O místo u cesty se přou dva sousedé a každý přinesl Barnabášovi jinou listinu. Podobných sporů s růstem města přibývá. Král potvrzuje zdejší rychtu; zařiď jí sídlo, kam se lidé mohou dovolat spravedlnosti.',
 'Po mokrých loukách se valí mlha a povozy se vracejí stále dřív. Královský písař chce před zimou vidět zásoby na vlastní oči. Barnabáš nařídil plnit sýpky, dokud jsou cesty ještě schůdné.',
 'Staré zdivo na svahu připomíná, kam až kdysi sahala osada. Dole v údolí se o rovný kus země dělí domy, cesty i dílny. Barnabáš chce, aby se město rozrostlo, aniž by přišlo o zásobování nebo farnost.',
 'Král žádá konečný účet: ne sliby na voskové tabulce, ale obydlené domy a skutečné zásoby. Za zbytky starých hradeb se znovu staví. Připoj palác k městu, aby měl Barnabáš kde předložit výsledky celé výpravy.'
];
let missionPanel=false,objectiveSignature='';
const campaignStandards=[
 ['Voda v osadě','water',55],['Zásobení domácností jídlem','foodService',55],['Dřevo v rezervě','timber',65],['Kámen v rezervě','stone',65],['Hotovost v pokladně','gold',300],['Obyvatelé v rozvinutých domech','developed',25],['Duchovní péče','faith',55],['Obyvatelé zásobení plátnem','linen',35],['Obyvatelé v klidných čtvrtích','peace',75],['Hotovost v pokladně','gold',500],['Obyvatelé v rozvinutých domech','developed',100],['Šlechtici','nobles',6]
];
const campaignPercent=new Set(['water','foodService','faith','linen','peace']);
function campaignStandardsNow(){
 const houses=state.grid.flat().filter(t=>HOMES.includes(t.building)&&!t.burning&&t.pop>=1);
 const count=(test)=>houses.reduce((sum,t)=>sum+(test(t)?Math.floor(t.pop):0),0),pct=(test)=>Math.floor(count(test)*100/Math.max(1,count(()=>true)));
 const [timber,stone]=materials();return {water:pct(t=>t.water>20),foodService:pct(t=>t.food>20),timber,stone,gold:Math.floor(state.gold),developed:count(t=>t.building==='house'&&t.level>=3),faith:pct(t=>t.faith>20),linen:pct(t=>t.linenCover>15),peace:pct(t=>(t.crime||0)<=25),nobles:count(t=>isManor(t.building))};
}
function objectiveRows(m,c,standards=campaignStandardsNow()){

 const rows=[['Obyvatelé',c.pop,m[2]]];if(m[3]>0)rows.push(['Jídlo v sýpkách a na tržištích',c.food,m[3]]);
 if(m[4])rows.push([(TOOLS.find(t=>t.id===m[4])?.name||m[4])+' · napojení na cestu',Number(c.has(m[4])),1,true]);
 const [label,key,min]=campaignStandards[missions.indexOf(m)];rows.push([label,standards[key],min,false,campaignPercent.has(key)?'%':'']);
 for(const id of (MISSION_MONUMENTS[missions.indexOf(m)]||[]))rows.push([MONUMENTS[id].name+' · dokončeno',monDone(id)?1:0,1,true]);return rows;
}
function refreshObjectives(){
 if(!missionPanel||gameDialog.hidden||missionId===null)return;
 const rows=objectiveRows(missions[missionId],milestoneContext()),sig=JSON.stringify(rows),box=document.getElementById('objective-list');if(!box||sig===objectiveSignature)return;objectiveSignature=sig;
 box.innerHTML=rows.map(([label,value,target,flag,unit])=>`<div class="objective${value>=target?' done':''}"><div class="objective-line"><span>${label}</span><span>${flag?(value?'Splněno':'Chybí'):`${value} / ${target}${unit?' '+unit:''}`}</span></div><progress aria-label="${label}" value="${Math.min(value,target)}" max="${target}"></progress></div>`).join('');
}
function missionBrief(){const m=missions[missionId];if(!m)return;
 gameMenu(`${missionId+1}. ${m[0]}`,missionLetters[missionId],[['Pokračovat',()=>{}]]);
 const body=document.getElementById('game-dialog-body'),letter=body.firstChild;letter.className='mission-letter';
 const fresh=(CAMPAIGN_UNLOCK[missionId]||[]).map(id=>TOOLS.find(t=>t.id===id)?.name).filter(Boolean);const mons=(MISSION_MONUMENTS[missionId]||[]).map(id=>MONUMENTS[id].name);const block=document.createElement('section');block.innerHTML=(mons.length?`<div class="objective-caption">Král žádá monument</div><p>${mons.join(' a ')} — stavba má čtyři fáze. Každá fáze chce materiál, dělníky i splněné podmínky (kasárna, kostel, počet obyvatel…). Postup uvidíš v okně stavby.</p>`:'')+(fresh.length?`<div class="objective-caption">Nově k dispozici</div><p>${fresh.join(', ')}</p>`:'')+'<div class="objective-caption">Cíle kapitoly · aktuální stav</div><div class="objective-list" id="objective-list"></div>';body.insertBefore(block,letter.nextSibling);missionPanel=true;objectiveSignature='';refreshObjectives();
}
function checkMission(){if(editorMode||missionId===null||missionWon)return;const m=missions[missionId],c=milestoneContext();if(objectiveRows(m,c).some(([,value,target])=>value<target))return;missionWon=true;const done=campaignDone();done[missionId]=true;try{localStorage.setItem('hre_campaign_done',JSON.stringify(done));}catch{}const next=missionId+1;gameMenu('Mise splněna · '+m[0],'Pán Barnabáš posílá králi zprávu, že nové město splnilo úkol.',next<missions.length?[['Další mise',()=>startMission(next)],['Výběr misí',()=>{showFront();showCampaign();}]]:[['Výběr misí',()=>{showFront();showCampaign();}]]);}
