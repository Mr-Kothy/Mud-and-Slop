// Herní pravidla a rozhraní (vrstva nad základními soubory 01–30, 33–35).

// ===== tutoriál, celá čísla, otáčení, texty =====

// Úpravy: celá čísla surovin, tutoriál bez náhodných požárů, menu na střed, volné mapy ve dvou sloupcích.
(function(){

// --- tutoriál: požár a nemoc jen tehdy, když je zapne krok tutoriálu; náhodné jiskry nikdy ---

// --- celá čísla surovin ---
const KEYS=['timber','stone','grain','hops','stock','out','beer','wax','candles','clay','pottery','linen','fruit','furniture','tools','dyed','cheese','jewel','wool','cloth','dye','rawFish','weapons','salt','flour'];
const fix=o=>{for(const k of KEYS){const v=o[k];if(typeof v==='number'&&v%1!==0)o[k]=Math.round(v);}};
setInterval(()=>{try{
 if(!state||!state.grid)return;
 for(const row of state.grid)for(const t of row){
  if(!t.building)continue;fix(t);
  const s=t.store;if(s)for(const k in s){const v=s[k];if(typeof v==='number'&&v%1!==0)s[k]=Math.round(v);}
 }
 if(state.starter)fix(state.starter);
}catch(e){}},1000);

// --- menu na střed, volné mapy ve dvou sloupcích ---
// --- název hry, číslo buildu ---

// --- otáčení mapy: zvěř, lovci, vozíky a hasiči se po otočení srovnají ---

// --- jednotné písmo a velikosti: 10 / 11 / 12 / 13 ---
setInterval(()=>{try{
 const b=document.getElementById('tutorial-box');if(!b||!state.tutorial||b.style.display==='none')return;
 let h=b.querySelector('.tut-hover');
 if(!h){h=document.createElement('div');h.className='tut-hover';b.insertBefore(h,b.querySelector('.tut-actions'));}
 const tool=state.tool;let txt;
 if(!tool||tool==='inspect')txt='Nástroj není vybraný. Vyber stavbu v panelu.';
 else if(tool==='demolish')txt='Vybráno: Zbourat.';
 else{
  const name=(TOOLS.find(d=>d.id===tool)||{}).name||tool;
  if(!hoverTile)txt='Vybráno: '+name+'.';
  else{const why=whyNot(hoverTile.x,hoverTile.y,tool);txt='Vybráno: '+name+(why?' · tady nejde: '+why:' · tady jde stavět ✓');}
 }
 if(h.textContent!==txt)h.textContent=txt;
}catch(e){}},250);

// --- texty kampaně: souhlasí s novými stavbami (lov, sůl, chléb, hasiči) a s tutoriálem ---
try{
 missions[2][1]='Z mýtin vzniká druhá osada. Dřevo, zvěřina a sůl na zimu.';
 missionLetters[2]+=' V lese se loví i bez cest: lovecká chata může stát na libovolné volné rovině a lovec dojde ke zvěři sám. Maso nosí do solírny, kde se osolí a v sudu dozraje; sůl vaří solná huť. Hotové jídlo patří do sýpky.';
}catch(e){}

// --- mobilní rozhraní a hasiči/jídlo ---
})();

// ===== základní pravidla, menu, ukládání, hasiči, popupy =====

