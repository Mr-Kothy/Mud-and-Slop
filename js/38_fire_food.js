
// Strážnice hasí oheň v okruhu 10 polí, obilí je rovnou jídlo, chléb je podmínka pro dům úrovně 2.
(function(){
const R=10,CAP=2;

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

// --- obilí z hospodářství jede do sýpky jako jídlo, mlýn dostane jen tolik, kolik potřebuje ---
const oIC=industrialCart;
industrialCart=function(t,key,target,stock,amount){
 if(key==='cart_grain'&&target==='yard'&&stock==='grain'){
  const inYard=yards().reduce((a,y)=>a+(y.grain||0),0);
  const miller=state.grid.some(q=>(q.building==='mill'||q.building==='brewery')&&!q.owner&&!(q.construction<100)&&!q.burning);
  if(!(miller&&inYard<60)){
   const ok=spawnCartWalker(t,'cart_grain','#ad936f','granary',q=>!q.burning&&(q.stock||0)<=GRANARY_LIMIT-amount,amount,null);
   if(ok)state.walkers[state.walkers.length-1].foodDrop=amount;
   return ok;
  }
 }
 return oIC(t,key,target,stock,amount);
};

// --- sledování chleba: sýpka -> tržiště -> domy ---
const oSC=spawnCartWalker;
const YK=['timber','stone','grain','hops'];
const YGOOD={timber:'timber',stone:'stone',cart_grain:'grain',hops:'hops'};
const FKIND={bread:'bread',saltfish:'saltfish',ham:'ham'};
const has4=(kinds,k)=>kinds.includes(k)||kinds.length<4;
const yardOk=(q,k,a)=>{const kinds=YK.filter(x=>(q[x]||0)>0),tot=YK.reduce((n,x)=>n+(q[x]||0),0);return tot+a<=YARD_LIMIT&&has4(kinds,k);};
const granOk=(q,k,a)=>(q.stock||0)+a<=GRANARY_LIMIT&&has4(granaryRows(q).map(r=>r[0]),k);
spawnCartWalker=function(h,type,color,tt,cond,payload,onArrive){
 if(type==='buyer'&&onArrive){const oa=onArrive;onArrive=(target,home)=>{
  const b=Math.max(0,(target.foodKinds&&target.foodKinds.bread)||0),s0=home.stock||0;
  oa(target,home);
  const took=Math.max(0,(home.stock||0)-s0);
  home.breadStock=Math.min(home.stock||0,(home.breadStock||0)+Math.min(took,b));
 };}
 const tg=[].concat(tt),toYard=tg.includes('yard')&&!!YGOOD[type],toGran=tg.includes('granary')&&type!=='buyer'&&type!=='builder';
 if(!toYard&&!toGran)return oSC(h,type,color,tt,cond,payload,onArrive);
 const amt=Number(payload)||10,kind=toYard?YGOOD[type]:(FKIND[type]||'food');
 const wrapped=q=>(!cond||cond(q))&&(toYard?(q.building!=='yard'||yardOk(q,kind,amt)):(q.building!=='granary'||granOk(q,kind,amt)));
 if(cond&&cond.allowSites)wrapped.allowSites=true;
 if(oSC(h,type,color,tt,wrapped,payload,onArrive))return true;
 if(!h||state.walkers.some(w=>w.stuck&&w.home===h))return false;
 const start=findAdjacentRoad(h.x,h.y);if(!start)return false;
 if(!findPathToBuilding(start,tt,q=>!q.burning))return false;
 const msg=toYard?'Žádný sklad nechce přijmout toto zboží.':'Žádná sýpka nechce přijmout toto jídlo.';
 state.walkers.push({mode:'free',stuck:true,type,color,home:h,x:start.x,y:start.y,tx:start.x,ty:start.y,prevX:-1,prevY:-1,progress:0,stepsLeft:99,retry:[h,type,color,tt,wrapped,payload,onArrive],msg});
 showToast(msg,h,true);
 return true;
};
const oSR=spawnRandomWalker;
spawnRandomWalker=function(h,type,color,steps,goods){
 const n=state.walkers.length;
 oSR(h,type,color,steps,goods);
 if(type==='food'&&h&&goods&&!goods.nofood&&state.walkers.length>n){
  const use=Math.min(10,h.breadStock||0);
  if(use>0){h.breadStock-=use;state.walkers[state.walkers.length-1].bread=use>=5;}
 }
};
const oAW=applyWalkerEffect;
applyWalkerEffect=function(w,rt){
 oAW(w,rt);
 if(w.type!=='food'||!w.bread||!rt)return;
 const nb=neighbors(rt.x,rt.y);
 const set=new Set([...nb,...nb.filter(q=>!q.slope&&q.terrain!=='water'&&q.terrain!=='rock'&&q.elevation===rt.elevation).flatMap(q=>neighbors(q.x,q.y).filter(t=>root(t).building==='house'&&t.elevation===rt.elevation))].map(root));
 for(const n of set)if(n&&n.building&&n.building!=='road'&&!(n.construction<100)&&HOMES.includes(n.building))n.breadCover=100;
};

// --- text žní ---
const oDH=doHarvest;
doHarvest=function(...a){
 oDH(...a);
 try{const p=document.getElementById('game-dialog-body')?.firstChild;if(p)p.innerHTML=p.innerHTML.replace('Úroda se z hospodářství odváží postupně do mlýna.','Obilí se z hospodářství odváží postupně do sýpky jako jídlo, část do mlýna na chléb.');}catch(e){}
};

// --- hlídka ze strážnice ---
const kill=w=>{const i=state.walkers.indexOf(w);if(i>=0)state.walkers.splice(i,1);};
const watches=()=>state.grid.flat().filter(t=>t.building==='watch'&&!t.owner&&!(t.construction<100)&&!t.burning&&(t.staff===undefined||t.staff>.15));
const fighters=()=>state.walkers.filter(w=>w.type==='watch'&&w.mode==='free');
function dispatch(){
 const ws=watches();if(!ws.length)return;
 const fl=fighters();
 for(const f of state.grid.flat()){
  if(!f.burning||!f.building||f.owner)continue;
  if(fl.some(w=>w.fx===f.x&&w.fy===f.y))continue;
  let best=null,bd=1e9;
  for(const wt of ws){
   const d=Math.abs(wt.x-f.x)+Math.abs(wt.y-f.y);
   if(d>R||d>=bd)continue;
   if(fl.filter(w=>w.wx===wt.x&&w.wy===wt.y).length>=CAP)continue;
   best=wt;bd=d;
  }
  if(!best)continue;
  const w={mode:'free',type:'watch',color:'#ff6b4a',home:best,wx:best.x,wy:best.y,fx:f.x,fy:f.y,x:best.x,y:best.y,tx:best.x,ty:best.y,prevX:-1,prevY:-1,progress:0,stepsLeft:99};
  state.walkers.push(w);fl.push(w);
 }
}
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
  if(oSC(...r)){const nw=state.walkers[state.walkers.length-1];if(w.foodDrop)nw.foodDrop=w.foodDrop;kill(w);}
 }
}
const oFH=flushHud;
flushHud=function(){
 try{for(const w of state.walkers){if(!w.stuck)continue;const p=gridToScreen(w.x,w.y);hudLabel(w.msg||'Nikdo nepřijme zboží',Math.max(20,Math.min(canvas.width-20,p.x)),Math.max(18,p.y-22),'reason');}}catch(e){}
 return oFH();
};

