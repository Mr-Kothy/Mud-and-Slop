function pickBoat(x,y){return riverTraffic.find(b=>{const p=boatPoint(b);return Math.hypot(p.x-x,p.y+11*cam.zoom-y)<Math.max(7,14*cam.zoom);});}
function showBoat(b){if(b.moored&&b.berth){showTile({x:b.berth[0],y:b.berth[1]});return;}calendarOpen=false;saintsOpen=false;milestoneOpen=false;focusedWalker=null;state.selected=null;detail.hidden=false;detail.classList.remove('wide');document.getElementById('inspector').innerHTML=`<h4>${b.name}</h4><div>${b.kind==='raft'?'Plavec · splavuje dříví':'Kupec · převáží zboží'}</div><div>Cíl: mimo mapu ${b.dir>0?'po proudu':'proti proudu'}</div><blockquote class="speech">„${speechFor({type:b.kind,name:b.name})}“</blockquote>`;}
function updateWalkerDetail(){
 renderWalkerDetail();
 const w=focusedWalker;if(w&&w.jobName){const ins=document.getElementById('inspector');ins.innerHTML=ins.innerHTML.replace('>Obyvatel<','>'+w.jobName+'<');}
}
function renderWalkerDetail(){
  const w=focusedWalker,[role,task,desc,lore]=roles[w.type];
  const active=state.walkers.includes(w)||!!w.pseudo;
  const target=w.target;
  const dest=target?placeLabel(target):'bez pevného cíle';
  const rt=active?walkerRoutes(w):null,homeTxt=rt?.homeTile?houseLabel(rt.homeTile):'neznámý',workTxt=rt?.workTile?(TOOLS.find(d=>d.id===rt.workTile.building)?.name||'práce'):'bez stálé práce';
  document.getElementById('inspector').innerHTML=uiHead('inspect',nameWalker(w),uiChip(role,'info')+(active?'':uiChip('Mimo mapu','mute')))+uiSec('w-task','Úkol',`<div class="ui-text"><strong>${w.pseudo?'Je '+w.where:active?task:'Už není na mapě.'}</strong></div>${active?uiKV('Cíl',dest):''}<p class="note">${desc}</p>`,true)+(active?uiSec('w-route','Domov a práce',`${uiKV('<span style="color:#6fc7ff">━ Domov</span>',homeTxt)}${uiKV('<span style="color:#ffb25a">━ Práce</span>',workTxt)}`,true):'')+`<blockquote class="speech">„${speechFor(w)}“</blockquote>`;
}
function showWalker(w){calendarOpen=false;saintsOpen=false;detail.classList.remove('wide');milestoneOpen=false;state.selected=null;focusedWalker=w;detail.hidden=false;updateWalkerDetail();}
let animalDetail=null;
function pickAnimal(x,y){return (state.herds||[]).find(a=>{const p=gridToScreen(a.x,a.y);return Math.hypot(p.x-x,p.y+10*cam.zoom-y)<Math.max(6,11*cam.zoom);});}
function showAnimal(a){const g={x:Math.round(a.x),y:Math.round(a.y)};showTile(g);animalDetail=a;updateInspector();}
function showTile(g){animalDetail=null;const t=root(getTile(g.x,g.y));if(t?.building==='church'){showSaints(null,t.patron||'wenceslas');return;}calendarOpen=false;saintsOpen=false;detail.classList.remove('wide');milestoneOpen=false;focusedWalker=null;state.selected=g;detail.hidden=false;updateInspector();}
function clearTool(){cropPopup=null;roadDrag=null;state.tool=null;isPainting=false;closeDetail();buildToolUI();}
canvas.addEventListener('mousedown', e => {
  const rect=canvas.getBoundingClientRect();
  const mx=(e.clientX-rect.left)*canvas.width/rect.width,my=(e.clientY-rect.top)*canvas.height/rect.height;
  if(e.button===2){
    if(roadDrag){roadDrag=null;isPainting=false;return;}
    if(cropPopup){cropPopup=null;buildToolUI();return;}
    if(state.tool){state.tool=null;buildToolUI();return;}
    if(!detail.hidden){closeDetail();return;}
    if(!viewList.hidden){viewList.hidden=true;document.getElementById('btn-overlay').setAttribute('aria-expanded','false');return;}
    if(state.overlay!=='normal'){changeView('normal');return;}
    const w=pickWalker(mx,my);if(w){showWalker(w);return;}const boat=pickBoat(mx,my);if(boat){showBoat(boat);return;}const animal=pickAnimal(mx,my);if(animal){showAnimal(animal);return;}
    const g=screenToGrid(mx,my);if(g)showTile(g);else closeDetail();return;
  }
  if(e.button===1){e.preventDefault();isDragging=true;dragStart={x:e.clientX/2-cam.x,y:e.clientY/2-cam.y};return;}
  if(e.button!==0)return;
  if(cropPopup){cropPopup=null;buildToolUI();return;}
  if(!detail.hidden){closeDetail();return;}
  const g=screenToGrid(mx,my);
  if(g&&editorMode&&editorBrush){paintScenario(g.x,g.y);isPainting=true;return;}
  if(!state.tool){const w=pickWalker(mx,my),boat=pickBoat(mx,my),animal=pickAnimal(mx,my);if(w)showWalker(w);else if(boat)showBoat(boat);else if(animal)showAnimal(animal);else if(g)showTile(g);else closeDetail();return;}
  if(g && ['road','wall','house','field','pasture','pigyard','hives','stoneroad'].includes(state.tool)){roadDrag={start:g,end:g,horizontal:null,type:state.tool};return;}
  if(g){isPainting=true;applyTool(g.x,g.y);}
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();if(frontOpen())return;if(!gameDialog.hidden){gameDialog.hidden=true;return;}if(roadDrag||cropPopup||state.tool||!detail.hidden)clearTool();openPauseMenu();return;}if(e.key.toLowerCase()==='r'&&!e.repeat&&state.tool){rotation=(rotation+1)%2;showToast(rotation?'Orientace ↔ otočena':'Výchozí orientace');}});
let dragPointer=null;
window.addEventListener('mousemove', e => {
  dragPointer={x:e.clientX,y:e.clientY};
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left)*canvas.width/rect.width;
  const my = (e.clientY - rect.top)*canvas.height/rect.height;

  if (isDragging) {
    cam.x = e.clientX/2 - dragStart.x;
    cam.y = e.clientY/2 - dragStart.y;
    return;
  }
  hoverTile = screenToGrid(mx, my);
  if(roadDrag&&hoverTile){roadDrag.end=hoverTile;if(roadDrag.horizontal===null&&(hoverTile.x!==roadDrag.start.x||hoverTile.y!==roadDrag.start.y))roadDrag.horizontal=Math.abs(hoverTile.x-roadDrag.start.x)>=Math.abs(hoverTile.y-roadDrag.start.y);}
  if(isPainting&&hoverTile&&editorMode&&editorBrush){paintScenario(hoverTile.x,hoverTile.y);return;}
  if (isPainting && hoverTile && state.tool === 'demolish') {
    applyTool(hoverTile.x, hoverTile.y);
  }
});

