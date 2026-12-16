const logDock=document.getElementById('log-dock'),logPanel=document.getElementById('log-panel');
function syncLog(){const l=document.getElementById('log'),n=l.children.length;document.getElementById('clear-log').hidden=!logDock.classList.contains('open')||!n;document.getElementById('log-count').textContent=n?'('+n+')':'';}
function setLogHeight(h){const max=Math.max(100,(document.getElementById('canvas-wrap').clientHeight||600)*.7);settings.logH=Math.round(Math.max(80,Math.min(max,h)));logPanel.style.setProperty('--logh',settings.logH+'px');}
function setLogOpen(on){logDock.classList.toggle('open',on);if(on)logDock.classList.remove('flash');document.getElementById('log-toggle').setAttribute('aria-expanded',String(on));settings.logOpen=on;saveSettings();syncLog();}
document.getElementById('log-toggle').onclick=()=>setLogOpen(!logDock.classList.contains('open'));
document.getElementById('yt-close').onclick=useBuiltinMusic;
setLogHeight(settings.logH||200);setLogOpen(!!settings.logOpen);
try{new MutationObserver(()=>syncLog()).observe(document.getElementById('log'),{childList:true});}catch{}
const _showToast=showToast;
showToast=function(msg,where=null,urgent=false){if(isDismissed(typeof msg==='string'?msg.split('\u0001')[0]:msg,where))return;_showToast(msg,where,urgent);toastSound(typeof msg==='string'?msg.split('\u0001')[0]:msg,urgent);if(urgent&&!logDock.classList.contains('open'))logDock.classList.add('flash');};
document.getElementById('log-grip').addEventListener('pointerdown',e=>{if(e.button!==0)return;const grip=e.currentTarget,id=e.pointerId,y0=e.clientY,h0=settings.logH;grip.setPointerCapture(id);e.preventDefault();logDock.classList.add('dragging');
 const mv=ev=>{if(ev.pointerId===id)setLogHeight(h0+(y0-ev.clientY));};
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
function milestonesPanel(){calendarOpen=false;saintsOpen=false;detail.classList.add('wide');milestoneOpen=true;state.selected=null;focusedWalker=null;detail.hidden=false;const c=milestoneContext();
 const rows=milestoneRules.map(m=>{const lvl=prizeLevel(state.prizes?.[m.id]),done=lvl>=m.tiers,tier=Math.min(lvl,m.tiers-1),goal=tierGoal(m,tier),val=Math.min(goal,m.val(c));
  return {done,html:`<div class="milestone-row ${done?'done':''}"><span><strong>${m.name}${m.tiers>1?' · '+TIER_NAMES[tier]:''}</strong><br>${goal.toLocaleString('cs-CZ')} ${m.text}<br><small>${rewardText(tierReward(m,tier))}${m.tiers>1?' · splněno '+lvl+' / '+m.tiers:''}</small></span><span class="ms-side">${done?uiChip('Splněno','ok'):uiMeter(m.extra&&!m.extra(c)?'chybí tržiště':'Postup',Math.round(100*val/goal),'warn')+`<small>${val.toLocaleString('cs-CZ')} / ${goal.toLocaleString('cs-CZ')}</small>`}</span></div>`};});
 const open=rows.filter(r=>!r.done),done=rows.filter(r=>r.done);
 document.getElementById('inspector').innerHTML=uiHead('palace','Milníky města',uiChip(done.length+' / '+rows.length+' splněno','info'))+uiSec('ms-open','Rozpracované',open.map(r=>r.html).join('')||'<div class="note">Vše splněno.</div>',true,open.length)+uiSec('ms-done','Splněné',done.map(r=>r.html).join('')||'<div class="note">Zatím žádné.</div>',false,done.length);}
document.getElementById('milestones').onclick=()=>milestoneOpen?closeDetail():milestonesPanel();
function closeDetail(){animalDetail=null;calendarOpen=false;saintsOpen=false;detail.classList.remove('wide');milestoneOpen=false;detail.hidden=true;state.selected=null;focusedWalker=null;}
document.getElementById('detail-close').onclick=closeDetail;

