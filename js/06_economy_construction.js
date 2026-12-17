const costs={pasture:[1,0],pigyard:[1,0],hives:[1,0],chandler:[8,3],stoneroad:[0,3],castle:[10,20],cathedral:[12,24],royalpalace:[16,30],barracks:[20,14],armory:[8,6],tower:[6,14],medic:[6,3],goldsmith:[10,8],fisher:[6,0],pigpen:[14,4],fowler:[6,0],workcamp:[12,0],guild:[18,12],sheepfold:[14,6],dairy:[16,8],dyer:[14,10],stall:[4,0],carpenter:[12,4],smithy:[8,12],orchard:[4,0],bathhouse:[10,10],scriptorium:[12,16],brewery:[14,8],tavern:[10,5],apiary:[5,0],infirmary:[10,9],school:[12,8],manor:[24,24],manorK:[26,40],manorM:[18,14],goldsmith:[10,8],taxoffice:[8,8],hunt:[6,2],smoke:[7,6],wharf:[12,3],claypit:[4,0],potter:[8,5],weaver:[8,4],garden:[2,0],statue:[0,8],church:[18,28],court:[8,8],bridge:[4,0],gate:[3,3],mill:[9,7],bakery:[7,6],field:[0,0],house:[5,1],well:[3,4],farm:[10,2],granary:[9,5],market:[0,0],watch:[5,8],chapel:[10,16],wall:[0,3],wood:[4,0],quarry:[5,2],yard:[6,0],road:[0,0]};
function yards(){return state.grid.flat().filter(t=>t.building==='yard'&&!t.burning&&!(t.construction<100)&&hasRoadAccess(t.x,t.y));}
function addMaterials(wood,stone){
 state.starter||={timber:0,stone:0,food:0};
 for(const y of yards()){const w=Math.min(wood,Math.max(0,YARD_LIMIT-(y.timber||0))),s=Math.min(stone,Math.max(0,YARD_LIMIT-(y.stone||0)));y.timber=(y.timber||0)+w;y.stone=(y.stone||0)+s;wood-=w;stone-=s;}
 state.starter.timber+=wood;state.starter.stone+=stone;
}
function consolidateStarter(){
 const st=state.starter;if(!st)return;const y=yards()[0],g=state.grid.flat().find(t=>t.building==='granary'&&!t.burning&&!(t.construction<100));
 if(y&&(st.timber||st.stone)){y.timber=(y.timber||0)+st.timber;y.stone=(y.stone||0)+st.stone;st.timber=0;st.stone=0;}
 if(g&&st.food){g.stock=(g.stock||0)+st.food;st.food=0;}
}
function materials(){
 const [a,b]=rawMaterials();
 return [Math.floor(a+1e-6),Math.floor(b+1e-6)];
}
function rawMaterials(){return yards().reduce(([a,b],t)=>[a+(t.timber||0),b+(t.stone||0)],[0,0]);}
function trade(key){
 const cost={timber:12,stone:15,food:10}[key];if(!cost||!state.selected)return;
 const t=root(getTile(state.selected.x,state.selected.y));if(t?.building!=='market'||t.burning)return;
 if(state.gold<cost){showToast('Na nákup chybí zlato.');return;}
 const target=key==='food'?t:yards().find(q=>(q[key]||0)<=YARD_LIMIT-10);
 if(!target){showToast('Nejdřív potřebuješ sklad s volným místem.');return;}
 if(key==='food'&&t.stock>90){showToast('Tržiště nemá místo na další jídlo.');return;}
 state.gold-=cost;if(key==='food')t.stock+=10;else target[key]=(target[key]||0)+10;
 showToast(T('bought'));updateInspector();
}
function foundingFree(id){return ['yard','palace','granary'].includes(id)&&!haveBuilding(id);}
function costOf(def){return foundingFree(def.id)?0:def.cost;}
function spend(type,extra=[0,0],dry=false,silent=false){if(editorMode||foundingFree(type))return true;let [a,b]=costs[type]||[0,0];a+=extra[0];b+=extra[1];if(!a&&!b)return true;
 const [x,y]=materials();if(x<a||y<b){if(!silent)showToast(T('nomat'));return false;}
 if(dry)return true;
 for(const t of yards()){let n=Math.min(a,t.timber||0),m=Math.min(b,t.stone||0);t.timber=(t.timber||0)-n;t.stone=(t.stone||0)-m;a-=n;b-=m;}return true;
}
function capacity(t){if(t.construction<100)return 0;if(isManor(t.building))return MANOR_CAP[t.building];const a=t.app||0,f=a>=15?1.2:a>=5?1.08:a<=-12?.7:a<=-5?.88:1;return Math.round(HOUSE_LEVELS[t.level].maxPop*(t.estate?t.estate*t.estate:1)*f*10)/10;}
function applyTool(gx, gy) {
  const tool = state.tool;
  const founding = (tool === 'yard' || tool === 'palace') && !editorMode;
  const bad = founding && !!getTile(gx, gy) && !canPlace(gx, gy, tool);
  placeWithTool(gx, gy);
  if (founding) {
    const t = getTile(gx, gy);
    if (bad) { const why = whyNot(gx, gy, tool); if (why) showToast(why); }
    else if (t && t.building === tool) showToast((tool === 'yard' ? 'Sklad' : 'Palác') + ' je postavený. Napoj ho cestou.');
  }
  // Úvodní stavby (palác, sklad, sýpka) jdou za sebou zdarma.
  if (['yard', 'palace', 'granary'].includes(tool) && !editorMode) setTimeout(() => {
    const need = ['yard', 'palace', 'granary'].find(id => !haveBuilding(id));
    if (need && need !== tool && (state.tool === null || state.tool === tool) && !toolBlock(need, mapHas()).hide) { state.tool = need; try { buildToolUI(); } catch (e) {} }
    else if (!need && state.tool === 'granary') { state.tool = null; try { buildToolUI(); } catch (e) {} }
  }, 1);
}
const haveBuilding = id => state.grid.some(r => r.some(q => q.building === id));
function placeWithTool(gx, gy) {
  const clicked = getTile(gx, gy);
  const tile = root(clicked);
  if (!tile) return;

  if (state.tool === 'inspect') {
    state.selected = { x: gx, y: gy };
    updateInspector();
    return;
  }

  const toolDef = TOOLS.find(t => t.id === state.tool);
  if (!toolDef) return;

  if (state.tool === 'demolish') {
    if(tile.salvage){const key=tile.salvage,[label,amount]=salvageTypes[key];delete tile.salvage;tile.ruin=false;
      if(!editorMode){if(key==='gold')state.gold+=amount;else{const yard=yards().find(t=>(t[key]||0)+amount<=YARD_LIMIT);if(yard)yard[key]=(yard[key]||0)+amount;else{state.starter||={};state.starter[key]=(state.starter[key]||0)+amount;}}showToast(`${label}: získáno ${amount} ${key==='gold'?'zl.':key==='stone'?'kamene':'dřeva'}.`,tile);}return;}

    if(tile.defGate){if(state.gold<2)return;state.gold-=2;tile.defGate=false;return;}
    if(tile.building==='palace'){showToast('Palác s pokladnou nelze zbourat.');return;}
    if(tile.gate){if(!editorMode){showToast('Zemskou cestu na okraji nelze zbourat.');return;}tile.gate=false;tile.building=null;return;}
    if(!tile.building&&!tile.owner&&!tile.ruin&&!editorMode&&(tile.terrain==='rock'||(tile.elevation>0&&tile.terrain!=='water'&&tile.terrain!=='forest'))){
      if(!campRef()){showToast('Skálu a terén upravují dělníci z pracovního tábora. Nejdřív postav tábor u cesty.');return;}
      tile.building='jobsite';tile.job=tile.terrain==='rock'?'rock':'level';tile.construction=0;tile.crew=[];tile.matsOk=true;tile.spawnT=1;tile.owner=null;
      showToast(tile.job==='rock'?'Skála označena k odstranění.':'Terén označen ke snížení.',tile);return;
    }
    if (tile.building || tile.ruin || tile.terrain === 'forest') {
      if (!editorMode&&state.gold < toolDef.cost) { showToast(T('broke')); return; }
      if(!editorMode)state.gold -= toolDef.cost;
      if(beautySources[tile.building])beautyGrid=null;
      clearPlot(tile);
      tile.estate=0;tile.paved=false;tile.family=null;
      tile.building = null;
      tile.ruin=false;tile.bridge=false;tile.defGate=false;
      tile.level = 0; tile.pop = 0; tile.stock = 0; tile.fireRisk = 0; tile.burning = false;tile.construction=undefined;tile.crew=null;tile.settlers=0;
      if (tile.terrain === 'forest') tile.terrain = 'grass';
      sfx('demolish');
    }
    return;
  }

  if(state.tool==='stoneroad'){
    if(!canPlace(gx,gy,'stoneroad')){sfx('error');showToast('Dlážděnou cestu lze položit jen na volnou souš nebo na obyčejnou cestu.');return;}
    if(!editorMode&&state.gold<costOf(toolDef)){showToast(T('broke'));return;}
    if(!spend('stoneroad',[0,0],true))return;
    if(tile.building!=='road'){state.tool='road';try{applyTool(gx,gy);}finally{state.tool='stoneroad';}if(tile.building!=='road')return;}
    if(!spend('stoneroad'))return;if(!editorMode)state.gold-=costOf(toolDef);
    tile.paved=true;sfx('stone');return;
  }
  if(tile.terrain==='water'&&state.tool!=='road'){showToast('Tady lze postavit jen most.');return;}
  if(!canPlace(gx,gy,state.tool)){
    sfx('error');const messages={manorK:'Rytířská tvrz vyžaduje palác, splněný milník První osada a volnou plochu 2 × 2.',manorM:'Kupecké sídlo vyžaduje palác, splněný milník První osada a volnou plochu 2 × 2.',manor:'Panský dvorec vyžaduje palác, splněný milník První osada (100 obyvatel) a volnou plochu 2 × 2.',hunt:'Lovecká chata potřebuje volné rovné políčko.',fowler:'Ptáčník potřebuje les do tří kroků a volné políčko.',fisher:'Rybář musí stát na volném rovném políčku přímo u vody.',pigpen:'Vepřín potřebuje volné rovné políčko.',apiary:'Včelín potřebuje volné louky do tří políček.',wharf:'Přístaviště potřebuje volnou rovnou parcelu přímo u vody.',claypit:'Hliniště patří na nivu nebo mokrou louku.',palace:'Palác potřebuje volnou plochu 2 × 2. Ve městě může stát jen jeden.',house:'Usedlost musí ležet nejvýš dva kroky od cesty.',wood:'Dřevorubec potřebuje přilehlou cestu a les do tří kroků.',quarry:'Kamenolom lze založit jen na volné skále. Provoz vyžaduje cestu přímo vedle lomu.',field:'Pole musí navazovat na hospodářství nebo na jeho jiné pole.'};
    showToast(messages[state.tool]||'Pro stavbu chybí volná souš.');return;
  }
  if (!editorMode&&state.gold < costOf(toolDef)) { showToast(T('broke')); return; }

  if(state.tool==='road'&&isWater(tile)&&!plannedBridgeAxes?.has(tile)){showToast('Most táhni napříč vodou od břehu ke břehu.');return;}
  const kind=state.tool==='wall'&&tile.building==='road'?'gate':state.tool==='road'&&tile.terrain==='water'?'bridge':state.tool;
  const free0=foundingFree(kind),deferred=!instantBuild&&!editorMode&&!free0&&!SITE_EXCLUDED.includes(kind),siteExtra=terrainExtras(tile,kind);
  if(!spend(kind,siteExtra,deferred))return;
  if(!editorMode)state.gold -= costOf(toolDef);
  if(kind==='gate'){tile.defGate=true;return;}
  tile.bridge=kind==='bridge';tile.bridgeAxis=plannedBridgeAxes?.get(tile)||null;
  tile.neglect=0;tile.neglectAlert=false;tile.peakLevel=0;tile.disease=0;tile.sickAlert=false;tile.family=null;tile.paved=false;tile.mphase=0;tile.mprog=0;tile.mstall=null;tile.soldiers=0;tile.weapons=0;tile.store=null;tile.seedGrant=0;tile.shipTimer=undefined;tile.hunger=0;tile.hungerAlert=false;tile.timber=0;tile.stone=0;tile.clay=0;tile.pottery=0;tile.linen=0;tile.potteryCover=0;tile.linenCover=0;tile.healthCover=0;tile.educationCover=0;tile.tavernCover=0;tile.fruitCover=0;tile.furnitureCover=0;tile.cheeseCover=0;tile.dyedCover=0;tile.jewelCover=0;tile.wool=0;tile.cloth=0;tile.dye=0;tile.slots=null;tile.toolsCover=0;tile.bathCover=0;tile.scriptCover=0;tile.out=0;tile.beer=0;tile.wax=0;tile.candles=0;tile.brewProgress=0;
  if (tile.terrain === 'forest') tile.terrain = 'grass';
  tile.building = state.tool;sfx(state.tool==='road'?'road':state.tool==='wall'?'stone':state.tool==='field'?'dirt':'place');if(['yard','palace'].includes(state.tool)&&!editorMode){const used=state.tool;setTimeout(()=>{const next=['yard','palace'].find(id=>!state.grid.some(r=>r.some(q=>q.building===id)));if(next&&state.tool===used){state.tool=next;cropPopup=null;buildToolUI();}else if(!next&&state.tool===used&&state.grid.flat().filter(q=>q.building===used&&!q.owner).length===1){state.tool=null;buildToolUI();}},0);}
  if(AUTO_PLOT[state.tool]&&!editorMode){const ft=tile,ht=state.tool,pt=AUTO_PLOT[ht];setTimeout(()=>{if(ft.building===ht&&state.tool===ht&&!plotCount(ft,pt)){state.tool=pt;cropPopup=null;buildToolUI();}},0);}if(beautySources[state.tool])beautyGrid=null;
  if(['chapel','church'].includes(tile.building))tile.patron=chosenSaint;
  if(tile.building==='quarry'&&!hasRoadAccess(gx,gy)){tile.noRoadAlert=true;showToast('Kamenolom nemá přilehlou cestu.',tile,true);}
  tile.rotation=rotation;tile.estate=0;
  if(state.tool==='field')tile.crop=chosenCrop();
  if(PLOTS[state.tool]&&state.tool!=='field'){const hh=hostFor(gx,gy,state.tool);tile.farmRef=[hh.x,hh.y];}
  if(state.tool==='field'){const farm=fieldFarm(gx,gy);tile.farmRef=[farm.x,farm.y];if(!editorMode){farm.store||={rye:0,wheat:0,flax:0,hops:0,madder:0};const add=Math.min(35,240-(farm.seedGrant||0));if(add>0){farm.store[tile.crop||'rye']+=add;farm.seedGrant=(farm.seedGrant||0)+add;}}}
  
  for(const q of area(gx,gy,state.tool)) if(q!==tile) {q.owner=[gx,gy];if(q.terrain==='forest')q.terrain='grass';}
  tile.level = 0;
  tile.pop = 0;
  tile.water = 0;
  tile.food = 0;
  tile.faith = 0;
  tile.fireRisk = 0;
  tile.stock = 0;
  if(state.tool==='yard'&&state.starter){tile.timber=state.starter.timber;tile.stone=state.starter.stone;state.starter.timber=0;state.starter.stone=0;}
  
  tile.progress = 0;
  tile.walkerTimer = 2;
  if(['yard','palace'].includes(tile.building))buildToolUI();
  tile.burning = false;
  tile.construction=undefined;tile.crew=null;tile.settlers=0;tile.matsOk=false;
  if(MONUMENTS[state.tool]&&editorMode)tile.mphase=MONUMENTS[state.tool].phases.length;
  if(editorMode&&state.tool==='house'){tile.level=editorHouseLevel;tile.peakLevel=editorHouseLevel;tile.pop=capacity(tile);}
  if(deferred){tile.construction=0;tile.crew=[];tile.siteExtra=siteExtra;tile.spawnT=1;if(!(costs[kind]||[0,0]).some(Boolean)&&!siteExtra[0]&&!siteExtra[1])tile.matsOk=true;}
}

