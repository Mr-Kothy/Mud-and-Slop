function houseLack(t){
 if(!hasRoadAccess(t.x,t.y))return 'cesta k domu';
 let lv=0;while(lv<8&&!nextNeeds(t,lv).length)lv++;
 const need=nextNeeds(t,Math.min(lv,7));return need[0]?need[0].replace(/^./,c=>c.toLowerCase()):'';
}
function abandonHouse(t,msg){
 const cells=area(t.x,t.y,t.building).filter(Boolean);
 showToast(msg||'Obyvatelé dům opustili. Zůstala z něj zchátralá ruina.',t,true);
 clearPlot(t);for(const q of cells){q.ruin='abandoned';q.clearVisits=0;}
 t.building=null;t.pop=0;t.level=0;t.estate=0;t.neglect=0;t.neglectAlert=false;t.peakLevel=0;t.disease=0;t.sickAlert=false;t.fireRisk=0;t.water=0;t.food=0;t.faith=0;t.development=0;beautyGrid=null;
}
function fireSparkCore(weather){
 const gap=(state.simTime||0)-(state.lastSpark||-1e9);if(gap<MONTH_TIME*3)return;
 const skip=['road','wall','field','garden','statue','yard','palace','well','watch','farm','jobsite','wharf','quarry'];
 const c=state.grid.flat().filter(t=>t.building&&!t.owner&&!t.burning&&!(t.construction<100)&&!skip.includes(t.building));
 if(c.length<6)return;
 const p=Math.min(.3,.015+c.length*.0025)*(1+(weather.winter||0)*.7);if(Math.random()>p)return;
 const w=c.map(t=>(t.fireRisk||0)+15+(['smithy','brewery','bakery','smoke','potter','tavern'].includes(t.building)?20:0));let r=Math.random()*w.reduce((a,b)=>a+b,0),pick=c[0];for(let i=0;i<c.length;i++){r-=w[i];if(r<=0){pick=c[i];break;}}
 state.lastSpark=state.simTime;
 if((pick.watchCover||0)>0&&Math.random()<.6){pick.fireRisk=0;showToast(T('spark'),pick);return;}
 ignite(pick);
}
function diseaseTickCore(t,dt,weather,k=1){
 if((t.pop||0)<1){t.disease=Math.max(0,(t.disease||0)-dt*.6);if(!t.disease)t.sickAlert=false;return;}
 const cap=Math.max(4,capacity(t)||4),crowd=Math.min(1.5,t.pop/cap);
 let p=.05+crowd*.09;if(t.water<=10)p+=.12;if(t.food<=10)p+=.06;p+=(weather.winter||0)*.05;
 const sickNear=neighbors(t.x,t.y).map(root).filter(q=>q&&q!==t&&HOMES.includes(q.building)&&(q.disease||0)>50).length;p+=sickNear*.03;
 const cover=Math.min(1,(t.healthCover||0)/50)*.9;
 t.disease=Math.max(0,Math.min(100,(t.disease||0)+dt*(p*k*(1-cover)-cover*.15)));
 if(t.disease>=45&&!t.sickAlert){t.sickAlert=true;showToast(T('sick'),t,true);}
 if(t.disease<20)t.sickAlert=false;
 if(t.disease>=50)t.pop=Math.max(0,t.pop-dt*(.012+(t.disease-50)*.0016));
 if(t.pop<1&&t.disease>=90&&t.building==='house'){abandonHouse(t,'Dům vymřel na nemoc. Zůstala po něm zchátralá ruina.');}
}
const tutOn=()=>!!(state&&state.tutorial);
const tutLive=k=>!!(state&&state.tutorial&&state.tutorial.live&&state.tutorial.live[k]);
// V tutoriálu hoří a nemocní jen tehdy, když to zapne krok tutoriálu; náhodné jiskry nikdy.
function ignite(...a){if(tutOn()&&!tutLive('fire'))return;return igniteCore(...a);}
function fireSpark(...a){if(tutOn())return;return fireSparkCore(...a);}
function diseaseTick(t,...a){if(tutOn()&&!tutLive('sick')){t.disease=0;return;}return diseaseTickCore(t,...a);}
function igniteCore(t,source){
  if(['yard','palace'].includes(t.building)||MONUMENTS[t.building]||t.construction<100)return;
  const nearby=perimeter(t.x,t.y).map(root).find(q=>q?.burning&&q.fireId);
  t.burning=true;t.progress=0;t.fireId=source||nearby?.fireId||0;
  if(!t.fireId){t.fireId=++state.incident;showToast(T('fire'),t,true);}
}

