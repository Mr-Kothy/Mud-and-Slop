function showEditorStart(){const c=frontButtons('<h1>Editor map</h1><p>Namaluj terén a výšku nebo umísti libovolnou stavbu z herního stavebního katalogu. Z mapy můžeš udělat vlastní hratelný scénář.</p><button id="editor-new">Nová mapa v editoru</button><button id="editor-open">Otevřít vlastní mapu</button><button id="front-back">Zpět</button>');c.querySelector('#front-back').onclick=showFront;c.querySelector('#editor-new').onclick=startEditorMap;c.querySelector('#editor-open').onclick=()=>chooseScenario(true);}
function startEditorMap(){editorReturn=null;freeMode=0;missionId=null;missionWon=false;missionClock=0;editorMode=false;editorBrush=null;clearTool();initMap(null);buildToolUI();hideFront();editorMode=true;setSpeed(0);buildToolUI();}
const editorTerrains={grass:'Louka',fertile:'Niva',bank:'Písčitý břeh',heath:'Vřesoviště',scree:'Suťoviště',marsh:'Mokrá louka',forest:'Les',rock:'Skála',water:'Voda'};
let editorHeight=0,herdIdx=0,editorBrushSize=1,editorReturn=null,editorHouseLevel=0;const herdModes=[['deer','Jelen'],['boar','Divočák'],['remove','Odebrat']];
function backToEditor(){if(!editorReturn)return;editorMode=true;editorBrush=null;clearTool();closeDetail();category='Město';state.walkers=[];setSpeed(0);buildToolUI();updateUI();showToast('Zpět v editoru. Všechno, co ve hře stojí, zůstalo na místě.');}
function setEditorBrush(type,extra={}){closeDetail();state.tool=null;cropPopup=null;editorBrush={type,height:editorHeight,...extra};buildToolUI();}
function updateEditorPanel(){
 const p=document.getElementById('editor-panel');p.hidden=!editorMode;document.body.classList.toggle('editing',editorMode);if(!editorMode)return;
 p.innerHTML=`<div class="section-title">Editor scénáře</div><div class="editor-row"><div class="editor-dropdown"><button id="editor-terrain" aria-expanded="false">Terén ▾</button><div id="editor-palette" hidden>${Object.entries(editorTerrains).map(([v,n])=>`<button data-terrain="${v}">${n}</button>`).join('')}</div></div><div class="editor-dropdown"><button id="editor-height" aria-expanded="false">Výška ${editorHeight} ▾</button><div id="editor-heights" hidden>${[0,1,2,3].map(n=>`<button data-height="${n}">Výška ${n}</button>`).join('')}</div></div><div class="editor-dropdown"><button id="editor-brush" aria-expanded="false">Štětec ${editorBrushSize}×${editorBrushSize} ▾</button><div id="editor-sizes" hidden>${[1,2,3,5].map(n=>`<button data-size="${n}">${n}×${n}</button>`).join('')}</div></div></div>`;
 const tb=p.querySelector('#editor-terrain'),hb=p.querySelector('#editor-height'),palette=p.querySelector('#editor-palette'),hp=p.querySelector('#editor-heights');
 const selected=editorTerrains[editorBrush?.type]?editorBrush.type:'grass';
 tb.textContent=editorTerrains[selected]+' ▾';
 const sb=p.querySelector('#editor-brush'),sp=p.querySelector('#editor-sizes');
 tb.onclick=()=>{palette.hidden=!palette.hidden;hp.hidden=true;sp.hidden=true;tb.setAttribute('aria-expanded',String(!palette.hidden));};
 hb.onclick=()=>{hp.hidden=!hp.hidden;palette.hidden=true;sp.hidden=true;hb.setAttribute('aria-expanded',String(!hp.hidden));};
 sb.onclick=()=>{sp.hidden=!sp.hidden;palette.hidden=true;hp.hidden=true;sb.setAttribute('aria-expanded',String(!sp.hidden));};
 for(const row of sp.querySelectorAll('[data-size]'))row.onclick=()=>{editorBrushSize=Number(row.dataset.size);if(!editorTerrains[editorBrush?.type])setEditorBrush(selected);else buildToolUI();};
 for(const row of palette.querySelectorAll('[data-terrain]'))row.onclick=()=>setEditorBrush(row.dataset.terrain);
 for(const row of hp.querySelectorAll('[data-height]'))row.onclick=()=>{editorHeight=Number(row.dataset.height);setEditorBrush(editorTerrains[editorBrush?.type]?editorBrush.type:selected);};
 document.getElementById('editor-export').onclick=exportScenario;
 document.getElementById('editor-test').onclick=()=>{editorReturn=true;editorMode=false;editorBrush=null;clearTool();state.customHerds=true;if(!(state.herds||[]).length)spawnWildlife();if(!groups[category])category='Město';closeDetail();setSpeed(1);buildToolUI();};
}
function editorCategoryButtons(cats){
 const mk=(label,glyphHtml,active,fn,title)=>{const b=document.createElement('button');b.className='ed-tool'+(active?' active':'');b.innerHTML=glyphHtml+`<span>${label}</span>`;b.title=title;hint(b,title);b.onclick=fn;cats.append(b);};
 mk('Zvěř',icon(symbols.hunt),category==='Zvěř',()=>{category='Zvěř';cropPopup=null;state.tool=null;editorBrush=null;closeDetail();buildToolUI();},'Umísťování a odebírání zvěře.');
}
function editorListButtons(list){
 const add=(label,sym,active,fn,title)=>{const b=document.createElement('button');b.className='tool-btn'+(active?' active':'');b.innerHTML=`<span class="name">${icon(symbols[sym])}${label}</span><span class="cost" hidden></span>`;b.title=title;hint(b,title);b.onclick=fn;list.appendChild(b);};
 if(category==='Zvěř'){for(const [i,[kind,label]] of herdModes.entries())add(kind==='remove'?'Odebrat zvěř':label,kind==='remove'?'demolish':'hunt',editorBrush?.type==='herd'&&editorBrush.kind===kind,()=>{herdIdx=i;setEditorBrush('herd',{kind});},kind==='remove'?'Kliknutím na zvěř ji odstraníš.':'Kliknutím na volnou souš umístíš zvíře.');}
 if(state.tool==='house'){HOUSE_LEVELS.forEach((lv,i)=>add((i+1)+'. '+lv.name,'house',editorHouseLevel===i,()=>{editorHouseLevel=i;buildToolUI();},'Postavený dům bude mít tuto úroveň a bude osídlený.'));return;}
 if(category==='Město')add('Tok řeky '+FLOW_ARROWS[flowIndex()],'fisher',false,()=>{state.flow=(flowIndex()+2)%4;flowCache=null;buildToolUI();showToast('Řeky tečou '+FLOW_NAMES[state.flow]+'. Zákruty řeky sledují tento směr.');},'Směr toku řek. Kliknutím ho obrátíš; řeka se může na mapě točit, voda i lodě sledují její zákruty.');
 if(category==='Město')add('Vstup / výstup','road',editorBrush?.type==='gate',()=>setEditorBrush('gate'),'Zemská cesta na okraji mapy, kudy osadníci přicházejí i odcházejí. Kliknutím na okrajové políčko ji vytvoříš; Zbourat ji odstraní.');
}
let lastPaintKey='';
function brushCells(x,y){const b=editorBrush,c=getTile(x,y);if(!c)return [];if(!b||!editorTerrains[b.type]||editorBrushSize<2)return [c];const n=editorBrushSize,lo=-Math.floor((n-1)/2),hi=Math.ceil((n-1)/2),out=[];for(let dy=lo;dy<=hi;dy++)for(let dx=lo;dx<=hi;dx++){const q=getTile(x+dx,y+dy);if(q)out.push(q);}return out;}
function paintScenario(x,y){if(!editorBrush)return;if(editorTerrains[editorBrush.type]&&editorBrushSize>1){for(const q of brushCells(x,y))paintOne(q.x,q.y);return;}paintOne(x,y);}
function paintOne(x,y){const t=getTile(x,y);if(!t||!editorBrush)return;const {type,height}=editorBrush;
 if(type==='herd'){const key='h'+x+','+y+editorBrush.kind;if(key===lastPaintKey)return;lastPaintKey=key;state.herds||=[];
  if(editorBrush.kind==='remove'){const n=state.herds.length;state.herds=state.herds.filter(a=>!(Math.round(a.x)===x&&Math.round(a.y)===y));if(state.herds.length<n)showToast('Zvěř odebrána.');return;}
  if(t.building||t.owner||t.terrain==='water'||t.terrain==='rock'||t.slope){showToast('Zvěř patří na volnou rovnou souš.');return;}
  state.herds.push({x,y,tx:x,ty:y,kind:editorBrush.kind==='boar'?'boar':'deer',wait:0,fright:0});state.customHerds=true;return;}if((t.building||t.owner)&&type!=='gate')return;if(type==='gate'){const k=x+','+y;if(k===lastPaintKey)return;lastPaintKey=k;if(x&&y&&x!==mapW-1&&y!==mapH-1){showToast('Vstup osadníků patří na okraj mapy.');return;}t.gate=!t.gate;if(t.gate){t.building='road';t.terrain='grass';}else t.building=null;return;}t.terrain=type;waterCache=null;t.elevation=type==='water'?0:height;
 for(const a of [t,...neighbors(x,y)]){const high=neighbors(a.x,a.y).find(q=>q.elevation===a.elevation+1);a.slope=high&&!['rock','water'].includes(a.terrain)?[high.x-a.x,high.y-a.y]:null;}}
