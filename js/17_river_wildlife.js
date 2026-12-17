function previewService(t,type){
 const steps={well:7,market:18,watch:18,chapel:11,church:23,court:15,taxoffice:16}[type];if(!steps)return;
 const cells=area(t.x,t.y,type,rotation);if(cells.some(q=>!q))return;
 const roads=[...new Set(cells.flatMap(q=>neighbors(q.x,q.y)))].filter(q=>!cells.includes(q)&&q.building==='road'&&cells.some(c=>Math.abs(c.x-q.x)+Math.abs(c.y-q.y)===1&&roadTouches(q,c)));
 const queue=roads.map(q=>[q,1]),seen=new Set(roads),plots=new Set();
 for(let i=0;i<queue.length;i++){
   const [q,d]=queue[i];poly(corners(q),'rgba(95,168,173,.34)',null);
   for(const n of neighbors(q.x,q.y)){
     if(n.building==='road'&&d<steps&&!seen.has(n)&&roadLink(q,n)){seen.add(n);queue.push([n,d+1]);}
     if(n.building!=='road'&&n.terrain!=='water'&&!cells.includes(n)&&!n.slope&&n.elevation===q.elevation)plots.add(n);
   }
 }
 for(const q of plots)poly(corners(q),'rgba(95,168,173,.20)','#749e9b');
}
let activeWorkers=new Set(),workingFields=new Set();
let paper=null;
let riverTraffic=[],riverClock=0,riverCount=0;
let waterCache=null;
const FLOW_DIRS=[[1,0],[0,1],[-1,0],[0,-1]],FLOW_ARROWS=['↘','↙','↖','↗'],FLOW_NAMES=['doprava dolů','doleva dolů','doleva nahoru','doprava nahoru'];
let flowCache=null;
function autoFlow(){const e=state.grid.flat().filter(t=>t.terrain==='water'&&(t.x===0||t.y===0||t.x===mapW-1||t.y===mapH-1));let best=0,span=-1;FLOW_DIRS.forEach(([fx,fy],i)=>{const d=e.map(t=>t.x*fx+t.y*fy),sp=d.length?Math.max(...d)-Math.min(...d):0;if(sp>span){span=sp;best=i;}});return best;}
function flowIndex(){if(!Number.isInteger(state.flow))state.flow=autoFlow();return state.flow;}
function flowField(){
 const net=waterNetwork(),idx=flowIndex();if(flowCache&&flowCache.net===net&&flowCache.idx===idx)return flowCache;
 const [fx,fy]=FLOW_DIRS[idx],key=t=>t.x+','+t.y,dir=new Map(),down=new Set(),seen=new Set();
 for(const t of state.grid.flat()){
  if(t.terrain!=='water'||seen.has(key(t)))continue;
  const body=[t];seen.add(key(t));
  for(let i=0;i<body.length;i++)for(const n of neighbors(body[i].x,body[i].y))if(n.terrain==='water'&&!seen.has(key(n))){seen.add(key(n));body.push(n);}
  const edge=body.filter(q=>q.x===0||q.y===0||q.x===mapW-1||q.y===mapH-1);if(!edge.length)continue;
  const ds=edge.map(q=>q.x*fx+q.y*fy),lo=Math.min(...ds),hi=Math.max(...ds),cut=(lo+hi)/2;
  const src=edge.filter((q,i)=>hi>lo?ds[i]>cut:true),dist=new Map(src.map(q=>[key(q),0])),queue=[...src];
  for(let i=0;i<queue.length;i++){const q=queue[i];for(const n of neighbors(q.x,q.y))if(n.terrain==='water'&&!dist.has(key(n))){dist.set(key(n),dist.get(key(q))+1);queue.push(n);}}
  for(const q of src){down.add(key(q));dir.set(key(q),[fx,fy]);}
  for(const q of body){if(down.has(key(q)))continue;let best=null,bd=dist.get(key(q));for(const n of neighbors(q.x,q.y)){const dn=n.terrain==='water'?dist.get(key(n)):undefined;if(dn!==undefined&&dn<bd){bd=dn;best=[n.x-q.x,n.y-q.y];}}if(best)dir.set(key(q),best);}
 }
 flowCache={net,idx,dir,down};return flowCache;
}
function waterNetwork(){
 if(waterCache)return waterCache;
 const edge=state.grid.flat().filter(t=>t.terrain==='water'&&(t.x===0||t.y===0||t.x===mapW-1||t.y===mapH-1));
 const key=t=>`${t.x},${t.y}`;
 function route(a,stop){const pending=[a],prev=new Map([[key(a),null]]);let end=null;
   for(let i=0;i<pending.length;i++){const t=pending[i];if(stop(t)){end=t;break;}for(const n of neighbors(t.x,t.y))if(n.terrain==='water'&&!prev.has(key(n))){prev.set(key(n),t);pending.push(n);}}
   if(!end)return [];const out=[];for(let t=end;t;t=prev.get(key(t)))out.push(t);return out.reverse();}
 waterCache={edge,route};return waterCache;
}
const tradeNames={timber:'Dřevo',stone:'Kámen',food:'Chléb',pottery:'Keramika',linen:'Plátno'};
function riverOffer(){
 const [wood,stone]=materials(),food=getEconomyStats().totalGrain,shops=state.grid.flat().filter(t=>t.building==='market'&&!t.burning),count=k=>shops.reduce((a,t)=>a+(t[k]||0),0);
 const needs={timber:wood/140,stone:stone/125,food:food/170,pottery:count('pottery')/45+.35,linen:count('linen')/45+.4};
 return Object.keys(needs).map(k=>[k,needs[k]+Math.random()*.24]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(([k])=>({k,amount:k==='food'?24:k==='pottery'||k==='linen'?16:20,price:{timber:21,stone:28,food:25,pottery:38,linen:42}[k],lots:1+(Math.random()<.35?1:0)}));
}
function spawnWildlife(){const woods=state.grid.flat().filter(t=>t.terrain==='forest'&&!t.building);state.herds=Array.from({length:Math.min(14,Math.ceil(woods.length/9))},(_,i)=>{const a=woods[(i*19+3)%woods.length];return {x:a.x,y:a.y,tx:a.x,ty:a.y,kind:i%3===0?'boar':'deer',wait:(i%4)*.7,fright:0};});}
// Pohyb zvěře kolem domova. Další moduly (lov, sůl, rybáři) se přihlašují přes wildlifeHooks.
const wildlifeHooks={advance:[],draw:[]};
const HERD_ROAM_R=4;
function advanceWildlife(dt){
  moveHerds(dt);
  for(const hook of wildlifeHooks.advance)hook(dt);
}
function moveHerds(dt){
  state.animalSeq=state.animalSeq||0;
  for(const a of state.herds||[]){
    if(a.id===undefined)a.id=++state.animalSeq;
    if(a.hx===undefined){a.hx=Math.round(a.x);a.hy=Math.round(a.y);}
    if(a.dead){a.tx=a.x;a.ty=a.y;continue;}
    const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);a.fright=Math.max(0,a.fright-dt);
    if(d>.06){const k=Math.min(d,dt*(a.fright?1.8:.47))/d;a.x+=dx*k;a.y+=dy*k;continue;}
    a.wait-=dt;if(a.wait>0)continue;
    const q=getTile(Math.round(a.x),Math.round(a.y));if(!q)continue;
    const opts=neighbors(q.x,q.y).filter(t=>!t.building&&!t.owner&&['forest','grass','heath','fertile'].includes(t.terrain)&&Math.abs(t.x-a.hx)+Math.abs(t.y-a.hy)<=HERD_ROAM_R);
    if(opts.length){const t=opts[Math.floor(Math.random()*opts.length)];a.tx=t.x;a.ty=t.y;}
    a.wait=2+Math.random()*4;
  }
}
function drawWildlife(list=state.herds||[]){
  drawHerds(list);
  for(const hook of wildlifeHooks.draw)hook(list);
}
function makeBoat(kind,dir){
 const {edge,route}=waterNetwork();if(!edge.length)return null;
 const free=kind==='merchant'?state.grid.flat().filter(t=>t.building==='wharf'&&!t.burning&&!(t.construction<100)&&hasRoadAccess(t.x,t.y)&&!riverTraffic.some(b=>b.berth?.[0]===t.x&&b.berth?.[1]===t.y)):[];
 const ports=new Map();for(const t of free)for(const w of neighbors(t.x,t.y))if(w.terrain==='water'&&!w.bridge)ports.set(w.x+','+w.y,t);
 const ff=flowField(),fk=t=>t.x+','+t.y,[ffx,ffy]=FLOW_DIRS[flowIndex()],upper=edge.filter(t=>!ff.down.has(fk(t))),start=(upper.length?upper:edge).slice().sort((p,q)=>(p.x*ffx+p.y*ffy)-(q.x*ffx+q.y*ffy));let points=[],berth=null,stop=-1;
 for(const a of start){
   if(ports.size){const inPath=route(a,t=>ports.has(t.x+','+t.y));if(inPath.length){const last=inPath.at(-1),out=route(last,t=>ff.down.has(fk(t))&&t!==a);if(out.length){points=inPath.concat(out.slice(1));const q=ports.get(last.x+','+last.y);berth=[q.x,q.y];stop=inPath.length-1;break;}}}
   if(!points.length){points=route(a,t=>ff.down.has(fk(t))&&Math.abs(t.x-a.x)+Math.abs(t.y-a.y)>=Math.min(mapW,mapH)*.4);if(points.length<2)points=route(a,t=>ff.down.has(fk(t))&&t!==a);}
   if(points.length&&!ports.size)break;
 }
 if(points.length<2)return null;return {kind,dir,points,stop,berth,index:0,progress:0,x:points[0].x,y:points[0].y,name:kind==='raft'?'Matěj Plavec':riverCount%2?'Konrád z Řezna':'Havel z Děčína'};
}
function advanceRiver(dt){
 riverClock-=dt;if(riverClock<=0){const kind=riverCount++%3===1?'raft':'merchant',dir=kind==='raft'||riverCount%2===0?1:-1;const b=makeBoat(kind,dir);if(b)riverTraffic.push(b);riverClock=15;}
 for(const b of riverTraffic){
   if(b.moored){b.left-=dt;if(b.left>0&&getTile(...b.berth)?.building==='wharf')continue;const q=getTile(...b.berth);b.moored=false;b.berth=null;showToast(`${b.name}: kupecká loď odplula.`,q);}
   const arrive=()=>{if(b.berth&&b.index===b.stop){const q=getTile(...b.berth);if(q?.building==='wharf'&&hasRoadAccess(q.x,q.y)&&!q.burning){b.moored=true;b.left=MONTH_TIME*2;b.offers=riverOffer();showToast(`${b.name} přirazil u přístaviště. Nabídka zůstane dva herní měsíce.`,q,true);return true;}b.berth=null;}return false;};
   if(arrive())continue;
   b.progress+=dt*(b.kind==='raft'?.72:.94);
   while(b.progress>=1&&b.index<b.points.length-1){b.progress-=1;b.index++;if(arrive()){b.progress=0;break;}}
   const a=b.points[b.index],n=b.points[b.index+1]||a;
   if(a.terrain!=='water'||n.terrain!=='water'){b.finished=true;continue;}
   const f=b.moored?0:Math.min(b.progress,1);b.x=a.x+(n.x-a.x)*f;b.y=a.y+(n.y-a.y)*f;if(b.index===b.points.length-1&&!b.moored)b.finished=true;
 }
 riverTraffic=riverTraffic.filter(b=>!b.finished);
}
function boatPoint(b){return gridToScreen(b.x,b.y);}
function dockedAt(t){return riverTraffic.find(b=>b.moored&&b.berth?.[0]===t.x&&b.berth?.[1]===t.y);}
function wharfInfo(t){
 const b=dockedAt(t);
 const connected=hasRoadAccess(t.x,t.y);
 if(!b)return connected?'Napojené přístaviště. Kupci míří k prvnímu volnému přístavišti ve směru plavby.':'Chybí cesta přímo vedle stavby. Obchodní lodě zde nezastaví.';
 return `<strong>${b.name}</strong><br>Odplutí přibližně za ${Math.max(1,Math.ceil(b.left/MONTH_TIME))} měs.<div class="trade">${b.offers.map((o,i)=>`<div class="dock-offer">${tradeNames[o.k]}: ${o.amount} ks · ${o.price} zl.<br>${o.lots?`<button onclick="buyCargo(${t.x},${t.y},${i})">Koupit · ${o.lots} bal.</button>`:'Vyprodáno'}</div>`).join('')}</div>`;
}
function buyCargo(x,y,i){
 const t=getTile(x,y),b=t&&dockedAt(t),o=b?.offers[i];if(!o||!o.lots)return;
 if(!hasRoadAccess(x,y)){showToast('Přístaviště ztratilo cestu.');return;}
 if(state.gold<o.price){showToast('Na nákup chybí zlato.');return;}
 const goods=o.k,valid=state.grid.flat().filter(q=>!q.burning&&hasRoadAccess(q.x,q.y));
 const dest=(goods==='timber'||goods==='stone')?valid.find(q=>q.building==='yard'&&(q[goods]||0)+o.amount<=YARD_LIMIT):goods==='food'?valid.find(q=>q.building==='granary'&&q.stock+o.amount<=GRANARY_LIMIT):valid.find(q=>q.building==='market'&&(q[goods]||0)+o.amount<=80);
 if(!dest){showToast('Chybí napojený sklad, sýpka nebo tržiště s volným místem pro náklad.');return;}
 state.gold-=o.price;o.lots--;const k=goods==='food'?'stock':goods;dest[k]=(dest[k]||0)+o.amount;
 showToast(`${tradeNames[goods]}: ${o.amount} kusů z lodi převzalo město.`,t);updateInspector();
}
function boatHeading(b){
 const a=b.points[b.index],n=b.points[b.index+1],p=b.points[b.index-1];
 let dx=n?n.x-a.x:p?a.x-p.x:0,dy=n?n.y-a.y:p?a.y-p.y:1;
 if(!dx&&!dy)dy=1;return [Math.sign(dx),Math.sign(dy)];
}
function drawRiverTraffic(list=riverTraffic){
 for(const b of list){
   const p=boatPoint(b),z=cam.zoom,x=p.x,y=p.y+13*z,[hx,hy]=boatHeading(b),d=Math.sign(hx-hy)||1;
   const Q=(l,f)=>{const u=-l*hy+f*hx,v=l*hx+f*hy;return [x+(u-v)*z,y+(u+v)*.5*z];};
   const path=(pts,c,e)=>poly(pts.map(q=>Q(...q)),c,e);
   ctx.strokeStyle='#78a39d';ctx.lineWidth=1;for(let i=0;i<3;i++){const a=Q(-5-i*2,-(7+i*2)),c=Q(5+i*2,-(8+i*2));ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...c);ctx.stroke();}
   if(b.kind==='raft'){
     for(let i=0;i<5;i++)path([[-6+i*2.7,-8],[-4+i*2.7,-8],[-4+i*2.7,8],[-6+i*2.7,8]],i%2?'#a3845a':'#895f3d','#53432f');
     for(const f of [-5,5])path([[-6,f],[7,f],[7,f+1],[-6,f+1]],'#594530');
     const m=Q(0,3);personSprite(m[0],m[1],z*.72,'#967758',Math.sin(performance.now()/220),d,true);
   }else{
     path([[-1,-13],[-5,-8],[-6,7],[0,13],[6,7],[5,-8]],'#63452e','#40352a');
     path([[-1,-10],[-4,-7],[-4,6],[0,10],[4,6],[4,-7]],'#a28357','#70553a');
     const m=Q(-1,4);personSprite(m[0],m[1],z*.66,'#8e6956',0,d);
     path([[-3,-7],[2,-7],[2,-3],[-3,-3]],'#c4a97e','#69533b');
     const mast=Q(0,0);ctx.strokeStyle='#4b3929';ctx.lineWidth=Math.max(1,z);ctx.beginPath();ctx.moveTo(mast[0],mast[1]);ctx.lineTo(mast[0],mast[1]-20*z);ctx.stroke();
     poly([[mast[0],mast[1]-19*z],[mast[0]+d*9*z,mast[1]-12*z],[mast[0]+d*7*z,mast[1]-5*z],[mast[0],mast[1]-6*z]],'#cdb78d','#817052');
   }
 }
}
function drawEarthEdge(){
 const z=cam.zoom,bankDepth=90,base=(x,y)=>[cam.x+(x-y)*32*z,cam.y+((x+y)*16+bankDepth)*z];
 const edges=[];
 for(let i=0;i<mapW;i++)edges.push([getTile(i,mapH-1),2,3,base(i+1,mapH),base(i,mapH)]);
 for(let i=0;i<mapH;i++)edges.push([getTile(mapW-1,i),1,2,base(mapW,i),base(mapW,i+1)]);
 for(const [t,i,j,D,C] of edges){
   const c=corners(t),A=c[i],B=c[j],face=[A,B,C,D];if(Math.max(A[0],B[0],C[0],D[0])<0||Math.min(A[0],B[0],C[0],D[0])>canvas.width||Math.max(A[1],B[1],C[1],D[1])<0||Math.min(A[1],B[1],C[1],D[1])>canvas.height)continue;poly(face,'#6c543c',null);if(fastGraphics())continue;
   ctx.save();ctx.beginPath();face.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();
   for(const [offset,height,color] of [[0,14,'#5e4936'],[14,17,'#7c6347'],[31,16,'#68523d'],[47,19,'#927557'],[66,16,'#745a40'],[82,22,'#847051'],[104,30,'#605039']]){
      const a=[D[0],D[1]-(offset+height)*z],b=[C[0],C[1]-(offset+height)*z],e=[C[0],C[1]-offset*z],f=[D[0],D[1]-offset*z];poly([a,b,e,f],color,null);
   }
   poly([A,B,[B[0],B[1]+4*z],[A[0],A[1]+4*z]],t.terrain==='water'?'#4b6563':'#8c7652',null);
   for(let p=0;p<37;p++){const u=(p*29%37)/37,x=D[0]+(C[0]-D[0])*u,y=D[1]+(C[1]-D[1])*u-(7+(p*31+t.x*7+t.y*9)%115)*z;ctx.fillStyle=p%3===0?'#ab8b65':'#564333';ctx.fillRect(Math.floor(x),Math.floor(y),Math.max(1,(1+p%3)*z),1);}
   ctx.restore();
 }
 const left=base(0,mapH),mid=base(mapW,mapH),right=base(mapW,0);ctx.strokeStyle='#49382a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(...left);ctx.lineTo(...mid);ctx.lineTo(...right);ctx.stroke();
}

