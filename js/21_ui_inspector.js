function updateUI() {
  const econ = getEconomyStats();
  drawMini();refreshAvailability();
  document.getElementById("mission-goals").hidden=missionId===null||editorMode;refreshObjectives();
  if(calendarOpen&&performance.now()-calendarTimer>450){calendarTimer=performance.now();calendarPanel();}
  document.getElementById('ui-gold').textContent = Math.floor(state.gold);
  const [wood,stone]=materials();document.getElementById('ui-timber').textContent=wood;document.getElementById('ui-stone').textContent=stone;
  const before=state.peakPop||0;state.peakPop=Math.max(before,econ.pop);
  if(performance.now()-lastPrizeCheck>750&&!(frontOpen()&&demoMode)){lastPrizeCheck=performance.now();awardMilestones();}
  if(milestoneOpen&&lastMilestone!==econ.pop){lastMilestone=econ.pop;milestonesPanel();}
  document.getElementById('ui-pop').textContent = econ.pop;
  document.getElementById('ui-workers').textContent = `${econ.availableWorkers} / ${econ.workersNeeded}`;
  document.getElementById('ui-workers-box').classList.toggle('warn', econ.availableWorkers < econ.workersNeeded);
  document.getElementById('ui-grain').textContent = econ.totalGrain;
  document.getElementById('year-marker').style.left=yearPosition()+'%';
  document.getElementById('ui-date').textContent = `${MONTHS[state.month]} ${state.year} · ${season().name}`;
  if (focusedWalker) updateWalkerDetail();
  else if (state.selected && !document.getElementById('inspector').matches(':hover')) updateInspector();
}