function scenarioFileName(name){return (String(name||'pomezi-mapa').replace(/[^\wÀ-ž \-]+/g,'').trim()||'pomezi-mapa')+'.json';}
function downloadScenario(raw,name){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.href=url;a.download=scenarioFileName(name);a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function customMaps(){try{const v=JSON.parse(localStorage.getItem('hre_custom_maps')||'[]');return Array.isArray(v)?v.filter(m=>m&&m.raw&&m.name):[];}catch{return [];}}
function storeCustomMaps(list){try{localStorage.setItem('hre_custom_maps',JSON.stringify(list));return true;}catch{return false;}}
function addCustomMap(raw,name){const list=customMaps();list.unshift({id:Date.now(),name:String(name||'Moje mapa').replace(/[<>&"]/g,'').slice(0,40)||'Moje mapa',raw,w:mapW,h:mapH,date:new Date().toLocaleDateString('cs-CZ')});if(list.length>12)list.length=12;return storeCustomMaps(list);}
function exportScenario(){
 const raw=JSON.stringify({kind:'hre-scenario',snapshot:snapshot()});let input=null;const nm=()=>input?.value.trim()||'Moje mapa';
 gameMenu('Export mapy','Pojmenuj mapu a vyber, co s ní udělat.',[['Stáhnout soubor',()=>downloadScenario(raw,nm())],['Přidat do vlastních map',()=>{showToast(addCustomMap(raw,nm())?'Mapa je přidaná mezi vlastní mapy v hlavním menu.':'Prohlížeč nepovolil uložení mapy. Stáhni ji jako soubor.');}]]);
 const body=document.getElementById('game-dialog-body');input=document.createElement('input');input.type='text';input.value='Moje mapa';input.maxLength=40;input.setAttribute('aria-label','Název mapy');input.style.width='95%';body.insertBefore(input,body.children[1]);input.focus();input.select();
}
function openCustomMap(m,inEditor){let d;try{d=JSON.parse(m.raw);}catch{showToast('Mapa je poškozená.');return;}
 if(d.kind!=='hre-scenario'||!restore(d.snapshot)){showToast('Mapa je poškozená.');return;}
 missionId=null;editorMode=inEditor;editorBrush=null;category='Město';buildToolUI();hideFront();setSpeed(inEditor?0:1);}
function showCustomMaps(){
 const list=customMaps(),c=frontButtons(`<h1>Vlastní mapy</h1><div id="mission-list" class="custom-list">${list.length?list.map((m,i)=>`<div class="custom-row"><button data-play="${i}">${m.name}<small>${m.w||'?'} × ${m.h||'?'} polí · ${m.date||''}</small></button><button data-edit="${i}">Editor</button><button data-del="${i}">Smazat</button></div>`).join(''):'<p>Zatím tu nic není. Mapu přidáš z editoru přes Export mapy.</p>'}</div><button id="front-back">Zpět</button>`);
 c.querySelector('#front-back').onclick=showFront;
 for(const b of c.querySelectorAll('[data-play]'))b.onclick=()=>openCustomMap(list[+b.dataset.play],false);
 for(const b of c.querySelectorAll('[data-edit]'))b.onclick=()=>openCustomMap(list[+b.dataset.edit],true);
 for(const b of c.querySelectorAll('[data-del]'))b.onclick=()=>{if(b.dataset.sure){list.splice(+b.dataset.del,1);storeCustomMaps(list);showCustomMaps();}else{b.dataset.sure='1';b.textContent='Opravdu?';}};
}
let scenarioInEditor=false;function chooseScenario(inEditor){scenarioInEditor=inEditor;document.getElementById('scenario-file').click();}
document.getElementById('scenario-file').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{const d=JSON.parse(await f.text());if(d.kind!=='hre-scenario'||!restore(d.snapshot))throw Error();missionId=null;editorMode=scenarioInEditor;editorBrush=null;buildToolUI();hideFront();setSpeed(editorMode?0:1);}catch{const c=document.getElementById('front-content');c.insertAdjacentHTML('beforeend','<p>Soubor není platná mapa.</p>');}e.target.value='';});
