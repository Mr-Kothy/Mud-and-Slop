const missions=[
 ['Králův list','Král pověřil pana Barnabáše, aby u zemské cesty založil první osadu.',45,65,'market',2101],
 ['U brodu','Povozy potřebují chléb, než se vydají dál podél řeky.',65,100,'market',2603],
 ['Lesní újezd','Z mýtin vzniká druhá osada. Dřeva je dost, lidí zatím málo.',85,125,'wood',3119],
 ['Kamenitá stráň','Na kopcích je kámen pro nové dvory. Nejdřív k němu najdi cestu.',110,160,'quarry',4093],
 ['Přístaviště na Labi','Král chce otevřít obchod po vodě a uživit rostoucí obec.',140,210,'wharf',5279],
 ['Hlína a oheň','Noví měšťané žádají vlastní řemesla. Přiveď jíl k hrnčířům.',170,250,'potter',6143],
 ['Pod kostelní věží','Na hranici nemá být jen osada, ale farní město.',205,300,'church',7297],
 ['Tkalcovská osada','V údolí se ujímá len. Rozšiř město a dej práci tkalcům.',240,350,'weaver',8011],
 ['Králova rychtářská pečeť','Přírůstek obyvatel přináší spory. Král potvrzuje zdejší rychtu.',270,420,'court',9109],
 ['Zásoby na dlouhou zimu','Před zimou má královská správa nařízeno naplnit sýpky.',300,520,'granary',10343],
 ['Město na svahu','U strmých svahů dochází místo. Udrž živé a zásobené město.',340,580,'church',11701],
 ['Koruna pohraničí','Pan Barnabáš předkládá králi účet: z osad vyrostla města.',400,700,'palace',13001]
];
let missionId=null,missionWon=false,editorMode=false,editorBrush=null,missionClock=0;
const layouts=[
 {river:[4.6,1.3,.25,.3,.2],road:[0,0,1,5,5,2,-1,-1,0],hills:[[25,12,10,3.8],[29,27,8,3.3]],woods:.46,bank:1},
 {river:[5,2.4,.15,1.6,.6],road:[0,0,-1,-2,2,6,6,3,0],hills:[[25,8,8,3.4],[29,29,8,4]],woods:.4,bank:1.6},
 {river:[4.5,1.8,.29,2.9,.6],road:[0,0,3,6,6,3,0,-2,0],hills:[[25,14,9,4],[32,28,8,3.7]],woods:.82,bank:.9},
 {river:[4.1,1.2,.18,0,.4],road:[0,0,-2,-2,0,4,8,4,0],hills:[[23,10,9,4.7],[29,26,10,4.5]],woods:.42,bank:.8},
 {river:[6.5,2.5,.20,3.8,.7],road:[0,0,4,8,8,5,1,2,0],hills:[[29,12,8,3.6],[27,27,7,3.3]],woods:.43,bank:1.8},
 {river:[4.7,1.8,.27,5.1,.9],road:[0,0,0,4,8,8,2,-2,0],hills:[[25,9,8,4.1],[25,25,8,4.1]],woods:.68,bank:1.4},
 {river:[5.3,1.2,.24,2.4,.5],road:[0,0,6,9,7,4,3,2,0],hills:[[26,12,11,4.5],[30,30,7,4.1]],woods:.39,bank:1.25},
 {river:[5.4,2.5,.16,4.4,.35],road:[0,0,1,-1,1,5,8,6,0],hills:[[24,17,8,3.8],[31,29,7,3.7]],woods:.77,bank:1.7},
 {river:[4.4,1.5,.34,2,.8],road:[0,0,-1,3,8,8,5,2,0],hills:[[21,12,8,4.5],[28,24,10,4.7]],woods:.55,bank:1},
 {river:[5.8,2.25,.25,0,.65],road:[0,0,5,7,3,1,3,3,0],hills:[[28,8,8,4.3],[27,23,10,4.7]],woods:.52,bank:1.5},
 {river:[4.2,1.4,.22,4.8,.4],road:[0,0,-1,-1,3,6,7,3,0],hills:[[21,8,9,4.9],[29,18,9,5.1],[25,30,8,4.3]],woods:.57,bank:.72},
 {river:[5.6,2.3,.22,1.9,.9],road:[0,0,5,9,5,1,-1,3,0],hills:[[22,12,8,4.8],[29,21,9,4.8],[25,32,8,4.5]],woods:.61,bank:1.1},
 ...[0,1,2,3].map(i=>({river:[5,1.5,.2,i,.3],road:[0,0,1,3,3,1,0,0,0],hills:[[18,18,1,0]],woods:.3,bank:1}))
];
function sculptMap(index){
 const at=(x,y)=>getTile(x,y), dist=(t,x,y)=>Math.hypot(t.x-x,t.y-y);
 const river=(t)=>{t.terrain='water';t.elevation=0;};
 const bank=(t)=>{if(t.terrain!=='water'&&t.elevation===0)t.terrain='fertile';};
 const terrace=(t,h)=>{if(t.terrain!=='water')t.elevation=Math.max(t.elevation,h);};
 for(const t of state.grid.flat()){
  const {x,y}=t;
  if(index===0&&x>9&&x<25&&y>5&&y<24){t.elevation=0;if(t.terrain==='rock')t.terrain='grass';}
  if(index===1){const arm=5+Math.round(y*.29);if(y>11&&x>5&&Math.abs(x-arm)<=1)river(t);else if(y>11&&Math.abs(x-arm)===2)bank(t);}
  if(index===2&&x>16&&y>4&&y<31&&!(x<23&&y>12&&y<22)&&t.terrain!=='water'){t.terrain=((x*29+y*17)%10<8)?'forest':'grass';}
  if(index===3&&x>12&&Math.abs(y-(x*.57+4))<5){terrace(t,Math.abs(y-(x*.57+4))<2?3:2);if((x+y)%8===0)t.terrain='rock';}
  if(index===4){const d=dist(t,9,19);if(d<5.4&&x<15)river(t);else if(d<7.8)bank(t);}
  if(index===5&&x>14&&x<30&&y>=18&&y<=31&&t.terrain!=='water'){t.elevation=0;t.terrain=((x*11+y*13)%7<4)?'marsh':'fertile';}
  if(index===6&&x>14&&x<33&&y>5&&y<28&&t.terrain!=='water'){const d=dist(t,24,16);if(d>5&&d<9)terrace(t,d>7?2:3);if(d<=5){t.elevation=0;t.terrain='grass';}}
  if(index===7&&x>10&&x<31&&y>6&&y<28&&t.terrain!=='water'){const stripe=Math.floor((y+Math.floor(x/5))/4)%3;t.elevation=stripe===2?1:0;t.terrain=stripe===0?'fertile':stripe===1?'grass':'forest';}
  if(index===8&&x>17&&Math.abs(y-(24-Math.sin(x*.31)*5))<4&&t.terrain!=='water'){terrace(t,Math.abs(y-(24-Math.sin(x*.31)*5))<2?3:2);if((x*3+y)%9===0)t.terrain='rock';}
  if(index===9){const d=dist(t,12,22);if(d<5&&x<17)river(t);else if(d<8){bank(t);if((x+y)%4===0&&t.terrain==='fertile')t.terrain='marsh';}}
  if(index===10&&x>7&&y>3&&y<32&&t.terrain!=='water'){const v=13+Math.sin(y*.2)*3,gap=Math.abs(x-v);t.elevation=gap<3?0:gap<6?1:gap<9?2:3;if(gap>=6&&(x*7+y*13)%12===0)t.terrain='rock';}
  if(index===11&&x>9&&y>5&&y<32&&t.terrain!=='water'){const gap=Math.min(dist(t,18,14),dist(t,27,24));if(gap<4){t.elevation=0;t.terrain='grass';}else if(x>15&&Math.abs(y-(x*.69+1))<5)terrace(t,2);}
 }
}
const scenarioShapes=[
 [25,25,0,[[.27,0],[.31,.27],[.58,.44],[.63,1]]],
 [42,24,1,[[0,.54],[.25,.47],[.42,.25],[.64,.34],[1,.65]]],
 [29,47,2,[[.68,0],[.71,.19],[.48,.46],[.82,.76],[.78,1]]],
 [45,32,3,[[0,.12],[.19,.17],[.37,.46],[.73,.63],[.87,1]]],
 [34,48,4,[[0,.74],[.22,.7],[.49,.57],[.69,.67],[1,.24]]],
 [46,28,5,[[.12,0],[.31,.31],[.59,.37],[.85,.56],[1,.78]]],
 [39,39,6,[[0,.38],[.22,.37],[.29,.66],[.71,.66],[.77,.35],[1,.31]]],
 [52,24,7,[[0,.21],[.23,.25],[.31,.57],[.53,.61],[.64,.36],[1,.47]]],
 [32,48,1,[[.17,0],[.2,.23],[.59,.32],[.56,.64],[.83,.77],[.83,1]]],
 [44,44,3,[[.58,0],[.53,.23],[.24,.40],[.25,.67],[0,.78]]],
 [27,55,2,[[.35,0],[.36,.25],[.63,.40],[.38,.68],[.62,1]]],
 [58,42,7,[[0,.73],[.26,.68],[.32,.40],[.53,.30],[.71,.37],[.9,.69],[1,.76]]],
 [56,40,0,[[0,.5],[.3,.45],[.7,.55],[1,.5]]],[46,46,0,[[.5,0],[.15,.35],[.2,.7],[.5,1]]],[44,56,0,[[.5,0],[.58,.3],[.51,.6],[.42,1]]],[52,40,0,[[.4,0],[.4,.5],[.4,1]]]
];
let scenarioRoad=null;
function remapCampaign(template){
 if(!customGen)return remapShape(template);
 const s=scenarioShapes[template],w=s[0],h=s[1];
 s[0]=Math.max(24,Math.round(w*customGen.size/100));s[1]=Math.max(24,Math.round(h*customGen.size/100));
 try{return remapShape(template);}finally{s[0]=w;s[1]=h;}
}
function remapShape(template){
 const [w,h,mode,path]=scenarioShapes[template], base=state.grid;
 mapW=missionId===null?w+Math.floor(state.seed%5):w;mapH=missionId===null?h+Math.floor((state.seed>>>4)%5):h;scenarioRoad=path;
 state.grid=Array.from({length:mapH},(_,y)=>Array.from({length:mapW},(_,x)=>{
   const u=x/(mapW-1),v=y/(mapH-1);const [a,b]=[[u,v],[v,1-u],[1-u,v],[1-v,u],[u,1-v],[v,u],[1-u,1-v],[1-v,1-u]][mode];
   const old=base[Math.round(b*35)][Math.round(a*35)];return {...old,x,y,slope:null};
 }));
 // Reinforce the main channel after scaling so no stretch is only diagonally connected.
 for(const row of state.grid)for(const t of row)if(t.terrain==='water')for(const [dx,dy] of [[1,1],[-1,1]]){
   const diag=getTile(t.x+dx,t.y+dy),a=getTile(t.x+dx,t.y),b=getTile(t.x,t.y+dy);
   if(diag?.terrain==='water'&&a&&b&&a.terrain!=='water'&&b.terrain!=='water'){a.terrain='water';a.elevation=0;a.slope=null;}
 }
}
const isWater=t=>t?.terrain==='water';
function crossSpan(span,dx,dy){
 if(!span.length||span.length>6)return false;
 const c=span[Math.floor(span.length/2)];let length=1;
 for(const sign of [-1,1])for(let i=1;i<=7&&isWater(getTile(c.x+dy*i*sign,c.y+dx*i*sign));i++)length++;
 return length>=span.length+2;
}
function manualBridgeAxes(tiles){
 const axes=new Map();for(let i=0;i<tiles.length;i++)if(isWater(tiles[i])){
   const start=i;while(i+1<tiles.length&&isWater(tiles[i+1]))i++;
   const a=tiles[start-1],b=tiles[i+1];if(!a||!b)return null;
   const dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y),span=tiles.slice(start,i+1);
   if(Math.abs(dx)+Math.abs(dy)!==1||!span.every((t,j)=>t.x===a.x+dx*(j+1)&&t.y===a.y+dy*(j+1))||!crossSpan(span,dx,dy))return null;
   for(const t of span){const axis=dx?'x':'y';if(t.bridgeAxis&&t.bridgeAxis!==axis)return null;axes.set(t,axis);}
 }return axes;
}
let plannedBridgeAxes=null;
function layScenarioRoad(){
 const all=state.grid.flat(),dry=t=>t&&t.terrain!=='water'&&t.terrain!=='rock';
 const depth=t=>Math.min(t.x,t.y,mapW-1-t.x,mapH-1-t.y);
 const wp=scenarioRoad.map(([x,y])=>[Math.round(x*(mapW-1)),Math.round(y*(mapH-1))]);
 const dist=(t,[x,y])=>Math.abs(t.x-x)+Math.abs(t.y-y);
 const nearest=(list,pt)=>list.reduce((best,t)=>!best||dist(t,pt)<dist(best,pt)?t:best,null);
 const edge=all.filter(t=>dry(t)&&depth(t)===0&&!((t.x===0||t.x===mapW-1)&&(t.y===0||t.y===mapH-1)));
 const inward=t=>t.x===0?[1,0]:t.y===0?[0,1]:t.x===mapW-1?[-1,0]:[0,-1];
 const lane=(t,m)=>{const [dx,dy]=inward(t),out=[];for(let i=0;i<=m;i++){const q=getTile(t.x+dx*i,t.y+dy*i);if(!dry(q))return null;out.push(q);}return out;};
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 function route(a,b,allowed,loose){
  if(a===b)return [a];
  const cost=new Float64Array(mapW*mapH*4).fill(Infinity),prev=new Int32Array(mapW*mapH*4).fill(-1),span=new Map(),heap=[];
  const push=(c,s)=>{heap.push([c,s]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return top;};
  const tileOf=s=>state.grid[Math.floor((s>>2)/mapW)][(s>>2)%mapW];
  for(let d=0;d<4;d++){const s=(a.y*mapW+a.x)*4+d;cost[s]=0;push(0,s);}
  let end=-1;
  while(heap.length){
   const [c,s]=pop();if(c>cost[s])continue;const t=tileOf(s),d=s&3;if(t===b){end=s;break;}
   for(let nd=0;nd<4;nd++){
    const [dx,dy]=dirs[nd];let n=getTile(t.x+dx,t.y+dy);const sp=[];
    while(n&&n.terrain==='water'){sp.push(n);n=getTile(n.x+dx,n.y+dy);}
    if(!n||!dry(n)||!allowed(n))continue;
    if(sp.length&&(loose?sp.length>8:!crossSpan(sp,dx,dy)))continue;
    const wn=!sp.length&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>getTile(n.x+a,n.y+b)?.terrain==='water');
    const step=(sp.length?5+sp.length*2:1)+(wn?40:0)+(n.terrain==='forest'?1.2:0)+(n.terrain==='marsh'?2:0)+n.elevation*2.5+(nd!==d?2.5:0)+(depth(n)<2?4:depth(n)<4?1.5:0);
    const ns=(n.y*mapW+n.x)*4+nd,nc=c+step;
    if(nc<cost[ns]){cost[ns]=nc;prev[ns]=s;if(sp.length)span.set(ns,sp);else span.delete(ns);push(nc,ns);}
   }
  }
  if(end<0)return null;
  const out=[];for(let s=end;s>=0;s=prev[s]){out.push(tileOf(s));if(span.has(s))out.push(...span.get(s).slice().reverse());}
  return out.reverse();
 }
 const starts=[...edge].sort((p,q)=>dist(p,wp[0])-dist(q,wp[0])).slice(0,10);
 for(const margin of [3,2,1,0])for(const loose of [false,true])for(const start of starts){
  const far=edge.filter(t=>t!==start&&dist(t,[start.x,start.y])>=Math.min(mapW,mapH)*.6);
  const finishes=[...(far.length?far:edge.filter(t=>t!==start))].sort((p,q)=>dist(p,wp.at(-1))-dist(q,wp.at(-1))).slice(0,6);
  for(const finish of finishes){
   const L0=lane(start,margin),L1=lane(finish,margin);if(!L0||!L1)continue;
   const lanes=new Set([...L0,...L1]),allowed=t=>depth(t)>=margin||lanes.has(t);
   const stops=[L0.at(-1)];
   for(const pt of wp.slice(1,-1)){const c=nearest(all.filter(t=>dry(t)&&depth(t)>=margin+1&&t.elevation===0&&t.terrain!=='forest'),pt);if(c&&c!==stops.at(-1))stops.push(c);}
   stops.push(L1.at(-1));
   const full=L0.slice();let ok=true;
   for(let i=1;i<stops.length;i++){
    const seg=route(stops[i-1],stops[i],allowed,loose);
    if(!seg&&i<stops.length-1){stops.splice(i,1);i--;continue;}
    if(!seg){ok=false;break;}
    full.push(...seg.slice(1));
   }
   if(!ok)continue;
   full.push(...L1.slice(0,-1).reverse());
   full.forEach((t,i)=>{
    if(t.terrain==='water'){const p=full[i-1];t.bridge=true;t.bridgeAxis=p&&p.x!==t.x?'x':'y';}
    else{t.bridge=false;t.terrain='grass';}
    t.building='road';t.elevation=0;t.slope=null;
   });
   start.gate=true;finish.gate=true;return;
  }
 }
}
const salvageTypes={timber:['Spadané trámy',5],stone:['Rozpadlá zeď',7],gold:['Opuštěné povozy',4]};
function landscapeIdentity(i){
 const j=CHAPTER_LANDSCAPES[i],chapter=missionId===i&&j!==undefined&&!editorMode,id=chapter?j:i;
 if(id>=12)newTerrain(id);
 baseLandscape(id);
 if(customGen)applyCustomGen();
 if(chapter&&j!==14)keepLocalStone();
}
function baseLandscape(i){
 for(const t of state.grid.flat()){
  const x=t.x/(mapW-1),y=t.y/(mapH-1),hash=(t.x*31+t.y*19)%23;
  if(i===4&&((x-.22)**2/.25**2+(y-.53)**2/.37**2<1)||i===9&&y>.67+.09*Math.sin(x*12)){t.terrain='water';t.elevation=0;continue;}
  if(isWater(t))continue;
  if(i===2&&x<.74&&hash<19&&!(x>.31&&x<.57&&y>.33&&y<.65))t.terrain='forest';
  if((i===3||i===10)&&t.elevation>=2&&hash<11)t.terrain='rock';
  if(i===0&&t.terrain==='forest'&&hash<19)t.terrain='grass';
 }
}
function oldSettlement(i){
 const road=state.grid.flat().filter(t=>t.building==='road'&&!t.bridge&&!t.gate);
 if(!road.length)return;
 const hub=road[Math.floor(road.length*.54)];
 const dry=t=>!t.building&&!t.slope&&!['water','rock'].includes(t.terrain);
 const sites=road.flatMap(t=>neighbors(t.x,t.y)).filter(t=>dry(t)&&t.elevation===0);
 const near=[...new Set(sites)].sort((a,b)=>Math.hypot(a.x-hub.x,a.y-hub.y)-Math.hypot(b.x-hub.x,b.y-hub.y));
 if(missionId!==null&&[1,6,11].includes(i))for(const t of near.slice(0,i===11?5:3)){t.terrain='grass';t.building='house';t.level=0;t.pop=0;}
 if(missionId!==null&&[3,7,10,11].includes(i)){
  const strip=state.grid.flat().filter(t=>dry(t)&&t.y===Math.max(1,hub.y-3)&&Math.abs(t.x-hub.x)<=6);
  for(const [j,t] of strip.entries()){t.terrain='grass';if(j%3===0)t.building='wall';else{t.ruin=true;t.salvage='stone';}}
 }
 const candidates=state.grid.flat().filter(t=>dry(t)&&!t.ruin&&t.x>1&&t.y>1&&t.x<mapW-2&&t.y<mapH-2&&((t.x*41+t.y*37+state.seed)%113===0));
 for(const [j,t] of candidates.entries()){t.ruin=true;t.salvage=['timber','stone','gold'][j%3];}
}
// Kapitoly se starými čísly používají nové krajiny (ID a seed kapitol zůstávají stabilní pro uložené hry).
const CHAPTER_LANDSCAPES={0:12,4:13,5:15,10:14};
let customGen=null; // nastavení generátoru map (29)
const mapHooks=[];  // funkce volané po vygenerování mapy
function initMap(seed=null){
 const slot=missionId,alt=CHAPTER_LANDSCAPES[slot],swap=alt!==undefined&&!editorMode,shape=scenarioShapes[slot];
 if(swap)scenarioShapes[slot]=scenarioShapes[alt];
 let result;
 try{result=generateMap(seed);}finally{if(swap)scenarioShapes[slot]=shape;}
 if(!editorMode){state.gold=500;state.starter.timber=100;state.starter.stone=100;}
 for(const hook of mapHooks)hook();
 return result;
}
function generateMap(seed=null) {
  mapW=36;mapH=36;riverTraffic=[];riverClock=0;waterCache=null;
  state.seed=seed??((Math.random()*4294967296)>>>0);const hardness=missionId===null?0:missionId;
  let randSeed=state.seed;const rnd=()=>((randSeed=(Math.imul(randSeed,1664525)+1013904223)>>>0)/4294967296);
  const phase=rnd()*6.28, template=missionId??mapModes[freeMode][2][Math.floor(rnd()*3)],layout=layouts[template], jitter=missionId===null?1:0;
  const [r0,ramp,rf,rp,twist]=layout.river;const shiftX=(rnd()-.5)*3*jitter,shiftY=(rnd()-.5)*4*jitter;
  const riverAt=y=>r0+Math.sin(y*rf+rp+phase*jitter)*ramp+Math.sin(y*.47+rp)*twist;
  state.grid = [];beautyGrid=null;
  state.walkers = [];
  state.gold = 2000;
  state.month = 2;
  state.year = 1270;
  state.dayTick = 0;
  state.selected = null;

  for (let y = 0; y < mapH; y++) {
    const row = [];
    for (let x = 0; x < mapW; x++) {
      // River meandering around x = 4..6
      const riverCenter = riverAt(y);
      const distRiver = Math.abs(x - riverCenter);
      let terrain = 'grass';
      if (distRiver < 1.15) terrain = 'water';
      else if (distRiver < 2.8+layout.bank) terrain = 'fertile';
      else if (x>8){const canopy=(Math.sin(x*.27+phase)*Math.cos(y*.25-phase)+1)/2; if(rnd()<.035+Math.max(0,canopy-.36)*layout.woods*1.35)terrain='forest';}
      if(terrain==='fertile'&&distRiver<1.65)terrain='bank';
      if(terrain==='grass'&&x>8){const patch=Math.sin(x*.55)*Math.cos(y*.44);if(patch>.61)terrain='heath';else if(patch<-.69)terrain='scree';}
      if(terrain==='grass'&&x<4&&y>16&&y<29)terrain='marsh';

      const hill=(cx,cy,r)=>Math.max(0,1-Math.hypot(x-cx,y-cy)/r);
      const elevation=x<9?0:Math.min(3,Math.floor(Math.max(...layout.hills.map(([a,b,r,h])=>hill(a+shiftX,b+shiftY,r)*h))));
      const rock=elevation>=2 && rnd()<.18;
      if(rock) terrain='rock';
      row.push({
        elevation, slope:null, gate:false,
        x, y,
        terrain,
        building: null,
        // building dynamic fields
        level: 0,
        pop: 0,
        water: 0,
        food: 0,
        faith: 0,
        fireRisk: 0,
        stock: 0,
        progress: 0,
        walkerTimer: 0,
        burning: false
      });
    }
    state.grid.push(row);
  }
  sculptMap(template);
  remapCampaign(template);
  landscapeIdentity(template);
  for(const t of state.grid.flat()){
    const high=neighbors(t.x,t.y).find(n=>n.elevation===t.elevation+1);
    if(high && t.terrain!=='rock')t.slope=[high.x-t.x,high.y-t.y];
  }
  layScenarioRoad(template);
  for(const t of state.grid.flat())if(t.building!=='road'&&t.terrain!=='rock'&&t.terrain!=='water'){const n=neighbors(t.x,t.y).find(q=>q.elevation===t.elevation+1);t.slope=n?[n.x-t.x,n.y-t.y]:null;}
  for(const t of state.grid.flat())if(t.terrain==='rock'){
    const n=neighbors(t.x,t.y).find(q=>q.elevation===t.elevation&&q.terrain!=='rock'&&q.terrain!=='water'&&!q.building)||neighbors(t.x,t.y).find(q=>!q.building&&q.terrain!=='water');
    if(!n){t.terrain='scree';continue;}
    n.terrain='grass';n.elevation=t.elevation;n.slope=null;
  }
  for(const t of state.grid.flat())if(t.terrain==='rock'&&!neighbors(t.x,t.y).some(q=>q.elevation===t.elevation&&!q.slope&&q.terrain!=='rock'))t.terrain='scree';
  state.gold=500;state.starter={timber:50,stone:50,food:50};
  oldSettlement(template);
  state.herds=[];spawnWildlife();state.flow=null;flowCache=null;state.customHerds=false;state.farm=null;state.harvestDone=false;state.foodHist=[];state.foodUse=0;state.raidIn=null;
  state.incident=0;state.prizes={};prizeQueue=[];state.blessings={};state.saintTimer=0;state.peakPop=0;state.arrival=0;state.arrived=0;personSeq=0;state.simTime=0;state.staff=null;
  centerCamera();
}

function centerCamera() {
  cam.x = canvas.width / 2;
  cam.zoom = .65;
  cam.x -= 100;
  cam.y = canvas.height*.36-120;
}

