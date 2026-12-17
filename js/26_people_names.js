const FAMILY_NAMES=['Keller','Weber','Müller','Schmidt','Bauer','Fischer','Wagner','Zimmermann','Schneider','Becker','Hofmann','Vogt','Brandt','Ebner','Reiter','Lindner','Maurer','Kovář','Mlynář','Tesař','Rybář','Novotný','Dvořák','Svoboda','Horák','Pospíšil','Procházka','Vlk','Kříž','Sedlák','Hrnčíř','Krejčí','Řezník','Pekař','Štěpán','Kolář','Hájek','Beran','Soukup','Hanzl'];
const M_FIRST=['Heinrich','Konrad','Ulrich','Jakob','Matyáš','Petr','Hermann','Mikuláš','Martin','Dietrich','Hans','Otto','Bedřich','Václav','Vít','Jindřich','Kryštof','Šimon'];
const F_FIRST=['Elsbeth','Anežka','Greta','Anna','Kateřina','Adelheid','Irmgard','Markéta','Dorota','Barbora','Lidmila','Ludmila','Eliška','Bohdana'];
const famPlural=n=>/ý$/.test(n)?n.slice(0,-1)+'ých':/í$/.test(n)?n+'ch':/a$/.test(n)?n.slice(0,-1)+'ů':n+'ů';
const famFem=n=>/ý$/.test(n)?n.slice(0,-1)+'á':/í$/.test(n)?n:/a$/.test(n)?n.slice(0,-1)+'ová':n+'ová';
function houseFamily(t){
 if(!t.family){
  const used=new Set(state.grid.flat().filter(q=>q.family&&q!==t).map(q=>q.family.name));
  let i=Math.floor(th(t.x,t.y,77)*FAMILY_NAMES.length);for(let n=0;n<FAMILY_NAMES.length&&used.has(FAMILY_NAMES[i%FAMILY_NAMES.length]);n++)i++;
  t.family={name:FAMILY_NAMES[i%FAMILY_NAMES.length],members:[]};
 }
 const f=t.family,want=Math.max(1,Math.min(8,Math.round(t.pop||1)));
 while(f.members.length<want){const j=f.members.length,fem=j%2===1,list=fem?F_FIRST:M_FIRST;f.members.push({first:list[Math.floor(th(t.x+j*3,t.y+j,78+j)*list.length)],fem,job:null});}
 f.plural=famPlural(f.name);return f;
}
const personName=(p,f)=>p.first+' '+(p.fem?famFem(f.name):f.name);
function houseLabel(t){return 'dům rodiny '+houseFamily(t).plural;}
function placeLabel(p){
 const q=root(getTile(p.x,p.y));if(!q)return `[${p.x}, ${p.y}]`;
 if(q.building==='house'&&q.pop>=1)return houseLabel(q);
 if(q.building)return q.building==='house'?'prázdný dům':(TOOLS.find(d=>d.id===q.building)?.name||q.building);
 return `[${p.x}, ${p.y}]`;
}
let houseCache={t:-1e9,list:[]};
function nearHouses(){const now=performance.now();if(houseCache.grid!==state.grid||now-houseCache.t>2500){houseCache={t:now,grid:state.grid,list:state.grid.flat().filter(t=>t.building==='house'&&t.pop>=1&&!t.owner)};}return houseCache.list.filter(h=>h.building==='house'&&h.pop>=1);}
function jobFor(person,house){
 if(person.job){const q=getTile(...person.job);if(q&&q.building&&TOOLS.find(d=>d.id===q.building)?.workers>0)return q;person.job=null;}
 const c=state.grid.flat().filter(t=>t.building&&!t.owner&&!t.burning&&!(t.construction<100)&&!['house','road','wall','field'].includes(t.building)&&(TOOLS.find(d=>d.id===t.building)?.workers>0)&&Math.abs(t.x-house.x)+Math.abs(t.y-house.y)<=18);
 if(!c.length)return null;const idx=Math.floor(th(house.x+person.first.length,house.y,91)*c.length);person.job=[c[idx].x,c[idx].y];return c[idx];
}
function adoptPerson(w){
 if(w.person)return;
 let h=w.homeTile&&w.homeTile.building==='house'?root(w.homeTile):null;
 if(!h){const hs=nearHouses();if(hs.length){const id=personSeq;h=hs[(id*7+3)%hs.length];}}
 if(!h)return;const f=houseFamily(h),idx=personSeq%f.members.length;w.person=f.members[idx];w.homeTile=h;w.personIdx=idx;
}

