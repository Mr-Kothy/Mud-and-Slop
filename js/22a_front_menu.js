// Hlavní menu, výběr obtížnosti, tipy, nabídka po Esc a automatické ukládání.
// --- ukládání, obtížnost, tipy, menu ---
const AUTOKEY='hre_autosave_v1',METAKEY='hre_autosave_meta';
let noAsk=false;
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
function startMission(){
 if(noAsk){playSec=0;return launchMission.apply(this,arguments);}
 const args=arguments,cg=typeof customGen!=='undefined'?customGen:null;
 askDifficulty(k=>{
  const prev=typeof customGen!=='undefined'?customGen:null;customGen=cg;
  try{launchMission.apply(null,args);}finally{customGen=prev;}
  const D=DIFF[k];state.gold=D[2];state.starter={timber:D[3],stone:D[3],food:D[3]};state.difficulty=k;playSec=0;
  try{updateUI();}catch(e){}
 });
}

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
  'Na telefonu jsou k dispozici tlačítka Nabídka hry, Zprávy a Skrýt rozhraní.']],
 ['Ryby a lesy',['V řekách a jezerech jsou vzácná rybí místa. Poznáš je podle kroužků na hladině a ryb tam neubývá.','Rybář stojí u vody a loví na prut na rybích místech do 6 polí. Úlovek nosí do solírny, jinak do uzenářství.','Přístaviště kromě obchodních lodí vysílá rybářskou loďku. Ryby z ní odváží povoz do solírny nebo uzenářství.','Solírna z ryb, zvěřiny a soli dělá solené maso, které jde do sýpky.','Každé lesní políčko skrývá 100 dřeva. Dřevorubec ho postupně kácí a vykácený les po čase znovu vyroste.','U každého skladu a sýpky zaškrtáváš, které zboží má přijímat. Odmítnuté zboží jde do jiného skladu.']]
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
function showFront(){
 autosave();
 renderFront();
 for(const hook of frontMenuHooks)hook();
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
 st.appendChild(mk('front-feedback','Zpětná vazba',showFeedback));
 st.appendChild(mk('front-quit','Konec hry',()=>{
  if(frontSession&&!confirm('Opravdu ukončit hru? Neuložený postup se ztratí.'))return;
  autosave();window.close();setTimeout(()=>{location.replace('about:blank');},150);
 }));
}

