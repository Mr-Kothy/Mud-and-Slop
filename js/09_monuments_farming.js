const bcount=id=>state.grid.flat().filter(t=>t.building===id&&!t.owner&&!(t.construction<100)&&!t.burning).length;
const popNow=()=>getEconomyStats().pop;
const monDone=id=>state.grid.flat().some(t=>t.building===id&&!t.owner&&(t.mphase||0)>=MONUMENTS[id].phases.length);
const MONUMENTS={
 castle:{name:'Velký hrad',dims:[3,3],effect:'Obrana města +40, v okruhu 10 polí klesá zločin, pevnost přidává prestiž.',
  phases:[
   {name:'Základy a příkop',months:2.5,cost:{stone:70,timber:30,gold:90},reqs:[['Kasárna ve městě',()=>bcount('barracks')>=1]]},
   {name:'Hradby',months:3,cost:{stone:110,timber:40,gold:120},reqs:[['Alespoň 4 vojáci',()=>defenseInfo().soldiers>=4]]},
   {name:'Věže a palác',months:3,cost:{stone:100,timber:70,gold:150,tools:16},reqs:[['Alespoň 120 obyvatel',()=>popNow()>=120],['Zbrojíř ve městě',()=>bcount('armory')>=1]]},
   {name:'Dokončení',months:2.5,cost:{stone:50,timber:50,gold:180,furniture:12},reqs:[['Alespoň 8 vojáků',()=>defenseInfo().soldiers>=8],['Zásoby jídla alespoň 150',()=>foodReserve().stock>=150]]}]},
 cathedral:{name:'Katedrála',dims:[4,3],effect:'Víra v okruhu 12 polí zůstává vysoká, poutníci přinášejí 40 zl. měsíčně a okolí je krásnější.',
  phases:[
   {name:'Základy',months:2.5,cost:{stone:80,timber:30,gold:100},reqs:[['Kostel ve městě',()=>bcount('church')>=1]]},
   {name:'Hlavní a boční lodě',months:3,cost:{stone:130,timber:50,gold:140},reqs:[['Alespoň 150 obyvatel',()=>popNow()>=150],['Skriptorium ve městě',()=>bcount('scriptorium')>=1]]},
   {name:'Věže a klenba',months:3,cost:{stone:130,timber:80,gold:170,tools:20},reqs:[['Kaple nebo druhý kostel',()=>bcount('chapel')+bcount('church')>=2],['Duchovní péče alespoň 60 %',()=>campaignStandardsNow().faith>=60]]},
   {name:'Výzdoba',months:3,cost:{gold:220,furniture:12,dyed:16,jewel:12},reqs:[['Zlatník ve městě',()=>bcount('goldsmith')>=1],['Alespoň 220 obyvatel',()=>popNow()>=220]]}]},
 royalpalace:{name:'Královský palác',dims:[4,4],effect:'Král platí 60 zl. měsíčně, okolí v okruhu 6 polí je velmi příjemné a město získává věhlas.',
  phases:[
   {name:'Základy',months:3,cost:{stone:110,timber:50,gold:140},reqs:[['Hotový Velký hrad',()=>monDone('castle')]]},
   {name:'Zdi a křídla',months:3,cost:{stone:160,timber:90,gold:180},reqs:[['Alespoň 260 obyvatel',()=>popNow()>=260],['Špitál ve městě',()=>bcount('infirmary')>=1]]},
   {name:'Věže a sály',months:3.5,cost:{stone:120,timber:110,gold:240,furniture:20,tools:16},reqs:[['Hotová Katedrála',()=>monDone('cathedral')],['Rychta ve městě',()=>bcount('court')>=1]]},
   {name:'Výzdoba a nábytek',months:3,cost:{gold:320,jewel:20,dyed:24,pottery:16,linen:16},reqs:[['Alespoň 4 šlechtici ve městě',()=>campaignStandardsNow().nobles>=4]]}]}
};
const MISSION_MONUMENTS={10:['castle'],11:['cathedral','royalpalace']};
const RES_NAMES={gold:'zlato',timber:'dřevo',stone:'kámen',furniture:'nábytek',tools:'nářadí',dyed:'barvené sukno',jewel:'šperky',pottery:'keramika',linen:'plátno'};
function stockOf(k){
 if(k==='gold')return state.gold;
 if(k==='timber')return materials()[0];if(k==='stone')return materials()[1];
 return state.grid.flat().reduce((n,t)=>n+(['market','stall'].includes(t.building)&&!t.burning?(t[k]||0):0),0);
}
function takeStock(k,amt){
 if(k==='gold'){state.gold=Math.max(0,state.gold-amt);return;}
 if(k==='timber'||k==='stone'){for(const y of yards()){const take=Math.min(amt,y[k]||0);y[k]=(y[k]||0)-take;amt-=take;if(amt<=0)break;}return;}
 for(const t of state.grid.flat()){if(!['market','stall'].includes(t.building)||t.burning)continue;const take=Math.min(amt,t[k]||0);t[k]=(t[k]||0)-take;amt-=take;if(amt<=0)break;}
}
function monF(t){const M=MONUMENTS[t.building];if(!M)return 1;const n=M.phases.length,ph=t.mphase||0;return ph>=n?1:Math.min(.999,(ph+(t.mprog||0)/100)/n);}
const lift=(f,a,b)=>Math.max(0,Math.min(1,(f-a)/(b-a)));
function monumentStep(t,dt,eff){
 const M=MONUMENTS[t.building],n=M.phases.length;if((t.mphase||0)>=n)return;
 const ph=M.phases[t.mphase||0];
 const reqs=ph.reqs.filter(([,fn])=>!fn());
 if(reqs.length){t.mstall='reqs';return;}
 const rate=eff*(guildRef()?1.4:1),frac=Math.min(1-(t.mprog||0)/100,dt*rate/(ph.months*MONTH_TIME));
 if(frac<=0){t.mstall='crew';return;}
 const lack=Object.entries(ph.cost).filter(([k,a])=>stockOf(k)<a*frac);
 if(lack.length){t.mstall='mats';return;}
 for(const [k,a] of Object.entries(ph.cost))takeStock(k,a*frac);
 t.mstall=null;t.mprog=(t.mprog||0)+frac*100;
 if(t.mprog>=99.99){
  t.mprog=0;t.mphase=(t.mphase||0)+1;
  if(t.mphase>=n){beautyGrid=null;const dn=/á$/.test(M.name)?'dokončena':'dokončen';showToast(`${M.name}: stavba ${dn==='dokončena'?'je':'je'} ${dn}.`,t);gameMenu(`${M.name} ${dn}`,' ',[['Rozumím',()=>{}]]);const p=document.getElementById('game-dialog-body').firstChild;if(p)p.innerHTML=`<p class="ui-text"><strong>Stavba je u konce.</strong> ${M.effect}</p>`;}
  else showToast(`${M.name}: dokončena fáze „${ph.name}“.`,t);
 }
}
function monumentEffects(t,dt,eff){
 const M=MONUMENTS[t.building];if((t.mphase||0)<M.phases.length||eff<.3)return;
 t.mtick=(t.mtick||0)-dt;if(t.mtick>0)return;t.mtick=2.4;
 const r=t.building==='castle'?10:t.building==='cathedral'?12:6;
 for(const h of state.grid.flat()){
  if(!HOMES.includes(h.building)||h.owner||Math.abs(h.x-t.x)+Math.abs(h.y-t.y)>r+3)continue;
  if(t.building==='castle')h.crime=Math.max(0,(h.crime||0)-4);
  else if(t.building==='cathedral')h.faith=Math.max(h.faith||0,75);
 }
}
function monumentMonthly(){
 for(const t of state.grid.flat()){
  if(!t.building||!MONUMENTS[t.building]||t.owner||(t.mphase||0)<MONUMENTS[t.building].phases.length||t.burning)continue;
  if(!hasRoadAccess(t.x,t.y))continue;
  if(t.building==='cathedral')state.gold+=40;else if(t.building==='royalpalace')state.gold+=60;
 }
}
function monumentInfo(t){
 const M=MONUMENTS[t.building],n=M.phases.length,done=(t.mphase||0)>=n;
 if(done)return `<p class="ui-text"><strong>Dokončeno.</strong> ${M.effect}</p>`;
 const ph=M.phases[t.mphase||0],left=1-(t.mprog||0)/100;
 let out=uiMeter('Celková stavba',monF(t)*100,'ok')+uiMeter(`Fáze ${(t.mphase||0)+1}/${n}: ${ph.name}`,t.mprog||0,'ok');
 out+=uiSec('mon-req','Podmínky fáze',ph.reqs.map(([l,fn])=>uiNeed(fn(),l)).join(''),true,ph.reqs.filter(([,fn])=>!fn()).length?'chybí':'✓');
 out+=uiSec('mon-mat','Materiál na zbytek fáze',Object.entries(ph.cost).map(([k,a])=>{const need=Math.ceil(a*left),have=Math.floor(stockOf(k));return uiNeed(have>=need,`${RES_NAMES[k]||k}: ${have} / ${need}`);}).join(''),true,t.mstall==='mats'?'chybí':'');
 out+=`<p class="note">${t.mstall==='reqs'?'Stavba stojí: chybí podmínky fáze.':t.mstall==='mats'?'Stavba stojí: chybí materiál.':t.mstall==='crew'?'Stavba stojí: chybí dělníci.':'Stavba pokračuje.'} Po dokončení: ${M.effect}</p>`;
 return out;
}
function farmingMonth(m){
 if(frontOpen()||editorMode)return;
 const f=state.farm||={flood:1,floodName:'Normální',quality:1,notes:[]};
 if(m===2){
  const r=Math.random(),[name,lvl,txt]=r<.15?['Nízká',.65,'Nivy dostanou málo nánosů, sklizeň na nich bude slabší.']:r<.75?['Normální',1,'Nivy dostanou obvyklý nános.']:r<.95?['Vysoká',1.25,'Nánosy zúrodní nivy a sklizeň na nich bude bohatší.']:['Velká povodeň',.35,'Voda zničila většinu osevů na nivách.'];
  f.floodName=name;f.flood=lvl;f.quality=1;f.notes=[];state.harvestDone=false;
  showToast(`Jarní povodeň: ${name}. ${txt}`,null,lvl<.8);
 }
 if(m===3&&Math.random()<.12){f.quality*=.85;f.notes.push('pozdní mráz');showToast(T('frost'),null,true);}
 if(m===5){const r=Math.random();if(r<.12){f.quality*=.8;f.notes.push('letní sucho');showToast(T('drought'),null,true);}else if(r>.85){f.quality*=1.12;f.notes.push('příznivé počasí');showToast(T('goodsummer'));}}
 if([8,10,0,2,4,6].includes(m)){const r=foodReserve();if(r.months!==null&&r.months<2.5&&r.stock>=0){showToast(`Zásoby jídla vystačí jen na ~${r.months.toFixed(1)} měs. Do žní zbývá ${monthsToHarvest()} měs.`,null,true);}}
}
function doHarvest(...a){
 harvestCore(...a);
 try{const p=document.getElementById('game-dialog-body')?.firstChild;if(p)p.innerHTML=p.innerHTML.replace('Úroda se z hospodářství odváží postupně do mlýna.','Obilí se z hospodářství odváží postupně do sýpky jako jídlo, část do mlýna na chléb.');}catch(e){}
}
function harvestCore(econ,workFields){
 const f=state.farm||={flood:1,floodName:'Normální',quality:1,notes:[]};
 const farms=state.grid.flat().filter(t=>t.building==='farm'&&!t.owner&&!(t.construction<100)&&!t.burning);
 const tot={rye:0,wheat:0,flax:0,hops:0,madder:0},expect={rye:0,wheat:0,flax:0,hops:0,madder:0};let fields=0,flooded=0;
 for(const fm of farms){
  fm.store||={rye:0,wheat:0,flax:0,hops:0,madder:0};
  const eff=Math.min(1,.4+.6*Math.min(1,staffOf(fm,econ)));
  for(const q of farmFields(fm)){
   const crop=q.crop||'rye',base=(CROP_YIELD[crop]||60)*(terrainRules[q.terrain]?.[3]||1);
   const fd=floodDist(q),fl=fd?f.flood:1,worked=workFields.has(q)?1:.35;
   const y=Math.round(base*fl*f.quality*eff*worked*(.92+Math.random()*.16));
   fm.store[crop]=Math.min(1500,(fm.store[crop]||0)+y);tot[crop]+=y;expect[crop]+=base;fields++;if(fd)flooded++;if(q.nextCrop){q.crop=q.nextCrop;q.nextCrop=null;}
  }
 }
 state.harvestDone=true;
 const grain=tot.rye+tot.wheat,exp=Object.values(expect).reduce((a,b)=>a+b,0),got=Object.values(tot).reduce((a,b)=>a+b,0),ratio=exp?got/exp:0;
 const verdict=!fields?['Bez sklizně','warn']:ratio>=1.2?['Bohatá úroda','ok']:ratio>=.95?['Dobrá úroda','ok']:ratio>=.7?['Průměrná úroda','warn']:['Neúroda','bad'];
 const r=foodReserve(),need=r.use*12,after=r.stock+grain;
 const rows=[];
 if(!fields)rows.push('<p class="ui-text">Letos se nesklízelo: nemáš žádné obdělávané pole. Postav hospodářství, přikresli pole a vyber plodinu.</p>');
 else{
  rows.push(uiKV('Hospodářství / pole',`${farms.length} / ${fields}`));
  rows.push(uiKV('Obilí (žito, pšenice)',`${grain} dávek ≈ ${grain} jídla`));
  for(const c of ['flax','hops','madder'])if(tot[c])rows.push(uiKV({flax:'Len',hops:'Chmel',madder:'Mořena'}[c],`${tot[c]} dávek`));
  rows.push(uiKV('Jarní povodeň',f.floodName+(flooded?` (nivní pole: ${flooded})`:'')));
  if(f.notes.length)rows.push(uiKV('Počasí v roce',f.notes.join(', ')));
  rows.push(uiKV('Zásoby jídla nyní',`${r.stock}`));
  if(r.use>0)rows.push(uiKV('Spotřeba / měsíc',`~${Math.round(r.use)}`));
  rows.push('<p class="note">Úroda se z hospodářství odváží postupně do mlýna. Jídlo musí vystačit do příštích žní za 12 měsíců.'+(r.use>0?(grain>=need?' Sklizeň pokryje roční spotřebu.':` Roční spotřeba je zhruba ${Math.round(need)}, sklizeň ji nepokryje.`):'')+'</p>');
 }
 showToast(`Žně: ${verdict[0].toLowerCase()}, sklizeno ${grain} dávek obilí.`,null,verdict[1]==='bad');
 gameMenu(`Žně · rok ${state.year}`,' ',[['Rozumím',()=>{}]]);
 const p=document.getElementById('game-dialog-body').firstChild;if(p)p.innerHTML=`<div class="chips" style="margin-bottom:6px">${uiChip(verdict[0],verdict[1])}</div>`+rows.join('');
}
function foodIndex(){
 const hs=state.grid.flat().filter(t=>t.building==='house'&&t.pop>=1&&!t.burning);
 const tot=hs.reduce((a,t)=>a+t.pop,0);if(!tot)return 100;
 return 100*hs.reduce((a,t)=>a+(t.food>20?t.pop:0),0)/tot;
}
function fieldColors(t){
 const m=state.month+state.dayTick/MONTH_TIME,c=t.crop;
 if(m>=11.5||m<2)return ['#b8b8a6','#807c67'];
 if(m<3)return ['#7a5f3d','#5e4630'];
 if(m<4)return ['#9db25a','#7c9448'];
 const green={rye:['#7aa04a','#5a8038'],wheat:['#85a84e','#628a3a'],hops:['#78914a','#525f38'],flax:['#7fa6b8','#5f8a9c'],madder:['#7a8a4a','#566a30']}[c]||['#7aa04a','#5a8038'];
 if(m<6.2)return green;
 const ripe=c==='madder'?['#b05a6a','#7f3446']:c==='hops'?['#79804b','#525f38']:c==='wheat'?['#d1af60','#a78943']:['#af9858','#827246'];
 if(m<7.45){const f=(m-6.2)/1.25;return [mixColor(green[0],ripe[0],f),mixColor(green[1],ripe[1],f)];}
 if(m<9)return ['#b8a468','#8e7e4c'];
 return ['#6d5535','#4f3d28'];
}