// --- sýpka je třetí úvodní stavba zdarma ---
foundingFree=function(id){return ['yard','palace','granary'].includes(id)&&!state.grid.some(r=>r.some(q=>q.building===id));};
const haveB=id=>state.grid.some(r=>r.some(q=>q.building===id));
const oBT=buildToolUI;
buildToolUI=function(){
 oBT.apply(this,arguments);
 try{
  const f=document.getElementById('founding');
  if(!f||editorMode||haveB('granary')||f.querySelector('[data-found="granary"]')||toolBlock('granary',mapHas()).hide)return;
  const t=TOOLS.find(q=>q.id==='granary'),b=document.createElement('button');
  b.type='button';b.dataset.found='granary';b.className='tool-btn'+(state.tool==='granary'?' active':'');
  b.innerHTML=`<span class="name">${icon(symbols.granary)}${t.name}</span>`;
  try{hint(b,t.name+' — úvodní stavba zdarma.');}catch(e){}
  b.onclick=()=>{sfx('click');cropPopup=null;closeDetail();state.tool='granary';buildToolUI();};
  f.append(b);
 }catch(e){}
};
const oAT=applyTool;
applyTool=function(gx,gy){
 const used=state.tool;
 oAT(gx,gy);
 if(['yard','palace','granary'].includes(used)&&!editorMode)setTimeout(()=>{
  const need=['yard','palace','granary'].find(id=>!haveB(id));
  if(need&&need!==used&&(state.tool===null||state.tool===used)&&!toolBlock(need,mapHas()).hide){state.tool=need;try{buildToolUI();}catch(e){}}
  else if(!need&&state.tool==='granary'){state.tool=null;try{buildToolUI();}catch(e){}}
 },1);
};

// --- krok simulace ---
const oStep=stepSimulation;
let acc=0,acc2=0;
stepSimulation=function(dt){
 const drops=state.walkers.filter(w=>w.foodDrop);
 oStep(dt);
 if(drops.length){
  const alive=new Set(state.walkers);
  for(const w of drops)if(!alive.has(w)){const g=w.target;if(g&&g.building==='granary'&&!g.burning)g.stock=Math.min(GRANARY_LIMIT,(g.stock||0)+w.foodDrop);}
 }
 for(const t of state.grid.flat()){
  if(t.breadCover)t.breadCover=Math.max(0,t.breadCover-dt*.5);
  if(t.breadStock&&t.breadStock>(t.stock||0))t.breadStock=t.stock||0;
 }
 acc+=dt;if(acc>=.5){acc=0;dispatch();}
 acc2+=dt;if(acc2>=2){acc2=0;retryStuck();}
 drive();
};

// --- číslo buildu a úvodní tipy kampaně ---
{const o=frontButtons;frontButtons=function(h){const c=o(h);const v=c&&c.querySelector&&c.querySelector('.game-ver');if(v)v.textContent='build 0.114';return c;};}
{const c=document.getElementById('front-content'),v=c&&c.querySelector('.game-ver');if(v)v.textContent='build 0.114';}
try{
 const oSCa=showCampaign;
 showCampaign=function(){
  oSCa();
  const i=document.querySelector('#front-content .campaign-intro');
  if(i)i.innerHTML=i.innerHTML.replace('<li>Začni palácem a skladem. Jsou zdarma a sklad převezme startovní dřevo a kámen. Sýpku můžeš postavit později; převezme startovní jídlo.</li>','<li>Začni palácem, skladem a sýpkou. Jsou zdarma; sklad převezme startovní dřevo a kámen, sýpka startovní jídlo.</li><li>Sklad drží suroviny (nejvýš 4 druhy, celkem 2000 jednotek), sýpka veškeré jídlo (nejvýš 4 druhy, celkem 1000 jednotek). Když zboží nikdo nepřijme, vozík čeká na cestě. Postav další sklad nebo sýpku.</li>');
 };
}catch(e){}
})();
