let paperPattern;
function drawMapBackdrop(){
 if(!fastGraphics()&&!paper){paper=document.createElement('canvas');paper.width=96;paper.height=96;const c=paper.getContext('2d');c.fillStyle='#382f24';c.fillRect(0,0,96,96);for(let i=0;i<3400;i++){const x=(i*67+i*i*17)%96,y=(i*41+i*i*7)%96;c.fillStyle=i%2?'#524333':'#221d17';c.globalAlpha=.18+(i%7)*.035;c.fillRect(x,y,1+i%3,1);}}
 const pat=fastGraphics()?null:(paperPattern||(paperPattern=ctx.createPattern?.(paper,'repeat')));ctx.fillStyle=pat||'#382f24';ctx.fillRect(0,0,canvas.width,canvas.height);
 const x=canvas.width-31,y=canvas.height-34;
 ctx.strokeStyle='#76623f';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,15,0,Math.PI*2);ctx.stroke();poly([[x,y-19],[x+4,y],[x,y+19],[x-4,y]],'#8f7952','#6e5c3f');poly([[x-12,y],[x,y-3],[x+12,y],[x,y+3]],'#a79064','#76623f');
}
function depthOf(gx,gy){
 const rx=Math.round(gx),ry=Math.round(gy);let d=rx+ry;if(d<0)return d;
 const base=getTile(rx,ry),e0=base?base.elevation:0;
 const flat=q=>!q||(q.elevation<=e0&&!q.owner&&(!q.building||q.building==='road'||q.building==='field'||q.building==='jobsite')&&q.terrain!=='forest');
 if(flat(getTile(rx+1,ry))&&flat(getTile(rx,ry+1)))d++;
 return d;
}
const ROAD_NEEDERS=new Set(['chandler','castle','cathedral','royalpalace','barracks','armory','house','manor','manorK','manorM','yard','granary','palace','market','stall','farm','mill','bakery','wood','quarry','smoke','hunt','fisher','fowler','pigpen','sheepfold','dairy','dyer','weaver','potter','claypit','carpenter','smithy','brewery','tavern','apiary','bathhouse','scriptorium','infirmary','medic','school','taxoffice','court','watch','chapel','church','wharf','guild','goldsmith','workcamp','orchard']);
function drawStatusIcon(kind,x,y,r,z,now){
 ctx.fillStyle='rgba(20,12,8,.35)';ctx.beginPath();ctx.ellipse(x,y+r+2*z,r*.8,r*.3,0,0,Math.PI*2);ctx.fill();
 const lw=Math.max(1,1.3*z);
 if(kind==='road'){
  ctx.fillStyle='#8d2f26';ctx.strokeStyle='#f0d9b0';ctx.lineWidth=Math.max(1,1.4*z);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#f0d9b0';ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(x-r*.42,y+r*.55);ctx.lineTo(x-r*.15,y-r*.55);ctx.moveTo(x+r*.42,y+r*.55);ctx.lineTo(x+r*.15,y-r*.55);ctx.stroke();
  ctx.strokeStyle='#ffd7a0';ctx.lineWidth=Math.max(1.2,1.8*z);ctx.beginPath();ctx.moveTo(x-r*.7,y-r*.7);ctx.lineTo(x+r*.7,y+r*.7);ctx.stroke();
 }else if(kind==='disease'){
  ctx.fillStyle='#2f4a22';ctx.strokeStyle='#d9efb0';ctx.lineWidth=Math.max(1,1.4*z);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ece6d0';ctx.beginPath();ctx.ellipse(x,y-r*.12,r*.56,r*.52,0,0,Math.PI*2);ctx.fill();
  ctx.fillRect(x-r*.34,y+r*.25,r*.68,r*.38);
  ctx.fillStyle='#23311a';ctx.beginPath();ctx.ellipse(x-r*.22,y-r*.1,r*.15,r*.18,0,0,Math.PI*2);ctx.ellipse(x+r*.22,y-r*.1,r*.15,r*.18,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.moveTo(x,y+r*.05);ctx.lineTo(x-r*.08,y+r*.22);ctx.lineTo(x+r*.08,y+r*.22);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#23311a';ctx.lineWidth=Math.max(.8,z*.8);ctx.beginPath();for(const u of [-.17,0,.17]){ctx.moveTo(x+r*u,y+r*.3);ctx.lineTo(x+r*u,y+r*.6);}ctx.stroke();
 }else{
  ctx.fillStyle='#4a2a63';ctx.strokeStyle='#e7d4f2';ctx.lineWidth=Math.max(1,1.4*z);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#e7d4f2';ctx.lineWidth=Math.max(1.2,1.6*z);ctx.beginPath();ctx.moveTo(x-r*.5,y+r*.55);ctx.lineTo(x+r*.45,y-r*.5);ctx.stroke();
  ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(x-r*.5,y-r*.05);ctx.lineTo(x+r*.05,y+r*.5);ctx.stroke();
  ctx.fillStyle='#e7d4f2';ctx.beginPath();ctx.moveTo(x+r*.45,y-r*.5);ctx.lineTo(x+r*.62,y-r*.72);ctx.lineTo(x+r*.74,y-r*.42);ctx.closePath();ctx.fill();
 }
}
function drawNoRoadIcons(){
 if(editorMode||frontOpen()||state.overlay!=='normal')return;
 const z=cam.zoom,now=performance.now()/1000;
 for(const t of state.grid.flat()){
  if(!t.building||t.owner)continue;
  const p=gridToScreen(t.x,t.y);if(p.x<-60||p.x>canvas.width+60||p.y<-90||p.y>canvas.height+40)continue;
  const done=!(t.construction<100),noRoad=ROAD_NEEDERS.has(t.building)&&!hasRoadAccess(t.x,t.y);
  const sick=done&&HOMES.includes(t.building)&&t.pop>=1&&(t.disease||0)>=60,crime=done&&HOMES.includes(t.building)&&t.pop>=1&&(t.crime||0)>=75;
  if(!noRoad&&!sick&&!crime)continue;
  const [fw,fh]=t.estate?[t.estate,t.estate]:dims(t.building,t.rotation||0),c=gridToScreen(t.x+(fw-1)/2,t.y+(fh-1)/2);
  const baseY=c.y+(fw+fh-2)*8*z,r=Math.max(7,9*z);
  const tall={church:56,manorK:62,manorM:48,manor:48,palace:50,scriptorium:46,mill:44,tavern:44}[t.building]||(t.building==='house'?(t.level>=5?52:40):36);
  if(noRoad)drawStatusIcon('road',c.x,baseY-tall*z-Math.sin(now*3+t.x)*1.5*z,r,z,now);
  const midY=baseY-tall*z*.38,off=r*1.05;
  if(sick&&crime){drawStatusIcon('disease',c.x-off,midY,r,z,now);drawStatusIcon('crime',c.x+off,midY,r,z,now);}
  else if(sick)drawStatusIcon('disease',c.x,midY,r,z,now);
  else if(crime)drawStatusIcon('crime',c.x,midY,r,z,now);
 }
}
function render(){const ov=state.overlay,fo=frontOpen();if(fo)state.overlay='normal';hudFrame=[];try{renderInner();}finally{state.overlay=ov;try{flushHud();}catch{}}}
function renderInner() {
  renderWeather=seasonBlend();
  drawMapBackdrop();
  drawEarthEdge();
  const labor=getEconomyStats().availableWorkers;
  const workplaces=state.grid.flat().filter(t=>t.building&&!t.burning&&!(t.construction<100)&&['farm','wood','quarry','granary','market','yard','mill','bakery','claypit','potter','weaver','brewery','chandler','tavern','apiary','carpenter','smithy','orchard','bathhouse','scriptorium','hunt','fisher','fowler','pigpen','goldsmith','medic','barracks','armory','chandler','smoke','infirmary','school','taxoffice','court','watch','chapel','church','wharf','well'].includes(t.building)&&(t.building==='field'?t.farmRef&&getTile(...t.farmRef)?.building==='farm':hasRoadAccess(t.x,t.y)));
  activeWorkers=new Set(workplaces.filter(q=>(q.staff??1)>=.2).slice(0,labor));

  const sprites=new Map(),herdsBy=new Map(),boatsBy=new Map();
  const bucket=(m,d,v)=>{const a=m.get(d)||[];a.push(v);m.set(d,a);};
  for(const w of state.walkers){const f=walkerProgress(w),d0=depthOf(w.x+(w.tx-w.x)*f,w.y+(w.ty-w.y)*f);bucket(sprites,d0>=0?Math.min(mapW+mapH-2,d0):-1,w);}
  const maxD=mapW+mapH-2,structBy=new Map();
  for(const row of state.grid)for(const t of row){let dd=t.x+t.y;if(t.building&&!t.owner){const [fw,fh]=t.estate?[t.estate,t.estate]:dims(t.building,t.rotation||0);dd+=fw+fh-2;}dd=Math.min(maxD,dd);const a=structBy.get(dd)||[];a.push(t);structBy.set(dd,a);}
  for(const a of state.herds||[])bucket(herdsBy,Math.min(maxD,Math.max(0,depthOf(a.x,a.y))),a);
  for(const bt of riverTraffic)bucket(boatsBy,Math.min(maxD,Math.max(0,depthOf(bt.x,bt.y))),bt);
  const ambBy=new Map();if(fxOn()){const nowT=performance.now(),dtA=Math.min(.1,Math.max(0,(nowT-(ambient.last||nowT))/1000));ambient.last=nowT;updateAmbient(dtA);for(const c of ambient.list)bucket(ambBy,Math.min(maxD,Math.max(0,depthOf(c.x,c.y))),c);}
  const visibleRoads=[];
  for(let d=0;d<=maxD;d++){
    const lo=Math.max(0,d-mapW+1),hi=Math.min(d,mapH-1);
    for(let y=lo;y<=hi;y++){const t=state.grid[y][d-y],p=gridToScreen(t.x,t.y);if(p.x>-70&&p.x<canvas.width+70&&p.y>-90&&p.y<canvas.height+40){drawTile(t);if(t.building==='road'&&!t.bridge)visibleRoads.push(t);}}
  }
  for(const t of visibleRoads)drawRoadSurface(t,corners(t));
  drawWalkers(sprites.get(-1)||[]);
  for(let d=0;d<=maxD;d++){
    if(boatsBy.has(d))drawRiverTraffic(boatsBy.get(d));
    for(const t of structBy.get(d)||[]){const p=gridToScreen(t.x,t.y);if(p.x>-130&&p.x<canvas.width+130&&p.y>-40&&p.y<canvas.height+120)drawStructure(t);}
    if(herdsBy.has(d))drawWildlife(herdsBy.get(d));
    if(ambBy.has(d))drawCritters(ambBy.get(d));
    drawWalkers(sprites.get(d)||[]);
  }
  if(fxOn()){drawCloudShadows();drawBirds();}
  drawNoRoadIcons();
  storageOverlay();
  for(const t of state.grid.flat())if(t.gate){const p=gridToScreen(t.x,t.y),z=cam.zoom,x=p.x+12*z,y=p.y+13*z;
    ctx.fillStyle='#50402b';ctx.fillRect(x-1*z,y-19*z,3*z,21*z);
    poly([[x-8*z,y-17*z],[x+5*z,y-18*z],[x+10*z,y-15*z],[x+5*z,y-12*z],[x-8*z,y-11*z]],'#c09b60','#665134');
    poly([[x+7*z,y-10*z],[x-5*z,y-11*z],[x-10*z,y-8*z],[x-5*z,y-5*z],[x+7*z,y-4*z]],'#a9814d','#665134');
  }
  if(focusedWalker&&(state.walkers.includes(focusedWalker)||focusedWalker.pseudo)){
    const w=focusedWalker,p=walkerPoint(w);ctx.strokeStyle='#eacf8a';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(p.x,p.y+16*cam.zoom,10*cam.zoom,5*cam.zoom,0,0,Math.PI*2);ctx.stroke();
    if(w.path){ctx.beginPath();ctx.moveTo(p.x,p.y+16*cam.zoom);for(const q of w.path.slice(Math.max(0,w.pathIdx))){const a=gridToScreen(q.x,q.y);ctx.lineTo(a.x,a.y+16*cam.zoom);}ctx.stroke();}
    try{drawRoutes(w);}catch{}
  }

  // Hover preview
  if(state.tool==='quarry')for(const q of state.grid.flat()){
    const p=gridToScreen(q.x,q.y);if(p.x< -40||p.y< -40||p.x>canvas.width+40||p.y>canvas.height+40)continue;
    const ok=canPlace(q.x,q.y,'quarry');poly(corners(q),ok?'rgba(206,184,99,.29)':'rgba(224,219,199,.18)',ok?'#e7cb7f':null);
  }
  if(state.selected){
    const t=root(getTile(state.selected.x,state.selected.y));if(t?.building){
      const cells=area(t.x,t.y,t.building),set=new Set(cells);ctx.strokeStyle='#f0cb78';ctx.lineWidth=1.5;
      for(const q of cells){const p=corners(q);for(const [i,dx,dy] of [[0,0,-1],[1,1,0],[2,0,1],[3,-1,0]])if(!set.has(getTile(q.x+dx,q.y+dy))){ctx.beginPath();ctx.moveTo(...p[i]);ctx.lineTo(...p[(i+1)%4]);ctx.stroke();}}
    }
  }
  if(editorMode&&editorBrush&&hoverTile){for(const q of brushCells(hoverTile.x,hoverTile.y))poly(corners(q),'rgba(207,189,117,.3)','#e7c982');}
  if(roadDrag){const plan=roadPlan(),type=roadDrag.type,good=PLOTS[roadDrag.type]?new Set(plan.added):new Set(plan.added.filter(t=>canPlace(t.x,t.y,type)&&(type!=='road'||t.terrain!=='water'||plan.bridgeAxes?.has(t))));for(const t of plan.tiles){const hit=good.has(t)||(!plan.added.includes(t)&&t.building===type);poly(corners(t),hit?'rgba(209,186,133,.48)':'rgba(190,71,53,.48)',hit?'#ddc38a':'#d76654');}}
  else if (hoverTile && state.tool) {
    const p = gridToScreen(hoverTile.x, hoverTile.y);
    const t = getTile(hoverTile.x, hoverTile.y);
    previewService(t,state.tool);
    if(SITE_TYPES.includes(state.tool)&&!editorMode)for(const q of siteTiles(state.tool))poly(corners(q),'rgba(168,214,108,.22)','rgba(206,238,140,.55)');
    const impact=beautySources[state.tool];if(impact&&canPlace(t.x,t.y,state.tool)){const [r,v]=impact;for(let y=Math.max(0,t.y-r);y<=Math.min(mapH-1,t.y+r);y++)for(let x=Math.max(0,t.x-r);x<=Math.min(mapW-1,t.x+r);x++){const d=Math.abs(x-t.x)+Math.abs(y-t.y),q=getTile(x,y);if(d<=r&&q.terrain!=='water')poly(corners(q),v>0?'rgba(152,178,101,.26)':'rgba(193,117,73,.27)',null);}}
    const free=['inspect','demolish'].includes(state.tool);
    const valid=free || canPlace(t.x,t.y,state.tool);
    const [ww,hh]=dims(state.tool,rotation);
    for(let j=0;j<hh;j++)for(let i=0;i<ww;i++){
      const q=gridToScreen(t.x+i,t.y+j);
      const cell=getTile(t.x+i,t.y+j);if(cell)poly(corners(cell),valid?'rgba(200,230,120,.25)':'rgba(220,70,60,.35)',valid?'#d4f080':'#ff6b5b');
    }
    if(!valid&&state.tool!=='demolish'){const reason=whyNot(t.x,t.y,state.tool);if(reason)drawReason(t,reason);}
    if(state.tool==='well'){for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const q=getTile(t.x+x,t.y+y);if(q&&x*x+y*y<=17&&q.terrain!=='water')poly(corners(q),'rgba(98,170,210,.2)','rgba(150,205,230,.35)');}}
  }
}

