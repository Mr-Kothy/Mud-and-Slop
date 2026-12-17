
// Základní pravidla a úpravy rozhraní: palác = 5 stálých obyvatel, pořadí úvodních staveb, jednotné menu, popup skladů, sjednocené výběry, mobilní zásuvky, generátory map.
(function(){
const FREE=5;
const oGE=getEconomyStats;
getEconomyStats=function(){
 const r=oGE.apply(this,arguments);
 try{
  if(typeof palaceRef==='function'&&palaceRef()){
   r.pop+=FREE;
   r.availableWorkers=Math.floor(r.pop*.65);
   r.efficiency=r.workersNeeded===0?1:Math.min(1,r.availableWorkers/r.workersNeeded);
  }
 }catch(e){}
 return r;
};

// --- pořadí úvodních staveb ---
const ORD=['Palác','Sklad','Sýpka'];
function reorder(){
 const f=document.getElementById('founding');if(!f)return;
 const bs=[...f.children],key=b=>{const t=b.textContent||'',i=ORD.findIndex(n=>t.includes(n));return i<0?9:i;};
 const sorted=bs.slice().sort((a,b)=>key(a)-key(b));
 if(sorted.some((b,i)=>b!==bs[i]))for(const b of sorted)f.appendChild(b);
}
const oBT=buildToolUI;
buildToolUI=function(){
 oBT.apply(this,arguments);
 setTimeout(reorder,0);
};
setInterval(reorder,500);

// --- jedno společné menu: hlavní menu i nabídka po Esc ---
function showFrontSettings(){
 openSettings();
 const box=document.querySelector('#game-dialog-body .settings-box');
 const c=frontButtons('<h1>Nastavení</h1><div class="front-stack" id="front-set"></div>');
 const slot=c.querySelector('#front-set');
 if(box)slot.appendChild(box);
 const back=document.createElement('button');back.id='front-back';back.textContent='Zpět';back.onclick=showFront;slot.appendChild(back);
 gameDialog.hidden=true;
}
const oSF=showFront;
showFront=function(){
 oSF.apply(this,arguments);
 const c=document.getElementById('front-content'),st=c&&c.querySelector('.front-stack');
 if(!st||st.querySelector('#front-quit'))return;
 const cm=st.querySelector('#front-custom');if(cm)cm.textContent='Vlastní mapy';
 const sb=document.createElement('button');sb.id='front-settings';sb.textContent='Nastavení';sb.onclick=showFrontSettings;st.appendChild(sb);
 const b=document.createElement('button');b.id='front-quit';b.textContent='Konec hry';
 b.onclick=()=>{
  if(frontSession&&!confirm('Opravdu ukončit hru? Neuložený postup se ztratí.'))return;
  window.close();setTimeout(()=>{location.replace('about:blank');},150);
 };
 st.appendChild(b);
};
const oOPM=openPauseMenu;
openPauseMenu=function(){
 if(editorMode||(typeof editorReturn!=='undefined'&&editorReturn))return oOPM.apply(this,arguments);
 try{gameDialog.hidden=true;}catch(e){}
 showFront();
};
{const o=flushHud;flushHud=function(){const r=o.apply(this,arguments);if(frontOpen())for(const el of document.querySelectorAll('#hud-labels > *'))el.hidden=true;return r;};}
setInterval(()=>{
 const c=document.getElementById('front-content');if(!c)return;
 const g=c.querySelector('.map-grid');
 if(g&&g.dataset.t!=='1'){g.dataset.t='1';g.style.gridTemplateColumns='1fr 1fr';g.style.gridAutoFlow='column';g.style.gridTemplateRows='repeat('+Math.ceil(mapModes.length/2)+',auto)';}
 const r=c.querySelector('.cg-opts[data-k="river"]');
 if(r&&r.dataset.t!=='1'){r.dataset.t='1';[...r.querySelectorAll('button')].forEach((b,i)=>{b.textContent=['Potok','Říčka','Řeka'][i]||b.textContent;});}
 const base=c.querySelector('.cg-opts[data-k="base"]');
 if(base&&base.dataset.t!=='1'){base.dataset.t='1';base.style.display='grid';base.style.gridTemplateColumns='1fr 1fr';}
},200);


// --- generátory map: Kamenité vrchoviny (půlka mapy rovná), Rozdělená řekou, Stolová hora ---
mapModes.push(['Rozdělená řekou','Řeka dělí krajinu napůl a stáčí se do rohu. Přes ni vedou mosty.',[6,9]]);
mapModes.push(['Stolová hora','Velká plošina uprostřed s několika přístupovými svahy.',[6,9]]);
mapModes[2][1]='Vyšší hřbety a lomy; polovina mapy je rovná plocha ke stavění.';
const MODE_RIVER=mapModes.findIndex(m=>m[0]==='Rozdělená řekou'),MODE_MESA=mapModes.findIndex(m=>m[0]==='Stolová hora');
const genRnd=()=>{let s=(state.seed>>>0)||1;return()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);};
const genParams=()=>{const g=typeof customGen!=='undefined'?customGen:null;return {river:g?g.river:0,forest:g?g.forest:50,rock:g?g.rock:50,fertile:g?g.fertile:50};};
const allTiles=()=>state.grid.flat();
function fixRocks(){
 for(const t of allTiles())if(t.terrain==='rock'){
  const ok=neighbors(t.x,t.y).some(q=>q.elevation===t.elevation&&!q.slope&&q.terrain!=='rock'&&q.terrain!=='water'&&!q.building);
  if(!ok)t.terrain='scree';
 }
}
function genFinish(){
 recomputeSlopes(allTiles());fixRocks();
 state.herds=[];try{spawnWildlife();}catch(e){}
 waterCache=null;flowCache=null;riverTraffic=[];beautyGrid=null;
}
function waterDist(maxd){
 const dist=new Map(),q=allTiles().filter(t=>t.terrain==='water');q.forEach(t=>dist.set(t,0));
 for(let i=0;i<q.length;i++){const t=q[i],d=dist.get(t);if(d>=maxd)continue;for(const n of neighbors(t.x,t.y))if(!dist.has(n)){dist.set(n,d+1);q.push(n);}}
 return dist;
}
function forestPass(P,rnd,skip){
 const ph=(state.seed%628)/100;
 for(const t of allTiles()){
  if(t.terrain!=='grass'||t.elevation!==0||t.building||(skip&&skip(t)))continue;
  const noise=(Math.sin(t.x*.27+ph)*Math.cos(t.y*.25-ph)+1)/2,score=.6*noise+.4*rnd();
  if(score<P.forest/100*.8)t.terrain='forest';
 }
}
function rockyHalf(){
 const rnd=genRnd(),th=((state.seed>>>3)%360)*Math.PI/180,cx=(mapW-1)/2,cy=(mapH-1)/2,c=Math.cos(th),s=Math.sin(th);
 for(const t of allTiles()){
  const proj=(t.x-cx)*c+(t.y-cy)*s,road=t.building==='road';
  if(proj<0){
   if(!road){t.elevation=0;t.slope=null;}
   if(t.terrain==='rock'||t.terrain==='scree')t.terrain=((t.x*7+t.y*13)%23===0&&!road)?'rock':'grass';
  }else{
   if(!road)t.elevation=Math.min(t.elevation,Math.floor(proj/1.5));
   if(t.terrain==='rock'&&(t.x*7+t.y*13)%4!==0)t.terrain='grass';
  }
 }
 genFinish();
}
function resetTiles(){
 for(const t of allTiles()){t.elevation=0;t.slope=null;t.terrain='grass';t.building=null;t.bridge=false;t.bridgeAxis=null;t.gate=false;t.ruin=false;delete t.salvage;delete t.owner;t.clearVisits=0;}
}
function layRoad(tiles,gateA,gateB){
 for(const t of tiles){
  if(t.terrain==='water'){t.bridge=true;t.bridgeAxis='x';}
  else{t.bridge=false;t.terrain='grass';}
  t.building='road';t.elevation=0;t.slope=null;
 }
 if(gateA)gateA.gate=true;if(gateB)gateB.gate=true;
}
function genRiver(){
 const P=genParams(),rnd=genRnd(),W=mapW,H=mapH,fx=rnd()<.5,fy=rnd()<.5;
 resetTiles();
 const X=u=>fx?W-1-u:u,Y=v=>fy?H-1-v:v,at=(u,v)=>getTile(X(u),Y(v));
 const cx=(W-1)/2,turn=H*.55,hw=1.25+P.river*.7,pts=[];
 for(let v=0;v<=turn;v+=.5)pts.push([cx+Math.sin(v*.35)*1.2,v]);
 const sx=pts[pts.length-1][0];
 for(let s=0;s<=1;s+=.01){const a=(1-s)*(1-s),b=2*(1-s)*s,c=s*s;pts.push([a*sx+b*sx+c*(W-1),a*turn+b*(H-1)+c*(H-1)]);}
 for(const [pu,pv] of pts)for(let du=-4;du<=4;du++)for(let dv=-4;dv<=4;dv++){
  const iu=Math.round(pu)+du,iv=Math.round(pv)+dv;if(Math.hypot(iu-pu,iv-pv)>hw)continue;
  const t=at(iu,iv);if(t){t.terrain='water';t.elevation=0;}
 }
 const k=Math.round(P.fertile/100*5),wd=waterDist(7);
 for(const t of allTiles()){if(t.terrain==='water')continue;const d=wd.has(t)?wd.get(t):99;if(d<=k)t.terrain=d===1?'bank':'fertile';}
 const v0=Math.round(H*.28);
 const hills=[];
 for(let n=0;n<40&&hills.length<3;n++){
  const hu=3+Math.floor(rnd()*(W-6)),hv=3+Math.floor(rnd()*(H-6)),r=4+Math.floor(rnd()*3),t=at(hu,hv);
  if(!t||(wd.get(t)??99)<r+3||Math.abs(hv-v0)<r+3||hills.some(h=>Math.hypot(h[0]-hu,h[1]-hv)<r+h[2]+2))continue;
  hills.push([hu,hv,r]);
 }
 for(const [hu,hv,r] of hills)for(let du=-r;du<=r;du++)for(let dv=-r;dv<=r;dv++){
  const t=at(hu+du,hv+dv);if(!t||t.terrain==='water')continue;
  const e=Math.round(2*Math.max(0,1-Math.hypot(du,dv)/r));
  if(e>t.elevation)t.elevation=e;
  if(e>=2&&rnd()<.15+P.rock/100*.5){t.terrain='rock';}
 }
 if(!allTiles().some(t=>t.terrain==='rock')&&hills[0]){const t=at(hills[0][0],hills[0][1]);if(t)t.terrain='rock';}
 forestPass(P,rnd,t=>Math.abs(Math.round(Y(0)>0?H-1-t.y:t.y)-v0)<2);
 const row=[];for(let u=0;u<W;u++){const t=at(u,v0);if(t)row.push(t);}
 for(const t of row)for(const n of neighbors(t.x,t.y))if(n.building!=='road'&&n.terrain!=='water'&&n.elevation>0){n.elevation=0;}
 layRoad(row,row[0],row[row.length-1]);
 genFinish();
}
function genMesa(){
 const P=genParams(),rnd=genRnd(),W=mapW,H=mapH,cx=Math.round((W-1)/2),cy=Math.round((H-1)/2),Rm=Math.max(6,Math.round(Math.min(W,H)*.22));
 resetTiles();
 for(const t of allTiles()){
  const dx=Math.abs(t.x-cx),dy=Math.abs(t.y-cy);
  if(dx<=Rm&&dy<=Rm&&dx+dy<=Rm*1.7)t.elevation=3;
 }
 const dirs=[[1,0],[-1,0]];dirs.push(rnd()<.5?[0,1]:[0,-1]);
 for(const [ux,uy] of dirs)for(let r=Rm+1;r<=Rm+3;r++)for(let p=-1;p<=1;p++){
  const t=getTile(cx+ux*r-uy*p,cy+uy*r+ux*p);if(t){t.elevation=3-(r-Rm);}
 }
 const ph=(state.seed%628)/100;
 for(const t of allTiles()){
  if(t.elevation===3&&Math.sin(t.x*.5+ph)*Math.cos(t.y*.45-ph)>.35)t.terrain='fertile';
 }
 let rocks=0;const want=Math.max(3,Math.round(6+P.rock/100*14));
 const base=allTiles().filter(t=>t.elevation===0&&neighbors(t.x,t.y).some(n=>n.elevation===3)).sort(()=>rnd()-.5);
 for(const t of base){if(rocks>=want)break;t.terrain='rock';rocks++;}
 forestPass(P,rnd,t=>Math.abs(t.y-cy)<2&&(t.x<cx-Rm-3||t.x>cx+Rm+3));
 const west=[],east=[];
 for(let x=0;x<=cx-Rm-4;x++){const t=getTile(x,cy);if(t)west.push(t);}
 for(let x=W-1;x>=cx+Rm+4;x--){const t=getTile(x,cy);if(t)east.push(t);}
 for(const t of [...west,...east]){t.elevation=0;for(const n of neighbors(t.x,t.y))if(n.building!=='road'&&n.elevation>0&&n.elevation<3)n.elevation=0;}
 layRoad(west,west[0],null);layRoad(east,east[0],null);
 genFinish();
}
const oIM=initMap;
initMap=function(seed){
 const r=oIM(seed);
 try{
  if(missionId===null&&!editorMode){
   if(freeMode===2)rockyHalf();else if(freeMode===MODE_RIVER)genRiver();else if(freeMode===MODE_MESA)genMesa();
  }
 }catch(e){try{console.error(e);}catch(_){}}
 return r;
};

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
const LAB={bread:'Chléb',saltfish:'Solené ryby',ham:'Uzené maso',meat:'Maso',food:'Jídlo',grain:'Obilí',wood:'Dřevo',stone:'Kámen',gold:'Groše',rye:'Žito',wheat:'Pšenice',flax:'Len',hops:'Chmel',madder:'Mořena'};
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
 const k=.73,W=181*k,H=(rows.length*19+8)*k;
 const [w,h]=dims(t.building,t.rotation||0),p=gridToScreen(t.x+(w-1)/2,t.y+(h-1)/2);
 const x=Math.max(2,Math.min(canvas.width-W-2,p.x-W/2)),y=Math.max(2,Math.min(canvas.height-H-2,p.y+18*cam.zoom));
 ctx.save();ctx.globalAlpha=1;ctx.fillStyle='#252219';ctx.fillRect(x,y,W,H);ctx.strokeStyle='#a18b64';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,W-1,H-1);
 rows.forEach(([id,n],i)=>{
  const Y=y+(13+i*19)*k;
  lbl(LAB[id]||id,x+7*k,Y,'left','#eee2ca',11*k);
  lbl(String(n),x+W-7*k,Y,'right','#eee2ca',11*k);
 });
 ctx.restore();
}
window.storageOverlay=function(){used=0;try{popup();}finally{for(let i=used;i<els.length;i++)els[i].hidden=true;}};

// --- sjednocený vzhled vybraných tlačítek (jemná zlatohnědá místo zelené) ---
const st=document.createElement('style');
const SEL=['.settings-box button.active','.tool-btn.active','#categories button.active','#topbar button.active','#topbar .icon-btn.active','#game-dialog button.active','.grid-levels button.active','#views button.active','#crop-menu button.active','#field-menu button.active','#stall-menu button.active','#founding button.active','#quick button.active','.cg-opts button.active'];
st.textContent=SEL.map(s=>'body '+s).join(',')+'{background:#46391f!important;color:#f6e6bd!important;border-color:#bf9a45!important;box-shadow:inset 0 0 0 1px rgba(191,154,69,.45)!important;opacity:1!important}'
 +'body:not(.m-ui) #topbar .controls .m-extra{display:none!important}'
 +'body.front-open #toast{display:none!important}'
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
const BUILD_NOW='0.115';
setInterval(()=>{const v=document.querySelector('#front-content .game-ver');if(v&&v.textContent!=='build '+BUILD_NOW)v.textContent='build '+BUILD_NOW;},250);
if(frontOpen())showFront();
})();
