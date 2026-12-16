
// Lovecký řetězec: lovec chodí volně po terénu (bez cesty), loví lukem, nosí maso do uzenářství.
(function(){
const HUNT_R=5,SHOOT=3,SPEED=1.8,ROAM_R=4,SOFT=['road','field','pasture','pigyard','hives','garden'];
const man=(ax,ay,bx,by)=>Math.abs(ax-bx)+Math.abs(ay-by);
let live=[],lastDraw=0;

// --- umístění: lovecká chata jen na volné rovné pole, bez lesa a bez cesty ---
const origCan=canPlace,origWhy=whyNot;
canPlace=function(x,y,type){
  if(type!=='hunt'||editorMode)return origCan(x,y,type);
  const e=editorMode;editorMode=true;try{return origCan(x,y,type);}finally{editorMode=e;}
};
whyNot=function(x,y,type){
  if(type!=='hunt'||editorMode)return origWhy(x,y,type);
  const e=editorMode;editorMode=true;try{return canPlace(x,y,type)?null:origWhy(x,y,type);}finally{editorMode=e;}
};
try{ROAD_NEEDERS.delete('hunt');}catch(e){}
const hd=TOOLS.find(d=>d.id==='hunt');
if(hd)hd.desc='Stojí na libovolném volném rovném poli. Lovec chodí lukem na jeleny a kance do 5 polí od chaty a nosí maso do uzenářství.';
const origToast=showToast;
showToast=function(msg,where,urgent){
  if(msg==='Lovecká chata potřebuje les do tří kroků.')msg='Lovecká chata potřebuje volné rovné políčko.';
  return origToast(msg,where,urgent);
};

// --- stavba chaty bez cesty: stavitelé se berou virtuálně, materiál ze skladu ---
const origTry=trySpawnBuilder;
trySpawnBuilder=function(t){
  if(t.building==='hunt'&&!hasRoadAccess(t.x,t.y)){
    t.crew=t.crew||[];
    if(t.crew.length>=2||(!guildRef()&&!palaceRef()))return;
    if(!t.matsOk&&!takeMaterials(t))return;
    t.crew.push({left:MONTH_TIME*.7,rate:1,trained:false});return;
  }
  return origTry(t);
};

// --- starý mechanismus (vyplašení zvěře + vůz do udírny) vypnut ---
const origCart=industrialCart;
industrialCart=function(t,key,target,stock,amount){
  if(t&&t.building==='hunt'&&key==='game')return false;
  return origCart(t,key,target,stock,amount);
};

// --- pohyb zvěře kolem domova + obnova ---
advanceWildlife=function(dt){
  state.animalSeq=state.animalSeq||0;
  for(const a of state.herds||[]){
    if(a.id===undefined)a.id=++state.animalSeq;
    if(a.hx===undefined){a.hx=Math.round(a.x);a.hy=Math.round(a.y);}
    if(a.dead){a.tx=a.x;a.ty=a.y;continue;}
    const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);a.fright=Math.max(0,a.fright-dt);
    if(d>.06){const k=Math.min(d,dt*(a.fright?1.8:.47))/d;a.x+=dx*k;a.y+=dy*k;continue;}
    a.wait-=dt;if(a.wait>0)continue;
    const q=getTile(Math.round(a.x),Math.round(a.y));if(!q)continue;
    const opts=neighbors(q.x,q.y).filter(t=>!t.building&&!t.owner&&['forest','grass','heath','fertile'].includes(t.terrain)&&man(t.x,t.y,a.hx,a.hy)<=ROAM_R);
    if(opts.length){const t=opts[Math.floor(Math.random()*opts.length)];a.tx=t.x;a.ty=t.y;}
    a.wait=2+Math.random()*4;
  }
  huntTick(dt);
};

// --- chůze a hledání cesty ---
function passable(a,b){
  if(!b||b.terrain==='rock')return false;
  if(b.terrain==='water'&&!(b.bridge||b.building==='road'))return false;
  const r=root(b)||b;if(r.building&&!SOFT.includes(r.building))return false;
  const d=Math.abs((a.elevation||0)-(b.elevation||0));
  return d===0||(d===1&&!!(a.slope||b.slope||a.building==='road'||b.building==='road'));
}
function bfs(sx,sy,goal,max){
  const s=getTile(sx,sy);if(!s)return null;
  const key=t=>t.x+','+t.y,prev=new Map([[key(s),null]]),dist=new Map([[key(s),0]]),q=[s];
  for(let i=0;i<q.length;i++){
    const c=q[i];
    if(goal(c)){const out=[];let t=c;while(t!==s){out.push([t.x,t.y]);t=prev.get(key(t));}return out.reverse();}
    if(dist.get(key(c))>=max)continue;
    for(const n of neighbors(c.x,c.y)){const k=key(n);if(prev.has(k)||!passable(c,n))continue;prev.set(k,c);dist.set(k,dist.get(key(c))+1);q.push(n);}
  }
  return null;
}
const storeOK=(r,b)=>r&&r.building===b&&!r.burning&&!(r.construction<100)&&(r.stock||0)<=72;
const storeAt=b=>t=>neighbors(t.x,t.y).map(n=>root(n)).find(r=>storeOK(r,b));
function storeNear(t){return storeAt('salting')(t)||storeAt('smoke')(t);}
function findStore(x,y,max){return bfs(x,y,storeAt('salting'),max)||bfs(x,y,storeAt('smoke'),max);}
function move(h,dt){
  h.moving=false;let left=dt*SPEED;
  while(left>0&&h.path&&h.i<h.path.length){
    const [nx,ny]=h.path[h.i],dx=nx-h.x,dy=ny-h.y,d=Math.hypot(dx,dy);
    if(d<=left){h.x=nx;h.y=ny;left-=d;h.i++;}
    else{h.x+=dx/d*left;h.y+=dy/d*left;left=0;h.moving=true;h.dir=Math.sign(dx-dy)||h.dir||1;}
  }
  return !h.path||h.i>=h.path.length;
}
const animal=id=>(state.herds||[]).find(a=>a.id===id);
function setPath(h,p){h.path=p;h.i=0;}
function release(h){const a=animal(h.preyId);if(a&&a.claim&&!a.dead)a.claim=null;h.preyId=null;}
function drop(t){const h=t.hunter;if(!h)return;const a=animal(h.preyId);if(a)a.claim=null;delete t.hunter;}
function goHome(t,h){
  h.s='home';const p=bfs(Math.round(h.x),Math.round(h.y),c=>c.x===t.x&&c.y===t.y,90);
  if(p)setPath(h,p);else{h.x=t.x;h.y=t.y;h.s='idle';h.cool=6;}
}

function huntTick(dt){
  // obnova zvěře
  state.respawns=(state.respawns||[]).filter(r=>{
    r.t-=dt;if(r.t>0)return true;
    const spots=[getTile(r.x,r.y),...neighbors(r.x,r.y)].filter(q=>q&&!q.building&&!q.owner&&['forest','grass','heath','fertile'].includes(q.terrain));
    if(!spots.length){r.t=MONTH_TIME*.3;return true;}
    const q=spots[Math.floor(Math.random()*spots.length)];
    (state.herds=state.herds||[]).push({x:q.x,y:q.y,tx:q.x,ty:q.y,kind:r.kind,wait:2,fright:0,hx:r.x,hy:r.y,id:++state.animalSeq});
    return false;
  });
  // uvolnění cizích zámků
  const owners=new Set();
  live=[];
  for(const t of state.grid.flat()){
    if(t.hunter&&(t.building!=='hunt'||t.burning||t.construction<100)){drop(t);continue;}
    if(t.building!=='hunt'||t.burning||t.construction<100)continue;
    const eff=state.staff?.get(t)??1;
    if(!t.hunter){if(eff<=.15)continue;t.hunter={s:'idle',x:t.x,y:t.y,cool:2,meat:0};}
    const h=t.hunter;live.push(h);if(h.preyId)owners.add(h.preyId);
    step(t,h,dt,eff);
  }
  for(const a of state.herds||[])if(a.claim&&!owners.has(a.id)){if(a.dead){a.remove=true;}else a.claim=null;}
  if((state.herds||[]).some(a=>a.remove)){
    for(const a of state.herds.filter(a=>a.remove))state.respawns.push({x:a.hx,y:a.hy,kind:a.kind,t:MONTH_TIME*4});
    state.herds=state.herds.filter(a=>!a.remove);
  }
}

function step(t,h,dt,eff){
  if(h.shot){h.shot.t-=dt;if(h.shot.t<=0)h.shot=null;}
  const a=animal(h.preyId);
  if(h.s==='idle'){
    h.cool-=dt*Math.max(.3,eff);if(h.cool>0)return;
    const prey=(state.herds||[]).filter(q=>!q.claim&&!q.dead&&man(t.x,t.y,Math.round(q.x),Math.round(q.y))<=HUNT_R).sort((p,q)=>man(t.x,t.y,p.x,p.y)-man(t.x,t.y,q.x,q.y));
    if(!prey.length){h.cool=4;return;}
    if(!findStore(t.x,t.y,45)){
      if(!t.noStoreAlert){t.noStoreAlert=true;showToast('Lovec nemá kam odnést kořist: chybí dosažitelná solírna nebo uzenářství s volným místem.',t,true);}
      h.cool=MONTH_TIME*.4;return;
    }
    t.noStoreAlert=false;
    for(const q of prey.slice(0,3)){
      const ax=Math.round(q.x),ay=Math.round(q.y),p=bfs(t.x,t.y,c=>man(c.x,c.y,ax,ay)<=SHOOT,16);
      if(p){q.claim=t.x+','+t.y;h.preyId=q.id;h.s='approach';h.retry=0;setPath(h,p);return;}
    }
    h.cool=5;return;
  }
  if(h.s==='approach'){
    if(!a||a.dead){h.preyId=null;goHome(t,h);return;}
    const near=man(h.x,h.y,a.x,a.y)<=SHOOT;
    if(!near&&!move(h,dt))return;
    if(man(h.x,h.y,a.x,a.y)<=SHOOT+.5){h.s='aim';h.timer=1;h.path=null;return;}
    if(h.retry++>=3){release(h);goHome(t,h);return;}
    const p=bfs(Math.round(h.x),Math.round(h.y),c=>man(c.x,c.y,Math.round(a.x),Math.round(a.y))<=SHOOT,16);
    if(p)setPath(h,p);else{release(h);goHome(t,h);}
    return;
  }
  if(h.s==='aim'){
    if(!a){goHome(t,h);return;}
    a.wait=1;a.fright=0;h.timer-=dt;if(h.timer>0)return;
    h.shot={x0:h.x,y0:h.y,x1:a.x,y1:a.y,t:.3};
    if(Math.random()<.8){
      a.dead=true;a.tx=a.x;a.ty=a.y;
      const p=bfs(Math.round(h.x),Math.round(h.y),c=>c.x===Math.round(a.x)&&c.y===Math.round(a.y),12);
      if(p){h.s='toKill';setPath(h,p);}else{a.remove=true;h.preyId=null;goHome(t,h);}
    }else{
      a.claim=null;a.fright=8;const sx=Math.sign(a.x-h.x)||1,sy=Math.sign(a.y-h.y)||1,f=getTile(Math.round(a.x+sx*2),Math.round(a.y+sy*2));
      if(f&&!f.building&&f.terrain!=='water'&&man(f.x,f.y,a.hx,a.hy)<=ROAM_R){a.tx=f.x;a.ty=f.y;}
      h.preyId=null;goHome(t,h);
    }
    return;
  }
  if(h.s==='toKill'){
    if(!a){goHome(t,h);return;}
    if(!move(h,dt))return;
    h.s='pick';h.timer=.9;return;
  }
  if(h.s==='pick'){
    h.timer-=dt;if(h.timer>0)return;
    if(a){h.meat=a.kind==='boar'?10:8;a.remove=true;}
    h.preyId=null;
    const p=findStore(Math.round(h.x),Math.round(h.y),60);
    if(p){h.s='deliver';setPath(h,p);}else{h.s='stuck';h.timer=3;}
    return;
  }
  if(h.s==='stuck'){
    h.timer-=dt;if(h.timer>0)return;
    const p=findStore(Math.round(h.x),Math.round(h.y),60);
    if(p){h.s='deliver';setPath(h,p);}else h.timer=3;
    return;
  }
  if(h.s==='deliver'){
    if(!move(h,dt))return;
    const s=storeNear(getTile(Math.round(h.x),Math.round(h.y)));
    if(s){s.stock=Math.min(80,(s.stock||0)+h.meat);h.meat=0;goHome(t,h);}
    else{h.s='stuck';h.timer=1;}
    return;
  }
  if(h.s==='home'){
    if(!move(h,dt))return;
    h.x=t.x;h.y=t.y;h.s='idle';h.cool=MONTH_TIME*.7;
  }
}

// --- vykreslení lovců ---
const origDraw=drawWildlife;
drawWildlife=function(list){
  origDraw(list);
  const now=performance.now();if(now-lastDraw<4)return;lastDraw=now;
  const z=Math.max(.45,cam.zoom);
  for(const h of live){
    const p=gridToScreen(h.x,h.y),x=p.x,y=p.y+13*z;
    personSprite(x,y,z*.8,'#5d7a4b',h.moving?Math.sin(now/110):0,h.dir||1);
    if(h.meat){ctx.fillStyle='#8f3b34';ctx.fillRect(x-3*z,y-17*z,6*z,4*z);}
    if(h.shot){const a=gridToScreen(h.shot.x0,h.shot.y0),b=gridToScreen(h.shot.x1,h.shot.y1);
      ctx.strokeStyle='#e8dcb4';ctx.lineWidth=Math.max(1,z);ctx.beginPath();ctx.moveTo(a.x,a.y+7*z);ctx.lineTo(b.x,b.y+7*z);ctx.stroke();}
  }
};
window.MS_walk={bfs,passable,SOFT};
})();
