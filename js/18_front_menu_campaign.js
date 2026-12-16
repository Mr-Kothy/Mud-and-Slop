let frontSession=false;


let demoMode=false,demoClock=0;
function buildDemoTown(){
 instantBuild=true;try{buildDemoTownInner();}finally{instantBuild=false;}
}
function buildDemoTownInner(){
 missionId=null;freeMode=0;editorMode=false;missionWon=false;initMap(48271);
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
function frontButtons(html){document.getElementById('front').classList.toggle('centered',html.includes('campaign-wide'));const c=document.getElementById('front-content');c.classList.toggle('compact',!html.includes('mission-list'));c.innerHTML=html;c.insertAdjacentHTML('beforeend','<div class="game-ver">verze 1.05</div>');return c;}
const LOGO_SVG=`<svg class="front-logo" viewBox="0 0 140 154" role="img" aria-label="Logo hry Mud and Slop" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="lg-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d58a"/><stop offset=".5" stop-color="#c9a24a"/><stop offset="1" stop-color="#8a6a2b"/></linearGradient><linearGradient id="lg-field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b5530"/><stop offset="1" stop-color="#1f2e1c"/></linearGradient><linearGradient id="lg-stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6d9b6"/><stop offset="1" stop-color="#b9a97f"/></linearGradient></defs><path d="M70 4 129 19v56c0 37-29 60-59 75C40 135 11 112 11 75V19z" fill="url(#lg-gold)" stroke="#4a3418" stroke-width="2.5"/><path d="M70 12 121 25v50c0 32-25 52-51 64C44 127 19 107 19 75V25z" fill="url(#lg-field)" stroke="#6b4f1f" stroke-width="1.5"/><g stroke="#e0bb62" stroke-width="4" stroke-linecap="round" fill="none"><path d="M33 36 107 112"/><path d="M107 36 33 112"/></g><g fill="none" stroke="#e0bb62" stroke-width="3.5"><circle cx="33" cy="36" r="6.5"/><circle cx="107" cy="36" r="6.5"/></g><g stroke="#e0bb62" stroke-width="3.5" stroke-linecap="round"><path d="M96 101l7-6M101 106l7-6"/><path d="M44 101l-7-6M39 106l-7-6"/></g><path d="M22 112c18-9 34-12 48-12s30 3 48 12v6c-8 8-18 14-48 20-30-6-40-12-48-20z" fill="#1c2a19" opacity=".9"/><g stroke="#3d2f19" stroke-width="1.3" fill="url(#lg-stone)"><path d="M34 112V84h4v-4h5v4h5v-4h5v4h3v28zM82 112V84h3v-4h5v4h5v-4h5v4h4v28z"/><path d="M52 112V56h4v-5h5v5h6v-5h6v5h6v-5h5v5h6v56z"/></g><path d="M62 112V96a8 8 0 0 1 16 0v16z" fill="#2a1d10" stroke="#3d2f19" stroke-width="1.3"/><g fill="#2a1d10"><rect x="68" y="66" width="4" height="12" rx="2"/><rect x="58" y="86" width="3" height="7" rx="1.5"/><rect x="79" y="86" width="3" height="7" rx="1.5"/></g><path d="M70 51V30" stroke="#3d2f19" stroke-width="2"/><path d="M70 30l16 5-16 6z" fill="#b13a30" stroke="#5a1b16" stroke-width="1.2"/></svg>`;
function showFront(){
 document.getElementById('front').hidden=false;document.body.classList.add('front-open');resize();gameDialog.hidden=true;closeDetail();
 const c=frontButtons(`${LOGO_SVG}<h1>Mud and Slop</h1><div class="front-stack">${frontSession?'<button id="front-return">Pokračovat</button>':''}<button id="front-play">Kampaň</button><button id="front-free">Volná hra</button><button id="front-editor">Editor map</button>${customMaps().length?`<button id="front-custom">Vlastní mapy (${customMaps().length})</button>`:''}<button id="front-load">Načíst pozici</button>${frontSession?'<button id="front-save">Uložit rozehranou hru</button>':''}</div>`);
 c.querySelector('#front-play').onclick=showCampaign;c.querySelector('#front-free').onclick=showFreeMaps;c.querySelector('#front-load').onclick=showFrontLoad;c.querySelector('#front-editor').onclick=showEditorStart;const cm=c.querySelector('#front-custom');if(cm)cm.onclick=showCustomMaps;
 const save=c.querySelector('#front-save'),resume=c.querySelector('#front-return');if(save)save.onclick=()=>{hideFront();saveGame();};if(resume)resume.onclick=hideFront;
}
function showFrontLoad(){const c=frontButtons('<h1>Načíst město</h1><button id="load-local">Pozice v prohlížeči</button><button id="load-file">Uložený soubor</button><button id="front-back">Zpět</button><p id="front-status"></p>');c.querySelector('#front-back').onclick=showFront;c.querySelector('#load-file').onclick=()=>document.getElementById('save-file').click();c.querySelector('#load-local').onclick=()=>{let raw=localBackup;try{raw=localStorage.getItem(SAVE_KEY)||raw;}catch{} editorMode=false;if(raw&&restore(raw))hideFront();else c.querySelector('#front-status').textContent='Místní pozice není k dispozici nebo je neplatná.';};}
function campaignDone(){try{return JSON.parse(localStorage.getItem('hre_campaign_done')||'{}');}catch{return {};}}
function showCampaign(){const done=campaignDone();const c=frontButtons(`<h1>Mud and Slop</h1><div class="campaign-wide campaign-intro"><p>Pán Barnabáš dostal od krále listinu k osídlení pohraničí. Dvanáct kapitol můžeš hrát postupně nebo samostatně.</p><h3>Tipy do hry</h3><ul><li>Začni palácem a skladem. Jsou zdarma a sklad převezme startovní dřevo a kámen. Sýpku můžeš postavit později; převezme startovní jídlo.</li><li>Stavby vyrůstají postupně, staví je stavitelé z paláce. Dej jim k cíli napojenou cestu.</li><li>Domy musí stát nejvýš dva kroky od cesty. Dřevorubec potřebuje les do tří kroků a cestu vedle, lom skálu a cestu vedle.</li><li>Pole stavíš do dvou políček od hospodářství (je to 1 × 1) a nemají žádný limit. Podobně fungují pastviny u ovčína, výběhy u vepřína a úly u včelína.</li><li>Skály a kopce odstraní pracovní tábor, když je označíš nástrojem Zbourat.</li><li>V zimě rostou nároky na jídlo, proto plň sýpky včas. Kalendář nahoře ukazuje roční období.</li><li>Milníky odemykají další stavby. Panský dvorec přijde s první osadou (100 obyvatel).</li><li>Mapu otáčíš tlačítky nahoře a kliknutím na zprávu v logu skočíš na místo události.</li></ul></div><div id="mission-list">${missions.map((m,i)=>`<button data-m="${i}">${i+1}. ${m[0]}${done[i]?' ✓':''}<small>${m[2]} lidí · ${m[3]} jídla</small></button>`).join('')}</div><button id="custom-play">Vlastní mapa</button><button id="front-back">Zpět</button>`);for(const b of c.querySelectorAll('[data-m]'))b.onclick=()=>startMission(Number(b.dataset.m));c.querySelector('#custom-play').onclick=()=>chooseScenario(false);c.querySelector('#front-back').onclick=showFront;}
const mapModes=[['Říční nivy','Zákruty a širší pás úrodné půdy.',[0,1,4]],['Lesní újezdy','Hustší porosty, mýtiny a cesty okolo kopců.',[2,5,7]],['Kamenité vrchoviny','Vyšší hřbety, lomy a údolní komunikace.',[3,8,10]],['Pohraniční údolí','Střídání otevřených kotlin, svahů a užších říčních pasáží.',[6,9,11]]];
function showFreeMaps(){const c=frontButtons(`<h1>Volná hra</h1><div class="front-stack">${mapModes.map(([n,d],i)=>`<button data-free="${i}">${n}<br><small>${d}</small></button>`).join('')}<button id="custom-play">Vlastní mapa</button><button id="front-back">Zpět</button></div>`);for(const b of c.querySelectorAll('[data-free]'))b.onclick=()=>startMission(null,Number(b.dataset.free));c.querySelector('#custom-play').onclick=()=>chooseScenario(false);c.querySelector('#front-back').onclick=showFront;}
let freeMode=0;
function startMission(id,mode=0){editorReturn=null;freeMode=mode;missionId=id;missionWon=false;missionClock=0;editorMode=false;editorBrush=null;clearTool();initMap(id===null?null:missions[id][5]);buildToolUI();hideFront();setSpeed(1);if(id!==null)missionBrief();}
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