// Základní pravidla a úpravy rozhraní: palác = 5 stálých obyvatel, pořadí úvodních staveb, jednotné menu, popup skladů, sjednocené výěry, mobilní zásuvky, generátory map.
(function(){


// --- požáry: hasiči vyrážjí i bez obsazení strážnice, obyvatelé hořícího domu uprchnou, nad ohněm je ukazatel stavu ---
// Všechna pole mapy (používají hasiči, evakuace a ukazatel požáru).
const allTiles=()=>state.grid.flat();
let burnList=[];
setInterval(()=>{
 try{
  if(!state||!state.grid)return;
  burnList=allTiles().filter(t=>t.burning&&t.building&&!t.owner);
  for(const t of allTiles()){
   if(!t.building){if(t.evac)delete t.evac;continue;}
   if(t.owner)continue;
   if(t.burning&&HOMES.includes(t.building)){
    if(t.evac===undefined)t.evac=0;
    if((t.pop||0)>0){t.evac+=t.pop;t.pop=0;}
   }else if(t.evac>0){t.pop=(t.pop||0)+t.evac;delete t.evac;}
  }
 }catch(e){}
},250);
{
 let acc=0;
 stepHooks.push({after(dt){
  acc+=dt;if(acc<.5)return;acc=0;
  try{
   const R=10,PER_FIRE=2,PER_WATCH=3,fl=state.walkers.filter(w=>w.type==='watch'&&w.mode==='free');
   const ws=allTiles().filter(t=>t.building==='watch'&&!t.owner&&!(t.construction<100)&&!t.burning);
   if(!ws.length)return;
   for(const f of allTiles().filter(t=>t.burning&&t.building&&!t.owner)){
    let on=fl.filter(w=>w.fx===f.x&&w.fy===f.y).length;
    while(on<PER_FIRE){
     let best=null,bd=1e9;
     for(const wt of ws){const d=Math.abs(wt.x-f.x)+Math.abs(wt.y-f.y);if(d>R||d>=bd)continue;if(fl.filter(w=>w.wx===wt.x&&w.wy===wt.y).length>=PER_WATCH)continue;best=wt;bd=d;}
     if(!best)break;
     const w={mode:'free',type:'watch',color:'#ff6b4a',home:best,wx:best.x,wy:best.y,fx:f.x,fy:f.y,x:best.x,y:best.y,tx:best.x,ty:best.y,prevX:-1,prevY:-1,progress:0,stepsLeft:99};
     state.walkers.push(w);fl.push(w);on++;
    }
   }
  }catch(e){}
 }});
}
function fireBars(){
 if(frontOpen()||!burnList.length)return;
 const z=cam.zoom;
 for(const t of burnList){
  if(!t.burning||!t.building)continue;
  const [w,h]=dims(t.building,t.rotation||0),p=gridToScreen(t.x+(w-1)/2,t.y+(h-1)/2);
  const hp=Math.max(0,Math.min(1,1-(t.progress||0)/(MONTH_TIME*6)));
  const bw=Math.max(22,34*z),bh=Math.max(4,5*z),x=p.x-bw/2,y=p.y-30*z;
  ctx.save();
  ctx.fillStyle='rgba(20,14,10,.88)';ctx.fillRect(x-1,y-1,bw+2,bh+2);
  ctx.fillStyle=hp>.5?'#d98a2b':hp>.25?'#d6572a':'#b3261e';ctx.fillRect(x,y,bw*hp,bh);
  ctx.strokeStyle='#e8d9b0';ctx.lineWidth=1;ctx.strokeRect(x-.5,y-.5,bw+1,bh+1);
  ctx.restore();
 }
}

// --- popup nad sklady: velikost jako u skladu, jen název a počet, nuly se nezobrazují ---
const els=[];let used=0;
function lbl(text,x,y,align,color,size){
 const box=document.getElementById('hud-labels');if(!box)return;
 let el=els[used];
 if(!el){el=document.createElement('div');el.style.cssText='position:absolute;white-space:nowrap;pointer-events:none;font-family:Georgia,serif;line-height:1;z-index:5';box.appendChild(el);els[used]=el;}
 used++;
 const rx=(canvas.clientWidth||canvas.width*2)/canvas.width,ry=(canvas.clientHeight||canvas.height*2)/canvas.height;
 el.textContent=text;el.style.fontSize=Math.round(size*rx)+'px';el.style.color=color;el.style.left=Math.round(x*rx)+'px';el.style.top=Math.round(y*ry)+'px';el.style.transform=align==='right'?'translate(-100%,-50%)':'translateY(-50%)';el.hidden=false;
}
const LAB={bread:'Chléb',saltfish:'Solené maso',saltmeat:'Solené maso',ham:'Uzené maso',meat:'Maso',food:'Jídlo',grain:'Obilí',wood:'Dřevo',stone:'Kámen',gold:'Groše',rye:'Žito',wheat:'Pšenice',flax:'Len',hops:'Chmel',madder:'Mořena',beer:'Pivo'};
function popup(){
 if(frontOpen()||!hoverTile)return;
 const t=root(getTile(hoverTile.x,hoverTile.y));
 if(!t||!t.building||!roofLift(t)||t.construction<100||t.ruin)return;
 const src={
  granary:()=>granaryRows(t),
  yard:()=>[['wood',t.timber],['stone',t.stone],['grain',t.grain],['hops',t.hops]],
  palace:()=>[['gold',state.gold]],
  farm:()=>[['rye',t.store&&t.store.rye],['wheat',t.store&&t.store.wheat],['flax',t.store&&t.store.flax],['hops',t.store&&t.store.hops],['madder',t.store&&t.store.madder]]
 }[t.building];
 if(!src)return;
 const rows=src().map(([id,v])=>[id,Math.floor(v||0)]).filter(([,n])=>n>0);
 if(!rows.length)return;
 const k=.73,W=200*k,H=(rows.length*19+8)*k;
 const [w,h]=dims(t.building,t.rotation||0),p=gridToScreen(t.x+(w-1)/2,t.y+(h-1)/2);
 const x=Math.max(2,Math.min(canvas.width-W-2,p.x-W/2)),y=Math.max(2,Math.min(canvas.height-H-2,p.y+18*cam.zoom));
 ctx.save();ctx.globalAlpha=1;ctx.fillStyle='#252219';ctx.fillRect(x,y,W,H);ctx.strokeStyle='#a18b64';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,W-1,H-1);
 rows.forEach(([id,n],i)=>{
  const Y=y+(13+i*19)*k;
  resourceModel(id,x+15*k,Y+5*k,1.15*k);
  lbl(LAB[id]||id,x+30*k,Y,'left','#eee2ca',11*k);
  lbl(String(n),x+W-7*k,Y,'right','#eee2ca',11*k);
 });
 ctx.restore();
}
storageOverlayHook=function(){used=0;try{fireBars();popup();}finally{for(let i=used;i<els.length;i++)els[i].hidden=true;}};

// --- sjednocený vzhled vybraných tlačítek (jemná zlatohnědá místo zelené) ---
const st=document.createElement('style');
const SEL=['.settings-box button.active','.tool-btn.active','#categories button.active','#topbar button.active','#topbar .icon-btn.active','#game-dialog button.active','.grid-levels button.active','#views button.active','#crop-menu button.active','#field-menu button.active','#stall-menu button.active','#founding button.active','#quick button.active','.cg-opts button.active'];
st.textContent=SEL.map(s=>'body '+s).join(',')+'{background:#46391f!important;color:#f6e6bd!important;border-color:#bf9a45!important;box-shadow:inset 0 0 0 1px rgba(191,154,69,.45)!important;opacity:1!important}'
 +'body:not(.m-ui) #topbar .controls .m-extra{display:none!important}'
 +'body.front-open #toast{display:none!important}'
 +'body.front-open #game,body.front-open #hud-labels{pointer-events:none!important}'
 +'#game-dialog.pause-menu{position:fixed!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;z-index:300!important}'
 +'.front-sep{border:0;border-top:1px solid #6b5a3a;margin:8px 0;width:100%}'
 +".brand-title{font-family:'Grenze Gotisch','UnifrakturMaguntia','Old English Text MT','Luminari',Georgia,serif!important;font-variant:normal!important;font-weight:700!important;text-transform:none!important;letter-spacing:.01em!important;font-size:56px!important;line-height:1.05!important}"
 +'#front-content .game-ver{display:none!important}'
 +'#build-tag{display:none;position:fixed;left:10px;bottom:8px;font:10px Georgia,serif;color:#cdbb97;opacity:.45;pointer-events:none;z-index:60}'
 +'body.front-open #build-tag{display:block}'
 +'body.m-ui #m-back{display:none!important}'
 +'body.m-ui.drawer-r #sidebar{box-shadow:0 0 0 100vmax rgba(0,0,0,.5)!important}'
 +'body.m-ui.drawer-l #topbar .controls{box-shadow:0 0 0 100vmax rgba(0,0,0,.5)!important}';
document.head.appendChild(st);

// --- mobilní zásuvky: klepnutí mimo ně je zavře ---
document.addEventListener('pointerdown',e=>{
 const B=document.body;
 if(!B.classList.contains('m-ui')||!(B.classList.contains('drawer-l')||B.classList.contains('drawer-r')))return;
 if(e.target.closest&&e.target.closest('#sidebar,#topbar .controls,#m-bar,#game-dialog,#crop-menu,#field-menu,#stall-menu'))return;
 B.classList.remove('drawer-l','drawer-r');
 e.stopPropagation();e.preventDefault();
},true);
const BUILD_NOW=GAME_VERSION;
{const tag=document.createElement('div');tag.id='build-tag';tag.textContent='build '+BUILD_NOW;document.body.appendChild(tag);}
if(frontOpen())showFront();
})();

