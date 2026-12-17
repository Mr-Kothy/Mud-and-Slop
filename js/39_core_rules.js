
// Základní pravidla a úpravy rozhraní: palác = 5 stálých obyvatel, pořadí úvodních staveb, jednotné menu, popup skladů, sjednocené výěry, mobilní zásuvky, generátory map.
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

// --- ukládání, obtížnost, tipy, menu ---
const AUTOKEY='hre_autosave_v1',METAKEY='hre_autosave_meta';
let playSec=0,noAsk=false;
function fmtTime(s){s=Math.floor(s||0);if(s<60)return '< 1 min';const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' h '+String(m).padStart(2,'0')+' min':m+' min';}
function autoMeta(){try{return JSON.parse(localStorage.getItem(METAKEY)||'null');}catch(e){return null;}}
function hasAuto(){try{return !!localStorage.getItem(AUTOKEY);}catch(e){return false;}}
function autosave(){
 try{
  if(!frontSession||demoMode||editorMode||state.tutorial||!state.grid||!state.grid.length)return;
  localStorage.setItem(AUTOKEY,snapshot());
  localStorage.setItem(METAKEY,JSON.stringify({sec:playSec,at:Date.now()}));
 }catch(e){}
}
{const o=snapshot;snapshot=function(){const raw=o.apply(this,arguments);try{const d=JSON.parse(raw);d.playSec=playSec;return JSON.stringify(d);}catch(e){return raw;}};}
{const o=restore;restore=function(raw){let ps=0;try{ps=JSON.parse(raw).playSec||0;}catch(e){}const ok=o.apply(this,arguments);if(ok)playSec=ps;return ok;};}
setInterval(()=>{if(!document.hidden&&!frontOpen()&&frontSession&&!demoMode&&!editorMode)playSec++;},1000);
setInterval(()=>{if(!document.hidden&&!frontOpen())autosave();},20000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)autosave();});
window.addEventListener('pagehide',autosave);
function continueAuto(){
 let raw=null;try{raw=localStorage.getItem(AUTOKEY);}catch(e){}
 editorMode=false;state.tutorial=null;{const b=document.getElementById('tutorial-box');if(b)b.remove();}
 if(raw&&restore(raw))hideFront();
}

// --- obtížnost při startu mapy (kromě tutoriálu) ---
const DIFF={easy:['Lehká','2000 grošů a po 200 dřeva, kamene a jídla',2000,200],medium:['Střední','1000 grošů a po 100 dřeva, kamene a jídla',1000,100],hard:['Těžká','500 grošů a po 50 dřeva, kamene a jídla',500,50]};
function askDifficulty(go){
 document.getElementById('front').hidden=false;document.body.classList.add('front-open');gameDialog.hidden=true;
 const c=frontButtons('<h1>Obtížnost</h1><div class="front-stack">'+Object.entries(DIFF).map(([k,v])=>'<button data-d="'+k+'">'+v[0]+'<br><small>'+v[1]+'</small></button>').join('')+'<button id="front-back">Zpět</button></div>');
 for(const b of c.querySelectorAll('[data-d]'))b.onclick=()=>go(b.dataset.d);
 c.querySelector('#front-back').onclick=showFront;
}
const oSM=startMission;
startMission=function(){
 if(noAsk){playSec=0;return oSM.apply(this,arguments);}
 const args=arguments,cg=typeof customGen!=='undefined'?customGen:null;
 askDifficulty(k=>{
  const prev=typeof customGen!=='undefined'?customGen:null;customGen=cg;
  try{oSM.apply(null,args);}finally{customGen=prev;}
  const D=DIFF[k];state.gold=D[2];state.starter={timber:D[3],stone:D[3],food:D[3]};state.difficulty=k;playSec=0;
  try{updateUI();}catch(e){}
 });
};