window.addEventListener('mouseup', e => {
  lastPaintKey='';
  if(e.button===0&&roadDrag){const rect=canvas.getBoundingClientRect();const end=screenToGrid((e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height);if(end&&e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom&&state.tool===roadDrag.type){roadDrag.end=end;buildPlan(roadPlan(),roadDrag.type);}roadDrag=null;}
  isDragging = false;
  isPainting = false;
});

function zoomAt(x,y,factor){
  const before=cam.zoom,after=Math.min(2,Math.max(.23,before*factor));
  if(after===before)return;
  const k=after/before;cam.x=x-(x-cam.x)*k;cam.y=y-(y-cam.y)*k;cam.zoom=after;
}
canvas.addEventListener('wheel',e=>{
  e.preventDefault();const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
  const x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?r.height:1);
  zoomAt(x,y,Math.exp(-Math.max(-160,Math.min(160,delta))*.0016));
  hoverTile=screenToGrid(x,y);if(roadDrag&&hoverTile)roadDrag.end=hoverTile;
},{passive:false});

window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

// Main loop
let lastTime = performance.now();
let uiTimer = 0, lastFrameDraw=-Infinity;

function loop(now) {
  const rawDt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  if(roadDrag&&dragPointer){
    const r=canvas.getBoundingClientRect(),u=dragPointer.x-r.left,v=dragPointer.y-r.top;
    if(u>=-12&&v>=-12&&u<=r.width+12&&v<=r.height+12){
      const push=(p,n)=>p<32?1-Math.max(0,p)/32:p>n-32?-(1-Math.max(0,n-p)/32):0;
      cam.x+=push(u,r.width)*100*rawDt;cam.y+=push(v,r.height)*100*rawDt;
      const q=screenToGrid(Math.min(r.width-1,Math.max(0,u))*canvas.width/r.width,Math.min(r.height-1,Math.max(0,v))*canvas.height/r.height);
      if(q){roadDrag.end=q;hoverTile=q;}
    }
  }
  // Camera WASD
  const pan = 180 * rawDt;
  if (keys['w'] || keys['arrowup']) cam.y += pan;
  if (keys['s'] || keys['arrowdown']) cam.y -= pan;
  if (keys['a'] || keys['arrowleft']) cam.x += pan;
  if (keys['d'] || keys['arrowright']) cam.x -= pan;

  if (state.speed > 0 && !editorMode && (!frontOpen()||demoMode)) {
    simDebt=Math.min(12,simDebt+rawDt*state.speed);
    const tickStart=performance.now();
    for(let i=0;i<42&&simDebt>=.12&&(i===0||performance.now()-tickStart<7);i++){stepSimulation(.12);simDebt-=.12;}

  }

  if(frontOpen()&&demoMode){for(const t of state.grid.flat())if(t.building==='house'&&t.demoLevel!==undefined){t.level=t.demoLevel;t.development=0;t.pop=Math.max(t.pop,Math.floor(capacity(t)*.6));}
    demoClock+=rawDt;cam.x+=Math.sin(demoClock*.12)*9*rawDt;cam.y+=Math.cos(demoClock*.09)*5*rawDt;}
  if(now-lastFrameDraw>=31){lastFrameDraw=now;render();}

  uiTimer += rawDt;
  if (uiTimer > 0.3) {
    uiTimer = 0;
    updateUI();
  }

  requestAnimationFrame(loop);
}


