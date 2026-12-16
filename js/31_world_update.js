const GAME_BUILD='0.109';
(function(){
const st=document.createElement('style');
st.textContent=['.cg-group{margin:10px 0;text-align:left}','.cg-label{margin:0 0 4px;opacity:.9}','.cg-opts{display:flex;flex-wrap:wrap;gap:6px}','.cg-opts button{flex:1 1 auto;margin:0!important;width:auto!important}','.cg-opts button.active{background:#4d6b2f!important;color:#f4efdc!important;border-color:#b5cd8c!important;box-shadow:0 0 0 2px rgba(181,205,140,.55),0 0 12px rgba(181,205,140,.45)}'].join('');
document.head.appendChild(st);
{const o=frontButtons;frontButtons=function(h){const c=o(h);const v=c.querySelector('.game-ver');if(v)v.textContent='build '+GAME_BUILD;return c;};}
const curVer=document.querySelector('#front-content .game-ver');if(curVer)curVer.textContent='build '+GAME_BUILD;
layouts.push(...[0,1,2,3].map(i=>({river:[5,1.5,.2,i,.3],road:[0,0,1,3,3,1,0,0,0],hills:[[18,18,1,0]],woods:.3,bank:1})));
scenarioShapes.push([56,40,0,[[0,.5],[.3,.45],[.7,.55],[1,.5]]],[46,46,0,[[.5,0],[.15,.35],[.2,.7],[.5,1]]],[44,56,0,[[.5,0],[.58,.3],[.51,.6],[.42,1]]],[52,40,0,[[.4,0],[.4,.5],[.4,1]]]);
mapModes.push(['Úrodná pláň','Rovná otevřená krajina, široká pole a jen drobné háje.',[12,12,12]],['Jezerní kraj','Velké jezero uprostřed a cesty v oblouku kolem něj.',[13,13,13]],['Horský průsmyk','Úzké údolí mezi strmými svahy, skalami a potokem.',[14,14,14]],['Mokřady','Několik ramen řeky, rašeliniště a ostrůvky pevné půdy.',[15,15,15]]);
function newTerrain(i){
 const all=state.grid.flat(),seed=state.seed>>>0,ph=(seed%628)/100,W=mapW-1,H=mapH-1;
 const hr=t=>(((t.x*73856093)^(t.y*19349663)^seed)>>>0)%100;
 const nz=(t,a,b,p)=>(Math.sin(t.x*a+ph+(p||0))*Math.cos(t.y*b-ph)+1)/2;
 const put=(t,terrain,el)=>{t.terrain=terrain;t.elevation=el;t.slope=null;};
 for(const t of all){
  const u=t.x/W,v=t.y/H;
  if(i===12){
   const c=.68+.12*Math.sin(v*4+ph);put(t,'grass',0);
   if(Math.abs(u-c)<.016)t.terrain='water';
   else if(nz(t,.3,.27)>.86&&hr(t)<60)t.terrain='forest';
   else if(nz(t,.22,.2,1)>.42)t.terrain='fertile';
  }else if(i===13){
   const rx=.22+.035*Math.sin(v*13+ph),lake=((u-.55)/rx)**2+((v-.5)/.2)**2<1;
   put(t,'grass',0);
   if(lake)t.terrain='water';
   else{const n=nz(t,.31,.26);if(n>.7&&hr(t)<70)t.elevation=1;else if(n<.38&&hr(t)<65)t.terrain='forest';}
  }else if(i===14){
   const cx=.5+.08*Math.sin(v*5+ph*.2),gap=Math.abs(u-cx),el=gap<.07?0:gap<.14?1:gap<.22?2:3;
   put(t,'grass',el);
   if(gap<.022){t.terrain='water';t.elevation=0;}
   else if(el===0)t.terrain='fertile';
   else if(el>=2&&hr(t)<38)t.terrain='rock';
   else if(el===1&&hr(t)<14)t.terrain='scree';
   else if(el<=1&&nz(t,.33,.29)>.5&&hr(t)<55)t.terrain='forest';
  }else if(i===15){
   const cs=[.2+.07*Math.sin(v*5+ph),.55+.06*Math.sin(v*4+1+ph),.82+.05*Math.sin(v*6+2+ph)],g=Math.min(...cs.map(c=>Math.abs(u-c)));
   put(t,'grass',0);
   if(g<.016)t.terrain='water';
   else if(g<.06&&hr(t)<75)t.terrain='marsh';
   else if(g<.13)t.terrain='fertile';
   else if(nz(t,.29,.25)>.74&&hr(t)<65)t.terrain='forest';
  }
 }
 if(i===12||i===13){
  const dist=new Map(),q=all.filter(t=>t.terrain==='water');q.forEach(t=>dist.set(t,0));
  for(let k=0;k<q.length;k++){const t=q[k],d=dist.get(t);if(d>=6)continue;for(const n of neighbors(t.x,t.y))if(!dist.has(n)){dist.set(n,d+1);q.push(n);}}
  for(const t of all){if(t.terrain==='water')continue;const d=dist.get(t);if(d===undefined||t.elevation!==0)continue;if(d===1)t.terrain='bank';else if(d<=(i===13?3:5)&&t.terrain!=='forest')t.terrain='fertile';}
 }
}
{const o=landscapeIdentity;landscapeIdentity=function(i){if(i>=12)newTerrain(i);o(i);};}
window.showCustomGen=function(){
 const groups=[['base','Typ krajiny',mapModes.map(m=>m[0]),null],['size','Velikost',['Malá','Střední','Velká'],[75,100,115]],['river','Řeka',['Původní','Širší','Nejširší'],[0,1,2]],['forest','Lesy',['Řídké','Střední','Husté'],[20,50,80]],['rock','Skály',['Málo','Středně','Hodně'],[15,50,85]],['fertile','Úrodná půda',['Úzká','Střední','Široká'],[15,50,90]]];
 const sel={base:0,size:1,river:0,forest:1,rock:1,fertile:1};
 const html=groups.map(([k,l,names])=>`<div class='cg-group'><div class='cg-label'>${l}</div><div class='cg-opts' data-k='${k}'>${names.map((n,i)=>`<button type='button' data-i='${i}' class='${sel[k]===i?'active':''}'>${n}</button>`).join('')}</div></div>`).join('');
 const c=frontButtons(`<h1>Generátor map</h1><div class='front-stack'>${html}<button id='cg-go'>Vygenerovat a hrát</button><button id='front-back'>Zpět</button></div>`);
 for(const row of c.querySelectorAll('.cg-opts'))for(const b of row.querySelectorAll('button'))b.onclick=()=>{sel[row.dataset.k]=Number(b.dataset.i);row.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));};
 c.querySelector('#front-back').onclick=showFreeMaps;
 c.querySelector('#cg-go').onclick=()=>{const val=k=>groups.find(g=>g[0]===k)[3][sel[k]];customGen={size:val('size'),river:val('river'),forest:val('forest'),rock:val('rock'),fertile:val('fertile')};try{startMission(null,sel.base);}finally{customGen=null;}};
};
window.showFreeMaps=function(){
 const c=frontButtons(`<h1>Volná hra</h1><div class='front-stack'>${mapModes.map(([n,d],i)=>`<button data-free='${i}'>${n}<br><small>${d}</small></button>`).join('')}<button id='cg-gen'>Generátor map</button><button id='cg-load'>Nahrát vlastní mapu</button><button id='front-back'>Zpět</button></div>`);
 for(const b of c.querySelectorAll('[data-free]'))b.onclick=()=>startMission(null,Number(b.dataset.free));
 c.querySelector('#cg-gen').onclick=showCustomGen;c.querySelector('#cg-load').onclick=()=>chooseScenario(false);c.querySelector('#front-back').onclick=showFront;
};
{const o=initMap;initMap=function(seed){if(seed===48271){seed=(Math.random()*4294967296)>>>0;freeMode=Math.floor(Math.random()*mapModes.length);}return o(seed);};}
function freshDemo(){let ok=false;for(let n=0;n<4&&!ok;n++){try{buildDemoTown();}catch{}ok=state.grid.some(r=>r.some(t=>t.building==='house'));}demoMode=ok;if(!ok){try{initMap();}catch{}}}
if(frontOpen()&&demoMode)freshDemo();
const JOBS=[['farm','Rolník'],['wood','Dřevorubec'],['quarry','Kameník'],['potter','Hrnčíř'],['weaver','Tkadlec'],['smithy','Kovář'],['carpenter','Truhlář'],['bakery','Pekař'],['brewery','Sládek'],['fisher','Rybář'],['hunt','Lovec'],['dyer','Barvíř'],['apiary','Včelař'],['scriptorium','Písař'],['school','Učitel'],['stall','Prodavač'],['mill','Mlynář'],['sheepfold','Pastýř'],['dairy','Dojička'],['orchard','Sadař'],['goldsmith','Zlatník'],['tavern','Hospodský'],['bathhouse','Lazebník'],['claypit','Dělník v jámě'],['wharf','Přístavní dělník'],['yard','Skladník'],['granary','Správce sýpky']];
let jobT=0,spawnT=0,present=new Set(),homesCache=[];
function pickJob(){const pool=JOBS.filter(([b])=>present.has(b)),list=pool.length?pool:[['field','Rolník'],['stall','Prodavač'],['wood','Dřevorubec']];return list[Math.floor(Math.random()*list.length)];}
{const o=stepSimulation;stepSimulation=function(dt){
 o(dt);
 jobT-=dt;if(jobT<=0){jobT=3;present=new Set();homesCache=[];for(const t of state.grid.flat()){if(!t.building||t.owner||t.construction<100||t.burning)continue;present.add(t.building);if(t.building==='house'&&t.pop>=2&&hasRoadAccess(t.x,t.y))homesCache.push(t);}}
 spawnT-=dt;if(spawnT<=0){spawnT=.55;let n=0;for(const w of state.walkers)if(w.type==='resident')n++;if(homesCache.length&&n<Math.min(120,Math.ceil(homesCache.length*3.2))){const t=homesCache[Math.floor(Math.random()*homesCache.length)];if(t.building==='house'&&!t.burning)spawnRandomWalker(t,'resident','#a59876',24);}}
 for(const w of state.walkers)if(w.type==='resident'&&!w.job){const j=pickJob();w.job=j[0];w.jobName=j[1];}
};}
{const o=updateWalkerDetail;updateWalkerDetail=function(){o();const w=focusedWalker;if(w&&w.jobName){const ins=document.getElementById('inspector');ins.innerHTML=ins.innerHTML.replace('>Obyvatel<','>'+w.jobName+'<');}};}
window.drawWalkers=function(group=state.walkers){
 const z=cam.zoom;
 for(const w of group){
  const f=walkerProgress(w),gx=w.x+(w.tx-w.x)*f,gy=w.y+(w.ty-w.y)*f;
  const p=gridToScreen(gx,gy);p.y-=roadHeightAt(gx,gy)*cam.zoom;
  const cy=p.y+(TILE_H*z)/2;
  ctx.fillStyle='rgba(0,0,0,0.35)';ctx.beginPath();ctx.ellipse(p.x,cy+2*z,4.5*z,2.5*z,0,0,Math.PI*2);ctx.fill();
  const cart=CART_TYPES.includes(w.type);
  const x=Math.round(p.x),y=Math.round(cy),k=Math.max(.65,z),flip=(w.tx-w.x)-(w.ty-w.y)<0?-1:1;
  const gait=Math.sin(performance.now()/90+w.x*1.7+w.y)*2;
  function px(dx,dy,ww,hh,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x+dx*k),Math.round(y+dy*k),Math.max(1,Math.round(ww*k)),Math.max(1,Math.round(hh*k)));}
  if(cart){
   const shift=flip*7;px(shift-3,-7,7,5,'#78614a');px(shift+flip*3-1,-10,3,5,'#8e7758');
   px(shift-2,-3,1,3+gait*.5,'#4c3b2b');px(shift+2,-3,1,3-gait*.5,'#4c3b2b');
   drawIsoBox(x-flip*4*k,y-7*k,14*k,7*k,4*k,'#99764c','#806144','#584431');
   if(w.type!=='settlers'&&w.type!=='buyer'&&w.payload>0)resourceModel(({cart_grain:'grain',grain_mill:'grain',grain_brew:'grain',hops_brew:'hops'})[w.type]||w.type,x-flip*4*k,y-9*k,.83*k);
   for(const d of [-7,1]){px(d-flip*3,-1,4,4,'#352b22');px(d+1-flip*3,0,2,2,'#ac8d61');}
   if(w.type!=='settlers')drawPerson(x+flip*(w.type==='buyer'?-12:11)*k,y+1*k,z*.78,gait/3,flip,KITS[w.type]||KITS.carter,0);
   continue;
  }
  drawPerson(x,y,z*1.03,gait/2,flip,KITS[w.job||w.type]||KITS.resident,performance.now()/260+w.x);
 }
};
})();