const CROP_YIELD={rye:80,wheat:68,flax:60,hops:50,madder:40},CROP_UNIT={rye:'žita',wheat:'pšenice',flax:'lnu',hops:'chmele',madder:'mořeny'};
let fpCache=null;
function floodDist(t){
 if(!['fertile','bank','marsh'].includes(t.terrain))return 0;
 const net=waterNetwork();if(!fpCache||fpCache.net!==net)fpCache={net,m:new Map()};
 const key=t.x+','+t.y;let v=fpCache.m.get(key);
 if(v===undefined){v=0;for(let r=1;r<=2&&!v;r++)for(let dy=-r;dy<=r&&!v;dy++)for(let dx=-r;dx<=r;dx++){if(Math.abs(dx)+Math.abs(dy)!==r)continue;if(getTile(t.x+dx,t.y+dy)?.terrain==='water'){v=r;break;}}fpCache.m.set(key,v);}
 return v;
}
function foodReserve(){
 const all=state.grid.flat(),stock=Math.floor(all.reduce((n,t)=>n+(['granary','market','stall'].includes(t.building)&&!t.burning?(t.stock||0):0),0));
 const h=state.foodHist||[],use=h.length?h.reduce((a,b)=>a+b,0)/h.length:0;
 return {stock,use,months:use>0?stock/use:null};
}
function foodTip(){const r=foodReserve();return `Jídlo v sýpkách a na tržištích: ${r.stock}. ${r.months!==null?`Spotřeba je zhruba ${Math.round(r.use)} za měsíc, zásoby vystačí na ~${r.months.toFixed(1)} měs.`:'Spotřeba se zatím neměří.'} Žně jsou v srpnu.`;}
function monthsToHarvest(){return ((7-state.month)+12)%12||12;}