// --- tipy do hry ---
const TIPS=[
 ['Začátek',[
  'Nejdřív vybereš obtížnost. Lehká dává 2000 grošů a po 200 dřeva, kamene a jídla, střední 1000 a po 100, těžká 500 a po 50.',
  'Tři úvodní stavby jsou zdarma a najdeš je v panelu Počáteční stavby v pořadí Palác, Sklad, Sýpka.',
  'Palác je sídlo správy a městská pokladna (zabírá 2 × 2 pole). Vycházejí z něj stavitelé a dává městu 5 stálých obyvatel, kteří nikdy neodejdou.',
  'Sklad převezme startovní dřevo a kámen, sýpka startovní jídlo. Stavby vyrůstají postupně a stavitelé k nim potřebují napojenou cestu.',
  'Domy stav nejvýš dva kroky od cesty. Lidé přicházejí branou na okraji mapy.']],
 ['Sklady a suroviny',[
  'Sklad pojme dřevo, kámen, obilí a chmel: nejvýš 4 druhy a celkem 2000 jednotek.',
  'Sýpka skladuje veškeré jídlo (obilí, chléb, uzeniny): nejvýš 4 druhy a celkem 1000 jednotek.',
  'Když sklad nebo sýpka zboží nepřijme, vozík čeká na cestě a nad ním se objeví hlášení. Postav další sklad nebo sýpku.',
  'Každá stavba se platí groši z pokladny a navíc dřevem a kamenem ze skladu. Bez skladu se nic dalšího nepostaví.',
  'Najetím myši na sklad, sýpku, palác nebo hospodářství se ukáže malé okno s tím, co budova drží. Nulové položky se nezobrazují.']],
 ['Bydlení a rozvoj',[
  'Dům se rozvíjí po stupních. Z úrovně 0 na 1 stačí voda ze studny, z 1 na 2 potřebuje i chléb z tržiště. Další stupně chtějí kapli, ponocného, ovoce a další zboží.',
  'Klikni na dům a panel ukáže, co mu právě chybí.',
  'Studna zásobuje domy do čtyř polí kolem sebe.',
  'Dílny a sklady potřebují pracovníky z domů v okolí. Čím dál dům leží, tím menší je docházka.',
  'Nahoře vidíš počet obyvatel a poměr pracovníků k pracovním místům.']],
 ['Jídlo a zima',[
  'Sklizené obilí je rovnou jídlo a hospodářství ho vozí do sýpky. Část míří do mlýna na mouku.',
  'Pekárna z mouky peče chléb a vozí ho do sýpky. Tržiště bere zásoby ze sýpky (chléb přednostně) a roznáší je do okolních domů.',
  'Pole stavíš do dvou políček od hospodářství (je 1 × 1) a nemají limit. Podobně fungují pastviny u ovčínu, výběhy u vepřína a úly u včelína.',
  'V zimě rostou nároky na jídlo, proto plň sýpky včas. Roční období ukazuje kalendář nahoře.']],
 ['Řemesla a příroda',[
  'Dřevorubec potřebuje les do tří kroků a cestu vedle, lom skálu a cestu vedle.',
  'Lovecká chata cestu nepotřebuje: stojí na volné rovině a lovec chodí s lukem na jeleny a kance do pěti polí. Zvěř se po čase obnoví.',
  'Solná huť vaří sůl a Solírna z masa a soli dělá solené maso, které zraje v sudu a pak jde do sýpky. Obě potřebují cestu a odemknou se ve třetí kapitole.',
  'Skály a kopce odstraní pracovní tábor, když je označíš nástrojem Zbourat.']],
 ['Bezpečí města',[
  'Strážnice s pracovníky pošle hlídku ke každému požáru v okruhu 10 polí. Hlídka doběhne k ohni i mimo cesty a uhasí ho. Rizika ukáže pohled Riziko požáru v nabídce Pohledy.',
  'V přelidněných domech bez vody a jídla se šíří nemoc. Felčar obchází okolní ulice a léčí. Pohled Nemocnost ukáže, kde se nemoc šíří.',
  'Zločin roste v přelidněných čtvrtích a tam, kde lidé hladoví. Rychtář s hlídkou ho potlačuje a pohled Zločin ukáže nejhorší čtvrti.',
  'Když dům hoří, jeho obyvatelé z něj uprchnou a vrátí se, až hlídka oheň uhasí. Nad hořícím domem je ukazatel jeho stavu: klesne-li na nulu, dům lehne popelem.',
  'Domy platí daně, které vybírá berní úřad. Při vysokém zločinu odvádějí méně.']],
 ['Mapy',[
  'Kampaň má dvanáct kapitol, které můžeš hrát postupně nebo samostatně. Milníky odemykají další stavby; panský dvorec přijde s první osadou (100 obyvatel).',
  'Volná hra nabízí 10 typů krajiny a Generátor map: velikost, řeku (Potok, Říčka, Řeka), lesy, skály a úrodnou půdu.',
  'Kamenité vrchoviny mají polovinu mapy rovnou ke stavění a druhou polovinu s kopci a lomy.',
  'Rozdělená řekou má řeku přes celou mapu, která zahýbá do rohu. Mezi břehy vede cesta s mostem.',
  'Stolová hora má uprostřed vysokou plošinu se třemi přístupovými svahy. Cesty z okrajů končí u úpatí svahů, nahoru si cestu postavíš sám.']],
 ['Ovládání a ukládání',[
  'Mapu posouváš tažením myši, přibližuješ kolečkem a natáčíš tlačítky v horní liště. Kliknutím na zprávu v logu skočíš na místo události.',
  'Vpravo nahoře je pauza a rychlost času. Pravým tlačítkem na rychlost zadáš libovolné číslo od 0 do 100.',
  'Esc otevře nabídku s tlačítky Uložit, Načíst, Hlavní menu, Tipy a Nastavení. Dalším Esc ji zavřeš.',
  'Hra se průběžně ukládá. Po zapnutí ji najdeš nahoře pod tlačítkem Pokračovat včetně času, který jsi na mapě strávil. Ručně ukládáš tlačítkem Uložit.',
  'Na telefonu jsou k dispozici tlačítka Nabídka hry, Zprávy a Skrýt rozhraní.']]
];
function showFrontLayer(){document.getElementById('front').hidden=false;document.body.classList.add('front-open');try{gameDialog.hidden=true;}catch(e){}}
function showTips(){
 showFrontLayer();
 const html='<h1>Tipy do hry</h1><div class="campaign-wide campaign-intro">'+TIPS.map(([h,l])=>'<h3>'+h+'</h3><ul>'+l.map(x=>'<li>'+x+'</li>').join('')+'</ul>').join('')+'</div><button id="front-back">Zpět</button>';
 const c=frontButtons(html);c.classList.remove('compact');
 c.querySelector('#front-back').onclick=()=>{if(frontSession)hideFront();else showFront();};
 const box=c.querySelector('.campaign-intro');if(box)box.dataset.t='1';
}

