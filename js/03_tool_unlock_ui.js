const groups={'Město':['stoneroad','garden','statue','manorM','manor','manorK'],'Správa':['watch','court','taxoffice','guild'],'Obživa':['granary','farm','field','fisher','mill','bakery','orchard','smoke'],'Chov':['fowler','apiary','hives','hunt','sheepfold','pasture','pigpen','pigyard','dairy'],'Řemesla':['claypit','potter','weaver','carpenter','smithy','dyer','brewery','chandler','goldsmith'],'Obchod':['stall','market','tavern','wharf'],'Suroviny':['yard','wood','quarry','workcamp'],'Vojenství':['wall','tower','armory','barracks'],'Monumenty':['castle','cathedral','royalpalace'],'Víra':['chapel','scriptorium','church'],'Zdraví a vzdělání':['well','medic','bathhouse','infirmary','school']};
const CAMPAIGN_UNLOCK=[
 ['well','watch','market','farm','field','mill','bakery','wood','quarry','taxoffice'],
 ['chapel','fisher','stall'],
 ['hunt','smoke','fowler','carpenter','medic'],
 ['smithy','workcamp','guild','garden','orchard','stoneroad'],
 ['wharf','tavern','apiary','hives'],
 ['claypit','potter','bathhouse','infirmary','chandler'],
 ['church','scriptorium','school'],
 ['weaver','dyer','dairy','sheepfold','pasture'],
 ['court','brewery','pigpen','pigyard','wall','tower','armory','barracks'],
 ['goldsmith'],
 ['manorM','statue'],
 ['manor','manorK']
];
CAMPAIGN_UNLOCK[9].push('castle');CAMPAIGN_UNLOCK[10].push('cathedral');CAMPAIGN_UNLOCK[11].push('royalpalace');
const ALWAYS_UNLOCKED=['house','road','demolish','yard','granary','palace'];
function toolUnlocked(id){
 if(missionId===null||editorMode||ALWAYS_UNLOCKED.includes(id))return true;
 for(let i=0;i<=missionId&&i<CAMPAIGN_UNLOCK.length;i++)if(CAMPAIGN_UNLOCK[i].includes(id))return true;
 return false;
}
function mapHas(){
 const h={forest:false,rock:false,shore:false,clay:false};
 for(const t of state.grid.flat()){
  if(t.terrain==='forest'&&!t.building)h.forest=true;
  else if(t.terrain==='rock'&&!t.building&&!t.owner)h.rock=true;
  else if(['fertile','marsh'].includes(t.terrain)&&!t.building)h.clay=true;
  else if(t.terrain==='water'&&!t.bridge)h.shore=true;
 }
 return h;
}
const toolBlockHooks=[]; // moduly mohou stavbu skrýt nebo zablokovat (vrátí objekt)
function toolBlock(id,hasR){
 for(const h of toolBlockHooks){const r=h(id,hasR);if(r)return r;}
 return baseToolBlock(id,hasR);
}
function baseToolBlock(id,has){
 if(editorMode||id==='demolish')return {hide:false,reason:null};
 const def=TOOLS.find(d=>d.id===id);if(!def)return {hide:false,reason:null};
 if(!toolUnlocked(id))return {hide:true,reason:null};
 if(id==='quarry'&&!has.rock||['wood','hunt','fowler'].includes(id)&&!has.forest||['wharf','fisher'].includes(id)&&!has.shore||id==='claypit'&&!has.clay)return {hide:true,reason:null};
 if(isManor(id)){if(!manorUnlocked())return {hide:false,reason:'Dvorec se odemkne po milníku První osada (100 obyvatel).'};if(!state.grid.flat().some(t=>t.building==='palace'))return {hide:false,reason:'Dvorec vyžaduje postavený palác.'};}
 if(PLOTS[id]&&!state.grid.flat().some(t=>t.building===PLOTS[id].host))return {hide:false,reason:'Nejdřív postav: '+(TOOLS.find(d=>d.id===PLOTS[id].host)?.name||'budovu').toLowerCase()+'.'};
 if(costOf(def)>state.gold)return {hide:false,reason:'Nedostatek grošů.'};
 if(!foundingFree(id)){const [a,b]=costs[id]||[0,0],[x,y]=materials();if(x<a||y<b)return {hide:false,reason:'Ve skladech chybí '+(x<a&&y<b?'dřevo i kámen':x<a?'dřevo':'kámen')+' (potřeba '+a+' dřeva, '+b+' kamene).'};}
 return {hide:false,reason:null};
}
let availStamp=0;
function refreshAvailability(force){
 const now=performance.now();if(!force&&now-availStamp<500)return;availStamp=now;
 const has=mapHas();
 for(const b of document.querySelectorAll('#tool-list .tool-btn[data-tool],#quick .tool-btn[data-tool]')){
  const blk=toolBlock(b.dataset.tool,has);b.hidden=blk.hide;b.classList.toggle('locked',!!blk.reason);if(blk.reason)b.dataset.reason=blk.reason;else delete b.dataset.reason;
 }
}
function buildToolUI(){
 renderToolUI();
 addGranaryButton();
 setTimeout(reorderFounding,0);
}
function addGranaryButton(){
 try{
  const f=document.getElementById('founding');
  if(!f||editorMode||haveBuilding('granary')||f.querySelector('[data-found="granary"]')||toolBlock('granary',mapHas()).hide)return;
  const t=TOOLS.find(q=>q.id==='granary'),b=document.createElement('button');
  b.type='button';b.dataset.found='granary';b.className='tool-btn'+(state.tool==='granary'?' active':'');
  b.innerHTML=`<span class="name">${icon(symbols.granary)}${t.name}</span>`;
  try{hint(b,t.name+' — úvodní stavba zdarma.');}catch(e){}
  b.onclick=()=>{sfx('click');cropPopup=null;closeDetail();state.tool='granary';buildToolUI();};
  f.append(b);
 }catch(e){}
}
// --- pořadí úvodních staveb ---
const ORD=['Palác','Sklad','Sýpka'];
function reorderFounding(){
 const f=document.getElementById('founding');if(!f)return;
 const bs=[...f.children],key=b=>{const t=b.textContent||'',i=ORD.findIndex(n=>t.includes(n));return i<0?9:i;};
 const sorted=bs.slice().sort((a,b)=>key(a)-key(b));
 if(sorted.some((b,i)=>b!==bs[i]))for(const b of sorted)f.appendChild(b);
}
setInterval(reorderFounding,500);
function renderToolUI() {
  if(!groups[category]&&!(editorMode&&category==='Zvěř')&&!(category==='Nedávné'&&!editorMode))category='Město';
  const cats=document.getElementById('categories'), menu=document.getElementById('crop-menu');
  cats.replaceChildren();menu.replaceChildren();menu.hidden=!cropPopup;
  const catHas=mapHas();
  const visibleCats=Object.keys(groups).filter(nm=>editorMode||groups[nm].some(id=>!toolBlock(id,catHas).hide));
  if(!editorMode&&groups[category]&&!visibleCats.includes(category)&&visibleCats.length)category=visibleCats[0];
  if(!editorMode){const b=document.createElement('button');b.innerHTML=icon(symbols.cat_recent)+'<span>Nedávné</span>';b.title='Naposledy použité stavby';hint(b,'Nedávné — posledních devět staveb, které jsi vybral.');b.classList.toggle('active',category==='Nedávné');b.onclick=()=>{sfx('click');category='Nedávné';cropPopup=null;state.tool=null;closeDetail();buildToolUI();};cats.append(b);}
  for(const name of Object.keys(groups)){if(!visibleCats.includes(name))continue;const b=document.createElement('button');const k={'Město':'cat_town','Obživa':'cat_food','Chov':'cat_animals','Řemesla':'cat_craft','Obchod':'cat_trade','Suroviny':'cat_resources','Správa':'cat_admin','Víra':'cat_faith','Zdraví a vzdělání':'cat_health','Vojenství':'cat_military','Monumenty':'cat_monuments','Nedávné':'cat_recent'}[name]||'inspect';b.innerHTML=icon(symbols[k])+`<span>${name}</span>`;b.title=name;hint(b,name);b.classList.toggle('active',name===category);b.onclick=()=>{sfx('click');category=name;cropPopup=null;state.tool=null;closeDetail();buildToolUI();};cats.append(b);}
  if(cropPopup){
    const head=document.createElement('div');head.className='crop-title';head.textContent='Plodina na nových polích';menu.append(head);
    for(const [id,name] of Object.entries(cropNames)){const b=document.createElement('button');b.className=id===selectedCrop?'active':'';b.innerHTML=`<i style="background:${cropColors[id]}"></i><span>${name}<small>${cropNotes[id]}</small></span>${id===selectedCrop?'<b>✓</b>':''}`;b.onclick=()=>{selectedCrop=id;state.tool='field';cropPopup=null;buildToolUI();};menu.append(b);}
    const r=cropAnchor||{left:innerWidth-250,top:120};menu.style.left=Math.max(8,r.left-196)+'px';menu.style.top=Math.max(8,Math.min(r.top-6,innerHeight-230))+'px';
  }
  const list = document.getElementById('tool-list'),blkHas=mapHas();
  updateEditorPanel();if(editorMode)editorCategoryButtons(cats);
  list.innerHTML = '';
  const quick=document.getElementById('quick'),founding=document.getElementById('founding');quick.replaceChildren();founding.replaceChildren();
  const startIds=['yard','palace'].filter(id=>!state.grid.some(row=>row.some(t=>t.building===id)));
  for(const id of startIds){const t=TOOLS.find(q=>q.id===id),b=document.createElement('button');b.type='button';b.className='tool-btn'+(state.tool===id?' active':'');b.innerHTML=`<span class="name">${icon(symbols[id])}${t.name}</span>`;hint(b,t.name+' — úvodní stavba. Zásoby do ní hra přemístí po umístění.');b.onclick=()=>{sfx('click');cropPopup=null;closeDetail();state.tool=id;buildToolUI();};founding.append(b);}tooltip.hidden=true;
  const catIds=category==='Nedávné'?recentTools:(groups[category]||[]);
  if(category==='Nedávné'&&!recentTools.length&&!(editorMode&&state.tool==='house')){const em=document.createElement('p');em.className='note';em.style.padding='6px';em.textContent='Zatím tu nic není. Sem se řadí stavby, které jsi naposledy vybral.';list.appendChild(em);}
  for (const t of TOOLS.filter(t=>catIds.includes(t.id)||['demolish','road','house'].includes(t.id)).sort((a,b)=>{const order=['house','road','demolish',...catIds];return order.indexOf(a.id)-order.indexOf(b.id);})) {
    if(editorMode&&state.tool==='house'&&!['demolish','road','house'].includes(t.id))continue;
    const blk=toolBlock(t.id,blkHas);if(blk.hide)continue;
    const btn = document.createElement('button');
    btn.className = 'tool-btn' + (state.tool === t.id ? ' active' : '')+(blk.reason?' locked':'');btn.dataset.tool=t.id;if(blk.reason)btn.dataset.reason=blk.reason;
    btn.innerHTML = `<span class="name">${icon(symbols[t.id])}${t.name}</span><span class="cost">${t.cost > 0 ? t.cost + ' zl.' : 'Zdarma'}</span>`;
    const [a,b]=costs[t.id]||[0,0];
    btn.title=t.desc+(['house','wall','road','stoneroad'].includes(t.id)?' · tažením':'')+(footprints[t.id]||t.id==='house'?' · R: otočit':'')+(a||b?` · ${a} dřeva, ${b} kamene`:'');
    btn.querySelector('.cost').innerHTML=[[costOf(t),'gold'],[foundingFree(t.id)?0:a,'timber'],[foundingFree(t.id)?0:b,'stone']].filter(([n])=>n).map(([n,k])=>`<span aria-label="${n} ${resourceLabels[k]}">${icon(resourceIcons[k])}${n}</span>`).join('')||'—';
    hint(btn,t.name+' — '+btn.title+(t.cost?` · ${t.cost} zl.`:''));if(['demolish','road','house'].includes(t.id)){btn.querySelector('.name').innerHTML=icon(symbols[t.id])+t.name;btn.querySelector('.cost').hidden=true;} 
    btn.onclick = () => {
      sfx('click');if(btn.classList.contains('locked')){showToast(btn.dataset.reason||'Teď to nejde postavit.');return;}
      editorBrush=null;noteRecent(t.id);
      if(t.id==='church'||t.id==='chapel'){state.tool=null;cropPopup=null;closeDetail();buildToolUI();showSaints(t.id);return;}
      if(t.id==='field'){cropPopup=cropPopup==='field'?null:'field';state.tool=null;cropAnchor=btn.getBoundingClientRect();}else{cropPopup=null;state.tool=state.tool===t.id?null:t.id;}
      closeDetail();
      buildToolUI();
    };
    (['demolish','road','house'].includes(t.id)?quick:list).appendChild(btn);
  }
    if(editorMode)editorListButtons(list);
}

const speedSteps=[.5,1,2,5];let selectedRate=1,simDebt=0;
function setSpeed(s){if(s>0)selectedRate=Math.min(100,s);state.speed=s===0?0:selectedRate;simDebt=0;
 const p=document.getElementById('pause-btn');p.classList.toggle('active',state.speed===0);p.setAttribute('aria-pressed',String(state.speed===0));
 document.getElementById('rate-btn').textContent=String(selectedRate).replace('.',',')+'×';
}
function changeView(key){state.overlay=key;document.getElementById('views').hidden=true;const b=document.getElementById('btn-overlay');b.classList.toggle('active',key!=='normal');b.setAttribute('aria-label','Pohledy: '+OVERLAY_LABELS[key]);b.setAttribute('aria-expanded','false');}