let instantBuild=false;
const SITE_EXCLUDED=['castle','cathedral','royalpalace','road','wall','field','pasture','pigyard','hives','garden','statue','demolish','bridge','gate'];
const SITE_H={chandler:10,barracks:20,armory:12,tower:30,church:34,watch:30,scriptorium:18,medic:10,manor:26,manorK:30,manorM:26,goldsmith:12,mill:26,tavern:18,school:18,taxoffice:18,chapel:14,brewery:15,infirmary:14,court:15,guild:16,dairy:14,sheepfold:10,dyer:13,orchard:6,apiary:8,stall:8,fisher:9,pigpen:10,fowler:8};
function isSite(t){return !!t&&!!t.building&&t.construction<100;}
function buildSeconds(t){if(t.building==='jobsite')return MONTH_TIME*(t.job==='rock'?1.4:.9);const def=TOOLS.find(d=>d.id===t.building)||{cost:30};return MONTH_TIME*(t.building==='house'?1.2:1.5+def.cost/25);}
function guildRef(){const g=state.guildRef;return g&&g.building==='guild'&&!(g.construction<100)&&!g.burning&&state.grid[g.y]?.[g.x]===g?g:null;}
function palaceRef(){const p=state.palaceRef;return p&&p.building==='palace'&&state.grid[p.y]?.[p.x]===p?p:null;}
function campRef(){const c=state.campRef;return c&&c.building==='workcamp'&&!(c.construction<100)&&!c.burning&&state.grid[c.y]?.[c.x]===c?c:null;}
function refreshRefs(){state.campRef=state.grid.flat().find(t=>t.building==='workcamp'&&!isSite(t)&&!t.burning&&hasRoadAccess(t.x,t.y)&&(t.staff===undefined||t.staff>=.3))||null;state.guildRef=state.grid.flat().find(t=>t.building==='guild'&&!isSite(t)&&!t.burning&&hasRoadAccess(t.x,t.y)&&(t.staff===undefined||t.staff>=.3))||null;state.palaceRef=state.grid.flat().find(t=>t.building==='palace')||null;}
function takeMaterials(t){if(t.matsOk)return true;if(spend(t.building,t.siteExtra||[0,0],false,true)){t.matsOk=true;return true;}return false;}
function siteWalker(from,type,targetType,cond,onArrive,site){cond.allowSites=true;const ok=spawnCartWalker(from,type,'#c9a14a',targetType,cond,0,onArrive);if(ok)state.walkers[state.walkers.length-1].site=site;return ok;}
function sendPay(site,crew){
 const wage=crew.trained?6:4,pal=palaceRef();
 const ok=pal&&siteWalker(site,'builder','palace',q=>!q.burning,()=>{state.gold=Math.max(0,state.gold-wage);},site);
 if(!ok)state.gold=Math.max(0,state.gold-wage);
}
// Lovecká chata se staví i bez cesty: stavitelé se berou virtuálně, materiál ze skladu.
function trySpawnBuilder(t){
  if(t.building==='hunt'&&!hasRoadAccess(t.x,t.y)){
    t.crew=t.crew||[];
    if(t.crew.length>=2||(!guildRef()&&!palaceRef()))return;
    if(!t.matsOk&&!takeMaterials(t))return;
    t.crew.push({left:MONTH_TIME*.7,rate:1,trained:false});return;
  }
  return baseTrySpawnBuilder(t);
}
function baseTrySpawnBuilder(t){
 if(t.building==='jobsite'){
  const camp=campRef();if(!camp)return;
  const inb=state.walkers.filter(w=>w.site===t).length;if((t.crew||[]).length+inb>=3)return;
  siteWalker(camp,'laborer','jobsite',q=>q===t,site=>{if(isSite(site))site.crew.push({left:MONTH_TIME*.8,rate:2,trained:true});},t);return;
 }
 const guild=guildRef();
 if(t.building==='house'&&!guild)return;
 const inbound=state.walkers.filter(w=>w.type==='builder'&&w.site===t).length,maxCrew=guild?4:2;
 if((t.crew||[]).length+inbound>=maxCrew)return;
 const src=guild||palaceRef();if(!src)return;
 const trained=!!guild;
 const toSite=from=>siteWalker(from,'builder',t.building,q=>q===t,site=>{if(isSite(site))site.crew.push({left:MONTH_TIME*(trained?.9:.7),rate:trained?4:1,trained});},t);
 if(t.matsOk){toSite(src);return;}
 if(!yards().length){if(takeMaterials(t))toSite(src);return;}
 siteWalker(src,'builder','yard',q=>!q.burning,yard=>{if(takeMaterials(t))toSite(yard);},t);
}
function recomputeSlopes(list){
 const all=new Set();for(const t of list){all.add(t);for(const n of neighbors(t.x,t.y))all.add(n);}
 for(const t of all){if(t.building||t.owner)continue;t.slope=null;if(t.terrain==='rock')continue;const hi=neighbors(t.x,t.y).find(n=>n.elevation===t.elevation+1);if(hi)t.slope=[hi.x-t.x,hi.y-t.y];}
}
function completeJob(t){
 const job=t.job;t.building=null;t.construction=undefined;t.crew=null;t.job=null;t.matsOk=false;
 if(job==='rock'){t.terrain='grass';addMaterials(0,8);showToast(T('rock'),t);}
 else{t.elevation=Math.max(0,t.elevation-1);showToast('Terén upraven o jednu úroveň níž.',t);}
 recomputeSlopes([t]);beautyGrid=null;siteCache={key:'',stamp:0,tiles:[]};
}
function completeSite(t){
 if(t.building==='jobsite'){completeJob(t);return;}
 t.construction=100;t.crew=[];t.progress=0;t.walkerTimer=2;
 if(t.building==='house'){t.pop=Math.min(capacity(t),t.settlers||0);t.settlers=0;t.water=0;t.food=0;t.faith=0;}
 if(beautySources[t.building])beautyGrid=null;
 const def=TOOLS.find(d=>d.id===t.building);showToast(`Dokončeno: ${def?def.name:t.building}.\u0001${Tf('built')}`,t);
 if(['yard','granary'].includes(t.building))buildToolUI();
}
function siteTick(t,dt){
 t.crew=t.crew||[];const expired=[];let rate=0;
 for(const c of t.crew){c.left-=dt;if(c.left<=0)expired.push(c);else rate+=c.rate;}
 t.crew=t.crew.filter(c=>c.left>0);
 if(t.building==='house'&&(t.settlers||0)>0){if(!t.matsOk)takeMaterials(t);rate+=t.settlers*.7;}
 if(rate>0&&t.matsOk)t.construction=Math.min(100,t.construction+dt*rate*100/buildSeconds(t));
 for(const c of expired)sendPay(t,c);
 t.spawnT=(t.spawnT===undefined?1:t.spawnT)-dt;
 if(t.spawnT<=0){t.spawnT=guildRef()?MONTH_TIME*.25:MONTH_TIME*.55;trySpawnBuilder(t);}
 if(t.construction>=100)completeSite(t);
}
function siteInfo(t){
 let s=baseSiteInfo(t);
 if(t&&t.building&&t.building!=='jobsite'&&t.construction<100){try{s+=siteWhy(t);}catch{}}
 return s;
}
const hasActiveBuilding=b=>state.grid.flat().some(q=>q.building===b&&!q.owner);
function siteWhy(t){
 const block=[],slow=[],base=costs[t.building]||[0,0],ex=t.siteExtra||[0,0],need=[base[0]+ex[0],base[1]+ex[1]];
 const guild=guildRef(),pal=palaceRef();
 if(!pal&&!guild)block.push('chybí palác, odkud vycházejí stavitelé');
 if(!hasRoadAccess(t.x,t.y))block.push('staveniště nemá přilehlou cestu');
 if(!t.matsOk&&(need[0]||need[1])){
  const [wd,st]=materials();
  if(!yards().length)block.push(state.grid.flat().some(q=>q.building==='yard'&&!(q.construction<100)&&!q.burning)?'sklad nemá navázaný na cestu':'chybí sklad');
  else{
   if(wd<need[0])block.push('ve skladech je '+Math.floor(wd)+' dřeva, potřeba '+need[0]+(hasActiveBuilding('wood')?'':' – postav dřevorubce'));
   if(st<need[1])block.push('ve skladech je '+Math.floor(st)+' kamene, potřeba '+need[1]+(hasActiveBuilding('quarry')?'':' – postav kamenolom'));
  }
 }
 if(t.building==='house'&&!(t.settlers>0)&&!guild)block.push('bez cechu stavitelů staví domy jen osadníci, a ti ještě nedorazili');
 if(guild&&guild.staff!==undefined&&guild.staff<.3)slow.push('cech stavitelů má jen '+Math.round(guild.staff*100)+' % docházky');
 let s='';
 if(block.length){const m=block.join('; ');s+='<br><strong>Proč se nestaví:</strong> '+m.charAt(0).toUpperCase()+m.slice(1)+'.';}
 if(slow.length){const m=slow.join('; ');s+='<br><strong>Zpomaluje:</strong> '+m.charAt(0).toUpperCase()+m.slice(1)+'.';}
 return s;
}
function baseSiteInfo(t){
 if(t.building==='jobsite')return `Označeno: <strong>${t.job==='rock'?'odstranění skály':'snížení terénu o jednu úroveň'}</strong><br>Postup: ${Math.floor(t.construction)} %<br>Dělníci na místě: ${(t.crew||[]).length}${campRef()?'':'<br>Chybí pracovní tábor napojený na cestu'}<br>Zbouráním znovu označení zrušíš.`;
 const ph=t.construction<34?'Základy':t.construction<67?'Hrubá stavba':'Střecha a dokončování',def=TOOLS.find(d=>d.id===t.building);
 return `Staveniště: <strong>${def?def.name:t.building}</strong><br>Postup: ${Math.floor(t.construction)} % · ${ph}<br>`+
  (t.building==='house'?(t.settlers?`Dům staví ${t.settlers} osadníci${guildRef()?' s pomocí cechu':''}.`:'Pozemek čeká na osadníky.'):
  `Stavitelé na místě: ${(t.crew||[]).length}${t.matsOk?'':'<br>Čeká na materiál ze skladu'}${palaceRef()?'':'<br>Chybí palác'}`)+
  `<br>${guildRef()?'Cech stavitelů zrychluje práci.':'Bez cechu stavitelů jde stavba pomalu.'}`;
}
function computeStaffing(econ,dt){
 state.staffT=(state.staffT||0)-dt;if(state.staffT>0&&state.staff)return;state.staffT=1.5;
 const houses=[],works=[];
 for(const t of state.grid.flat()){
  if(!t.building||t.owner||t.construction<100)continue;
  if((t.building==='house'||isManor(t.building))&&t.pop>=1&&!t.burning)houses.push(t);
  else{const def=TOOLS.find(d=>d.id===t.building);if(def?.workers&&!t.burning)works.push(t);}
 }
 const center=t=>{const [w,h]=t.estate?[t.estate,t.estate]:dims(t.building,t.rotation||0);return [t.x+(w-1)/2,t.y+(h-1)/2];};
 const hc=houses.map(h=>[...center(h),h.pop*.65]),D=Math.max(1,econ.workersNeeded),map=new Map();
 for(const b of works){const [bx,by]=center(b);let sum=0;for(const [hx,hy,l] of hc){const d=Math.abs(hx-bx)+Math.abs(hy-by);sum+=l*Math.max(.06,Math.min(1,1-(d-6)/22));}b.staff=(needsRoadToWork(b)&&!hasRoadAccess(b.x,b.y))?0:Math.min(1,sum/D);map.set(b,b.staff);}
 state.staff=map;refreshRefs();consolidateStarter();
}
function needsRoadToWork(t){return ROAD_NEEDERS.has(t.building)&&t.building!=='house'&&!isManor(t.building)&&t.building!=='palace';}
const roadMemo=new WeakMap();
function roadOk(t){const now=state.simTime||0,m=roadMemo.get(t);if(m&&now-m.at<.5&&m.b===t.building)return m.v;const v=hasRoadAccess(t.x,t.y);roadMemo.set(t,{at:now,v,b:t.building});return v;}
function staffOf(t,econ){if(needsRoadToWork(t)&&!roadOk(t))return 0;return state.staff?.get(t)??econ.efficiency;}
function staffLine(t){const def=TOOLS.find(d=>d.id===t.building);if(!def?.workers||t.staff===undefined)return '';return `<br>Docházka pracovníků: ${Math.round(t.staff*100)} %${t.staff<.5?' — lidé sem nechtějí chodit z tak daleka':''}`;}
// Palác dává městu 5 obyvatel zdarma.
function getEconomyStats(){
 const r=baseEconomyStats.apply(this,arguments);
 try{
  if(typeof palaceRef==='function'&&palaceRef()){
   r.pop+=5;
   r.availableWorkers=Math.floor(r.pop*.65);
   r.efficiency=r.workersNeeded===0?1:Math.min(1,r.availableWorkers/r.workersNeeded);
  }
 }catch(e){}
 return r;
}
function baseEconomyStats() {
  let pop = 0, workersNeeded = 0, totalGrain = 0;
  for (let y = 0; y < mapH; y++) {
    for (let x = 0; x < mapW; x++) {
      const t = state.grid[y][x];
      if (!t.building||t.construction<100) continue;
      if(t.building==='house'||isManor(t.building))pop+=Math.floor(t.pop);
      if (t.building === 'granary'||t.building==='market'||t.building==='stall') totalGrain += Math.floor(t.stock);
      const def = TOOLS.find(d => d.id === t.building);
      if(def&&def.workers)workersNeeded+=def.workers;if(t.building==='field'&&t.farmRef&&getTile(...t.farmRef)?.building==='farm')workersNeeded++;
    }
  }
  const availableWorkers = Math.floor(pop * 0.65);
  const efficiency = workersNeeded === 0 ? 1 : Math.min(1, availableWorkers / workersNeeded);
  return { pop, availableWorkers, workersNeeded, efficiency, totalGrain };
}

