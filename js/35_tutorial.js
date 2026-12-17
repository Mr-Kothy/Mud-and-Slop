
// Tutoriál: samostatné tlačítko v hlavním menu; stavby se odemykají krok za krokem.
(function(){
const done=t=>t&&t.building&&!(t.construction<100);
const all=()=>state.grid.flat();
const has=(id)=>all().some(t=>t.building===id&&!t.owner&&done(t));
const count=(id)=>all().filter(t=>t.building===id&&!t.owner).length;
const homes=()=>all().filter(t=>t.building==='house'&&!t.owner&&done(t)&&!t.burning);
const pickHouse=near=>{
 const hs=homes().sort((a,b)=>b.pop-a.pop);if(!hs.length)return null;
 if(!near)return hs[0];
 return hs.slice().sort((a,b)=>(Math.abs(a.x-near.x)+Math.abs(a.y-near.y))-(Math.abs(b.x-near.x)+Math.abs(b.y-near.y)))[0];
};
const STEPS=[
 {title:'Vítej v osadě',tools:[],manual:true,text:'Povedeš malé město v pohraničí. Mapu posouváš tažením myši, přibližuješ kolečkem a natáčíš tlačítky v horní liště. Vpravo nahoře je pauza a rychlost času. Nic nespěchá: hru můžeš kdykoli pozastavit, číst a pak pokračovat. Stavby se ti budou odemykat postupně.'},
 {title:'Palác',tools:['palace'],text:'Začni palácem, sídlem správy a městskou pokladnou. První je zdarma. V panelu Počáteční stavby vyber Palác a klikni na volné rovné místo (zabere 2 × 2 pole). Odtud budou vycházet stavitelé. Palác dává městu 5 stálých obyvatel, kteří nikdy neodejdou.',done:()=>count('palace')>0,hint:'postav palác'},
 {title:'Sklad',tools:['palace','yard'],text:'Sklad drží suroviny: dřevo, kámen, obilí a chmel. Pojme nejvýš 4 druhy a celkem 2000 jednotek. Je zdarma a převezme startovní zásoby. Každá stavba se platí groši z pokladny a navíc dřevem a kamenem ze skladu, takže bez skladu se nic dalšího nepostaví.',done:()=>count('yard')>0,hint:'postav sklad'},
 {title:'Sýpka',tools:['granary'],text:'Sýpka je třetí úvodní stavba zdarma; najdeš ji v panelu Počáteční stavby za Skladem. Skladuje veškeré jídlo (obilí, chléb, uzeniny): nejvýš 4 druhy a celkem 1000 jednotek. Převezme startovní jídlo. Když sklad nebo sýpka zboží nepřijme, vozík čeká na cestě a nad ním se objeví hlášení; postav další. V zimě lidé jedí víc, proto sýpky plň včas.',done:()=>count('granary')>0,hint:'postav sýpku'},
 {title:'Cesty',tools:['road'],text:'Cesty jsou páteř města. Stavitelé, vozy i pracovníci chodí po nich. Vyber Cestu a tažením propoj palác, sklad i sýpku. Cesta musí sousedit se stranou budovy.',done:()=>{const p=all().find(t=>t.building==='palace'),y=all().find(t=>t.building==='yard'),g=all().find(t=>t.building==='granary');return p&&y&&g&&hasRoadAccess(p.x,p.y)&&hasRoadAccess(y.x,y.y)&&hasRoadAccess(g.x,g.y);},hint:'napoj palác, sklad i sýpku na cestu'},
 {title:'První domy',tools:['house'],text:'Domy stav nejvýš dva kroky od cesty. Lidé přicházejí branou na okraji mapy a obydlí je, jakmile je dům hotový. Postav tři domy. Stavba chvíli trvá; čas si můžeš zrychlit tlačítkem rychlosti.',done:()=>count('house')>=3,hint:'postav tři domy'},
 {title:'Voda',tools:['well'],text:'Lidé potřebují vodu. Studna zásobuje domy do čtyř polí kolem sebe. Voda ze studny je první podmínka rozvoje domu; bez ní zůstane dům na nejnižším stupni.',done:()=>has('well'),hint:'dokonči studnu'},
 {title:'Hospodářství a pole',tools:['farm','field'],text:'Hospodářství 1 × 1 vyrábí potraviny. Pole k němu stavíš do dvou polí od něj, tažením jich můžeš položit víc. Před stavbou polí si v nabídce zvol plodinu. Sklizené obilí je rovnou jídlo a hospodářství ho vozí do sýpky; část míří do mlýna na mouku.',done:()=>count('farm')>0&&count('field')>=3,hint:'hospodářství a aspoň tři pole'},
 {title:'Tržiště',tools:['market'],text:'Jídlo samo domů nedojde. Tržiště si bere zásoby ze sýpky (chléb přednostně) a obchůzkami je roznáší do domů v okolí. Postav ho blízko domů a napoj na cestu.',done:()=>has('market'),hint:'dokonči tržiště'},
 {title:'Mlýn a pekárna',tools:['mill','bakery'],text:'Obilí je jídlem hned po sklizni, ale na rozvoj domů je potřeba chléb. Mlýn mele obilí na mouku, pekárna z ní peče chléb a vozí ho do sýpky, odkud ho tržiště roznese. Postav obě budovy u cesty.',done:()=>has('mill')&&has('bakery'),hint:'dokonči mlýn i pekárnu'},
 {title:'Rozvoj domů',tools:[],manual:true,text:'Domy se rozvíjejí po stupních. Z úrovně 0 na 1 stačí voda. Z úrovně 1 na 2 potřebuje dům vodu ze studny a chléb z tržiště. Další stupně chtějí kapli, ponocného, ovoce a další zboží. Klikni na dům a v panelu uvidíš, co mu právě chybí.'},
 {title:'Lidé a práce',tools:[],manual:true,text:'Nahoře vidíš počet obyvatel a poměr pracovníků k pracovním místům. Dílny a sklady potřebují lidi z domů v okolí; čím dál dům leží, tím menší docházka. Panel u zvolené budovy ukazuje, co jí chybí.'},
 {title:'Dřevo a kámen',tools:['wood','quarry'],text:'Dřevorubec stojí u lesa a u cesty, kamenolom na skále s cestou vedle. Vozí materiál do skladu. Kdo má dost dřeva a kamene, může stavět víc. Pokud na mapě les nebo skála chybí, můžeš pokračovat dál bez nich.',done:()=>has('wood'),hint:'dokonči dřevorubce',skip:true},
 {title:'Lovecká chata',tools:['hunt'],text:'Lovecká chata může stát na libovolném volném rovném poli, i bez cesty. Lovec chodí s lukem na jeleny a kance do pěti polí od chaty a maso nosí do solírny nebo uzenářství. Zvěř se drží u svého domova a po čase se tam obnoví.',done:()=>has('hunt'),hint:'dokonči chatu lovců',skip:true},
 {title:'Solná huť a Solírna',tools:['saltworks','salting'],text:'Solná huť vaří sůl, Solírna z čerstvého masa a soli dělá solené maso. Maso dozraje v sudu a hotové jídlo se odveze do sýpky. Obě budovy potřebují cestu u stavby.',done:()=>has('saltworks')&&has('salting'),hint:'dokonči obě budovy',skip:true},
 {title:'Daně a zima',tools:['taxoffice','chapel'],manual:true,text:'Domy platí daně, které vybírá berní úřad. V kalendáři nahoře sleduj roční období: zima zvyšuje spotřebu jídla, takže sýpky plň včas. Kaple posiluje víru, kterou vyšší stupně domů potřebují. Stavby si můžeš vyzkoušet.'},
 {title:'Požár: strážnice',tools:['watch'],text:'Dům může začít hořet, a když se oheň rozšíří, shoří celé čtvrti. Strážnice obsazená pracovníky pošle hlídku ke každému požáru v okruhu 10 polí. Hlídka doběhne k ohni i mimo cesty a uhasí ho. Postav strážnici poblíž domů a napoj ji na cestu.',done:()=>has('watch'),hint:'dokonči strážnici'},
 {title:'Zkouška ohně',tools:[],skip:true,text:'Právě jsme zapálili jeden dům. Sleduj, jak hlídka vyběhne ze strážnice, doběhne k ohni a uhasí ho. Kdyby strážnice neměla dost pracovníků nebo byl dům mimo okruh 10 polí, oheň se bude šířit. Riziko požáru ukáže pohled Riziko požáru v nabídce Pohledy.',onEnter:tu=>{tu.live=tu.live||{};tu.live.fire=true;const w=all().find(t=>t.building==='watch'&&done(t)),h=pickHouse(w);if(h){tu.fireTile=h;try{ignite(h);}catch(e){}}},done:()=>{const f=state.tutorial&&state.tutorial.fireTile;return !!f&&!f.burning&&!!f.building;},hint:'počkej, až hlídka oheň uhasí'},
 {title:'Nemoci',tools:['medic'],text:'V přelidněných domech bez vody a jídla se šíří nemoc. Nemocní obyvatelé slábnou a dům nakonec vymře. Jeden dům jsme právě nakazili. Felčar obchází nejbližší ulice a léčí. Postav felčara u cesty poblíž domů. Pohled Nemocnost ukáže, kde se nemoc šíří.',onEnter:tu=>{tu.live=tu.live||{};tu.live.sick=true;const h=pickHouse(null);if(h){h.disease=Math.max(h.disease||0,55);}},done:()=>has('medic'),hint:'dokonči felčara'},
 {title:'Zločin',tools:['court'],text:'Zločin roste v přelidněných čtvrtích a tam, kde lidé hladoví. Při vysokém zločinu domy odvádějí menší daně. Jeden dům jsme právě rozbouřili. Rychtář s hlídkou zločin potlačuje; postav Rychtu u cesty. Pohled Zločin ukáže nejhorší čtvrti.',onEnter:tu=>{const h=pickHouse(null);if(h){h.crime=Math.max(h.crime||0,80);}},done:()=>has('court'),hint:'dokonči rychtu'},
 {title:'Hotovo',tools:null,manual:true,final:true,text:'Základy znáš. Teď se odemknou všechny stavby a můžeš hrát volně. Další mapy najdeš v nabídce Kampaň nebo Volná hra.'}
];
function allowed(step){
 const set=new Set(['demolish']);
 for(let i=0;i<=step;i++){const s=STEPS[i];if(!s)break;if(s.tools===null)return null;for(const t of s.tools)set.add(t);}
 return set;
}
const origTB=toolBlock;
toolBlock=function(id,hasR){
 const tu=state&&state.tutorial;
 if(tu&&!editorMode){const a=allowed(tu.step);if(a&&!a.has(id)&&id!=='demolish')return {hide:true,reason:null};}
 return origTB(id,hasR);
};
const origShow=showFront;
showFront=function(){
 origShow();
 const st=document.querySelector('#front-content .front-stack');if(!st||st.querySelector('#front-tutorial'))return;
 const b=document.createElement('button');b.id='front-tutorial';b.textContent='Tutoriál';b.onclick=startTutorial;
 st.insertBefore(b,st.querySelector('#front-play')||st.firstChild);
};
let starting=false;
const origSM=startMission;
startMission=function(...a){
 const r=origSM(...a);
 if(!starting){state.tutorial=null;shown=-1;const b=document.getElementById('tutorial-box');if(b)b.remove();try{buildToolUI();}catch(e){}}
 return r;
};
function startTutorial(){
 starting=true;try{startMission(null,0);}finally{starting=false;}
 state.tutorial={step:0,live:{},entered:{}};state.speed=1;shown=-1;
 enter();
}
function enter(){try{buildToolUI();refreshAvailability(true);}catch(e){}render(true);}
const css=document.createElement('style');
css.textContent='#tutorial-box{position:absolute;left:12px;bottom:56px;width:330px;max-width:calc(100% - 24px);z-index:40;background:#252219;color:#eee2ca;border:1px solid #a18b64;padding:10px 12px;font:13px/1.45 Georgia,serif;box-shadow:0 2px 10px rgba(0,0,0,.45)}#tutorial-box h4{margin:2px 0 6px;font-size:15px;color:#e6c068}#tutorial-box .tut-n{font-size:11px;color:#b8a888;cursor:grab;padding-bottom:4px;touch-action:none}#tutorial-box .tut-n:active{cursor:grabbing}#tutorial-box p{margin:0 0 8px}#tutorial-box .tut-wait{font-size:12px;color:#c9b88f;margin-bottom:8px}#tutorial-box .tut-actions{display:flex;gap:6px;flex-wrap:wrap}#tutorial-box button{font:inherit;font-size:12px;padding:3px 12px;cursor:pointer}#tutorial-box button:disabled{opacity:.4;cursor:not-allowed}';
document.head.appendChild(css);
let shown=-1;
function box(){
 let b=document.getElementById('tutorial-box');
 if(!b){b=document.createElement('div');b.id='tutorial-box';(document.getElementById('canvas-wrap')||document.body).appendChild(b);
  try{const p=JSON.parse(localStorage.getItem('ms_tut_pos')||'null');if(p){b.style.left=p[0]+'px';b.style.top=p[1]+'px';b.style.bottom='auto';}}catch(e){}
  b.addEventListener('pointerdown',e=>{
   if(!e.target.classList.contains('tut-n'))return;
   const r=b.getBoundingClientRect(),w=b.parentElement.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
   b.setPointerCapture(e.pointerId);
   const move=ev=>{const x=Math.max(0,Math.min(w.width-b.offsetWidth,ev.clientX-w.left-dx)),y=Math.max(0,Math.min(w.height-40,ev.clientY-w.top-dy));b.style.left=x+'px';b.style.top=y+'px';b.style.bottom='auto';};
   const up=()=>{b.removeEventListener('pointermove',move);b.removeEventListener('pointerup',up);try{localStorage.setItem('ms_tut_pos',JSON.stringify([parseFloat(b.style.left),parseFloat(b.style.top)]));}catch(e){}};
   b.addEventListener('pointermove',move);b.addEventListener('pointerup',up);
  });
 }
 return b;
}
function endTutorial(){state.tutorial=null;shown=-1;const b=document.getElementById('tutorial-box');if(b)b.remove();enter2();}
function enter2(){try{buildToolUI();refreshAvailability(true);}catch(e){}}
function advance(){state.tutorial.step++;if(state.tutorial.step>=STEPS.length){endTutorial();return;}try{sfx('click');}catch(e){}enter();}
const canNext=s=>!!(s.manual||s.skip||(s.done&&s.done()));
function refreshButtons(){
 const tu=state.tutorial,b=document.getElementById('tutorial-box');if(!tu||!b)return;
 const s=STEPS[tu.step],n=b.querySelector('#tut-next'),w=b.querySelector('#tut-wait');
 if(n)n.disabled=!canNext(s);
 if(w)w.textContent=s.done&&s.done()?'Splněno ✓':'Splň úkol: '+s.hint+'.';
}
function render(force){
 const tu=state.tutorial;if(!tu)return;
 if(!force&&shown===tu.step)return;
 shown=tu.step;const s=STEPS[tu.step],b=box();
 tu.entered=tu.entered||{};
 if(s.onEnter&&!tu.entered[tu.step]){tu.entered[tu.step]=1;try{s.onEnter(tu);}catch(e){}}
 b.innerHTML=`<div class="tut-n" title="Tažením přesuneš okno">⠿ Tutoriál · krok ${tu.step+1} / ${STEPS.length}</div><h4>${s.title}</h4><p>${s.text}</p>`+(s.manual?'':'<div class="tut-wait" id="tut-wait"></div>')+`<div class="tut-actions"><button id="tut-back">Zpět</button><button id="tut-next">${s.final?'Dokončit':'Dále'}</button></div>`;
 const back=b.querySelector('#tut-back'),next=b.querySelector('#tut-next');
 back.disabled=tu.step===0;
 back.onclick=()=>{if(state.tutorial&&state.tutorial.step>0){state.tutorial.step--;enter();}};
 next.onclick=()=>{if(canNext(STEPS[state.tutorial.step]))advance();};
 refreshButtons();
}
setInterval(()=>{
 try{
  const tu=state&&state.tutorial,f=document.getElementById('tutorial-box');
  if(!tu||frontOpen()||editorMode){if(f)f.style.display='none';return;}
  if(f)f.style.display='';
  render(false);
  refreshButtons();
 }catch(e){}
},500);
if(frontOpen())showFront();
{const sc=document.createElement('script');sc.src='js/39_core_rules.js';sc.async=false;document.head.appendChild(sc);}
})();