function buildingStaff(b){
 const def=TOOLS.find(d=>d.id===b.building),need=Math.min(12,def?.workers||0);if(!need)return {list:[],need:0};
 const list=[],hs=nearHouses().filter(h=>Math.abs(h.x-b.x)+Math.abs(h.y-b.y)<=22).sort((p,q)=>Math.abs(p.x-b.x)+Math.abs(p.y-b.y)-Math.abs(q.x-b.x)-Math.abs(q.y-b.y));
 for(const h of nearHouses()){const f=houseFamily(h);f.members.forEach((p,i)=>{if(p.job&&p.job[0]===b.x&&p.job[1]===b.y&&list.length<need)list.push({p,h,i,f});});}
 for(const h of hs){if(list.length>=need)break;const f=houseFamily(h);f.members.forEach((p,i)=>{if(!p.job&&list.length<need){p.job=[b.x,b.y];list.push({p,h,i,f});}});}
 return {list,need};
}
function peopleSection(b){
 if(!b.building||b.owner||b.construction<100)return '';
 if(b.building==='house'){if(b.pop<1)return '';const f=houseFamily(b);return uiSec('fam','Rodina',`<div class="person-list">${f.members.map((p,i)=>`<button type="button" onclick="showPersonAt(${b.x},${b.y},${i},${b.x},${b.y})">${personName(p,f)}</button>`).join('')}</div>`,true,f.members.length);}
 const {list,need}=buildingStaff(b);if(!need)return '';
 return uiSec('staff','Lidé v budově',list.length?`<div class="person-list">${list.map(e=>`<button type="button" onclick="showPersonAt(${e.h.x},${e.h.y},${e.i},${b.x},${b.y})">${personName(e.p,e.f)}<small>rodina ${e.f.plural}</small></button>`).join('')}</div>`:'<div class="note">Nikdo tu zatím nepracuje: v okolí chybí obyvatelé.</div>',true,`${list.length} / ${need}`);
}
function nearestRoad(x,y){let best=null,bd=9;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const q=getTile(x+i,y+j);if(q&&q.building==='road'&&!q.bridge){const d=Math.abs(i)+Math.abs(j);if(d<bd){bd=d;best=q;}}}return best;}
function showPersonAt(hx,hy,idx,bx,by){
 const house=root(getTile(hx,hy));if(!house||house.building!=='house')return;const f=houseFamily(house),p=f.members[idx];if(!p)return;
 const at=root(getTile(bx,by))||house;let r=findAdjacentRoad(at.x,at.y)||findAdjacentRoad(house.x,house.y)||nearestRoad(at.x,at.y)||nearestRoad(house.x,house.y);if(!r){showToast('K tomuto domu nevede cesta, osoba se na mapě nedá sledovat.');return;}
 const w={type:'resident',pseudo:true,where:at===house?'doma':'v práci',person:p,homeTile:house,name:personName(p,f),x:r.x,y:r.y,tx:r.x,ty:r.y,progress:1,mode:'idle'};
 calendarOpen=false;saintsOpen=false;detail.classList.remove('wide');milestoneOpen=false;state.selected=null;focusedWalker=w;detail.hidden=false;updateWalkerDetail();
}
function walkerRoutes(w){
 const now=performance.now();if(w._rt&&now-w._rt.t<1200)return w._rt;
 const rt={t:now,home:null,work:null};
 let st=getTile(w.x,w.y);if(!st||st.building!=='road')st=findAdjacentRoad(w.x,w.y)||nearestRoad(w.x,w.y);
 const h=w.homeTile?root(w.homeTile):null;
 let work=null;if(w.type!=='resident'&&w.home&&w.home.building&&!['house','road'].includes(w.home.building))work=root(w.home);else if(h&&w.person)work=jobFor(w.person,h);
 rt.homeTile=h;rt.workTile=work;
 if(st&&h){const r=findPathToBuilding(st,'house',q=>q===h);if(r)rt.home=r.path;}
 if(st&&work){const r=findPathToBuilding(st,work.building,q=>q===work);if(r)rt.work=r.path;}
 w._rt=rt;return rt;
}
function drawRoutes(w){
 const rt=walkerRoutes(w),z=cam.zoom,TM=performance.now()/1000;
 const line=(path,col,tile,label)=>{
  ctx.save();ctx.lineWidth=Math.max(2,2.4*z);ctx.strokeStyle=col;ctx.setLineDash([7*z,5*z]);ctx.lineDashOffset=-TM*18;ctx.globalAlpha=.92;
  if(path&&path.length){ctx.beginPath();path.forEach((q,i)=>{const a=gridToScreen(q.x,q.y);if(i)ctx.lineTo(a.x,a.y+16*z);else ctx.moveTo(a.x,a.y+16*z);});ctx.stroke();}
  ctx.setLineDash([]);
  if(tile){const cells=area(tile.x,tile.y,tile.building),set=new Set(cells);ctx.lineWidth=Math.max(2,2.2*z);ctx.strokeStyle=col;
   for(const q of cells){const p=corners(q);for(const [i,dx,dy] of [[0,0,-1],[1,1,0],[2,0,1],[3,-1,0]])if(!set.has(getTile(q.x+dx,q.y+dy))){ctx.beginPath();ctx.moveTo(...p[i]);ctx.lineTo(...p[(i+1)%4]);ctx.stroke();}}
   const c=gridToScreen(tile.x+(cells.length>1?.5:0),tile.y+(cells.length>1?.5:0)),bob=Math.sin(TM*4)*2*z;
   ctx.fillStyle=col;ctx.beginPath();ctx.arc(c.x,c.y-42*z+bob,5*z,0,Math.PI*2);ctx.fill();
   hudLabel(label,c.x,c.y-47*z+bob,'pin',col);
  }
  ctx.restore();
 };
 line(rt.home,'#6fc7ff',rt.homeTile,'Domov');line(rt.work,'#ffb25a',rt.workTile,'Práce');
}

