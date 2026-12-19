const logDock=document.getElementById('log-dock'),logPanel=document.getElementById('log-panel');
function syncLog(){const l=document.getElementById('log'),n=l.children.length;document.getElementById('clear-log').hidden=!logDock.classList.contains('open')||!n;document.getElementById('log-count').textContent=n?'('+n+')':'';}
function setLogHeight(h){const max=Math.max(100,(document.getElementById('canvas-wrap').clientHeight||600)*.7);settings.logH=Math.round(Math.max(80,Math.min(max,h)));logPanel.style.setProperty('--logh',settings.logH+'px');}
function setLogOpen(on){logDock.classList.toggle('open',on);if(on)logDock.classList.remove('flash');document.getElementById('log-toggle').setAttribute('aria-expanded',String(on));settings.logOpen=on;saveSettings();syncLog();}
document.getElementById('log-toggle').onclick=()=>setLogOpen(!logDock.classList.contains('open'));
document.getElementById('yt-close').onclick=useBuiltinMusic;
setLogHeight(settings.logH||200);setLogOpen(!!settings.logOpen);
try{new MutationObserver(()=>syncLog()).observe(document.getElementById('log'),{childList:true});}catch{}
function showToast(msg,where=null,urgent=false){if(isDismissed(typeof msg==='string'?msg.split('\u0001')[0]:msg,where))return;showToastRaw(msg,where,urgent);toastSound(typeof msg==='string'?msg.split('\u0001')[0]:msg,urgent);if(urgent&&!logDock.classList.contains('open'))logDock.classList.add('flash');}
document.getElementById('log-grip').addEventListener('pointerdown',e=>{if(e.button!==0)return;const grip=e.currentTarget,id=e.pointerId,y0=e.clientY,h0=settings.logH;grip.setPointerCapture(id);e.preventDefault();logDock.classList.add('dragging');
 const mv=ev=>{if(ev.pointerId===id)setLogHeight(h0+(ev.clientY-y0));};
 grip.addEventListener('pointermove',mv);grip.addEventListener('lostpointercapture',()=>{grip.removeEventListener('pointermove',mv);logDock.classList.remove('dragging');saveSettings();},{once:true});});