// Vozíčka s jídlem nesou s sebou část chleba z domovské sýpky.
function spawnRandomWalker(h,type,color,steps,goods){
 const n=state.walkers.length;
 spawnRandomCore(h,type,color,steps,goods);
 if(type==='food'&&h&&goods&&!goods.nofood&&state.walkers.length>n){
  const use=Math.min(10,h.breadStock||0);
  if(use>0){h.breadStock-=use;state.walkers[state.walkers.length-1].bread=use>=5;}
 }
}
function spawnRandomCore(homeTile, type, color, steps, goods=null) {
  const opts=adjacentRoads(homeTile.x,homeTile.y);
  const startRoad=opts[Math.floor(Math.random()*opts.length)];
  if (!startRoad) return;
  const wk={
    mode: 'random',
    home: homeTile,
    type,
    color,
    x: startRoad.x,
    y: startRoad.y,
    tx: startRoad.x,
    ty: startRoad.y,
    prevX: -1,
    prevY: -1,
    progress: 1,
    stepsLeft: steps,goods
  };
  if(type==='resident'&&homeTile.building==='house')wk.homeTile=root(homeTile);
  state.walkers.push(wk);
}

const YKIND={timber:'timber',stone:'stone',cart_grain:'grain',hops:'hops'};
const GKIND=t=>({bread:'bread',saltfish:'saltfish',ham:'ham'})[t]||'food';
function acceptOk(q,kind){return !q.accept||q.accept[kind]!==false;}
const YK=['timber','stone','grain','hops'];
const YGOOD={timber:'timber',stone:'stone',cart_grain:'grain',hops:'hops'};
const FKIND={bread:'bread',saltfish:'saltfish',ham:'ham'};
const has4=(kinds,k)=>kinds.includes(k)||kinds.length<4;
const yardOk=(q,k,a)=>{const kinds=YK.filter(x=>(q[x]||0)>0),tot=YK.reduce((n,x)=>n+(q[x]||0),0);return tot+a<=YARD_LIMIT&&has4(kinds,k);};
const granOk=(q,k,a)=>(q.stock||0)+a<=GRANARY_LIMIT&&has4(granaryRows(q).map(r=>r[0]),k);
// Povoz s nákladem. Sklady a sýpky přijímají jen zaškrtnuté zboží a mají limity; nikým nepřijatý vozík čeká na cestě.
const cartSpawnHooks=[]; // moduly se přihlašují: (výsledek, domov, typ, náklad)
function spawnCartWalker(h,type,color,tt,cond,payload,onArrive){
 const r=spawnCartChecked(h,type,color,tt,cond,payload,onArrive);
 for(const hook of cartSpawnHooks)hook(r,h,type,payload);
 return r;
}
function spawnCartChecked(h,type,color,tt,cond,payload,onArrive){
 {
  const tg=[].concat(tt),toYard=tg.includes('yard')&&YKIND[type],toGran=tg.includes('granary')&&type!=='buyer'&&type!=='builder'&&!toYard;
  if(toYard||toGran){
   const kind=toYard?YKIND[type]:GKIND(type),b=toYard?'yard':'granary',c0=cond;
   const wrapped=q=>(!c0||c0(q))&&(q.building!==b||acceptOk(q,kind));
   if(c0&&c0.allowSites)wrapped.allowSites=true;
   cond=wrapped;
  }
 }
 if(type==='buyer'&&onArrive){const oa=onArrive;onArrive=(target,home)=>{
  const b=Math.max(0,(target.foodKinds&&target.foodKinds.bread)||0),s0=home.stock||0;
  oa(target,home);
  const took=Math.max(0,(home.stock||0)-s0);
  home.breadStock=Math.min(home.stock||0,(home.breadStock||0)+Math.min(took,b));
 };}
 const tg=[].concat(tt),toYard=tg.includes('yard')&&!!YGOOD[type],toGran=tg.includes('granary')&&type!=='buyer'&&type!=='builder';
 if(!toYard&&!toGran)return launchCart(h,type,color,tt,cond,payload,onArrive);
 const amt=Number(payload)||10,kind=toYard?YGOOD[type]:(FKIND[type]||'food');
 const wrapped=q=>(!cond||cond(q))&&(toYard?(q.building!=='yard'||yardOk(q,kind,amt)):(q.building!=='granary'||granOk(q,kind,amt)));
 if(cond&&cond.allowSites)wrapped.allowSites=true;
 if(launchCart(h,type,color,tt,wrapped,payload,onArrive))return true;
 if(!h||state.walkers.some(w=>w.stuck&&w.home===h))return false;
 const start=findAdjacentRoad(h.x,h.y);if(!start)return false;
 if(!findPathToBuilding(start,tt,q=>!q.burning))return false;
 const msg=toYard?'Žádný sklad nechce přijmout toto zboží.':'Žádná sýpka nechce přijmout toto jídlo.';
 state.walkers.push({mode:'free',stuck:true,type,color,home:h,x:start.x,y:start.y,tx:start.x,ty:start.y,prevX:-1,prevY:-1,progress:0,stepsLeft:99,retry:[h,type,color,tt,wrapped,payload,onArrive],msg});
 showToast(msg,h,true);
 return true;
}
function launchCart(homeTile, type, color, targetType, conditionFn, payload, onArrive) {
  const startRoad = findAdjacentRoad(homeTile.x, homeTile.y);
  if (!startRoad) return false;
  const res = findPathToBuilding(startRoad, targetType, conditionFn);
  if (!res) return false;
  state.walkers.push({
    mode: 'path',
    type,
    color,
    path: res.path,
    pathIdx: 0,
    target: res.target,
    home: homeTile,
    x: startRoad.x,
    y: startRoad.y,
    tx: startRoad.x,
    ty: startRoad.y,
    progress: 1,
    payload,
    onArrive
  });
  return true;
}