function defenseInfo(){
 let soldiers=0,towers=0,walls=0,gates=0;
 for(const t of state.grid.flat()){
  if(!t.building||t.owner||t.burning||t.construction<100)continue;
  if(t.building==='barracks'&&hasRoadAccess(t.x,t.y))soldiers+=t.soldiers||0;
  else if(t.building==='tower')towers++;
  else if(t.building==='wall')walls++;
  if(t.defGate)gates++;
 }
 const manned=Math.min(towers,Math.floor(soldiers/2)),wallPower=Math.min(36,walls*1.1)*(soldiers>=3?1:.4),castle=monDone('castle')?40:0;
 return {soldiers,towers,manned,walls,gates,castle,score:Math.round(soldiers*4+manned*9+wallPower+gates*2.5+castle)};
}
function militaryUpkeep(){
 for(const t of state.grid.flat()){
  if(t.building!=='barracks'||t.owner||t.construction<100||!(t.soldiers>0))continue;
  if(state.gold>=t.soldiers)state.gold-=t.soldiers;
  else{t.soldiers=Math.max(0,t.soldiers-1);showToast(T('desert'),t,true);}
 }
}
function raidCheck(){
 if(frontOpen()||editorMode)return;
 if(missionId!==null&&missionId<8)return;
 const pop=getEconomyStats().pop;if(pop<60)return;
 if(state.raidIn===undefined||state.raidIn===null)state.raidIn=12+Math.floor(Math.random()*6);
 if(--state.raidIn>0){if(state.raidIn===1)showToast(T('scouts'),null,true);return;}
 state.raidIn=9+Math.floor(Math.random()*6);resolveRaid(pop);
}
function resolveRaid(pop){
 const d=defenseInfo(),str=Math.round((16+pop*.26+Math.max(0,state.year-1270)*5)*(.75+Math.random()*.6)),ratio=d.score/Math.max(1,str);
 const all=state.grid.flat(),houses=all.filter(t=>t.building==='house'&&t.pop>=1&&!t.burning&&!t.owner),barracks=all.filter(t=>t.building==='barracks'&&t.soldiers>0);
 const lose=n=>{let lost=0;for(let i=0;i<n;i++){const b=barracks.filter(q=>q.soldiers>0);if(!b.length)break;b[Math.floor(Math.random()*b.length)].soldiers--;lost++;}return lost;};
 let verdict,rows=[];
 const granaries=all.filter(t=>t.building==='granary'&&!t.burning);
 const takeFood=f=>{let s=0;for(const g of granaries){const x=Math.floor((g.stock||0)*f);g.stock-=x;s+=x;}return s;};
 if(ratio>=1.15){verdict=['Nájezd odražen','ok'];const loot=Math.round(20+str*.8);state.gold+=loot;const c=lose(d.soldiers>=4?1:0);rows.push(uiKV('Kořist',loot+' zl.'));if(c)rows.push(uiKV('Padlí vojáci',c));}
 else if(ratio>=.7){verdict=['Nájezd zastaven se ztrátami','warn'];const g=Math.min(state.gold,Math.round(Math.max(15,state.gold*.1)));state.gold-=g;const f=takeFood(.08),c=lose(1+Math.floor(Math.random()*2));let burnt=0;if(houses.length&&Math.random()<.5){ignite(houses[Math.floor(Math.random()*houses.length)]);burnt=1;}rows.push(uiKV('Ztracené zlato',g+' zl.'),uiKV('Ztracené jídlo',f));if(c)rows.push(uiKV('Padlí vojáci',c));if(burnt)rows.push(uiKV('Zapálené domy',burnt));}
 else{verdict=['Město bylo vydrancováno','bad'];const g=Math.min(state.gold,Math.round(state.gold*.25));state.gold-=g;const f=takeFood(.2),c=lose(2+Math.floor(Math.random()*2));let burnt=0;for(let i=0;i<Math.min(3,houses.length);i++){const h=houses[Math.floor(Math.random()*houses.length)];if(!h.burning){ignite(h);burnt++;}}for(const h of houses)h.pop=Math.max(0,h.pop-h.pop*.12);rows.push(uiKV('Ztracené zlato',g+' zl.'),uiKV('Ztracené jídlo',f),uiKV('Zapálené domy',burnt));if(c)rows.push(uiKV('Padlí vojáci',c));}
 showToast(`Nájezd: ${verdict[0].toLowerCase()}.`,null,verdict[1]!=='ok');
 gameMenu('Nájezd lupičů',' ',[['Rozumím',()=>{}]]);
 const p=document.getElementById('game-dialog-body').firstChild;
 if(p)p.innerHTML=`<div class="chips" style="margin-bottom:6px">${uiChip(verdict[0],verdict[1])}</div>`+uiKV('Síla nájezdníků',str)+uiKV('Naše obrana',`${d.score} (vojáci ${d.soldiers}, věže ${d.manned}/${d.towers}, hradby ${d.walls}, brány ${d.gates})`)+rows.join('')+`<p class="note">${ratio>=1.15?'Obrana zvítězila. Hradby a věže pomáhají, jen když je obsazují vojáci.':'Postav kasárna, zbrojíře a věže u hradeb. Každý voják stojí měsíční žold.'}</p>`;
}