const dismissedLog=new Map();
function dismissLog(msg,p){dismissedLog.set(msg+(p?`${p.x},${p.y}`:''),state.year*12+state.month);}
function isDismissed(msg,where){if(typeof msg!=='string'||/^(Nájezd|Zvědové)/.test(msg)||TOAST_V.fire.includes(msg)||TOAST_V.scouts.includes(msg))return false;const v=dismissedLog.get(msg+(where?`${where.x},${where.y}`:''));return v!==undefined&&state.year*12+state.month-v<12;}
document.getElementById('clear-log').onclick=()=>{const l=document.getElementById('log');for(const r of [...l.children])for(const p of (r._places||[null]))dismissLog(r._msg,p);l.replaceChildren();lastLog='';syncLog();};
const detail=document.getElementById('detail');let focusedWalker=null, personSeq=0;
let milestoneOpen=false,lastMilestone=0;
const TIER_MULT=[1,3,9],TIER_REWARD=[1,2.2,4.5],TIER_NAMES=['I','II','III'];
const milestoneRules=[
 {id:'settlement',name:'První osada',text:'obyvatel',reward:[220,25,15],goal:100,val:c=>c.pop,tiers:3},
 {id:'market',name:'Tržní právo',text:'obyvatel a tržiště',reward:[320,40,10],goal:200,val:c=>c.pop,extra:c=>c.has('market'),tiers:3},
 {id:'hundred',name:'Rostoucí město',text:'obyvatel',reward:[500,45,35],goal:400,val:c=>c.pop,tiers:3},
 {id:'bread',name:'Zásoby na zimu',text:'jídla v sýpkách a na tržištích',reward:[260,10,40],goal:400,val:c=>c.food,tiers:3},
 {id:'sacred',name:'Kostelní věž',text:'kostelů napojených na cestu',reward:[300,0,50],goal:1,val:c=>c.count('church'),tiers:3},
 {id:'prosperous',name:'Pěkná čtvrť',text:'lidí v domech s atraktivitou +15',reward:[330,55,0],goal:150,val:c=>c.pretty,tiers:3},
 {id:'great',name:'Velké město',text:'obyvatel',reward:[1500,120,120],goal:1500,val:c=>c.pop,tiers:1},
 {id:'capital',name:'Metropole',text:'obyvatel',reward:[4500,250,250],goal:6000,val:c=>c.pop,tiers:1}
];
const prizeLevel=v=>v===true?1:(v||0);
function manorUnlocked(){return prizeLevel(state.prizes?.settlement)>=1||prizeLevel(state.prizes?.hundred)>=1;}
const tierGoal=(m,tier)=>Math.round(m.goal*TIER_MULT[tier]);
const tierReward=(m,tier)=>m.reward.map(n=>Math.round(n*TIER_REWARD[tier]));
let prizeQueue=[],lastPrizeCheck=0;
function milestoneContext(){const all=state.grid.flat();return {pop:getEconomyStats().pop,food:Math.floor(all.reduce((n,t)=>n+(['market','stall','granary'].includes(t.building)&&!t.burning?t.stock:0),0)),pretty:all.reduce((n,t)=>n+(t.building==='house'&&appeal(t)>=15?Math.floor(t.pop):0),0),has:k=>all.some(t=>t.building===k&&!t.burning&&!(t.construction<100)&&hasRoadAccess(t.x,t.y)),count:k=>all.filter(t=>t.building===k&&!t.burning&&!(t.construction<100)&&hasRoadAccess(t.x,t.y)).length};}
function rewardText([g,w,s]){return [g&&`${g} zlata`,w&&`${w} dřeva`,s&&`${s} kamene`].filter(Boolean).join(' · ');}
function awardMilestones(){
 if((state.simTime||0)<45)return;
 const c=milestoneContext();state.prizes||={};
 for(const m of milestoneRules){
  let lvl=prizeLevel(state.prizes[m.id]);
  while(lvl<m.tiers&&m.val(c)>=tierGoal(m,lvl)&&(!m.extra||m.extra(c))){
   const rw=tierReward(m,lvl);state.prizes[m.id]=++lvl;
   state.gold+=rw[0];addMaterials(rw[1],rw[2]);
   const entry={...m,tier:lvl-1,reward:rw,title:m.name+(m.tiers>1?' · '+TIER_NAMES[lvl-1]:'')};prizeQueue.push(entry);
   showToast(`Milník: ${entry.title}. Odměna: ${rewardText(rw)}.`);
  }
 }
 if(prizeQueue.length&&gameDialog.hidden&&!frontOpen()){const m=prizeQueue.shift();gameMenu('Milník · '+m.title,'Odměna připsána: '+rewardText(m.reward)+'.',[['Přehled milníků',milestonesPanel]]);}
}
function milestonesPanel(){
 calendarOpen=false;saintsOpen=false;detail.classList.remove('wide');milestoneOpen=true;state.selected=null;focusedWalker=null;detail.hidden=false;
 const c=milestoneContext(),fmt=n=>n.toLocaleString('cs-CZ');
 const rows=milestoneRules.flatMap(m=>{
  const tier=prizeLevel(state.prizes?.[m.id]);if(tier>=m.tiers)return [];
  const goal=tierGoal(m,tier),value=Math.floor(m.val(c)),missing=m.extra&&!m.extra(c),name=m.name+(m.tiers>1?' · '+TIER_NAMES[tier]:'');
  return [`<div style="padding:4px 0;border-bottom:1px solid #76623f"><div style="display:flex;justify-content:space-between;gap:8px"><strong>${name}</strong><span style="white-space:nowrap">${fmt(value)} / ${fmt(goal)}</span></div><small>${m.text}${missing?' · chybí napojené tržiště':''}<br>Odměna: ${rewardText(tierReward(m,tier))}</small></div>`];
 });
 document.getElementById('inspector').innerHTML=uiHead('palace','Milníky města','')+(rows.join('')||'<p class="note">Všechny výzvy splněny.</p>');
}
document.getElementById('milestones').onclick=()=>milestoneOpen?closeDetail():milestonesPanel();
function closeDetail(){animalDetail=null;calendarOpen=false;saintsOpen=false;detail.classList.remove('wide');milestoneOpen=false;detail.hidden=true;state.selected=null;focusedWalker=null;}
document.getElementById('detail-close').onclick=closeDetail;