// --- společné hlavní menu ---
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
 autosave();
 oSF.apply(this,arguments);
 const c=document.getElementById('front-content'),st=c&&c.querySelector('.front-stack');
 if(!st||st.dataset.built)return;
 st.dataset.built='1';
 const q=id=>st.querySelector('#'+id);
 const old={};for(const id of ['front-return','front-save','front-tutorial','front-play','front-free','front-load','front-custom','front-editor']){const el=q(id);if(el)old[id]=el;}
 const mk=(id,text,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=text;b.onclick=fn;return b;};
 let ret=old['front-return'];
 if(!ret&&hasAuto())ret=mk('front-return','Pokračovat',continueAuto);
 if(ret){
  const meta=autoMeta(),sec=frontSession?playSec:(meta&&meta.sec)||0,sp=document.createElement('span');
  sp.textContent=fmtTime(sec);sp.style.cssText='position:absolute;right:14px;top:50%;transform:translateY(-50%);font-size:11px;opacity:.7';
  ret.style.position='relative';ret.appendChild(sp);
 }
 const tb=old['front-tutorial'];
 if(tb){const orig=tb.onclick;tb.onclick=function(){noAsk=true;try{return orig&&orig.apply(this,arguments);}finally{noAsk=false;}};}
 if(old['front-load'])old['front-load'].textContent='Načíst';
 if(old['front-custom'])old['front-custom'].textContent='Vlastní mapy';
 if(old['front-editor'])old['front-editor'].textContent='Editor map';
 const items=[ret,old['front-save']].filter(Boolean);
 st.replaceChildren(...items);
 if(items.length){const hr=document.createElement('hr');hr.className='front-sep';st.appendChild(hr);}
 for(const el of [tb,old['front-play'],old['front-free'],old['front-load'],old['front-custom'],old['front-editor']])if(el)st.appendChild(el);
 st.appendChild(mk('front-settings','Nastavení',showFrontSettings));
 st.appendChild(mk('front-quit','Konec hry',()=>{
  if(frontSession&&!confirm('Opravdu ukončit hru? Neuložený postup se ztratí.'))return;
  autosave();window.close();setTimeout(()=>{location.replace('about:blank');},150);
 }));
};