const GROUND_KEYS=new Set(['x','y','terrain','elevation','slope','ruin','salvage','clearVisits','gate','ox','oy']);
const TILE_DEFAULTS={building:null,level:0,pop:0,water:0,food:0,faith:0,fireRisk:0,stock:0,progress:0,walkerTimer:0,burning:false};
// Po otočení mapy se srovná zvěř, lovci, vozíky, hasiči i rybáři.
function rotateWorld(dir){
 const W=mapW,H=mapH,mp=(x,y)=>dir>0?[H-1-y,x]:[y,W-1-x];
 turnWorld(dir);
 for(const a of state.herds||[]){if(a.hx!==undefined)[a.hx,a.hy]=mp(a.hx,a.hy);a.claim=null;}
 for(const r of state.respawns||[])[r.x,r.y]=mp(r.x,r.y);
 state.carriers=[];
 state.walkers=state.walkers.filter(w=>w.mode!=='free');
 for(const row of state.grid)for(const t of row)if(t.hunter)delete t.hunter;
 for(const row of state.grid)for(const t of row)if(t.angler)delete t.angler;
}
function turnWorld(dir){
 const W=mapW,H=mapH,old=state.grid,tile=state.walkers;
 const mapPos=(x,y)=>dir>0?[H-1-y,x]:[y,W-1-x];
 const center=screenToGrid(canvas.width/2,canvas.height/2)||{x:W>>1,y:H>>1};
 const roots=[];
 for(const row of old)for(const t of row)if(t.building&&!t.owner)roots.push({t,cells:area(t.x,t.y,t.building).filter(Boolean)});
 const NW=H,NH=W,ng=Array.from({length:NH},()=>new Array(NW));
 for(const row of old)for(const t of row){
  t.ox=t.x;t.oy=t.y;const [nx,ny]=mapPos(t.x,t.y);t.x=nx;t.y=ny;ng[ny][nx]=t;
  if(t.slope)t.slope=dir>0?[-t.slope[1],t.slope[0]]:[t.slope[1],-t.slope[0]];
  if(t.bridgeAxis)t.bridgeAxis=t.bridgeAxis==='x'?'y':'x';
 }
 const rootMap=new Map();
 for(const {t,cells} of roots){
  const minx=Math.min(...cells.map(c=>c.x)),miny=Math.min(...cells.map(c=>c.y)),B=ng[miny][minx],oldKey=t.ox+','+t.oy;
  const rotStep=dir>0?1:3;
  if(B!==t){
   const dyn={};for(const key of Object.keys(t))if(!GROUND_KEYS.has(key)){dyn[key]=t[key];delete t[key];}
   for(const key of Object.keys(B))if(!GROUND_KEYS.has(key))delete B[key];
   Object.assign(t,TILE_DEFAULTS);Object.assign(B,dyn);
  }
  B.rotation=((B.rotation||0)+rotStep)%4;delete B.owner;
  for(const c of cells)if(c!==B){for(const key of Object.keys(c))if(!GROUND_KEYS.has(key))delete c[key];Object.assign(c,TILE_DEFAULTS);c.owner=[B.x,B.y];}
  rootMap.set(oldKey,[B.x,B.y]);
 }
 for(const row of ng)for(const t of row){
  if(t.farmRef){const m=rootMap.get(t.farmRef[0]+','+t.farmRef[1]);if(m)t.farmRef=m;}
  delete t.ox;delete t.oy;
 }
 for(const h of state.herds||[]){for(const [a,b] of [['x','y'],['tx','ty']]){const [nx,ny]=mapPos(h[a],h[b]);h[a]=nx;h[b]=ny;}}
 if(Number.isInteger(state.flow))state.flow=(state.flow+(dir>0?1:3))%4;
 state.grid=ng;mapW=NW;mapH=NH;state.walkers=[];riverTraffic=[];riverClock=0;waterCache=null;beautyGrid=null;state.staff=null;state.guildRef=null;state.palaceRef=null;
 siteCache={key:'',stamp:0,tiles:[]};hoverTile=null;roadDrag=null;state.selected=null;focusedWalker=null;
 state.viewRot=((state.viewRot||0)+(dir>0?1:3))%4;
 const [cx,cy]=mapPos(center.x,center.y),p=gridToScreen(cx,cy);cam.x+=canvas.width/2-p.x;cam.y+=canvas.height/2-p.y;
 if(!detail.hidden)closeDetail();
}
function rotateView(dir){
 if(frontOpen()&&!(state.viewRot))return;
 if(dir===0){const r=state.viewRot||0;if(r===0)return;if(r===1)rotateWorld(-1);else if(r===2){rotateWorld(1);rotateWorld(1);}else rotateWorld(1);}
 else rotateWorld(dir);
 render();
}
document.getElementById('rot-left').onclick=()=>rotateView(-1);
document.getElementById('rot-reset').onclick=()=>rotateView(0);
document.getElementById('rot-right').onclick=()=>rotateView(1);
document.body.appendChild(document.getElementById('crop-menu'));{const sm=document.createElement('div');sm.id='stall-menu';sm.hidden=true;document.body.appendChild(sm);document.addEventListener('mousedown',e=>{if(!sm.hidden&&!sm.contains(e.target))sm.hidden=true;});}
resize();
buildToolUI();
freshDemo();
requestAnimationFrame(loop);
showFront();