// Zásoby ve skladu a sýpce: 1 ikona na 20 jednotek (drawPiles v 15_building_render.js); přesné počty v popupu.
// Zavřený sklad a sýpka (střecha dole): zásoby ani lidé se nesmějí ukazovat. Uvnitř je vidět jen při zvednuté střeše.
{
 const piles=drawPiles,walkers=drawWalkers;
 drawPiles=function(t,z){if(!roofLift(t))return;return piles.apply(this,arguments);};
 const inClosedStore=w=>{
  try{
   const f=walkerProgress(w),q=getTile(Math.round(w.x+(w.tx-w.x)*f),Math.round(w.y+(w.ty-w.y)*f));if(!q)return false;
   const r=root(q);return !!r&&(r.building==='yard'||r.building==='granary')&&!(r.construction<100)&&!roofLift(r);
  }catch(e){return false;}
 };
 drawWalkers=function(group){return walkers.call(this,(group||state.walkers).filter(w=>!inClosedStore(w)));};
}

// Skály a ruiny: souvislé útvary, které na sebe navazují přes hranice políček (inspirace Pharaoh).
{
 const H=(a,b,s)=>{const v=Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return v-Math.floor(v);};
 const rockAt=(x,y)=>{const q=getTile(x,y);return !!q&&q.terrain==='rock'&&!q.ruin&&!q.owner&&(!q.building||q.building==='jobsite');};
 const ruinAt=(x,y)=>{const q=getTile(x,y);return !!q&&!!q.ruin&&!q.building&&!q.owner;};
 let nodeCache=new Map(),nodeStamp=-1;
 function nodeH(a,b){
  const stamp=Math.floor(performance.now()/400);if(stamp!==nodeStamp){nodeCache=new Map();nodeStamp=stamp;}
  const key=a*8192+b,hit=nodeCache.get(key);if(hit!==undefined)return hit;
  const xs=a%2===0?[a/2-1,a/2]:[(a-1)/2],ys=b%2===0?[b/2-1,b/2]:[(b-1)/2];
  let n=0;const tot=xs.length*ys.length;for(const x of xs)for(const y of ys)if(rockAt(x,y))n++;
  let h=0;
  if(n===tot){
   const cx=a/2,cy=b/2;let d=2.5;
   for(let j=-3;j<=2;j++)for(let i=-3;i<=2;i++){const tx=Math.floor(cx)+i,ty=Math.floor(cy)+j;if(rockAt(tx,ty))continue;const dd=Math.max(Math.abs(tx+.5-cx),Math.abs(ty+.5-cy))-.5;if(dd<d)d=dd;}
   h=(2.5+10*Math.min(1,d/2.5))*(.6+.8*H(a,b,1))+2.2*H(a*3,b*5,2);
  }else if(n>0)h=1+2.2*H(a,b,3)*n/tot;
  nodeCache.set(key,h);return h;
 }
 const mix=(a,b,t)=>mixColor(a,b,Math.max(0,Math.min(1,t)));
 function drawRockArt(t){
  const K=KIT(t),z=cam.zoom,win=(renderWeather&&renderWeather.winter)||0,s=fastGraphics()?2:1;
  const node=(a,b)=>{const h=nodeH(a,b);return {a,b,h,p:gridPoint(K.e,a/2,b/2,h)};};
  const x0=2*t.x,y0=2*t.y,tris=[];
  for(let j=0;j<2;j+=s)for(let i=0;i<2;i+=s){
   const a=x0+i,b=y0+j,c=[node(a,b),node(a+s,b),node(a+s,b+s),node(a,b+s)],q=H(a,b,5)>.5?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]];
   for(const k of q)tris.push(k.map(n=>c[n]));
  }
  const L=[-.62,.18,.76],S=26;
  for(const T of tris){
   const [n0,n1,n2]=T,du1=(n1.a-n0.a)/2,dv1=(n1.b-n0.b)/2,dz1=(n1.h-n0.h)/S,du2=(n2.a-n0.a)/2,dv2=(n2.b-n0.b)/2,dz2=(n2.h-n0.h)/S;
   let nx=dv1*dz2-dz1*dv2,ny=dz1*du2-du1*dz2,nz=du1*dv2-dv1*du2;if(nz<0){nx=-nx;ny=-ny;nz=-nz;}
   const len=Math.hypot(nx,ny,nz)||1,lit=Math.max(0,Math.min(1,((nx*L[0]+ny*L[1]+nz*L[2])/len-.3)/.62));
   const v=H(n0.a+n1.h,n0.b+n2.h,7);
   let col=mix('#4f4e47','#bab6a5',lit*.88+.1*v);col=mix(col,v>.5?'#8d7e66':'#6f7468',.13);
   if(win>.05)col=mix(col,'#e9eef0',Math.min(.65,win*.7));
   poly([n0.p,n1.p,n2.p],col,col);
  }
  const cen=nodeH(x0+1,y0+1);
  if(cen>3.2&&H(t.x,t.y,9)>.35){
   const bu=.3+.4*H(t.x,t.y,10),bv=.3+.4*H(t.x,t.y,11),p=gridPoint(K.e,t.x+bu,t.y+bv,cen*.85),r=(3+3*H(t.x,t.y,12))*z;
   artCircle(p[0]+z,p[1]+r*.55,r*1.05,r*.5,'rgba(20,18,14,.28)');
   artCircle(p[0],p[1],r,r*.8,win>.05?mix('#8d8e88','#f2f5f6',win):'#7c7a70');
   artCircle(p[0]-r*.28,p[1]-r*.28,r*.55,r*.42,win>.05?'#f4f7f8':'#a6a291');
  }
 }
 const WALL={a:['#aaa492','#837d6b','#69644f'],b:['#5f574f','#423b36','#2f2a26']};
 function drawRuinArt(t){
  const K=KIT(t),z=cam.zoom,burnt=t.ruin!=='abandoned',pal=burnt?WALL.b:WALL.a,win=(renderWeather&&renderWeather.winter)||0;
  const P=(u,v,h)=>gridPoint(K.e,t.x+u,t.y+v,h);
  const tint=c=>win>.05?mix(c,'#e9eef0',Math.min(.6,win*.7)):c;
  const box=(u0,v0,u1,v1,h0,h1,pl)=>{
   poly([P(u0,v1,h0),P(u1,v1,h0),P(u1,v1,h1),P(u0,v1,h1)],tint(pl[1]),tint(pl[1]));
   poly([P(u1,v0,h0),P(u1,v1,h0),P(u1,v1,h1),P(u1,v0,h1)],tint(pl[2]),tint(pl[2]));
   poly([P(u0,v0,h1),P(u1,v0,h1),P(u1,v1,h1),P(u0,v1,h1)],tint(pl[0]),tint(pl[0]));
  };
  const ground=burnt?'#3a322b':'#6b6a55';
  ctx.save();
  ctx.globalAlpha=.9;poly([P(.04,.04,0),P(.96,.04,0),P(.96,.96,0),P(.04,.96,0)],tint(ground),null);
  ctx.globalAlpha=.5;poly([P(.2+.1*H(t.x,t.y,1),.18,0),P(.82,.24+.1*H(t.x,t.y,2),0),P(.8,.82,0),P(.22,.78,0)],tint(burnt?'#241f1b':'#8b866f'),null);
  ctx.globalAlpha=1;
  const wallP=(near)=>near?.5:.66;
  const seg=(u0,v0,u1,v1,key,alongU)=>{
   const n=5;
   for(let i=0;i<n;i++){
    const r=H(key[0]+i*.37,key[1]+i*.71,key[2]);if(r<.22)continue;
    const hh=2.2+8.5*H(key[0]*3+i,key[1]*5+i*2,key[2]+4)*(r>.8?1.25:1);
    const f0=i/n,f1=(i+1)/n;
    if(alongU)box(u0+(u1-u0)*f0,v0,u0+(u1-u0)*f1,v1,0,hh,pal);else box(u0,v0+(v1-v0)*f0,u1,v0+(v1-v0)*f1,0,hh,pal);
   }
  };
  const nV0=ruinAt(t.x,t.y-1),nU0=ruinAt(t.x-1,t.y),nU1=ruinAt(t.x+1,t.y),nV1=ruinAt(t.x,t.y+1);
  if(H(t.x,t.y,21)<wallP(nV0))seg(0,0,1,.1,[t.x,t.y,21],true);
  if(H(t.x,t.y,22)<wallP(nU0))seg(0,0,.1,1,[t.x,t.y,22],false);
  const rub=[];for(let i=0;i<7;i++)rub.push([.14+.72*H(t.x,t.y+i,31),.14+.72*H(t.x+i,t.y,32),1.2+3.4*H(t.x,t.y,33+i),.07+.09*H(t.x+i,t.y+i,34)]);
  rub.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
  for(const [u,v,h,s] of rub)box(u-s,v-s,u+s,v+s,0,h,burnt?['#4b443d','#352f2a','#26211e']:['#b2ac99','#8b8572','#6e6954']);
  if(burnt){for(let i=0;i<3;i++){const u=.25+.5*H(t.x,t.y,41+i),v=.2+.6*H(t.x,t.y,44+i);box(u-.18,v-.025,u+.18,v+.025,.6,1.6,['#1f1a17','#171310','#0f0c0b']);}}
  else{for(let i=0;i<5;i++){const p=P(.15+.7*H(t.x,t.y,51+i),.15+.7*H(t.x,t.y,56+i),0);artRect(p[0],p[1]-2*z,1.6*z,2.6*z,i%2?'#55803a':'#6f9a47');}}
  if(!nU1&&H(t.x+1,t.y,22)<wallP(false))seg(.9,0,1,1,[t.x+1,t.y,22],false);
  if(!nV1&&H(t.x,t.y+1,21)<wallP(false))seg(0,.9,1,1,[t.x,t.y+1,21],true);
  if(t.salvage){const tm=performance.now()/500,g=.55+.35*Math.sin(tm+t.x*3+t.y),p=P(.5,.5,6+Math.sin(tm)*1.2);ctx.globalAlpha=g;artCircle(p[0],p[1],3.2*z,3.2*z,'#f1d27a');ctx.globalAlpha=1;}
  ctx.restore();
 }
 const bodyFn=drawStructureBody;
 drawStructureBody=function(t){
  try{
   if(t&&!t.building&&!t.owner){
    if(t.ruin){drawRuinArt(t);return;}
    if(t.terrain==='rock'){drawRockArt(t);return;}
   }
  }catch(e){if(!window.__artWarn){window.__artWarn=1;try{console.warn('rock/ruin art',e);}catch(_){}}}
  return bodyFn.apply(this,arguments);
 };
}

