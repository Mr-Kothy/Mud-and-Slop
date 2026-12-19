const terrainRules={grass:['Louka','Rovný základ bez postihu.',0,1,1],fertile:['Niva','Pole dávají dvojnásobný základní výnos.',0,2,1],bank:['Písčitý břeh','Lehčí půda: sklizeň je slabší.',0,.75,1],heath:['Vřesoviště','Nižší výnos polí a vyšší požární riziko.',0,.65,1.35],scree:['Suťoviště','Stavby potřebují 2 kameny navíc na vyrovnání.',2,.45,1],marsh:['Mokrá louka','Stavby potřebují 2 dřeva na rošt; nižší riziko požáru.',0,.75,.65],forest:['Les','Zdroj dřeva; stavba les odstraní.',0,1,1],rock:['Skála','Lze na ní založit kamenolom.',0,0,1],water:['Řeka','Průchod jen po mostě.',0,0,1]};
const beautySources={castle:[5,10],cathedral:[5,16],royalpalace:[6,22],garden:[3,17],statue:[4,23],quarry:[5,-29]};
let beautyGrid=null;
function rebuildBeauty(){
 beautyGrid=Array.from({length:mapH},()=>Array(mapW).fill(0));
 for(const row of state.grid)for(const t of row){const a=beautySources[t.building];if(!a)continue;const [r,v]=a;
   for(let y=Math.max(0,t.y-r);y<=Math.min(mapH-1,t.y+r);y++)for(let x=Math.max(0,t.x-r);x<=Math.min(mapW-1,t.x+r);x++){
     const d=Math.abs(x-t.x)+Math.abs(y-t.y);if(d<=r)beautyGrid[y][x]+=Math.round(v*(r+1-d)/(r+1));
   }
 }
}
function appeal(t){if(!beautyGrid)rebuildBeauty();const cells=area(t.x,t.y,t.building);return Math.round(cells.reduce((sum,q)=>sum+beautyGrid[q.y][q.x],0)/cells.length);}
function healthUse(t){return t.healthCover>20?.75:1;}
function nobleNeeds(t){
 const road=['Napojení na cestu',hasRoadAccess(t.x,t.y)],base=[road,['Voda',t.water>20],['Jídlo',t.food>20]];
 if(t.building==='manorM')return [...base,['Keramika',t.potteryCover>15],['Plátno',t.linenCover>15],['Atraktivita alespoň +10',appeal(t)>=10]];
 if(t.building==='manorK')return [...base,['Duchovní péče',t.faith>20],['Dohled ponocných',(t.watchCover||0)>0],['Nářadí z tržiště',t.toolsCover>15],['Pivo z hospody',t.tavernCover>15],['Šperky od zlatníka',t.jewelCover>15],['Barvené sukno z tržiště',t.dyedCover>15],['Atraktivita alespoň +25',appeal(t)>=25],['Zločin nejvýš 10 %',(t.crime||0)<=10]];
 return [...base,['Duchovní péče',t.faith>20],['Keramika',t.potteryCover>15],['Plátno',t.linenCover>15],['Pivo z hospody',t.tavernCover>15],['Nábytek z tržiště',t.furnitureCover>15],['Ovoce z tržiště',t.fruitCover>15],['Atraktivita alespoň +18',appeal(t)>=18],['Zločin nejvýš 25 %',(t.crime||0)<=25]];
}
function terrainExtras(t,type){if(['palace','yard'].includes(type))return [0,0];const build=!['road','wall','field','pasture','pigyard','hives','demolish'].includes(type);return build?[t.terrain==='marsh'?2:0,terrainRules[t.terrain]?.[2]||0]:[0,0];}
function nearResource(x,y,terrain){for(let j=y-3;j<=y+3;j++)for(let i=x-3;i<=x+3;i++){const t=getTile(i,j);if(t&&Math.abs(i-x)+Math.abs(j-y)<=3&&t.terrain===terrain&&!t.building&&!t.ruin)return true;}return false;}
function houseRoad(x,y){const t=getTile(x,y);return [...neighbors(x,y),...neighbors(x,y).flatMap(q=>q.terrain!=='water'&&q.terrain!=='rock'&&!q.slope&&q.elevation===t.elevation?neighbors(q.x,q.y):[])].find(q=>q.building==='road'&&!q.slope&&q.elevation===t.elevation);}
const SLOPE_OK=['pasture','pigyard','hives'];
const isMeadow=q=>q&&['grass','fertile','heath'].includes(q.terrain)&&!q.building&&!q.owner&&!q.ruin;
function meadowCount(hx,hy,excl=[]){let n=0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){if(!i&&!j)continue;const q=getTile(hx+i,hy+j);if(isMeadow(q)&&!excl.some(e=>e===q||(e.x===q.x&&e.y===q.y)))n++;}return n;}
const PLOTS={field:{host:'farm',range:2},pasture:{host:'sheepfold',range:2},pigyard:{host:'pigpen',range:2},hives:{host:'apiary',range:1}};
const AUTO_PLOT={farm:'field',sheepfold:'pasture',pigpen:'pigyard',apiary:'hives'};
function plotsOf(h,type){return state.grid.flat().filter(q=>q.building===type&&q.farmRef?.[0]===h.x&&q.farmRef?.[1]===h.y);}
function plotCount(h,type){let n=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const q=getTile(h.x+i,h.y+j);if(q&&q.building===type&&q.farmRef?.[0]===h.x&&q.farmRef?.[1]===h.y)n++;}return n;}
function plotFactor(h,type){return Math.min(2,.3*plotCount(h,type));}
function farmFields(t){return plotsOf(t,'field');}
function hostFor(x,y,type){
 const cfg=PLOTS[type],c=getTile(x,y);if(!cfg||!c)return null;let best=null,bd=1e9;
 for(let j=-cfg.range;j<=cfg.range;j++)for(let i=-cfg.range;i<=cfg.range;i++){
  const q=getTile(x+i,y+j);if(!q||q.owner||q.building!==cfg.host||q.burning||(q.elevation!==c.elevation&&!SLOPE_OK.includes(type)))continue;
  const d=Math.max(Math.abs(i),Math.abs(j))*10+Math.abs(i)+Math.abs(j)+plotCount(q,type)*.01;if(d<bd){bd=d;best=q;}
 }
 return best;
}
function fieldFarm(x,y){return hostFor(x,y,'field');}
// Lovecká chata stojí na libovolném volném rovném poli: kontroly jako v editoru.
function canPlace(x,y,type){
  if(type!=='hunt'||editorMode)return baseCanPlace(x,y,type);
  const e=editorMode;editorMode=true;try{return baseCanPlace(x,y,type);}finally{editorMode=e;}
}
function whyNot(x,y,type){
  if(type!=='hunt'||editorMode)return baseWhyNot(x,y,type);
  const e=editorMode;editorMode=true;try{return canPlace(x,y,type)?null:baseWhyNot(x,y,type);}finally{editorMode=e;}
}
function baseCanPlace(x,y,type){
 const cell=getTile(x,y);if(type==='stoneroad'){if(!cell)return false;if(cell.building==='road')return !cell.paved&&!cell.bridge&&!cell.gate&&!cell.defGate;if(cell.terrain==='water')return false;return canPlace(x,y,'road');}if(MONUMENTS[type]&&state.grid.some(r=>r.some(q=>q.building===type&&!q.owner)))return false;if(isManor(type)&&!editorMode&&(!manorUnlocked()||!state.grid.flat().some(t=>t.building==='palace')))return false;if((type==='hunt'||type==='fowler')&&!editorMode&&!nearResource(x,y,'forest'))return false;if(type==='apiary'&&!editorMode&&meadowCount(x,y)<1)return false;if((type==='wharf'||type==='fisher')&&(!cell||!neighbors(x,y).some(q=>q.terrain==='water'&&!q.bridge)))return false;if(type==='wharf'&&(!cell||!neighbors(x,y).some(q=>q.terrain==='water'&&!q.bridge)))return false;if(type==='claypit'&&!['fertile','marsh'].includes(cell?.terrain))return false;if(type==='palace'&&state.grid.flat().some(t=>t.building==='palace'))return false;if(type==='wall'&&cell?.building==='road')return !cell.bridge&&!cell.defGate;
 if(!editorMode&&type==='house'&&!houseRoad(x,y))return false;
 if(PLOTS[type]&&!hostFor(x,y,type))return false;if(type==='hives'&&!editorMode){const hh=hostFor(x,y,type);if(meadowCount(hh.x,hh.y,[cell])<1)return false;}
 if(!editorMode&&type==='wood'&&(!nearResource(x,y,'forest')||!placeRoadAccess(x,y,'wood')))return false;
 if(type==='quarry')return !!cell&&cell.terrain==='rock'&&!cell.building&&!cell.owner&&!cell.ruin;
 return area(x,y,type).every(q=>q&&!q.building&&!q.owner&&!q.ruin&&(q.terrain!=='water'||type==='road')&&q.terrain!=='rock'&&(!q.slope||type==='road'||type==='wall'||SLOPE_OK.includes(type))&&(['road','wall'].includes(type)||SLOPE_OK.includes(type)||q.elevation===getTile(x,y).elevation));
}
function baseWhyNot(x,y,type){
 if(canPlace(x,y,type))return null;
 const cell=getTile(x,y);if(!cell)return 'Mimo mapu.';
 const tiles=area(x,y,type);if(tiles.some(q=>!q))return 'Půdorys by přesáhl okraj mapy.';
 if(isManor(type)&&!editorMode){if(!state.grid.flat().some(t=>t.building==='palace'))return 'Dvorec vyžaduje postavený palác.';if(!manorUnlocked())return 'Dvorec se odemkne po milníku První osada (100 obyvatel).';}
 if(type==='palace'&&state.grid.flat().some(t=>t.building==='palace'))return 'Palác už ve městě stojí.';
 if(MONUMENTS[type]&&state.grid.some(r=>r.some(q=>q.building===type&&!q.owner)))return MONUMENTS[type].name+' už ve městě stojí nebo se staví.';
 if(type==='wharf'&&!neighbors(x,y).some(q=>q.terrain==='water'&&!q.bridge))return 'Přístaviště musí přímo sousedit s vodou.';if(type==='fisher'&&!neighbors(x,y).some(q=>q.terrain==='water'&&!q.bridge))return 'Rybář musí stát přímo u vody.';
 if(type==='claypit'&&!['fertile','marsh'].includes(cell.terrain))return 'Hliniště patří jen na nivu nebo mokrou louku.';
 if(type==='quarry'&&cell.terrain!=='rock')return 'Kamenolom lze založit jen na volné skále.';
 if((type==='hunt'||type==='wood'||type==='fowler')&&!editorMode&&!nearResource(x,y,'forest'))return 'Do tří kroků chybí les.';
 if(type==='apiary'&&!editorMode&&meadowCount(x,y)<1)return 'Včelín potřebuje volné louky do tří políček.';
 if(type==='wood'&&!editorMode&&!placeRoadAccess(x,y,'wood'))return 'Dřevorubec potřebuje cestu přímo u stavby.';
 if(type==='house'&&!editorMode&&!houseRoad(x,y))return 'Dům musí stát nejvýš dva kroky od cesty.';
 if(type==='hives'&&hostFor(x,y,type)&&!editorMode&&meadowCount(hostFor(x,y,type).x,hostFor(x,y,type).y,[cell])<1)return 'Úl by zastavěl poslední louku v dosahu včelína. Včelám musí nějaká zůstat.';
 if(PLOTS[type]&&!hostFor(x,y,type)){const hn=TOOLS.find(d=>d.id===PLOTS[type].host)?.name||'budovu';return `Musí ležet do ${PLOTS[type].range===1?'sousedního políčka':PLOTS[type].range+' polí'} od stavby: ${hn.toLowerCase()}.`;}
 const base=cell.elevation;
 for(const q of tiles){
  if(q.ruin)return q.salvage?'Nejdřív odklidit zbytky nástrojem Bourání.':'Nejdřív odklidit suť nástrojem Bourání.';
  if(q.building||q.owner)return 'Políčko je už obsazené.';
  if(q.terrain==='water'&&type!=='road')return 'Na vodě nelze stavět; přes řeku vede jen most.';
  if(q.terrain==='rock')return 'Skála: postav kamenolom, nebo jinde.';
  if(q.slope&&!['road','wall'].includes(type))return 'Svah: potřebuješ rovné políčko.';
  if(q.elevation!==base)return 'Půdorys leží přes dvě výškové úrovně.';
 }
 return 'Na tomto místě nelze stavět.';
}
const SITE_TYPES=['fisher','fowler','wharf','claypit','quarry','hunt','apiary','wood','manor','manorK','manorM','palace','granary','yard'];
let siteCache={key:'',stamp:0,tiles:[]};
function siteTiles(type){
 const key=type+'|'+rotation+'|'+state.grid.flat().filter(t=>t.building).length;
 if(siteCache.key===key&&performance.now()-siteCache.stamp<500)return siteCache.tiles;
 const out=new Set(),needsRoad=ROAD_NEEDERS.has(type);
 for(const t of state.grid.flat()){
  const p=gridToScreen(t.x,t.y);if(p.x<-140||p.x>canvas.width+140||p.y<-120||p.y>canvas.height+120)continue;
  if(!canPlace(t.x,t.y,type))continue;
  const cells=area(t.x,t.y,type).filter(Boolean);
  if(needsRoad){
   const near=[...new Set(cells.flatMap(c=>neighbors(c.x,c.y)))].filter(q=>!cells.includes(q)&&q.building==='road'&&cells.some(c=>Math.abs(c.x-q.x)+Math.abs(c.y-q.y)===1&&roadTouches(q,c)));
   if(!near.length)continue;
  }
  for(const c of cells)out.add(c);
 }
 const tiles=[...out];siteCache={key,stamp:performance.now(),tiles};return tiles;
}
let hudFrame=[];const hudPool=[];
function hudLabel(text,x,y,cls,color){hudFrame.push([text,x,y,cls,color]);}
function flushHud(){
 try{for(const w of state.walkers){if(!w.stuck)continue;const p=gridToScreen(w.x,w.y);hudLabel(w.msg||'Nikdo nepřijme zboží',Math.max(20,Math.min(canvas.width-20,p.x)),Math.max(18,p.y-22),'reason');}}catch(e){}
 const r=drawHudLabels.apply(this,arguments);
 if(frontOpen())for(const el of document.querySelectorAll('#hud-labels > *'))el.hidden=true;
 return r;
}
function drawHudLabels(){
 const box=document.getElementById('hud-labels');if(!box)return;const rx=(canvas.clientWidth||canvas.width*2)/canvas.width,ry=(canvas.clientHeight||canvas.height*2)/canvas.height;
 hudFrame.forEach(([text,x,y,cls,color],i)=>{let el=hudPool[i];if(!el){el=document.createElement('div');hudPool[i]=el;box.appendChild(el);}
  if(el._t!==text){el.textContent=text;el._t=text;}if(el._c!==cls){el.className='hud-label '+cls;el._c=cls;}el.style.color=color||'';el.style.left=Math.round(x*rx)+'px';el.style.top=Math.round(y*ry)+'px';el.hidden=false;});
 for(let i=hudFrame.length;i<hudPool.length;i++)hudPool[i].hidden=true;hudFrame=[];
}
function drawReason(t,text){const p=gridToScreen(t.x,t.y);hudLabel(text,Math.max(20,Math.min(canvas.width-20,p.x)),Math.max(18,p.y-4),'reason');}
function mergeEstates(){
 for(const size of [3,2])for(const t of state.grid.flat()){
   if(t.building!=='house'||t.estate||t.level<4)continue;
   const plots=Array.from({length:size*size},(_,i)=>getTile(t.x+i%size,t.y+Math.floor(i/size)));
   if(!plots.every(q=>q?.building==='house'&&!q.estate&&!q.burning&&q.level>=4&&q.elevation===t.elevation))continue;
   t.pop=plots.reduce((a,q)=>a+q.pop,0);t.estate=size;
   for(const q of plots.slice(1)){q.building=null;q.owner=[t.x,t.y];q.pop=0;}
   showToast(`Usedlosti se spojily ve velký statek ${size} × ${size}.`);
 }
}
function clearPlot(t){for(const q of area(t.x,t.y,t.building)){if(q) delete q.owner;}}
function rampInto(road,q){return !!road.slope&&q.elevation===road.elevation+1&&road.x+road.slope[0]===q.x&&road.y+road.slope[1]===q.y;}
function roadTouches(road,cell){return road.building==='road'&&((!road.slope&&road.elevation===cell.elevation)||rampInto(road,cell));}
function adjacentRoads(x,y){const t=getTile(x,y);if(!t||!t.building)return [];const tiles=area(x,y,t.building);return perimeter(x,y).filter(r=>r.building==='road'&&tiles.some(c=>Math.abs(c.x-r.x)+Math.abs(c.y-r.y)===1&&roadTouches(r,c)));}
// Přístup k cestě pro budovu, která ještě nestojí (hasRoadAccess čte stojící budovu na políčku).
function placeRoadAccess(x,y,type){const tiles=area(x,y,type).filter(Boolean);const ring=[...new Set(tiles.flatMap(q=>neighbors(q.x,q.y)))].filter(q=>!tiles.includes(q));return ring.some(r=>r.building==='road'&&tiles.some(c=>Math.abs(c.x-r.x)+Math.abs(c.y-r.y)===1&&roadTouches(r,c)));}
function hasRoadAccess(x, y) {
  if(getTile(x,y)?.building==='house')return area(x,y,'house').some(q=>houseRoad(q.x,q.y));
  return adjacentRoads(x,y).length>0;
}