// --- nabídka po Esc: uprostřed obrazovky ---
const oOPM=openPauseMenu;
openPauseMenu=function(){
 if(editorMode||(typeof editorReturn!=='undefined'&&editorReturn))return oOPM.apply(this,arguments);
 gameMenu('Menu města','',[['Uložit',saveGame],['Načíst',loadGame],['Hlavní menu',showFront],['Tipy',showTips],['Nastavení',openSettings],['Zavřít',()=>{}]]);
 const bs=document.querySelectorAll('#game-dialog-body button'),z=bs[bs.length-1];
 if(z&&z.textContent==='Zavřít'){const sp=document.createElement('span');sp.textContent='(Esc)';sp.style.cssText='position:absolute;right:14px;top:50%;transform:translateY(-50%);font-size:11px;opacity:.6';z.style.position='relative';z.appendChild(sp);}
};
// --- na hlavní obrazovce žádný hover nad městem ---
window.addEventListener('mousemove',e=>{if(frontOpen()){try{hoverTile=null;}catch(_){}e.stopImmediatePropagation();}},true);
{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@500;700&family=UnifrakturMaguntia&display=swap';document.head.appendChild(l);}
{const o=flushHud;flushHud=function(){const r=o.apply(this,arguments);if(frontOpen())for(const el of document.querySelectorAll('#hud-labels > *'))el.hidden=true;return r;};}
setInterval(()=>{
 const c=document.getElementById('front-content');if(!c)return;
 const g=c.querySelector('.map-grid');
 if(g&&g.dataset.t!=='1'){g.dataset.t='1';g.style.gridTemplateColumns='1fr 1fr';g.style.gridAutoFlow='column';g.style.gridTemplateRows='repeat('+Math.ceil(mapModes.length/2)+',auto)';}
 const r=c.querySelector('.cg-opts[data-k="river"]');
 if(r&&r.dataset.t!=='1'){r.dataset.t='1';[...r.querySelectorAll('button')].forEach((b,i)=>{b.textContent=['Potok','Říčka','Řeka'][i]||b.textContent;});}
 for(const h of c.querySelectorAll('h1'))if(h.textContent==='Purkrabí'&&!h.classList.contains('brand-title'))h.classList.add('brand-title');
 const ci=c.querySelector('.campaign-intro');
 if(ci&&ci.dataset.t!=='1'){ci.dataset.t='1';ci.innerHTML='<p>Pán Barnabáš dostal od krále listinu k osídlení pohraničí. Dvanáct kapitol můžeš hrát postupně nebo samostatně. Rady najdeš v nabídce po Esc pod Tipy.</p>';}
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

// --- požáry: hasiči vyrážjí i bez obsazení strážnice, obyvatelé hořícího domu uprchnou, nad ohněm je ukazatel stavu ---
let burnList=[];
setInterval(()=>{
 try{
  if(!state||!state.grid)return;
  burnList=allTiles().filter(t=>t.burning&&t.building&&!t.owner);
  for(const t of allTiles()){
   if(!t.building){if(t.evac)delete t.evac;continue;}
   if(t.owner)continue;
   if(t.burning&&HOMES.includes(t.building)){
    if(t.evac===undefined)t.evac=0;
    if((t.pop||0)>0){t.evac+=t.pop;t.pop=0;}
   }else if(t.evac>0){t.pop=(t.pop||0)+t.evac;delete t.evac;}
  }
 }catch(e){}
},250);
{
 const o=stepSimulation;let acc=0;
 stepSimulation=function(dt){
  o.apply(this,arguments);
  acc+=dt;if(acc<.5)return;acc=0;
  try{
   const R=10,PER_FIRE=2,PER_WATCH=3,fl=state.walkers.filter(w=>w.type==='watch'&&w.mode==='free');
   const ws=allTiles().filter(t=>t.building==='watch'&&!t.owner&&!(t.construction<100)&&!t.burning);
   if(!ws.length)return;
   for(const f of allTiles().filter(t=>t.burning&&t.building&&!t.owner)){
    let on=fl.filter(w=>w.fx===f.x&&w.fy===f.y).length;
    while(on<PER_FIRE){
     let best=null,bd=1e9;
     for(const wt of ws){const d=Math.abs(wt.x-f.x)+Math.abs(wt.y-f.y);if(d>R||d>=bd)continue;if(fl.filter(w=>w.wx===wt.x&&w.wy===wt.y).length>=PER_WATCH)continue;best=wt;bd=d;}
     if(!best)break;
     const w={mode:'free',type:'watch',color:'#ff6b4a',home:best,wx:best.x,wy:best.y,fx:f.x,fy:f.y,x:best.x,y:best.y,tx:best.x,ty:best.y,prevX:-1,prevY:-1,progress:0,stepsLeft:99};
     state.walkers.push(w);fl.push(w);on++;
    }
   }
  }catch(e){}
 };
}
function fireBars(){
 if(frontOpen()||!burnList.length)return;
 const z=cam.zoom;
 for(const t of burnList){
  if(!t.burning||!t.building)continue;
  const [w,h]=dims(t.building,t.rotation||0),p=gridToScreen(t.x+(w-1)/2,t.y+(h-1)/2);
  const hp=Math.max(0,Math.min(1,1-(t.progress||0)/(MONTH_TIME*6)));
  const bw=Math.max(22,34*z),bh=Math.max(4,5*z),x=p.x-bw/2,y=p.y-30*z;
  ctx.save();
  ctx.fillStyle='rgba(20,14,10,.88)';ctx.fillRect(x-1,y-1,bw+2,bh+2);
  ctx.fillStyle=hp>.5?'#d98a2b':hp>.25?'#d6572a':'#b3261e';ctx.fillRect(x,y,bw*hp,bh);
  ctx.strokeStyle='#e8d9b0';ctx.lineWidth=1;ctx.strokeRect(x-.5,y-.5,bw+1,bh+1);
  ctx.restore();
 }
}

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
window.storageOverlay=function(){used=0;try{fireBars();popup();}finally{for(let i=used;i<els.length;i++)els[i].hidden=true;}};

// --- sjednocený vzhled vybraných tlačítek (jemná zlatohnědá místo zelené) ---
const st=document.createElement('style');
const SEL=['.settings-box button.active','.tool-btn.active','#categories button.active','#topbar button.active','#topbar .icon-btn.active','#game-dialog button.active','.grid-levels button.active','#views button.active','#crop-menu button.active','#field-menu button.active','#stall-menu button.active','#founding button.active','#quick button.active','.cg-opts button.active'];
st.textContent=SEL.map(s=>'body '+s).join(',')+'{background:#46391f!important;color:#f6e6bd!important;border-color:#bf9a45!important;box-shadow:inset 0 0 0 1px rgba(191,154,69,.45)!important;opacity:1!important}'
 +'body:not(.m-ui) #topbar .controls .m-extra{display:none!important}'
 +'body.front-open #toast{display:none!important}'
 +'body.front-open #game,body.front-open #hud-labels{pointer-events:none!important}'
 +'#game-dialog.pause-menu{position:fixed!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;z-index:300!important}'
 +'.front-sep{border:0;border-top:1px solid #6b5a3a;margin:8px 0;width:100%}'
 +".brand-title{font-family:'Grenze Gotisch','UnifrakturMaguntia','Old English Text MT','Luminari',Georgia,serif!important;font-variant:normal!important;font-weight:700!important;text-transform:none!important;letter-spacing:.01em!important;font-size:56px!important;line-height:1.05!important}"
 +'#front-content .game-ver{display:none!important}'
 +'#build-tag{display:none;position:fixed;left:10px;bottom:8px;font:10px Georgia,serif;color:#cdbb97;opacity:.45;pointer-events:none;z-index:60}'
 +'body.front-open #build-tag{display:block}'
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
const BUILD_NOW='0.118';
{const tag=document.createElement('div');tag.id='build-tag';tag.textContent='build '+BUILD_NOW;document.body.appendChild(tag);}
if(frontOpen())showFront();
})();