// Zbourání mostu: jedno kliknutí odstraní celý most (všechna navazující políčka přes vodu), platí se jednou.
{
 const place=placeWithTool,isBr=q=>!!q&&!!q.bridge&&q.terrain==='water'&&q.building==='road';
 placeWithTool=function(gx,gy){
  const c=getTile(gx,gy),t=c&&root(c);
  let chain=[];
  if(state.tool==='demolish'&&isBr(t)){
   const hx=isBr(getTile(t.x-1,t.y))||isBr(getTile(t.x+1,t.y)),hy=isBr(getTile(t.x,t.y-1))||isBr(getTile(t.x,t.y+1));
   const dirs=hx&&!hy?[[1,0],[-1,0]]:hy&&!hx?[[0,1],[0,-1]]:[[1,0],[-1,0],[0,1],[0,-1]],seen=new Set([t]),q=[t];
   while(q.length){const a=q.pop();for(const [dx,dy] of dirs){const n=getTile(a.x+dx,a.y+dy);if(isBr(n)&&!seen.has(n)){seen.add(n);q.push(n);}}}
   seen.delete(t);chain=[...seen];
  }
  const r=place.apply(this,arguments);
  if(chain.length&&!t.bridge){
   for(const q of chain){q.building=null;q.bridge=false;q.bridgeAxis=null;q.ruin=false;q.defGate=false;q.paved=false;q.estate=0;q.family=null;q.level=0;q.pop=0;q.stock=0;q.fireRisk=0;q.burning=false;q.construction=undefined;q.crew=null;}
   try{showToast('Most zbourán celý ('+(chain.length+1)+' polí).');}catch(_){}
  }
  return r;
 };
}