function cartCap(w){const p=w?.path||[];if(!p.length)return 1;const n=p.filter(q=>q&&getTile(q.x,q.y)?.paved).length;return n/p.length>=.6?1.5:1;}
function capCart(make){const c={cap:1},ok=make(c);if(ok)c.cap=cartCap(state.walkers[state.walkers.length-1]);return ok;}
function granaryRows(t){
 let left=Math.max(0,t.stock||0);const rows=[];
 for(const id of ['bread','saltfish','ham']){const n=Math.min(left,t.foodKinds?.[id]||0);if(n>0){rows.push([id,n]);left-=n;}}
 if(left>0)rows.push(['food',left]);return rows;
}
function addGranaryFood(t,id,n){const amount=Math.max(0,Math.min(n,GRANARY_LIMIT-(t.stock||0)));t.foodKinds=Object.fromEntries(granaryRows(t).filter(([id])=>id!=='food'));t.foodKinds[id]=(t.foodKinds[id]||0)+amount;t.stock=(t.stock||0)+amount;}
function takeGranaryFood(t,n){let rest=n;const kept={};for(const [id,m] of granaryRows(t)){const take=Math.min(rest,m);rest-=take;if(id!=='food'&&m>take)kept[id]=m-take;}t.foodKinds=kept;t.stock-=n;}
function industrialCart(t,key,target,stock,amount){
 if(t&&t.building==='fisher'&&key==='fish')return false; // rybář nosí ryby sám
 if(t&&t.building==='hunt'&&key==='game')return false; // lovec má vlastní zvěřinu
 if(key==='cart_grain'&&target==='yard'&&stock==='grain'){
  const inYard=yards().reduce((a,y)=>a+(y.grain||0),0);
  const miller=state.grid.some(q=>(q.building==='mill'||q.building==='brewery')&&!q.owner&&!(q.construction<100)&&!q.burning);
  if(!(miller&&inYard<60)){
   const ok=spawnCartWalker(t,'cart_grain','#ad936f','granary',q=>!q.burning&&(q.stock||0)<=GRANARY_LIMIT-amount,amount,null);
   if(ok)state.walkers[state.walkers.length-1].foodDrop=amount;
   return ok;
  }
 }
 return spawnCartWalker(t,key,'#ad936f',target,q=>!q.burning&&(q[stock]||0)<=80-amount,amount,q=>{q[stock]=Math.min(80,(q[stock]||0)+amount);});
}
function applyWalkerEffect(w,rt){
 applyEffectCore(w,rt);
 if(w.type!=='food'||!w.bread||!rt)return;
 const nb=neighbors(rt.x,rt.y);
 const set=new Set([...nb,...nb.filter(q=>!q.slope&&q.terrain!=='water'&&q.terrain!=='rock'&&q.elevation===rt.elevation).flatMap(q=>neighbors(q.x,q.y).filter(t=>root(t).building==='house'&&t.elevation===rt.elevation))].map(root));
 for(const n of set)if(n&&n.building&&n.building!=='road'&&!(n.construction<100)&&HOMES.includes(n.building))n.breadCover=100;
}
function applyEffectCore(walker, roadTile) {
  if(walker.type==='watch')for(const q of neighbors(roadTile.x,roadTile.y))if(q.ruin){q.clearVisits=(q.clearVisits||0)+1;if(q.clearVisits>=3){q.ruin=false;q.clearVisits=0;}}

  for (const n of new Set([...neighbors(roadTile.x, roadTile.y),...neighbors(roadTile.x, roadTile.y).filter(q=>!q.slope&&q.terrain!=='water'&&q.terrain!=='rock'&&q.elevation===roadTile.elevation).flatMap(q=>neighbors(q.x,q.y).filter(t=>root(t).building==='house'&&t.elevation===roadTile.elevation))].map(root))) {
    if (!n.building || n.building === 'road' || n.construction<100) continue;
    if(HOMES.includes(n.building)){if(walker.type==='healer')n.healthCover=100;if(walker.type==='teacher')n.educationCover=100;if(walker.type==='bather'){n.bathCover=100;n.healthCover=Math.max(n.healthCover||0,70);}if(walker.type==='scribe'){n.scriptCover=100;n.educationCover=Math.max(n.educationCover||0,70);n.faith=Math.max(n.faith||0,40);}if(walker.type==='drink'){n.tavernCover=100;n.crime=Math.max(0,(n.crime||0)-12);}}
    if (walker.type === 'water' && HOMES.includes(n.building)) n.water = 100;
    if(walker.type==='food'&&HOMES.includes(n.building)){if(!walker.goods?.nofood)n.food=100;if(walker.goods)for(const key of GOODS_KEYS)if(walker.goods[key])n[key+'Cover']=100;}
    if (walker.type === 'faith' && HOMES.includes(n.building)) n.faith = 100;
    if(walker.type==='taxman'&&HOMES.includes(n.building)&&(n.taxDue||0)>0){const paid=n.taxDue;n.taxDue=0;state.gold+=Math.floor(paid*(activeBless('wenceslas')?1.25:1));}
    if(walker.type==='soldier'&&HOMES.includes(n.building))n.crime=Math.max(0,(n.crime||0)-15);
    if(walker.type==='reeve'&&HOMES.includes(n.building))n.crime=Math.max(0,(n.crime||0)-40);
    if (walker.type === 'watch') {
      n.fireRisk = 0;n.watchCover=MONTH_TIME*5;
      if (n.burning) n.burning = false;
    }
  }
}

