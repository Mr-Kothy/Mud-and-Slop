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