function findAdjacentRoad(x, y) {
  const r = adjacentRoads(x,y);
  return r.length ? r[Math.floor(Math.random() * r.length)] : null;
}

// BFS pathfinding along roads to a target building type
function findPathToBuilding(startRoad, targetType, conditionFn) {
  const queue = [[startRoad]];
  const visited = new Set([startRoad.x + ',' + startRoad.y]);

  while (queue.length > 0) {
    const path = queue.shift();
    const curr = path[path.length - 1];
    // Check if any neighbor is the desired target building
    const adjacent=neighbors(curr.x,curr.y);
    const candidates=(targetType==='house'||targetType==='jobsite')?[...new Set([...adjacent,...adjacent.filter(q=>!q.slope&&q.terrain!=='water'&&q.terrain!=='rock'&&q.elevation===curr.elevation).flatMap(q=>neighbors(q.x,q.y))])]:adjacent;
    for (const q of candidates) {
      const n=root(q);
      if ([].concat(targetType).includes(n.building) && (!(n.construction<100)||conditionFn?.allowSites) && ((!curr.slope && (q.elevation===curr.elevation||targetType==='jobsite'))||rampInto(curr,q)) && (!conditionFn || conditionFn(n))) {
        return { path, target: n };
      }
    }
    for (const n of neighbors(curr.x, curr.y)) {
      if (n.building === 'road' && roadLink(curr,n)) {
        const key = n.x + ',' + n.y;
        if (!visited.has(key)) {
          visited.add(key);
          queue.push([...path, n]);
        }
      }
    }
  }
  return null;
}