const portraitFiles={"wenceslas": ["https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Wenceslaus_vinice.jpg/250px-Wenceslaus_vinice.jpg", "https://commons.wikimedia.org/wiki/File:Wenceslaus_vinice.jpg"], "nicholas": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/St._Nicholas%2C_Bishop_of_Myra%2C_gives_secretly_dowries_to_three_poor_girls_-_Book_of_hours_Simon_de_Varie_-_KB_74_G37_-_084r_min.jpg/250px-St._Nicholas%2C_Bishop_of_Myra%2C_gives_secretly_dowries_to_three_poor_girls_-_Book_of_hours_Simon_de_Varie_-_KB_74_G37_-_084r_min.jpg", "https://commons.wikimedia.org/wiki/File:St._Nicholas%2C_Bishop_of_Myra%2C_gives_secretly_dowries_to_three_poor_girls_-_Book_of_hours_Simon_de_Varie_-_KB_74_G37_-_084r_min.jpg"], "martin": ["https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/La_charit%C3%A9_de_saint_Martin.jpg/250px-La_charit%C3%A9_de_saint_Martin.jpg", "https://commons.wikimedia.org/wiki/File:La_charit%C3%A9_de_saint_Martin.jpg"], "barbara": ["https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Hl_Barbara_um_1470.jpg/250px-Hl_Barbara_um_1470.jpg", "https://commons.wikimedia.org/wiki/File:Hl_Barbara_um_1470.jpg"], "elizabeth": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Saint_Elizabeth_of_Hungary_by_Master_IE_-_BMA.jpg/250px-Saint_Elizabeth_of_Hungary_by_Master_IE_-_BMA.jpg", "https://commons.wikimedia.org/wiki/File:Saint_Elizabeth_of_Hungary_by_Master_IE_-_BMA.jpg"], "george": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/St_George_Royal19BXVII_109.jpg/250px-St_George_Royal19BXVII_109.jpg", "https://commons.wikimedia.org/wiki/File:St_George_Royal19BXVII_109.jpg"]};