// ===== jídlo, sklady, hlídka =====

// Strážnice hasí oheň v okruhu 10 polí, obilí je rovnou jídlo, chléb je podmínka pro dům úrovně 2.
(function(){

// --- popisy ---
const dsc=(id,s)=>{const t=TOOLS.find(x=>x.id===id);if(t)t.desc=s;};
dsc('watch','Ponocný obchází ulice. Hlídka ze strážnice doběhne k ohni v okruhu 10 polí i mimo cestu a uhasí ho.');
dsc('granary','Skladuje veškeré jídlo: nejvýš 4 druhy, celkem 1000 jednotek. První sýpka je zdarma');
dsc('yard','Skladuje suroviny (dřevo, kámen, obilí, chmel): nejvýš 4 druhy, celkem 2000 jednotek. První sklad je zdarma, další jsou placené');
dsc('farm','Hospodářství 1 × 1: kolem něj postav libovolně polí do vzdálenosti 2 políček. Sklizené obilí jede do sýpky jako jídlo, část do mlýna na chléb');
dsc('mill','Mele obilí na mouku pro pekárnu');
dsc('bakery','Peče chléb z mouky. Chléb je potřeba k rozvoji domu z úrovně 1 na 2');
dsc('market','Roznáší jídlo a chléb domům');
try{cropNotes.rye='Jídlo do sýpky a mouka na chléb';cropNotes.wheat='Pomalejší sklizeň, jídlo i bílá mouka';}catch(e){}

// --- dům z úrovně 1 na 2: voda ze studny a chléb ---
stages[1]=[['Voda ze studny',t=>t.water>10],['Chléb z tržiště',t=>(t.breadCover||0)>10]];



// --- text žní ---

// --- hlídka ze strážnice ---
const kill=w=>{const i=state.walkers.indexOf(w);if(i>=0)state.walkers.splice(i,1);};
const fighters=()=>state.walkers.filter(w=>w.type==='watch'&&w.mode==='free');
function extinguish(f){f.burning=false;f.progress=0;f.fireRisk=0;f.watchCover=MONTH_TIME*5;showToast('Hlídka ze strážnice uhasila požár.',f);}
function drive(){
 const now=state.simTime||0;
 for(const w of fighters()){
  const f=w.fx===undefined?null:getTile(w.fx,w.fy);
  if(!f||!f.burning||!f.building){kill(w);continue;}
  if(w.x!==w.tx||w.y!==w.ty)continue;
  const cells=area(f.x,f.y,f.building).filter(Boolean);
  let c=cells[0],cd=1e9;
  for(const q of cells){const d=Math.abs(q.x-w.x)+Math.abs(q.y-w.y);if(d<cd){cd=d;c=q;}}
  if(cd<=1){
   if(w.t0===undefined)w.t0=now;
   if(now-w.t0>=2){extinguish(f);kill(w);}
   continue;
  }
  const dx=c.x-w.x,dy=c.y-w.y,ok=q=>q&&(q.terrain!=='water'||q.building==='road');
  let sx=0,sy=0;
  if(Math.abs(dx)>=Math.abs(dy))sx=Math.sign(dx);else sy=Math.sign(dy);
  let n=getTile(w.x+sx,w.y+sy);
  if(!ok(n)){
   const ax=sx?0:Math.sign(dx),ay=sy?0:Math.sign(dy),m=(ax||ay)?getTile(w.x+ax,w.y+ay):null;
   if(ok(m))n=m;
  }
  if(!n){kill(w);continue;}
  w.prevX=w.x;w.prevY=w.y;w.tx=n.x;w.ty=n.y;
 }
}

// --- vozíky, které nikdo nepřijme, čekají na cestě ---
function retryStuck(){
 for(const w of state.walkers.slice()){
  if(!w.stuck)continue;
  const r=w.retry;
  if(!r||typeof r[4]!=='function'||!r[0]||!r[0].building||r[0].burning){kill(w);continue;}
  if(launchCart(...r)){const nw=state.walkers[state.walkers.length-1];if(w.foodDrop)nw.foodDrop=w.foodDrop;kill(w);}
 }
}

// --- sýpka je třetí úvodní stavba zdarma ---

// --- krok simulace ---
let acc2=0;
stepHooks.push({
 before(){return state.walkers.filter(w=>w.foodDrop);},
 after(dt,drops){
 if(drops.length){
  const alive=new Set(state.walkers);
  for(const w of drops)if(!alive.has(w)){const g=w.target;if(g&&g.building==='granary'&&!g.burning)g.stock=Math.min(GRANARY_LIMIT,(g.stock||0)+w.foodDrop);}
 }
 for(const t of state.grid.flat()){
  if(t.breadCover)t.breadCover=Math.max(0,t.breadCover-dt*.5);
  if(t.breadStock&&t.breadStock>(t.stock||0))t.breadStock=t.stock||0;
 }
  acc2+=dt;if(acc2>=2){acc2=0;retryStuck();}
 drive();
 }
});

})();