function nameWalker(w){
  if(w.name)return w.name;
  if(!w.person&&w.type!=='settlers')adoptPerson(w);
  if(w.person){const f=houseFamily(w.homeTile);return w.name=personName(w.person,f);}
  const m=['Heinrich','Konrad','Ulrich','Jakob','Matthias','Peter','Hermann','Niklas','Martin','Dietrich','Hans','Otto','Friedrich'];
  const f=['Elsbeth','Agnes','Grete','Anna','Katharina','Adelheid','Irmgard'];
  const by=['am Bach','vom Rain','aus dem Tal','am Steg','vom Berg','zum Tor','am Anger'];
  const id=personSeq++, names=w.type==='food'?f:m;
  return w.name=names[id%names.length]+' '+by[Math.floor(id/names.length)%by.length];
}
function walkerProgress(w){return Math.min(1,w.progress+(state.speed?Math.min(.12,simDebt)*2.6:0));}
function walkerPoint(w){const f=walkerProgress(w),x=w.x+(w.tx-w.x)*f,y=w.y+(w.ty-w.y)*f,p=gridToScreen(x,y);p.y-=roadHeightAt(x,y)*cam.zoom;return p;}
function pickWalker(x,y){let best=null, nearest=Infinity;
  for(const w of state.walkers){const p=walkerPoint(w),d=Math.hypot(p.x-x,p.y+12*cam.zoom-y);if(d<=Math.max(6,13*cam.zoom)&&d<nearest){best=w;nearest=d;}}
  return best;
}
const extraLore={house:['Pod okapem stojí nádoba na déšť.','U dveří jsou šlápoty ještě z ranního bláta.'],field:['Mezi brázdami se občas zatřpytí střep.','Od kraje pole je slyšet ruch z cesty.'],wall:['Ve spárách se drží prach z cesty.'],water:['U roubení si lidé vyměňují zprávy dřív než na trhu.'],watch:['Noc je klidná, dokud někdo nezavolá z okna.'],market:['Pod jednou plachtou se váží, pod druhou se hlavně smlouvá.'],resident:['U rohu se zdrží o něco déle, než původně zamýšlel.'],settlers:['Děti už z vozu vyhlížejí první střechy.'],mill:['U prahu leží moučný prach i po dešti.'],bakery:['Na lavici chladnou bochníky v dlouhé řadě.'],yard:['Tesané kusy leží odděleně od hrubých.'],road:['Po suchu se prach zvedá až ke spodním okenicím.'],timber:['Čerstvé dřevo je cítit i přes pach koňské srsti.'],stone:['Na korbě zůstávají drobné úlomky a šedý prach.']};
function loreVariant(key,base,seed){const variants=[base,...(extraLore[key]||[])].filter(Boolean);return variants.length?variants[Math.abs(seed)%variants.length]:'';}
const voices={candle:['Svíčky pro kostel, ať je světlo na všechno!','Opatrně, vosk je citlivý na kýchání.','Dnes budou zářit všechny lavice.'],weapon:['Zbraně pro kasárna, uhněte!','Ostří je čerstvě nabroušené.'],soldier:['V klidu, tady jsem já.','Dnes je tu klid. Doufám, že tak zůstane.','Hradby jsou jen tak silné jako ti, kdo je hlídají.'],laborer:['Do skály se dá, když se ví kam.','Ještě pár úderů a bude tu rovno.','Až skončíme, dojdu do paláce pro mzdu.'],builder:['Pro trámy do skladu, pak rovnou na stavbu.','Doděláme, zajdu do paláce pro mzdu.','Poslední prkna a střecha bude hotová.'],bather:['Ještě pár ulic a lázně otevřeme.','Voda je teplá, kdo chce, může přijít.'],scribe:['Napíšu, co bude třeba; Dokument má váhu.','Kdo umí číst, tomu se nikdo nevysměje.'],drink:['Hospoda je otevřená. Kdo má žízeň, ať přijde.','Dneska čepujeme čerstvé, ještě z pivovaru.'],taxman:['Obcházím domy podle knihy. Co vyberu, patří do paláce.','Nesu seznam dlužných berní. Kde už platili, nezdržuji se.'],
 resident:['Jdu se projít. Z domu už dnes nemusím do práce.','Zastavím se na kus řeči, jestli soused bude doma.'],
 water:['Nesu vodu od studny. Kdo je u cesty, tomu doleju.','Ještě obejdu tuhle ulici a pak musím zpátky k rumpálu.'],
 food:['Nesu z tržiště chléb. Jestli něco zbyde, dojdu i k posledním dveřím.','Dnes mám plný koš. Uvidíme, jak dlouho mi vydrží.'],
 faith:['Obcházím domy. Někde mě pozvou dál, jinde promluvíme jen ve dveřích.','Jdu za lidmi do čtvrti, než bude čas vrátit se k modlitbě.'],
 watch:['Obcházím ulici a hlídám oheň. Když uvidím suť, dám se do úklidu.','Dívám se, kde nechali žhavé uhlí bez dozoru.'],
 reeve:['Jdu na obchůzku od rychty. Na tržišti se dnes schází dost lidí.','Držím se ulic. Tam je vidět, kde se někdo pokouší dělat neplechu.'],
 settlers:['Vezeme si truhlu, nářadí a pár slepic. Snad pro nás mají dům.','Přijíždíme od zemské cesty. Až vyložíme vůz, porozhlédneme se.'],
 raft:['Vedu klády po proudu. U břehu musím dát pozor, aby se nezachytily.','Dřevo je svázané. Teď hlavně nepustit bidlo a držet se v proudu.'],
 merchant:['Pluji po řece s nákladem. Tady jen proplouvám, dnes tu neskládám.','Po vodě povezu víc než na jediném voze. Proudu ale poroučet neumím.']
};
function speechFor(w){
 const v=voices[w.type],idx=[...(w.name||nameWalker(w))].reduce((a,c)=>a+c.charCodeAt(0),0)+Math.floor(Date.now()/16000);
 if(v&&w.type==='resident'){
   const t=getTile(w.x,w.y),near=t?[...neighbors(t.x,t.y),...neighbors(t.x,t.y).flatMap(n=>neighbors(n.x,n.y))].map(root).filter(q=>q?.building==='house'):[];
   if(near.some(q=>q.burning))return RES_LINES.fire[idx%3];
   if(near.some(q=>(q.crime||0)>65))return RES_LINES.crime[idx%3];
   if(t&&appeal(t)>=12)return RES_LINES.appeal[idx%3];
 }
 if(v)return v[idx%v.length];
 const role=roles[w.type];if(!role)return 'Jdu dál po své cestě.';
 const dest=w.target?TOOLS.find(q=>q.id===w.target.building)?.name:null;
 return dest?`Mám náklad a vím, kde ho vyložit. Můj cíl je ${dest.toLocaleLowerCase('cs-CZ')}.`:'Mám před sebou pochůzku. Pak se vrátím pro další práci.';
}