// Popup nad skladem, sýpkou, palácem a hospodářstvím: kompaktní, vlastní vykreslení (popup z 36_game_rules.js se potlačí).
{
 const LAB={bread:'Chléb',saltfish:'Solené maso',saltmeat:'Solené maso',ham:'Uzené maso',meat:'Maso',food:'Jídlo',grain:'Obilí',wood:'Dřevo',stone:'Kámen',gold:'Groše',rye:'Žito',wheat:'Pšenice',flax:'Len',hops:'Chmel',madder:'Mořena',beer:'Pivo'};
 const pool=[];let used=0;
 const lbl=(text,x,y,right,size)=>{
  const box=document.getElementById('hud-labels');if(!box)return;
  let el=pool[used];
  if(!el){el=document.createElement('div');el.style.cssText='position:absolute;white-space:nowrap;pointer-events:none;font-family:Georgia,serif;line-height:1;z-index:6;text-shadow:0 1px 0 rgba(0,0,0,.55)';box.appendChild(el);pool[used]=el;}
  used++;
  const rx=(canvas.clientWidth||canvas.width*2)/canvas.width,ry=(canvas.clientHeight||canvas.height*2)/canvas.height;
  el.textContent=text;el.style.fontSize=Math.round(size*rx)+'px';el.style.left=Math.round(x*rx)+'px';el.style.top=Math.round(y*ry)+'px';el.style.color='#eee2ca';el.style.transform=right?'translate(-100%,-50%)':'translateY(-50%)';el.hidden=false;
 };
 const popup2=()=>{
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
  const k=.43,W=205*k,Hh=(rows.length*25+8)*k;
  const [w,h]=dims(t.building,t.rotation||0),p=gridToScreen(t.x+(w-1)/2,t.y+(h-1)/2);
  const x=Math.max(2,Math.min(canvas.width-W-2,p.x-W/2)),y=Math.max(2,Math.min(canvas.height-Hh-2,p.y+18*cam.zoom));
  ctx.save();ctx.globalAlpha=1;
  ctx.fillStyle='#252219';ctx.fillRect(x,y,W,Hh);
  ctx.strokeStyle='#a18b64';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,W-1,Hh-1);
  ctx.strokeStyle='rgba(161,139,100,.28)';ctx.strokeRect(x+2.5,y+2.5,W-5,Hh-5);
  rows.forEach(([id,n],i)=>{
   const Y=y+(16+i*25)*k;
   resourceModel(id,x+19*k,Y+8*k,1.6*k);
   lbl(LAB[id]||id,x+36*k,Y,false,12*k);
   lbl(String(n),x+W-8*k,Y,true,12*k);
  });
  ctx.restore();
 };
 const install=()=>{
  const orig=storageOverlayHook;
  storageOverlayHook=function(){
   const ht=hoverTile;hoverTile=null;
   try{if(orig)orig.apply(this,arguments);}finally{hoverTile=ht;}
   used=0;
   try{popup2();}finally{for(let i=used;i<pool.length;i++)pool[i].hidden=true;}
  };
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
}