// ===== sklady: přijímané suroviny, ryby, lesy =====

// Sklady: celkový limit, výběr přijímaných surovin. Ryby: rybí místa, rybář s prutem, rybářská loďka z přístaviště, solení.
(function(){
const man=(ax,ay,bx,by)=>Math.abs(ax-bx)+Math.abs(ay-by);
const allT=()=>state.grid.flat();

// ---------- sklad a sýpka: přijímané suroviny ----------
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
cartSpawnHooks.push((r,h,type,payload)=>{try{if(r&&h&&h.building==='wood'&&type==='timber')harvestForest(h,Number(payload)||10);}catch(e){}});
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
wildlifeHooks.advance.push((dt)=>{
try{
   anglerTick(dt);boatTick(dt);forestTick(dt);
  }catch(e){}
 
});
let lastDraw=0;
wildlifeHooks.draw.push((list)=>{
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
 
});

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
inspectorHooks.push(()=>{try{storagePanel();extraInfo();}catch(e){}});

// ---------- popisy, tipy, build ----------
try{
 const f=TOOLS.find(d=>d.id==='fisher');if(f)f.desc='Stojí u vody a loví na prut na rybích místech do 6 polí. Ryby nosí do solírny, jinak do uzenářství.';
 const w=TOOLS.find(d=>d.id==='wharf');if(w)w.desc='Kupecké lodě zastavují u přístaviště; rybářská loďka z něj vyjíždí na rybí místa. Ryby se vozí do solírny nebo uzenářství.';
}catch(e){}
const st=document.createElement('style');
st.textContent='.acc-row{display:flex;align-items:center;gap:8px;padding:3px 0;cursor:pointer}.acc-row span{flex:1}.acc-row input{accent-color:#bf9a45;width:15px;height:15px}';
document.head.appendChild(st);
})();
