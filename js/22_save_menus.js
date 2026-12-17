let playSec=0; // celkový čas hraní (sekundy)
// Save / Load
const SAVE_KEY='hre_citybuilder_save_v10';let localBackup=null;
const gameDialog=document.getElementById('game-dialog');
function gameMenu(title,text,actions){
 dialogSound(title);missionPanel=false;
 const pauseMenu=title==='Menu města',ttl=document.getElementById('game-dialog-title');ttl.textContent=pauseMenu?'':title;ttl.style.display=pauseMenu?'none':'';
 const body=document.getElementById('game-dialog-body');body.replaceChildren();const p=document.createElement('p');p.textContent=text;if(pauseMenu)p.style.display='none';body.append(p);
 const acts=actions.some(([n])=>['Rozumím','Zavřít','Pokračovat'].includes(n))?actions:[...actions,['Zavřít',()=>{}]];
 for(const [name,act] of acts){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{gameDialog.hidden=true;act();};body.append(b);}
 gameDialog.classList.toggle('pause-menu',title==='Menu města');gameDialog.hidden=false;
}
document.getElementById('mission-goals').onclick=missionBrief;
function overlayPosition(x,y,w,h,area){return [Math.max(0,Math.min(x,area.width-w)),Math.max(0,Math.min(y,area.height-h))];}
function movable(panel,handle){
 handle.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;const parent=panel.offsetParent;if(!parent)return;
   const area=parent.getBoundingClientRect(),r=panel.getBoundingClientRect(),ox=e.clientX-r.left,oy=e.clientY-r.top,id=e.pointerId;
   handle.setPointerCapture(id);e.preventDefault();e.stopPropagation();
   const move=ev=>{if(ev.pointerId!==id)return;const [x,y]=overlayPosition(ev.clientX-area.left-ox,ev.clientY-area.top-oy,r.width,r.height,area);Object.assign(panel.style,{left:x+'px',top:y+'px',right:'auto',bottom:'auto',transform:'none'});};
   handle.addEventListener('pointermove',move);handle.addEventListener('lostpointercapture',()=>handle.removeEventListener('pointermove',move),{once:true});
 });
}
movable(gameDialog,document.getElementById('game-dialog-title'));
movable(document.getElementById('detail'),document.getElementById('detail-grip'));
for(const el of [gameDialog,document.getElementById('detail')]){try{new MutationObserver(()=>{if(!el.hidden)Object.assign(el.style,{left:'',top:'',right:'',bottom:'',transform:''});}).observe(el,{attributes:true,attributeFilter:['hidden']});}catch{}}
function snapshot(){const raw=snapshotCore.apply(this,arguments);try{const d=JSON.parse(raw);d.playSec=playSec;return JSON.stringify(d);}catch(e){return raw;}}
function snapshotCore(){return JSON.stringify({viewRot:state.viewRot||0,missionId,missionWon,pace:2,gold:state.gold,month:state.month,year:state.year,dayTick:state.dayTick,grid:state.grid,herds:(state.herds||[]).map(a=>({x:a.x,y:a.y,kind:a.kind})),flow:state.flow,raidIn:state.raidIn,farm:state.farm,harvestDone:state.harvestDone,foodHist:state.foodHist,seed:state.seed,incident:state.incident,peakPop:state.peakPop,camera:{...cam},blessings:state.blessings,starter:state.starter,prizes:state.prizes});}
function downloadSave(raw){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.href=url;a.download='mesto-ulozena-hra.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function saveGame(){
 const raw=snapshot();localBackup=raw;let stored=false;try{localStorage.setItem(SAVE_KEY,raw);stored=true;}catch{}
 if(stored)showToast(T('saved'));
 gameMenu('Uložit město',stored?'Město je uložené v prohlížeči. Můžeš si ponechat i přenosnou kopii.':'Prohlížeč nepovolil místní úložiště. Pro trvalou zálohu použij soubor.',[['Stáhnout uloženou hru',()=>downloadSave(raw)]]);
}
function restore(raw){let ps=0;try{ps=JSON.parse(raw).playSec||0;}catch(e){}const ok=restoreCore.apply(this,arguments);if(ok)playSec=ps;return ok;}
function restoreCore(raw){
 editorReturn=null;let d;try{d=JSON.parse(raw);}catch{showToast('Soubor není platná uložená hra.');return false;}
 const H=d?.grid?.length,W=d?.grid?.[0]?.length;
 if(!d||!Number.isInteger(H)||!Number.isInteger(W)||H<12||W<12||H>72||W>72||!Number.isFinite(d.gold)||!Number.isInteger(d.month)||d.month<0||d.month>11||!Number.isInteger(d.year)||!Array.isArray(d.grid)||!d.grid.every((row,y)=>Array.isArray(row)&&row.length===W&&row.every((t,x)=>t&&t.x===x&&t.y===y&&typeof t.terrain==='string'&&(!t.owner||(Array.isArray(t.owner)&&t.owner.length===2&&t.owner.every((n,i)=>Number.isInteger(n)&&n>=0&&n<(i?H:W))))))){showToast('Uložená mapa neodpovídá formátu hry.');return false;}
 clearTool();missionId=Number.isInteger(d.missionId)&&missions[d.missionId]?d.missionId:null;missionWon=!!d.missionWon;missionClock=0;state.gold=d.gold;state.month=d.month;state.year=d.year;state.dayTick=d.dayTick||0;mapW=W;mapH=H;state.grid=d.grid;for(const row of state.grid)for(const q of row)if(q.owner){const r=getTile(q.owner[0],q.owner[1]);if(!r||!r.building||r===q||!area(r.x,r.y,r.building).includes(q))delete q.owner;}state.raidIn=Number.isInteger(d.raidIn)?d.raidIn:null;state.farm=d.farm||null;state.harvestDone=!!d.harvestDone;state.foodHist=d.foodHist||[];waterCache=null;flowCache=null;state.flow=Number.isInteger(d.flow)?((d.flow%4)+4)%4:null;state.herds=[];if(Array.isArray(d.herds)&&d.herds.every(a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=0&&a.y>=0&&a.x<W&&a.y<H))state.herds=d.herds.map(a=>({x:a.x,y:a.y,tx:a.x,ty:a.y,kind:a.kind==='boar'?'boar':'deer',wait:0,fright:0}));else spawnWildlife();beautyGrid=null;riverTraffic=[];riverClock=0;state.seed=d.seed;state.incident=d.incident||0;state.peakPop=d.peakPop||0;state.blessings=d.pace===2?(d.blessings||{}):{};state.walkers=[];simDebt=0;state.arrival=0;state.starter=d.starter||{timber:0,stone:0,food:0};state.prizes=d.prizes||{};prizeQueue=[];
 if(d.camera&&[d.camera.x,d.camera.y,d.camera.zoom].every(Number.isFinite)&&d.camera.zoom>0)cam={...d.camera};else centerCamera();
 state.viewRot=d.viewRot||0;state.staff=null;state.guildRef=null;state.palaceRef=null;consolidateStarter();
 buildToolUI();showToast(T('loaded'));updateUI();return true;
}
function loadGame(){
 let raw=localBackup;try{raw=localStorage.getItem(SAVE_KEY)||raw;}catch{}
 const options=[];if(raw)options.push(['Načíst místní pozici',()=>{if(restore(raw))hideFront();}]);
 options.push(['Vybrat soubor',()=>document.getElementById('save-file').click()]);
 gameMenu('Načíst město',raw?'Vyber uloženou pozici. Současnou mapu tím nahradíš.':'Místní pozice není k dispozici. Můžeš otevřít dříve staženou zálohu.',options);
}
function resetGame(){gameMenu('Nová mapa','Současné neuložené město bude nahrazeno.',[['Vytvořit novou mapu',()=>{clearTool();initMap();buildToolUI();showToast('Nová mapa: nejdřív umísti palác a sklad. Sýpku můžeš postavit později.');updateUI();}]]);}
function basePauseMenu(){gameMenu('Menu města',editorMode?'Editor mapy':'Ulož město, načti pozici nebo se vrať do hlavního menu.',editorMode?[['Nastavení',openSettings],['Export mapy',exportScenario],['Hlavní menu',showFront]]:[...(editorReturn?[['Zpět do editoru',backToEditor]]:[]),['Uložit',saveGame],['Načíst',loadGame],['Nastavení',openSettings],...(missionId===null?[['Nová mapa',resetGame]]:[]),['Hlavní menu',showFront]]);}
document.getElementById('pause-btn').onclick=()=>setSpeed(state.speed?0:selectedRate);
document.getElementById('pause-btn').addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();if(frontOpen())return;if(roadDrag||cropPopup||state.tool||!detail.hidden)clearTool();openPauseMenu();});
const rateButton=document.getElementById('rate-btn');rateButton.onclick=()=>{const i=speedSteps.indexOf(selectedRate);setSpeed(speedSteps[(i+1)%speedSteps.length]);};
rateButton.addEventListener('contextmenu',e=>{
 e.preventDefault();gameMenu('Rychlost simulace','Zadej číslo od 0 do 100. Nula hru pozastaví.',[['Použít',()=>applyRate()]]);
 const body=document.getElementById('game-dialog-body'),input=document.createElement('input');input.type='text';input.inputMode='decimal';input.value=String(selectedRate).replace('.',',');input.setAttribute('aria-label','Rychlost simulace');body.insertBefore(input,body.children[1]);input.focus();input.select();
 function applyRate(){const raw=input.value.trim(),n=Number(raw.replace(',','.'));if(raw&&Number.isFinite(n)&&n>=0&&n<=100){setSpeed(n);gameDialog.hidden=true;}else{gameDialog.hidden=false;showToast('Zadej rychlost v rozmezí 0–100.');input.focus();}}
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();applyRate();}});
});
const viewList=document.getElementById('views');viewList.hidden=true;for(const key of OVERLAYS){const b=document.createElement('button');b.textContent=OVERLAY_LABELS[key];b.onclick=()=>changeView(key);viewList.append(b);}
document.getElementById('btn-overlay').onclick=()=>{viewList.hidden=!viewList.hidden;document.getElementById('btn-overlay').setAttribute('aria-expanded',String(!viewList.hidden));};
document.getElementById('calendar-btn').onclick=()=>calendarOpen?closeDetail():calendarPanel();

document.getElementById('save-file').addEventListener('change',async e=>{const f=e.target.files?.[0];if(f)try{if(restore(await f.text()))hideFront();}catch{showToast('Soubor se nepodařilo načíst.');}e.target.value='';});