// Preserve the parchment texture without the decorative rose.
function drawMapBackdrop(){
 if(!fastGraphics()&&!paper){paper=document.createElement('canvas');paper.width=96;paper.height=96;const c=paper.getContext('2d');c.fillStyle='#382f24';c.fillRect(0,0,96,96);for(let i=0;i<3400;i++){const x=(i*67+i*i*17)%96,y=(i*41+i*i*7)%96;c.fillStyle=i%2?'#524333':'#221d17';c.globalAlpha=.18+(i%7)*.035;c.fillRect(x,y,1+i%3,1);}}
 const pat=fastGraphics()?null:(paperPattern||(paperPattern=ctx.createPattern?.(paper,'repeat')));ctx.fillStyle=pat||'#382f24';ctx.fillRect(0,0,canvas.width,canvas.height);
}
function drawMini(){
 miniDX=(mini.width-6)/(mapW+mapH);miniDY=(mini.height-6)/(mapW+mapH);miniX=3+mapH*miniDX;
 mc.save();mc.fillStyle='#382f24';mc.fillRect(0,0,mini.width,mini.height);
 const trace=p=>{mc.beginPath();p.forEach(([x,y],i)=>i?mc.lineTo(x,y):mc.moveTo(x,y));mc.closePath();};
 for(const t of state.grid.flat()){
  mc.fillStyle=t.gate?'#e1ba65':t.burning?'#e46138':t.building==='road'?'#b2a288':t.building||t.owner?'#9b7955':t.terrain==='water'?'#426f84':t.terrain==='rock'?'#8b887e':({bank:'#ae9469',heath:'#8b8760',scree:'#918578',marsh:'#58786a'})[t.terrain]||['#586d42','#63794c','#788452','#8c8d60'][t.elevation];
  trace([mp(t.x,t.y),mp(t.x+1,t.y),mp(t.x+1,t.y+1),mp(t.x,t.y+1)]);mc.fill();
 }
 const x=miniX-cam.x*miniDX/(32*cam.zoom),y=miniY-cam.y*miniDY/(16*cam.zoom),w=canvas.width*miniDX/(32*cam.zoom),h=canvas.height*miniDY/(16*cam.zoom);
 const r=Math.min(w/2,h/2,4*mini.width/(mini.clientWidth||mini.width));
 const frame=()=>{mc.beginPath();mc.moveTo(x+r,y);mc.arcTo(x+w,y,x+w,y+h,r);mc.arcTo(x+w,y+h,x,y+h,r);mc.arcTo(x,y+h,x,y,r);mc.arcTo(x,y,x+w,y,r);mc.closePath();};
 mc.save();trace([mp(0,0),mp(mapW,0),mp(mapW,mapH),mp(0,mapH)]);mc.clip();frame();mc.fillStyle='#efe1ad28';mc.fill();mc.restore();
 frame();mc.strokeStyle='#f0db9d';mc.lineWidth=1;mc.stroke();mc.restore();drawCompass();
}
function drawCompass(){
 const r=((state.viewRot||0)%4+4)%4,[ux,uy]=[[0,-1],[1,0],[0,1],[-1,0]][r],px=-uy,py=ux,cx=mini.width-12,cy=mini.height-12;
 mc.save();mc.fillStyle='rgba(22,16,11,.72)';mc.strokeStyle='rgba(224,187,98,.85)';mc.lineWidth=1;mc.beginPath();mc.arc(cx,cy,9,0,Math.PI*2);mc.fill();mc.stroke();
 for(const [sign,color] of [[1,'#d84b3a'],[-1,'#d9d1bb']]){mc.fillStyle=color;mc.beginPath();mc.moveTo(cx+sign*ux*7,cy+sign*uy*7);mc.lineTo(cx+px*2.6-sign*ux,cy+py*2.6-sign*uy);mc.lineTo(cx-px*2.6-sign*ux,cy-py*2.6-sign*uy);mc.closePath();mc.fill();}
 mc.restore();
}