// --- nabídka po Esc: uprostřed obrazovky ---
function openPauseMenu(){
 if(editorMode||(typeof editorReturn!=='undefined'&&editorReturn))return basePauseMenu.apply(this,arguments);
 gameMenu('Menu města','',[['Uložit',saveGame],['Načíst',loadGame],['Hlavní menu',showFront],['Tipy',showTips],['Nastavení',openSettings],['Zpětná vazba',openFeedback],['Zavřít',()=>{}]]);
 const bs=document.querySelectorAll('#game-dialog-body button'),z=bs[bs.length-1];
 if(z&&z.textContent==='Zavřít'){const sp=document.createElement('span');sp.textContent='(Esc)';sp.style.cssText='position:absolute;right:14px;top:50%;transform:translateY(-50%);font-size:11px;opacity:.6';z.style.position='relative';z.appendChild(sp);}
}
// --- zpětná vazba: formulář, odeslání jako GitHub issue nebo zkopírování textu ---
const FEEDBACK_REPO='Mr-Kothy/Mud-and-Slop';
function feedbackInfo(){
 const L=['Verze hry: '+GAME_VERSION,'Prohlížeč: '+navigator.userAgent,'Okno: '+innerWidth+'×'+innerHeight+' (dpr '+(devicePixelRatio||1)+')'];
 try{L.push('Stav: '+(frontOpen()?'hlavní menu':'ve hře')+(typeof missionId!=='undefined'&&missionId!==null?', mise '+missionId:', volná hra')+', mapa '+mapW+'×'+mapH);}catch(_){}
 try{if(!frontOpen()&&state)L.push('Město: zlato '+Math.round(state.gold)+(state.speed!==undefined?', rychlost '+state.speed:''));}catch(_){}
 return L.join('\n');
}
function feedbackForm(onBack){
 const f=document.createElement('div');f.className='front-stack feedback-form';f.style.cssText='display:flex;flex-direction:column;gap:8px;text-align:left;width:100%';
 const css='font:13px Georgia,serif;background:#1d1a14;color:#eee2ca;border:1px solid #6b5a3a;border-radius:3px;padding:7px;width:100%;box-sizing:border-box';
 const sel=document.createElement('select');sel.style.cssText=css;for(const k of ['Chyba','Nápad','Vyvážení hry','Jiné']){const o=document.createElement('option');o.textContent=k;sel.appendChild(o);}
 const ta=document.createElement('textarea');ta.rows=6;ta.maxLength=3000;ta.placeholder='Popiš, co se stalo, nebo co bys změnil…';ta.style.cssText=css+';resize:vertical;min-height:90px';
 const lab=document.createElement('label');lab.style.cssText='font:12px Georgia,serif;color:#cdbb97;display:flex;gap:6px;align-items:center;cursor:pointer';
 const chk=document.createElement('input');chk.type='checkbox';chk.checked=true;lab.append(chk,'Přiložit údaje o hře (verze, prohlížeč, rozlišení)');
 const msg=document.createElement('div');msg.style.cssText='font:12px Georgia,serif;color:#cdbb97;min-height:15px';
 for(const el of [ta,sel,chk])for(const ev of ['keydown','keyup','keypress'])el.addEventListener(ev,e=>e.stopPropagation());
 const text=()=>{let s=ta.value.trim();if(chk.checked)s+=(s?'\n\n':'')+'---\n'+feedbackInfo();return s;};
 const copy=async()=>{try{await navigator.clipboard.writeText('['+sel.value+'] '+text());return true;}catch(_){ta.select();try{return document.execCommand('copy');}catch(__){return false;}}};
 const mkb=(t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;return b;};
 const send=mkb('Odeslat přes GitHub',async()=>{
  if(!ta.value.trim()){msg.textContent='Napiš nejdřív pár slov.';ta.focus();return;}
  const title='['+sel.value+'] '+ta.value.trim().split('\n')[0].slice(0,70);let body=text();if(body.length>6000)body=body.slice(0,6000)+'…';
  const url='https://github.com/'+FEEDBACK_REPO+'/issues/new?title='+encodeURIComponent(title)+'&body='+encodeURIComponent(body);
  const ok=await copy();window.open(url,'_blank','noopener');
  msg.textContent='Otevřela se stránka GitHubu (potřebuješ účet).'+(ok?' Text je i ve schránce.':'');
 });
 const cp=mkb('Zkopírovat text',async()=>{msg.textContent=ta.value.trim()?((await copy())?'Zkopírováno do schránky.':'Kopírování se nepodařilo, označ text ručně.'):'Napiš nejdřív pár slov.';});
 f.append(sel,ta,lab,send,cp,mkb('Zpět',onBack),msg);
 return f;
}
function showFeedback(){
 const c=frontButtons('<h1>Zpětná vazba</h1><div id="front-fb"></div>');
 c.querySelector('#front-fb').appendChild(feedbackForm(showFront));
 gameDialog.hidden=true;
}
function openFeedback(){
 gameDialog.hidden=false;gameDialog.classList.add('pause-menu');
 const ttl=document.getElementById('game-dialog-title'),body=document.getElementById('game-dialog-body');
 if(ttl)ttl.textContent='Zpětná vazba';
 body.replaceChildren(feedbackForm(()=>{openPauseMenu();}));
}
// --- na hlavní obrazovce žádný hover nad městem ---
window.addEventListener('mousemove',e=>{if(frontOpen()){try{hoverTile=null;}catch(_){}e.stopImmediatePropagation();}},true);