const mini=document.getElementById('mini'), mc=mini.getContext('2d');
const miniY=3;let miniX=0,miniDX=1,miniDY=1;
function mp(x,y){return [miniX+(x-y)*miniDX,miniY+(x+y)*miniDY];}
function drawMini(){
 miniDX=(mini.width-6)/(mapW+mapH);miniDY=(mini.height-6)/(mapW+mapH);miniX=3+mapH*miniDX;
 mc.clearRect(0,0,mini.width,mini.height);
 const trace=(p)=>{mc.beginPath();p.forEach(([x,y],i)=>i?mc.lineTo(x,y):mc.moveTo(x,y));mc.closePath();};
 for(const t of state.grid.flat()){
   mc.fillStyle=t.gate?'#e1ba65':t.burning?'#e46138':t.building==='road'?'#b2a288':t.building||t.owner?'#9b7955':t.terrain==='water'?'#426f84':t.terrain==='rock'?'#8b887e':({bank:'#ae9469',heath:'#8b8760',scree:'#918578',marsh:'#58786a'})[t.terrain]||['#586d42','#63794c','#788452','#8c8d60'][t.elevation];
   trace([mp(t.x,t.y),mp(t.x+1,t.y),mp(t.x+1,t.y+1),mp(t.x,t.y+1)]);mc.fill();
 }
 const visible=[[0,0],[canvas.width,0],[canvas.width,canvas.height],[0,canvas.height]].map(([x,y])=>[miniX+(x-cam.x)/(32*cam.zoom)*miniDX,miniY+(y-cam.y)/(16*cam.zoom)*miniDY]);
 mc.save();trace([mp(0,0),mp(mapW,0),mp(mapW,mapH),mp(0,mapH)]);mc.clip();trace(visible);mc.fillStyle='#efe1ad28';mc.fill();mc.strokeStyle='#f0db9d';mc.stroke();mc.restore();
 drawCompass();
}
function drawCompass(){
 const r=((state.viewRot||0)%4+4)%4,v=[[0,-1],[1,0],[0,1],[-1,0]][r],ux=v[0],uy=v[1],px=-uy,py=ux,cx=mini.width-12,cy=mini.height-12;
 mc.save();mc.fillStyle='rgba(22,16,11,.72)';mc.strokeStyle='rgba(224,187,98,.85)';mc.lineWidth=1;mc.beginPath();mc.arc(cx,cy,9,0,Math.PI*2);mc.fill();mc.stroke();
 mc.fillStyle='#d84b3a';mc.beginPath();mc.moveTo(cx+ux*7,cy+uy*7);mc.lineTo(cx+px*2.6-ux*1,cy+py*2.6-uy*1);mc.lineTo(cx-px*2.6-ux*1,cy-py*2.6-uy*1);mc.closePath();mc.fill();
 mc.fillStyle='#d9d1bb';mc.beginPath();mc.moveTo(cx-ux*7,cy-uy*7);mc.lineTo(cx+px*2.6+ux*1,cy+py*2.6+uy*1);mc.lineTo(cx-px*2.6+ux*1,cy-py*2.6+uy*1);mc.closePath();mc.fill();
 mc.fillStyle='#f4e7bf';mc.font='bold 7px sans-serif';mc.textAlign='center';mc.textBaseline='middle';mc.fillText('S',cx+ux*13.5,cy+uy*13.5);mc.restore();
}
mini.addEventListener('click',e=>{const r=mini.getBoundingClientRect(),u=((e.clientX-r.left)*mini.width/r.width-miniX)/miniDX,v=((e.clientY-r.top)*mini.height/r.height-miniY)/miniDY;const x=(v+u)/2,y=(v-u)/2;if(x<0||y<0||x>=mapW||y>=mapH)return;const p=gridToScreen(x,y);cam.x+=canvas.width/2-p.x;cam.y+=canvas.height/2-p.y;});
