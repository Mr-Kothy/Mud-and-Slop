
// Sklady: celkový limit, výběr přijímaných surovin. Ryby: rybí místa, rybář s prutem, rybářská loďka z přístaviště, solení.
(function(){
const BUILD='0.120';
const man=(ax,ay,bx,by)=>Math.abs(ax-bx)+Math.abs(ay-by);
const allT=()=>state.grid.flat();

// ---------- sklad a sýpka: přijímané suroviny ----------
const YKIND={timber:'timber',stone:'stone',cart_grain:'grain',hops:'hops'};
const GKIND=t=>({bread:'bread',saltfish:'saltfish',ham:'ham'})[t]||'food';
function acceptOk(q,kind){return !q.accept||q.accept[kind]!==false;}
{
 const o=spawnCartWalker;
 spawnCartWalker=function(h,type,color,tt,cond,payload,onArrive){
  const tg=[].concat(tt),toYard=tg.includes('yard')&&YKIND[type],toGran=tg.includes('granary')&&type!=='buyer'&&type!=='builder'&&!toYard;
  if(toYard||toGran){
   const kind=toYard?YKIND[type]:GKIND(type),b=toYard?'yard':'granary',c0=cond;
   const wrapped=q=>(!c0||c0(q))&&(q.building!==b||acceptOk(q,kind));
   if(c0&&c0.allowSites)wrapped.allowSites=true;
   cond=wrapped;
  }
  return o.call(this,h,type,color,tt,cond,payload,onArrive);
 };
}
function storagePanel(){
 const s=state.selected;if(!s)return;
 const t=root(getTile(s.x,s.y));if(!t||!['yard','granary'].includes(t.building)||t.construction<100)return;
 const sec=document.querySelector('#inspector details[data-sec="detail"] .ui-body');if(!sec)return;
 const yard=t.building==='yard';
 const defs=yard?[['timber','Dřevo'],['stone','Kámen'],['grain','Obilí'],['hops','Chmel']]:[['bread','Chléb'],['saltfish','Solené ryby'],['ham','Uzené maso'],['food','Ostatní jídlo']];
 let amt;
 if(yard)amt=k=>Math.floor(t[k]||0);
 else{const m={};for(const [id,n] of granaryRows(t)){const k=['bread','saltfish','ham'].includes(id)?id:'food';m[k]=(m[k]||0)+n;}amt=k=>Math.floor(m[k]||0);}
 const limit=yard?YARD_LIMIT:GRANARY_LIMIT,tot=defs.reduce((a,[k])=>a+amt(k),0),kinds=defs.filter(([k])=>amt(k)>0).length,acc=t.accept||{};
 const have=defs.filter(([k])=>amt(k)>0);
 sec.innerHTML=uiMeter('Celkem',100*tot/limit,tot/limit>=.85?'warn':'ok',tot+' / '+limit)
  +(have.length?have.map(([k,l])=>uiKV(l,amt(k))).join(''):'<div class="note" style="margin:4px 0">Prázdno.</div>')
  +'<div class="note" style="margin:8px 0 2px"><b>Které přijímat</b> (druhů zboží '+kinds+' / 4)</div>'
  +defs.map(([k,l])=>'<label class="acc-row"><input type="checkbox" data-acc="'+k+'" data-at="'+t.x+','+t.y+'"'+(acc[k]===false?'':' checked')+'><span>'+l+'</span></label>').join('')
  +(yard?'<div class="note">Sklad je zatím nehořlavý.</div>':'');
}
document.getElementById('inspector').addEventListener('change',e=>{
 const c=e.target;if(!c||!c.dataset||!c.dataset.acc)return;
 const [x,y]=c.dataset.at.split(',').map(Number),t=getTile(x,y);if(!t)return;
 t.accept=t.accept||{};t.accept[c.dataset.acc]=c.checked;
});

// ---------- rybí místa: vzácná, ale neomezená ----------
function hashOf(t){return (((t.x*73856093)^(t.y*19349663)^(state.seed>>>0))>>>0);}
function assignSpots(){
 if(!state||!state.grid||!state.grid.length)return;
 for(const t of allT()){
  if(t.terrain!=='water'||t.fishPt!==undefined)continue;
  const nb=neighbors(t.x,t.y),shore=nb.some(n=>n.terrain!=='water'&&n.terrain!=='rock'&&!n.building),wn=nb.filter(n=>n.terrain==='water').length;
  t.fishPt=!t.bridge&&shore&&wn>=2&&hashOf(t)%12===0;
 }
}
let spots=[];
setInterval(()=>{try{assignSpots();spots=allT().filter(t=>t.fishPt&&t.terrain==='water'&&!t.bridge);}catch(e){}},1500);
function spotOk(q){return q&&q.fishPt&&q.terrain==='water'&&!q.bridge;}
const seasonF=()=>{try{return 1-.4*(seasonBlend().winter||0);}catch(e){return 1;}};

// ---------- sdílená logika: zpracování ryb ----------
const storeA=(b,key)=>c=>neighbors(c.x,c.y).map(n=>root(n)).find(r=>r&&r.building===b&&!r.burning&&!(r.construction<100)&&(r[key]||0)<=72);
const goalStore=c=>storeA('salting','stock')(c)||storeA('smoke','rawFish')(c);
function putFish(c,n){
 const a=storeA('salting','stock')(c);if(a){a.stock=Math.min(80,(a.stock||0)+n);return true;}
 const b=storeA('smoke','rawFish')(c);if(b){b.rawFish=Math.min(80,(b.rawFish||0)+n);return true;}
 return false;
}
const bfs=(sx,sy,goal,max)=>window.MS_walk.bfs(sx,sy,goal,max);
function move(h,dt,sp){
 h.moving=false;let left=dt*(sp||1.8);
 while(left>0&&h.path&&h.i<h.path.length){
  const [nx,ny]=h.path[h.i],dx=nx-h.x,dy=ny-h.y,d=Math.hypot(dx,dy);
  if(d<=left){h.x=nx;h.y=ny;left-=d;h.i++;}
  else{h.x+=dx/d*left;h.y+=dy/d*left;left=0;h.moving=true;h.dir=Math.sign(dx-dy)||h.dir||1;}
 }
 return !h.path||h.i>=h.path.length;
}
const setPath=(h,p)=>{h.path=p;h.i=0;};

// ---------- rybář s prutem ----------
{
 const o=industrialCart;
 industrialCart=function(t,key,target,stock,amount){
  if(t&&t.building==='fisher'&&key==='fish')return false;
  return o.apply(this,arguments);
 };
}
const FR=6;
function pickSpot(t){
 let best=null,bd=1e9;
 for(let dy=-FR;dy<=FR;dy++)for(let dx=-FR;dx<=FR;dx++){
  const q=getTile(t.x+dx,t.y+dy);if(!spotOk(q))continue;
  const d=Math.abs(dx)+Math.abs(dy);if(d<=FR&&d<bd){bd=d;best=q;}
 }
 return best;
}
let anglers=[];
function anglerTick(dt){
 anglers=[];
 for(const t of allT()){
  if(t.angler&&(t.building!=='fisher'||t.burning||t.construction<100)){delete t.angler;continue;}
  if(t.building!=='fisher'||t.burning||t.construction<100)continue;
  const eff=state.staff?.get(t)??1;
  if(!t.angler){if(eff<=.15)continue;t.angler={s:'idle',x:t.x,y:t.y,cool:2,fish:0};}
  const h=t.angler;anglers.push(h);
  fishStep(t,h,dt,eff);
 }
}
function fishStep(t,h,dt,eff){
 const goHome=()=>{h.s='home';const p=bfs(Math.round(h.x),Math.round(h.y),c=>c.x===t.x&&c.y===t.y,90);if(p)setPath(h,p);else{h.x=t.x;h.y=t.y;h.s='idle';h.cool=6;}};
 if(h.s==='idle'){
  h.cool-=dt*Math.max(.3,eff);if(h.cool>0)return;
  const sp=pickSpot(t);
  if(!sp){h.cool=5;return;}
  if(!bfs(t.x,t.y,goalStore,60)){
   if(!t.noStoreAlert){t.noStoreAlert=true;showToast('Rybář nemá kam odnést ryby: chybí dosažitelná solírna nebo uzenářství s volným místem.',t,true);}
   h.cool=MONTH_TIME*.4;return;
  }
  t.noStoreAlert=false;
  const p=bfs(t.x,t.y,c=>man(c.x,c.y,sp.x,sp.y)===1,25);
  if(!p){h.cool=6;return;}
  h.tx=sp.x;h.ty=sp.y;h.s='walk';setPath(h,p);return;
 }
 if(h.s==='walk'){if(!move(h,dt))return;h.s='fish';h.timer=MONTH_TIME*.3;return;}
 if(h.s==='fish'){
  const sp=getTile(h.tx,h.ty);
  if(!spotOk(sp)){goHome();return;}
  h.timer-=dt;if(h.timer>0)return;
  h.fish=Math.max(1,Math.round(6*seasonF()));
  const p=bfs(Math.round(h.x),Math.round(h.y),goalStore,70);
  if(p){h.s='deliver';setPath(h,p);}else{h.s='stuck';h.timer=3;}
  return;
 }
 if(h.s==='stuck'){h.timer-=dt;if(h.timer>0)return;const p=bfs(Math.round(h.x),Math.round(h.y),goalStore,70);if(p){h.s='deliver';setPath(h,p);}else h.timer=3;return;}
 if(h.s==='deliver'){
  if(!move(h,dt))return;
  if(putFish(getTile(Math.round(h.x),Math.round(h.y)),h.fish)){h.fish=0;goHome();}
  else{h.s='stuck';h.timer=1;}
  return;
 }
 if(h.s==='home'){if(!move(h,dt))return;h.x=t.x;h.y=t.y;h.s='idle';h.cool=MONTH_TIME*.5;}
}

// ---------- rybářská loďka z přístaviště ----------
const BOAT_SPEED=1.5;
function waterBfs(start,goal,max){
 const key=t=>t.x+','+t.y,prev=new Map([[key(start),null]]),dist=new Map([[key(start),0]]),q=[start];
 for(let i=0;i<q.length;i++){
  const c=q[i];
  if(goal(c)){const out=[];let t=c;while(t!==start){out.push([t.x,t.y]);t=prev.get(key(t));}return out.reverse();}
  if(dist.get(key(c))>=max)continue;
  for(const n of neighbors(c.x,c.y)){const k=key(n);if(prev.has(k)||n.terrain!=='water'||n.bridge||n.building)continue;prev.set(k,c);dist.set(k,dist.get(key(c))+1);q.push(n);}
 }
 return null;
}
const boats=new Map(),couriers=[];
function boatTick(dt){
 const live=new Set();
 for(const t of allT()){
  if(t.building!=='wharf'||t.burning||t.construction<100||t.owner)continue;
  const k=t.x+','+t.y;live.add(k);
  let b=boats.get(k);
  if(!b){b={s:'idle',cool:3,x:t.x,y:t.y,load:0};boats.set(k,b);}
  const dock=neighbors(t.x,t.y).find(n=>n.terrain==='water'&&!n.bridge&&!n.building);
  if(!dock)continue;
  if(b.s==='idle'){
   b.x=dock.x;b.y=dock.y;b.cool-=dt;if(b.cool>0)continue;
   const p=waterBfs(dock,c=>spotOk(c),36);
   if(!p){b.cool=MONTH_TIME*.8;continue;}
   const last=p.length?p[p.length-1]:[dock.x,dock.y];b.tx=last[0];b.ty=last[1];b.out=p;b.s='out';setPath(b,p);continue;
  }
  if(b.s==='out'){if(!move(b,dt,BOAT_SPEED))continue;b.s='fish';b.timer=MONTH_TIME*.12;continue;}
  if(b.s==='fish'){
   b.timer-=dt;if(b.timer>0)continue;
   if(spotOk(getTile(b.tx,b.ty)))b.load=Math.max(1,Math.round(12*seasonF()));
   const back=(b.out||[]).slice(0,-1).reverse().concat([[dock.x,dock.y]]);b.s='back';setPath(b,back);continue;
  }
  if(b.s==='back'){
   if(!move(b,dt,BOAT_SPEED))continue;
   t.fishLoad=Math.min(60,(t.fishLoad||0)+(b.load||0));b.load=0;b.s='idle';b.cool=MONTH_TIME*.5;b.x=dock.x;b.y=dock.y;continue;
  }
 }
 for(const [k,b] of boats)if(!live.has(k))boats.delete(k);
 // povozníci z přístaviště
 for(const t of allT()){
  if(t.building!=='wharf'||t.burning||t.construction<100||(t.fishLoad||0)<6)continue;
  t.fishT=(t.fishT||0)-dt;if(t.fishT>0)continue;t.fishT=3;
  const k=t.x+','+t.y;if(couriers.some(c=>c.src===k))continue;
  const p=bfs(t.x,t.y,goalStore,70);
  if(!p){if(!t.fishAlert){t.fishAlert=true;showToast('Ryby z přístaviště nemá kdo zpracovat: postav solírnu nebo uzenářství.',t,true);}continue;}
  t.fishAlert=false;
  const n=Math.min(12,Math.floor(t.fishLoad));t.fishLoad-=n;
  couriers.push({x:t.x,y:t.y,src:k,n,path:p,i:0});
 }
 for(let j=couriers.length-1;j>=0;j--){
  const c=couriers[j];
  if(!move(c,dt))continue;
  if(!putFish(getTile(Math.round(c.x),Math.round(c.y)),c.n)){
   const w=getTile(...c.src.split(',').map(Number));if(w&&w.building==='wharf')w.fishLoad=Math.min(60,(w.fishLoad||0)+c.n);
  }
  couriers.splice(j,1);
 }
}


// ---------- lesy: 100 dřeva na políčko, dorůstají ----------
{
 const o=spawnCartWalker;
 spawnCartWalker=function(h,type,color,tt,cond,payload,onArrive){
  const r=o.apply(this,arguments);
  try{if(r&&h&&h.building==='wood'&&type==='timber')harvestForest(h,Number(payload)||10);}catch(e){}
  return r;
 };
}
function harvestForest(h,amount){
 let best=null;
 for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
  if(Math.abs(dx)+Math.abs(dy)>3)continue;
  const q=getTile(h.x+dx,h.y+dy);if(!q||q.terrain!=='forest'||q.building||q.owner)continue;
  if(!best||(q.woodLeft??100)<(best.woodLeft??100))best=q;
 }
 if(!best)return;
 best.woodLeft=(best.woodLeft??100)-amount;
 if(best.woodLeft<=0){best.terrain='grass';delete best.woodLeft;best.regrow=MONTH_TIME*6;try{beautyGrid=null;}catch(e){}}
}
let fAcc=0;
function forestTick(dt){
 fAcc+=dt;if(fAcc<1)return;const d=fAcc;fAcc=0;
 for(const t of allT()){
  if(t.regrow>0){
   if(t.building||t.owner||t.terrain!=='grass')continue;
   t.regrow-=d;if(t.regrow<=0){delete t.regrow;t.terrain='forest';t.woodLeft=40;try{beautyGrid=null;}catch(e){}}
  }else if(t.terrain==='forest'&&t.woodLeft!==undefined&&t.woodLeft<100){
   t.woodLeft=Math.min(100,t.woodLeft+.15*d);if(t.woodLeft>=100)delete t.woodLeft;
  }
 }
}

// ---------- krok a vykreslení ----------
{
 const o=advanceWildlife;
 advanceWildlife=function(dt){
  o.apply(this,arguments);
  try{
   anglerTick(dt);boatTick(dt);forestTick(dt);
  }catch(e){}
 };
}
let lastDraw=0;
{
 const o=drawWildlife;
 drawWildlife=function(list){
  o(list);
  const now=performance.now();if(now-lastDraw<4)return;lastDraw=now;
  if(frontOpen())return;
  const z=Math.max(.45,cam.zoom);
  for(const t of spots){
   const p=gridToScreen(t.x,t.y);if(p.x<-40||p.y<-40||p.x>canvas.width+40||p.y>canvas.height+40)continue;
   const x=p.x,y=p.y+16*z,ph=now/700+t.x*1.7+t.y;
   ctx.save();ctx.strokeStyle='rgba(225,240,238,'+(.18+.14*Math.sin(ph))+')';ctx.lineWidth=Math.max(1,z*.8);
   ctx.beginPath();ctx.ellipse(x,y,(6+1.5*Math.sin(ph))*z,(3+.7*Math.sin(ph))*z,0,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle='rgba(235,245,240,.78)';ctx.beginPath();ctx.ellipse(x+Math.sin(ph)*z,y-.5*z,2.6*z,1.2*z,0,0,Math.PI*2);ctx.fill();
   ctx.beginPath();ctx.moveTo(x-1.8*z+Math.sin(ph)*z,y-.5*z);ctx.lineTo(x-4*z+Math.sin(ph)*z,y-2*z);ctx.lineTo(x-4*z+Math.sin(ph)*z,y+1*z);ctx.closePath();ctx.fill();
   ctx.restore();
  }
  for(const h of anglers){
   const p=gridToScreen(h.x,h.y),x=p.x,y=p.y+13*z;
   personSprite(x,y,z*.8,'#6f8a9a',h.moving?Math.sin(now/110):0,h.dir||1);
   if(h.s==='fish'){
    const a=gridToScreen(h.tx,h.ty),fx=a.x,fy=a.y+16*z;
    ctx.save();ctx.strokeStyle='#4a3a28';ctx.lineWidth=Math.max(1,z);ctx.beginPath();ctx.moveTo(x,y-10*z);ctx.lineTo(x+(fx-x)*.45,y-18*z);ctx.stroke();
    ctx.strokeStyle='rgba(235,235,225,.8)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+(fx-x)*.45,y-18*z);ctx.lineTo(fx,fy);ctx.stroke();
    ctx.fillStyle='#c0392b';ctx.fillRect(fx-1.5*z,fy-1.5*z+Math.sin(now/260)*z,3*z,3*z);ctx.restore();
   }
   if(h.fish){ctx.fillStyle='#9fb9c0';ctx.fillRect(x-3*z,y-17*z,6*z,3*z);}
  }
  for(const b of boats.values()){
   if(b.s==='idle')continue;
   const p=gridToScreen(b.x,b.y),x=p.x,y=p.y+16*z;
   ctx.save();ctx.fillStyle='#6b4a2e';ctx.strokeStyle='#3b2a1a';ctx.lineWidth=1;
   ctx.beginPath();ctx.ellipse(x,y,9*z,4*z,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle='#8c6a44';ctx.beginPath();ctx.ellipse(x,y-.8*z,6.5*z,2.6*z,0,0,Math.PI*2);ctx.fill();ctx.restore();
   personSprite(x,y+2*z,z*.62,'#7d8f9c',0,1);
   if(b.s==='fish'){ctx.strokeStyle='rgba(235,235,225,.75)';ctx.lineWidth=1;const a=gridToScreen(b.tx,b.ty);ctx.beginPath();ctx.moveTo(x,y-8*z);ctx.lineTo(a.x,a.y+16*z);ctx.stroke();}
   if(b.load){ctx.fillStyle='#b6cfd2';ctx.fillRect(x-4*z,y-3*z,8*z,2.5*z);}
  }
  for(const c of couriers){
   const p=gridToScreen(c.x,c.y),x=p.x,y=p.y+13*z;
   personSprite(x,y,z*.8,'#7a8f98',c.moving?Math.sin(now/110):0,c.dir||1);
   ctx.fillStyle='#9fb9c0';ctx.fillRect(x-3*z,y-17*z,6*z,3*z);
  }
 };
}

// ---------- panel: doplňky v podrobnostech ----------
function extraInfo(){
 const s=state.selected;if(!s)return;
 const t=root(getTile(s.x,s.y));if(!t)return;
 const box=document.querySelector('#inspector details[data-sec="detail"] .ui-body');
 if(t.building==='fisher'&&!(t.construction<100)&&box){
  let n=0;for(let dy=-FR;dy<=FR;dy++)for(let dx=-FR;dx<=FR;dx++){const q=getTile(t.x+dx,t.y+dy);if(spotOk(q)&&Math.abs(dx)+Math.abs(dy)<=FR)n++;}
  box.insertAdjacentHTML('beforeend','<div class="note">Rybí místa v dosahu '+FR+' polí: <b>'+n+'</b>. Ryby nosí do solírny, jinak do uzenářství.'+(n?'':' <b>Žádné rybí místo poblíž.</b>')+'</div>');
 }
 if(t.building==='wharf'&&!(t.construction<100)&&box){
  const b=boats.get(t.x+','+t.y),st={idle:'čeká v přístavišti',out:'pluje na rybí místo',fish:'loví',back:'vrací se s úlovkem'}[b?b.s:'idle'];
  box.insertAdjacentHTML('beforeend','<div class="note">Rybářská loďka: <b>'+st+'</b>. Ryby v přístavišti: <b>'+Math.floor(t.fishLoad||0)+'</b>. Povoz je odváží do solírny nebo uzenářství.</div>');
 }
 if(!t.building&&t.terrain==='forest'){
  document.getElementById('inspector').insertAdjacentHTML('beforeend','<div class="ui-text" style="margin:8px 0">Les: zbývá <b>'+Math.round(t.woodLeft??100)+'</b> / 100 dřeva. Po vykácení les po čase znovu vyroste.</div>');
 }
 if(!t.building&&t.terrain==='water'&&t.fishPt){
  const bx=document.getElementById('inspector');
  bx.insertAdjacentHTML('beforeend','<div class="ui-text" style="margin:8px 0">Rybí místo: ryby se tu nikdy nevyčerpají.</div>');
 }
}
{
 const o=updateInspector;
 updateInspector=function(){o.apply(this,arguments);try{storagePanel();extraInfo();}catch(e){}};
}

// ---------- popisy, tipy, build ----------
try{
 const f=TOOLS.find(d=>d.id==='fisher');if(f)f.desc='Stojí u vody a loví na prut na rybích místech do 6 polí. Ryby nosí do solírny, jinak do uzenářství.';
 const w=TOOLS.find(d=>d.id==='wharf');if(w)w.desc='Kupecké lodě zastavují u přístaviště; rybářská loďka z něj vyjíždí na rybí místa. Ryby se vozí do solírny nebo uzenářství.';
}catch(e){}
const st=document.createElement('style');
st.textContent='.acc-row{display:flex;align-items:center;gap:8px;padding:3px 0;cursor:pointer}.acc-row span{flex:1}.acc-row input{accent-color:#bf9a45;width:15px;height:15px}';
document.head.appendChild(st);
const FISH_TIPS='<h3>Ryby</h3><ul><li>V řekách a jezerech jsou vzácná rybí místa. Poznáš je podle kroužků na hladině a ryb tam neubývá.</li><li>Rybář stojí u vody a loví na prut na rybích místech do 6 polí. Úlovek nosí do solírny, jinak do uzenářství.</li><li>Přístaviště kromě obchodních lodí vysílá rybářskou loďku. Ryby z ní odváží povoz do solírny nebo uzenářství.</li><li>Solírna z ryb, zvěřiny a soli dělá solené maso, které jde do sýpky.</li><li>Každé lesní políčko skrývá 100 dřeva. Dřevorubec ho postupně kácí a vykácený les po čase znovu vyroste.</li><li>U každého skladu a sýpky zaškrtáváš, které zboží má přijímat. Odmítnuté zboží jde do jiného skladu.</li></ul>';
setInterval(()=>{
 const tag=document.getElementById('build-tag');if(tag&&tag.textContent!=='build '+BUILD)tag.textContent='build '+BUILD;
 const box=document.querySelector('#front-content .campaign-intro');
 if(box&&box.dataset.fish!=='1'&&box.querySelector('h3')){box.dataset.fish='1';box.insertAdjacentHTML('beforeend',FISH_TIPS);}
},300);
})();