const uiOpen={};
function uiSec(id,title,body,def=true,count=null,sub=false){const open=uiOpen[id]===undefined?def:uiOpen[id];return `<details class="ui-sec${sub?' sub':''}" data-sec="${id}"${open?' open':''}><summary><span>${title}</span>${count!==null?`<em class="cnt">${count}</em>`:''}</summary><div class="ui-body">${body}</div></details>`;}
const uiKV=(l,v)=>`<div class="kv"><span>${l}</span><b>${v}</b></div>`;
const uiChip=(txt,kind='info')=>`<span class="chip ${kind}">${txt}</span>`;
const uiNeed=(ok,label)=>`<div class="need ${ok?'ok':'bad'}"><i>${ok?'✓':'✗'}</i><span>${label}</span></div>`;
function uiMeter(label,val,kind,text){val=Math.max(0,Math.min(100,Math.round(val)));return `<div class="meter ${kind}"><div class="mlab"><span>${label}</span><b>${text!==undefined?text:val+' %'}</b></div><div class="mbar"><i style="width:${val}%"></i></div></div>`;}
function uiHead(iconKey,title,chips=''){return `<div class="ui-head"><span class="ui-ico">${icon(symbols[iconKey]||symbols.inspect)}</span><div><h4>${title}</h4><div class="chips">${chips}</div></div></div>`;}
function buildingMeters(t){
 const pos=v=>v>=60?'ok':v>=25?'warn':'bad',m=[];
 const add=(label,val,cap,kind='fill')=>{const p=cap?100*val/cap:0;m.push(uiMeter(label,p,kind==='fill'?(p>=85?'warn':'ok'):pos(p),`${Math.floor(val)} / ${cap}`));};
 const b=t.building;
 if(t.construction<100){m.push(uiMeter('Stavba',t.construction,'ok'));return m.join('');}
 {const pl={farm:['field','Pole',24],sheepfold:['pasture','Pastviny',7],pigpen:['pigyard','Prasečí výběhy',7],apiary:['hives','Úly',8]}[b];if(pl){const n=plotCount(t,pl[0]);m.push(uiMeter(pl[1],Math.min(100,100*n/pl[2]),n?'ok':'bad',n+(b==='farm'?'':' / '+pl[2])));}}
 if(['church','chapel','school','scriptorium'].includes(b))m.push(uiMeter('Svíčky',Math.min(100,100*(t.candles||0)/20),(t.candles||0)>=1?'ok':'warn',String(Math.floor(t.candles||0))));
 if(b==='granary')add('Zásoba jídla',t.stock||0,GRANARY_LIMIT,'stock');
 else if(b==='yard'){add('Dřevo',t.timber||0,YARD_LIMIT);add('Kámen',t.stone||0,YARD_LIMIT);add('Obilí',t.grain||0,80);add('Chmel',t.hops||0,80);}
 else if(b==='market'||b==='stall'){add('Chléb a jídlo',t.stock||0,b==='stall'?30:90,'stock');}
 else if(b==='farm'){const st=t.store||{},g=(st.rye||0)+(st.wheat||0),cap=Math.max(100,farmFields(t).length*90);add('Sklad obilí',g,cap,'stock');}
 else if(b==='mill')add('Obilí k mletí',t.stock||0,120);
 else if(b==='bakery')add('Mouka',t.stock||0,100);
 else if(b==='smoke'){add('Maso k uzení',t.stock||0,80);add('Ryby k solení',t.rawFish||0,80);}
 else if(['sheepfold','dairy','pigpen'].includes(b)){add('Krmivo',t.stock||0,80,'stock');add('Hotové zboží',t.out||0,40);}
 else if(b==='dyer'){add('Sukno',t.cloth||0,80);add('Mořena',t.dye||0,80);add('Obarvené',t.out||0,40);}
 else if(b==='brewery'){add('Chmel',t.stock||0,80,'stock');add('Obilí',t.grain||0,80);add('Pivo',t.beer||0,60);}
 else if(b==='tavern')add('Pivo',t.stock||0,80,'stock');
 else if(['carpenter','smithy'].includes(b)){add(b==='carpenter'?'Trámy':'Kámen',t.stock||0,80,'stock');add('Hotové zboží',t.out||0,40);}
 else if(['potter','weaver'].includes(b)){add(b==='potter'?'Jíl':'Len',t.stock||0,80,'stock');}
 else if(b==='goldsmith')add('Hotové šperky',t.out||0,40);
 else if(b==='chandler'){add('Vosk',t.wax||0,60,'stock');add('Hotové svíčky',t.out||0,40);}
 else if(b==='barracks'){add('Vojáci',t.soldiers||0,20,'stock');add('Zbraně ve skladu',t.weapons||0,80,'stock');}
 else if(b==='armory')add('Hotové zbraně',t.out||0,40);
 const def=TOOLS.find(d=>d.id===b);
 if(def?.workers&&t.staff!==undefined)m.push(uiMeter('Docházka pracovníků',t.staff*100,pos(t.staff*100)));
 return m.join('');
}
function inspectorChips(t){
 const c=[];const done=!(t.construction<100);
 if(MONUMENTS[t.building]){const n=MONUMENTS[t.building].phases.length;c.push((t.mphase||0)>=n?uiChip('Dokončeno','ok'):uiChip(`Fáze ${(t.mphase||0)+1}/${n}`,t.mstall?'warn':'info'));}
 if(!done)c.push(uiChip('Staví se '+Math.floor(t.construction)+' %','warn'));
 if(t.burning)c.push(uiChip('Hoří','bad'));
 if(t.building==='house'&&done){c.push(uiChip(HOUSE_LEVELS[t.level].name,'info'));c.push(uiChip('Úroveň '+(t.level+1)+'/9','mute'));c.push(uiChip(t.pop>=1?'Obydlený':'Prázdný',t.pop>=1?'ok':'mute'));if((t.disease||0)>=30)c.push(uiChip('Nemocný','bad'));if((t.crime||0)>=75)c.push(uiChip('Vysoký zločin','bad'));if((t.neglect||0)>=MONTH_TIME)c.push(uiChip('Chátrá','warn'));}
 if(isManor(t.building)&&done)c.push(uiChip(t.pop>=1?'Obydlený':'Prázdný',t.pop>=1?'ok':'mute'));
 if(ROAD_NEEDERS.has(t.building)&&!hasRoadAccess(t.x,t.y))c.push(uiChip(needsRoadToWork(t)?'Bez cesty · nefunguje':'Bez cesty','bad'));
 const def=TOOLS.find(d=>d.id===t.building);
 if(def?.workers&&t.staff!==undefined&&done)c.push(uiChip('Docházka '+Math.round(t.staff*100)+' %',t.staff>=.7?'ok':t.staff>=.4?'warn':'bad'));
 if(!t.burning&&(t.fireRisk||0)>=60)c.push(uiChip('Riziko požáru','warn'));
 return c.join('');
}
const SERVICE_DEFS=[['healthCover','Zdravotní péče',0],['educationCover','Vzdělání',10],['tavernCover','Hospoda',10],['bathCover','Lázně',10],['scriptCover','Písař',10],['fruitCover','Ovoce',10],['toolsCover','Nářadí',10],['furnitureCover','Nábytek',10],['potteryCover','Keramika',10],['linenCover','Plátno',10],['cheeseCover','Sýr',10],['dyedCover','Barvené sukno',10],['jewelCover','Šperky',10],['watchCover','Ponocný',0]];
function houseInspector(t){
 const lv=HOUSE_LEVELS[t.level],cap=capacity(t),mult=t.estate?t.estate*t.estate:1,road=hasRoadAccess(t.x,t.y);
 const pos=v=>v>=60?'ok':v>=25?'warn':'bad',neg=v=>v<25?'ok':v<60?'warn':'bad',looks=appeal(t);
 let out=uiSec('h-pop','Obyvatelé a daň',uiKV('Obyvatelé',`${Math.floor(t.pop)} / ${cap}`)+uiKV('Daň',`+${lv.tax*mult} zl. / měsíc`)+uiKV('Nevybraná daň',`${t.taxDue||0} zl.`)+uiKV('Atraktivita',(looks>0?'+':'')+looks)+(t.estate?uiKV('Velikost',`${t.estate} × ${t.estate}`):''),true);
 let dev='';
 if(t.level>=8)dev+='<div class="need ok"><i>✓</i><span>Nejvyšší stupeň bydlení</span></div>';
 else{
  const stage=stages[t.level]||[],items=stage.map(([l,ok])=>[l,ok(t)]),missList=items.filter(([,ok])=>!ok).map(([l])=>l),miss=missList.length;
  const pct=miss?0:Math.min(100,Math.floor(Math.max(0,t.development||0)/(MONTH_TIME*(t.level<2?3:t.level<5?6:9))*100));
  dev+=`<div class="note" style="margin:0 0 4px">Další stupeň: <b>${HOUSE_LEVELS[t.level+1].name}</b></div>`+uiMeter(miss?'Chybí: '+missList.join(', '):'Rozvoj',pct,miss?'warn':'ok',miss?'':undefined)+items.map(([l,ok])=>uiNeed(ok,l)).join('');
 }
 const lower=[];for(let i=0;i<t.level;i++)for(const [l,ok] of stages[i]||[])lower.push([l,ok(t)]);
 if(lower.length){const lost=lower.filter(([,ok])=>!ok).length;dev+=uiSec('h-low','Splněné nižší stupně',lower.map(([l,ok])=>uiNeed(ok,l)).join(''),lost>0,lost?lost+' chybí':lower.length+' ✓',true);}
 out+=uiSec('h-dev','Rozvoj domu',dev,true);
 out+=uiSec('h-sup','Zásobování',uiMeter('Voda',t.water,pos(t.water))+uiMeter('Jídlo',t.food,pos(t.food))+uiMeter('Víra',t.faith,pos(t.faith)),true);
 let risk=uiMeter('Riziko požáru',t.fireRisk||0,neg(t.fireRisk||0))+uiMeter('Zločin',t.crime||0,neg(t.crime||0))+uiMeter('Nemocnost',t.disease||0,neg(t.disease||0));
 if((t.crime||0)>=75)risk+='<div class="note">Vysoký zločin snižuje výběr daní.</div>';
 if((t.disease||0)>=30&&!(t.healthCover>0))risk+='<div class="note">Chybí felčar nebo špitál v okolí.</div>';
 if((t.neglect||0)>=MONTH_TIME)risk+=`<div class="note"><b>Dům chátrá</b>: chybí ${houseLack(t)||'to nejnutnější'}. Když to nenapravíš, obyvatelé odejdou.</div>`;
 out+=uiSec('h-risk','Rizika',risk,true);
 const have=SERVICE_DEFS.filter(([key,,thr])=>(t[key]||0)>thr),miss=SERVICE_DEFS.filter(([key,,thr])=>!((t[key]||0)>thr));
 out+=uiSec('h-svc','Služby a zboží',(have.length?`<div class="svc">${have.map(([,n])=>uiChip(n,'ok')).join('')}</div>`:'<div class="note" style="margin:0">Zatím nic nedorazilo.</div>')+(miss.length?uiSec('h-svc-miss','Nepokryté',`<div class="svc">${miss.map(([,n])=>uiChip(n,'mute')).join('')}</div>`,false,miss.length,true):''),true,have.length+' / '+SERVICE_DEFS.length);
 if(t.app!==undefined)out+=uiSec('h-env','Okolí',`<p class="ui-text" style="margin:0">${t.app>=15?'Velmi příjemné — rychlejší rozvoj a víc obyvatel.':t.app>=5?'Příjemné — mírně rychlejší rozvoj.':t.app<=-12?'Odpudivé — lidé se vystěhovávají.':t.app<=-5?'Neutěšené — rozvoj je pomalejší a nikdo se sem nechce stěhovat.':'Obyčejné.'}</p>`,false);
 return out;
}
document.getElementById('inspector').addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.sec)uiOpen[d.dataset.sec]=d.open;},true);
const inspectorHooks=[]; // doplňky v panelu podrobností
function updateInspector(){
 renderInspector.apply(this,arguments);
 for(const hook of inspectorHooks)hook();
}
function renderInspector() {
  const box = document.getElementById('inspector');
  if (!state.selected) return;
  const t = root(getTile(state.selected.x, state.selected.y));
  if (!t) return;

  const herd=(state.herds||[]).filter(a=>Math.round(a.x)===t.x&&Math.round(a.y)===t.y);const animal=animalDetail||herd[0];const fauna=animal?`<div class="progress-card"><strong>${animal.kind==='deer'?'Jelení zvěř':'Divočák'}</strong><br>${animal.fright?'Vyplašená zvěř se vzdaluje.':loreVariant(animal.kind==='deer'?'deer':'boar',null,Math.floor(animal.x*7+animal.y*3))}<br>Lesní zvěř je zdrojem úlovků pro loveckou chatu.</div>`:'';
  const terrainNames = { grass: 'Louka', fertile: 'Úrodná půda (2× statek)', water: 'Řeka', forest:'Les', rock:'Skála',bank:'Písčitý břeh',heath:'Vřesoviště',scree:'Suťoviště',marsh:'Mokrá louka' };
  if (!t.building) {
    const salv=t.salvage?`<p class="ui-text">${salvageTypes[t.salvage][0]} — odklidíš zdarma nástrojem Bourání.</p>`:t.ruin==='abandoned'?`<p class="ui-flavour">${loreVariant('ruin_a',null,t.x*7+t.y)} Před novou stavbou ho odstraň bouráním.</p>`:t.ruin?`<p class="ui-flavour">${loreVariant('ruin_b',null,t.x*7+t.y)} Před novou stavbou je odstraň bouráním.</p>`:`<p class="ui-flavour">${loreVariant('t_'+t.terrain,null,t.x*31+t.y*17)}</p>`;
    box.innerHTML = uiHead('inspect',terrainNames[t.terrain],uiChip('['+t.x+', '+t.y+']','mute')+(t.slope?uiChip('Svah','info'):'')+(t.ruin?uiChip(t.ruin==='abandoned'?'Opuštěná ruina':'Ohořelá ruina','warn'):'')+(t.salvage?uiChip('K odklizení','info'):''))+uiSec('terr','Místo',uiKV('Výšková vrstva',t.elevation)+uiKV('Atraktivita',(appeal(t)>0?'+':'')+appeal(t))+(terrainRules[t.terrain]?.[1]?`<p class="note">${terrainRules[t.terrain][1]}</p>`:'')+salv,true)+fauna;
    return;
  }

  const def = TOOLS.find(d => d.id === t.building);
  let title = t.building==='palace'?'Palác · městská pokladna':def ? def.name : t.building;
  if(t.defGate)title='Městská brána';else if(t.bridge)title='Dřevěný most';
  if(t.building==='house'&&!(t.construction<100))title=t.pop>=1?'Dům rodiny '+houseFamily(t).plural:'Prázdný dům';
  let html = (t.gate?'Zemská cesta · vstup osadníků<br>':'')+''; 

  if(t.construction<100){html+=siteInfo(t);}
  else if(t.building==='wall'){const d=defenseInfo();html+=`Vymezuje prostor a zabírá parcelu. Přes existující cestu vzniká průjezdná brána.<br>Hradby přidávají obraně města nejvýš +36 (zatím ${d.walls} dílců) a plně působí, když ve městě slouží aspoň 3 vojáci.`;}
  else if(MONUMENTS[t.building]){html+=monumentInfo(t);}
  else if(t.building==='barracks'){const d=defenseInfo();html+=uiKV('Vojáci',`${t.soldiers||0} / 20`)+uiKV('Měsíční žold',`${t.soldiers||0} zl.`)+uiKV('Obrana města',d.score)+`<p class="note">Výcvik jednoho vojáka stojí 10 zl. a jednu zbraň od zbrojíře. Dva vojáci obsadí jednu strážní věž. Nájezdy přicházejí od druhého roku.</p>`;}
  else if(t.building==='armory'){html+=uiKV('Hotové zbraně',t.out||0)+`<p class="note">Za dávku čtyř zbraní zaplatí město 8 zl. Zbraně vozí do kasáren.</p>`;}
  else if(t.building==='tower'){const d=defenseInfo();html+=uiKV('Obsazené věže',`${d.manned} / ${d.towers}`)+`<p class="note">Každá věž potřebuje dva vojáky z kasáren. Obsazená věž přidává obraně +9.</p>`;}
  else if(t.building==='garden'||t.building==='statue'){const [r,v]=beautySources[t.building];html+=`Atraktivita: až +${v}<br>Dosah: ${r} polí po mřížce. Účinek se vzdáleností slábne.`;}
  else if(t.building==='medic'){html+='Felčar obchází nejbližší ulice a léčí domy. Léčba snižuje nemocnost; bez ní se nemoc šíří a obyvatelé vymírají.';}
  else if(t.building==='goldsmith'){html+=`Hotové šperky: ${t.out||0}<br>Za každou dávku čtyř šperků zaplatí město 6 zl. Šperky míří na tržiště; chtějí je hlavně bohaté domy a Kupecké sídlo.`;}
  else if(t.building==='fisher'){html+='Loví u břehu a vozí ryby ke zpracování do udírny. V zimě loví pomaleji.';}
  else if(t.building==='fowler'){html+='Chytá ptáky sítěmi poblíž lesa a vozí je do uzenářství. V zimě jich je méně.';}
  else if(t.building==='hunt'){html+='Hledá zvěř v lesích poblíž chaty a dodává úlovek do připojeného uzenářství.';}
  else if(t.building==='smoke'){html+=`Zvěřina: ${Math.floor(t.stock)} / 80. Uzené maso vozí do sýpky.`;}
  else if(t.building==='taxoffice'){const roads=adjacentRoads(t.x,t.y);html+=roads.some(q=>findPathToBuilding(q,'palace'))?'Spojení s palácem: ano. Výběrčí obchází napojené ulice.':'Chybí cesta od berního úřadu do paláce.';}
  else if(['infirmary','school'].includes(t.building)){html+=`${TOOLS.find(q=>q.id===t.building).desc}`;}
  else if(isManor(t.building)){{const needs=nobleNeeds(t),miss=needs.filter(([l,ok])=>!ok&&l!=='Napojení na cestu').length;html+=uiKV('Šlechta',`${t.pop||0} / ${MANOR_CAP[t.building]}`)+uiKV('Daň',`až ${Math.floor(t.pop||0)*MANOR_TAX[t.building]} zl. / měsíc`)+uiKV('Nevybráno',`${t.taxDue||0} zl.`)+uiMeter('Nemocnost',t.disease||0,(t.disease||0)<25?'ok':(t.disease||0)<60?'warn':'bad')+uiSec('m-needs','Potřeby šlechty',needs.filter(([label])=>label!=='Napojení na cestu').map(([label,ok])=>uiNeed(ok,label)).join(''),true,miss?miss+' chybí':'vše ✓');}}
  else if(t.building==='wharf'){html+=wharfInfo(t);}
  else if(t.building==='palace'){html+=`Pokladna: ${Math.floor(state.gold)} zl.<br>Stálé sídlo správy. Nelze zbourat.`;}
  else if(t.building==='yard'){html+=`Dřevo: ${t.timber||0} / ${YARD_LIMIT}<br>Kámen: ${t.stone||0} / ${YARD_LIMIT}<br>Sklad je zatím nehořlavý.`; }
  else if(t.building==='wood'||t.building==='quarry'){html+=t.building==='quarry'?`Kámen vozí do dostupného skladu.<br>Atraktivita: až −29 v okruhu 5 polí.`:'Potřebuje silnici do skladu a les nejvýš tři kroky od budovy.';}
  else if (t.building === 'house') {
    title = t.pop>=1?(t.estate?'Velký statek rodiny ':'Dům rodiny ')+houseFamily(t).plural:(t.estate?'Velký statek '+t.estate+' × '+t.estate:HOUSE_LEVELS[t.level].name);
    html += houseInspector(t);
  } else if(t.building==='market'||t.building==='stall'){const sl=marketSlots(t);
    html+=`<div class="stall-list"><strong>Stánky</strong>${sl.map((g,i)=>`<button class="stall-btn" onclick="openStallMenu(${t.x},${t.y},${i},event)"><i style="background:${GOOD_COLORS[g]}"></i>Stánek ${i+1}: ${GOOD_NAMES[g]} ▾</button>`).join('')}</div>`;
    const have=GOODS_KEYS.filter(g=>(t[g]||0)>0).map(g=>`${GOOD_NAMES[g]}: ${t[g]}`);
    html+=`<div class="stock-list"><strong>Zásoby</strong>${(t.stock||0)>0?`<br>Chléb a jídlo: ${Math.floor(t.stock)}`:''}${have.length?'<br>'+have.join('<br>'):''}${!have.length&&!(t.stock>0)?'<br>Prázdno':''}</div>Riziko požáru: ${Math.round(t.fireRisk||0)}%`;}
  else if(t.building==='sheepfold'||t.building==='dairy'||t.building==='dyer'||t.building==='pigpen'){const l={sheepfold:'Krmivo',dairy:'Krmivo',pigpen:'Krmivo',dyer:'Sukno / mořena'}[t.building];html+=`${l}: ${t.building==='dyer'?`${t.cloth||0} / ${t.dye||0}`:Math.floor(t.stock||0)} · Hotovo: ${t.out||0}<br>${t.building==='pigpen'?`Krmivo vozí hospodářství. Vepřové jde do uzenářství.${nearResource(t.x,t.y,'forest')?' Les poblíž zvyšuje výtěžek (žír).':' Les do tří kroků by zvýšil výtěžek.'}`:t.building==='sheepfold'?'Krmivo vozí hospodářství. Vlna jde do tkalcovny.':t.building==='dairy'?'Krmivo vozí hospodářství. Sýr míří na tržiště.':'Sukno vozí tkalcovna, mořenu pole. Barvené sukno jde na tržiště.'}`;}
  else if(t.building==='well'){html+=`Voda: zásobuje domy v okruhu 4 polí, cesta není potřeba.<br>Vyžaduje dostatek pracovníků.`;}
  else if(t.building==='carpenter'||t.building==='smithy'){const c=t.building==='carpenter';html+=`${c?'Trámy':'Kámen'}: ${Math.floor(t.stock||0)}/80 · Hotovo: ${t.out||0}<br>${c?'Surovinu občas odvede dřevorubec (každý třetí vůz). Nábytek míří na tržiště.':'Surovinu občas odvede lom (každý třetí vůz). Nářadí míří na tržiště.'}`;}
  else if(t.building==='orchard'){html+='Ovoce vozí na tržiště. Tržiště ho roznáší domům, což je podmínka vyššího bydlení.';}
  else if(t.building==='bathhouse'||t.building==='scriptorium'){const b=t.building==='bathhouse';html+=`${t.served===false?'<strong>'+(b?'Chybí studna do 6 polí.':'Chybí kostel nebo kaple do 8 polí.')+'</strong><br>':''}${b?'Lazebníci podporují zdraví a vyšší bydlení.':'Písaři zvyšují vzdělání a duchovní péči a odemykají nejvyšší bydlení.'}`;}
  else if(t.building==='brewery'){html+=`Chmel: ${Math.floor(t.stock||0)}/80 · Pivo: ${t.beer||0}<br>Obilí: ${Math.floor(t.grain||0)}. Chmel i obilí přiváží sklad. Pivo míří do hospody.`;}
  else if(t.building==='tavern'){html+=`Pivo: ${Math.floor(t.stock||0)}/80<br>Obsluhuje domy podél cest, snižuje zločin a za každé natočené pivo odvádí zlato.`;}
  else if(t.building==='apiary'){html+=`Med střídavě vozí na tržiště, vosk ke svíčkaři. Úly stavíš na sousední políčka; včelín potřebuje volné louky do tří políček.`;}
  else if(t.building==='chandler'){html+='Z vosku od včelína lije svíce. Vozí je do kostelů, kaplí, škol a skriptorií; tam zesilují dosah jejich obyvatel.';}
  else if(t.building==='claypit'){html+='Jíl vozí přímo do napojené hrnčírny.';}
  else if(['potter','weaver'].includes(t.building)){html+=`Vstup: ${Math.floor(t.stock)}/80 (${t.building==='potter'?'jíl':'len'})<br>Odběratel: tržiště`; }
  else if(t.building==='mill'||t.building==='bakery'){html+=`Vstup: ${t.stock}/120 ${t.building==='mill'?'obilí':'mouky'}<br>Odběratel: ${t.building==='mill'?'pekárna':'sýpka'}`;
  } else if (t.building === 'granary') {
    html += `Zásoba hotového jídla: <strong>${Math.floor(t.stock)} / ${GRANARY_LIMIT}</strong><br>`;
    html += `Riziko požáru: ${Math.round(t.fireRisk)}%`;
  } else if (t.building === 'market') {
    html+=`Zdravotní péče: ${Math.floor(t.healthCover||0)} % · Vzdělání: ${Math.floor(t.educationCover||0)} %<br>Ovoce: ${(t.fruitCover||0)>10?'ano':'ne'} · Nářadí: ${(t.toolsCover||0)>10?'ano':'ne'} · Nábytek: ${(t.furnitureCover||0)>10?'ano':'ne'} · Lázně: ${(t.bathCover||0)>10?'ano':'ne'} · Písař: ${(t.scriptCover||0)>10?'ano':'ne'}<br>`;
html+=`Keramika: ${t.pottery||0}/80 · Plátno: ${t.linen||0}/80<br>Ovoce: ${t.fruit||0}/80 · Nábytek: ${t.furniture||0}/80 · Nářadí: ${t.tools||0}/80<br>`;
    html += `Zásoba jídla: <strong>${Math.floor(t.stock)}</strong><br>`;
    html += `Riziko požáru: ${Math.round(t.fireRisk)}%`;
  } else if (t.building === 'farm') {
    {const st=t.store||{},grain=Math.floor((st.rye||0)+(st.wheat||0));html+=`Žně: za ${monthsToHarvest()} měs. (srpen)<br>Sklad obilí: <strong>${grain}</strong>${st.flax?` · len ${Math.floor(st.flax)}`:''}${st.hops?` · chmel ${Math.floor(st.hops)}`:''}${st.madder?` · mořena ${Math.floor(st.madder)}`:''}<br>`;}
    {const fs=farmFields(t),by={};for(const q of fs)by[q.crop]=(by[q.crop]||0)+1;html+=`Pole: ${fs.length} (dosah 2 políčka, bez limitu)${fs.length?'<br>'+Object.entries(by).map(([c,n])=>`${cropNames[c]||c}: ${n}`).join('<br>'):'<br>Pole přikresli nástrojem Pole a vyber plodinu.'}`;}
  } else if(PLOTS[t.building]&&t.building!=='field'){const hh=t.farmRef?getTile(...t.farmRef):null;html+=`${t.building==='pasture'?'Ovce se tu pasou a dávají vlnu.':t.building==='pigyard'?'Prasata se tu válejí a tloustnou.':'Úly se včelami; med a vosk.'}<br>Patří k: ${hh?.building?TOOLS.find(d=>d.id===hh.building)?.name:'—'}`;
  } else if(t.building==='field'){html+=`Plodina: <button type="button" class="crop-pick" onclick="openFieldMenu(${t.x},${t.y},event)"><i style="background:${cropColors[t.crop]||'#b6a35a'}"></i>${cropNames[t.crop]||t.crop} ▾</button>${t.nextCrop&&t.nextCrop!==t.crop?`<br>Příští sklizeň zasadí: <strong>${cropNames[t.nextCrop]}</strong>`:''}<br>${t.terrain==='fertile'?'Úrodná půda':'Běžná půda'}`;
  } else if (t.building === 'road') {
    html += t.defGate?'Průjezdná městská brána.':t.bridge?'Dřevěný most přes řeku.':t.gate?'Rozcestník · zemská cesta a příchod osadníků.':'Běžná městská cesta.';
  } else {
    html += `Riziko požáru: ${Math.round(t.fireRisk)}%`;
  }

  if(false&&t.building==='house'&&(t.neglect||0)>=MONTH_TIME){html+=`<br><strong>Dům chátrá</strong>: chybí ${houseLack(t)||'to nejnutnější'}. Když to nenapravíš, obyvatelé odejdou.`;}
  html+=staffLine(t);
  if(false&&t.building==='house'&&t.app!==undefined)html+=`<br>Okolí: ${t.app>=15?'velmi příjemné — rychlejší rozvoj a víc obyvatel':t.app>=5?'příjemné — mírně rychlejší rozvoj':t.app<=-12?'odpudivé — lidé se vystěhovávají':t.app<=-5?'neutěšené — rozvoj je pomalejší a nikdo se sem nechce stěhovat':'obyčejné'}`;
  if(['chapel','church'].includes(t.building)){const patron=saints[t.patron||'wenceslas'];html+=`<br>Patron: ${patron.name}<br>${patron.gift}`;}
  if(t.building==='market'&&!(t.construction<100))html+=`<div class="trade" onclick="event.stopPropagation()"><button onclick="trade('timber')">+10 dřeva · 12 zl.</button><button onclick="trade('stone')">+10 kamene · 15 zl.</button><button onclick="trade('food')">+10 jídla · 10 zl.</button></div>`;
  const loreText=t.defGate?loreVariant('gate','Pod obloukem projíždějí povozy; vrata zatím zůstávají otevřená.',t.x*31+t.y*17):t.bridge?loreVariant('bridge','Při těžkém nákladu zavrzají trámy nad hladinou.',t.x*31+t.y*17):loreVariant(t.building==='house'?'house'+Math.min(3,Math.floor(t.level/2)):t.building,t.building==='house'?houseLore[Math.min(3,Math.floor(t.level/2))]:buildingLore[t.building],t.x*31+t.y*17);
  const famHtml=peopleSection(t);
  const bodyHtml=famHtml+((t.building==='house'&&!(t.construction<100))?html:uiSec('detail','Podrobnosti',buildingMeters(t)+`<div class="ui-text">${html}</div>`,true));
  box.innerHTML = uiHead(t.building,title,inspectorChips(t))+bodyHtml+fauna+`<p class="ui-flavour">${loreText}</p>`;
}

