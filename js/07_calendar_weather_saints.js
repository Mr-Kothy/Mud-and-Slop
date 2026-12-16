const seasons=[{name:'Zima',growth:.17,use:1.28,loss:.22,color:'#c4cbd0'},{name:'Jaro',growth:1.05,use:1,loss:.65,color:'#98b078'},{name:'Léto',growth:1.28,use:1.15,loss:1.35,color:'#b3a468'},{name:'Podzim',growth:.85,use:1.07,loss:.8,color:'#a58c64'}];
function season(){return seasons[Math.floor(((state.month+1)%12)/3)];}
const climateStops=seasons.map((s,i)=>({...s,winter:i===0?1:0,water:[.85,1,1.4,1][i]}));
function seasonBlend(){
 const time=((state.month+1)%12)+Math.max(0,Math.min(1,state.dayTick/MONTH_TIME)),mid=(time-1.5+12)%12/3;
 const n=Math.floor(mid),u=mid-n,f=u*u*(3-2*u),a=climateStops[n],b=climateStops[(n+1)%4];
 const out={name:season().name};for(const k of ['growth','use','loss','winter','water'])out[k]=a[k]+(b[k]-a[k])*f;
 const parse=v=>v.match(/[\da-f]{2}/gi).map(x=>parseInt(x,16));const c=parse(a.color),d=parse(b.color);out.color=`rgb(${c.map((v,i)=>Math.round(v+(d[i]-v)*f)).join(',')})`;return out;
}
let renderWeather=null,calendarOpen=false,calendarTimer=0;
const seasonNotes={Jaro:'Půda se otepluje, pole zrychlují a zimní zvýšená spotřeba odeznívá.',Léto:'Nejrychlejší růst. Domy spotřebují víc vody a skladovaný chléb se rychleji kazí.',Podzim:'Pole zpomalují a chléb vydrží déle než v létním teplé.',Zima:'Růst polí je nejpomalejší. Domy rychleji spotřebují jídlo, ale chléb v sýpce déle vydrží.'};
function yearPosition(){return ((((state.month+1)%12)+state.dayTick/MONTH_TIME)/12)*100;}
function calendarPanel(){
 const first=!calendarOpen;calendarOpen=true;saintsOpen=false;milestoneOpen=false;state.selected=null;focusedWalker=null;detail.hidden=false;detail.classList.remove('wide');
 const w=seasonBlend(),where=yearPosition(), pct=n=>Math.round(n*100)+' %';
 document.getElementById('inspector').innerHTML=uiHead('garden',`${MONTHS[state.month]} ${state.year}`,uiChip(w.name,'info'))+`<span class="year-strip"><i title="Zima"></i><i title="Jaro"></i><i title="Léto"></i><i title="Podzim"></i><b style="left:${where}%"></b></span><p class="note" style="margin:8px 0 4px">${seasonNotes[w.name]}</p>`+uiSec('cal-eff','Vliv ročního období',uiMeter('Růst plodin',w.growth*100/1.2,w.growth>=.7?'ok':w.growth>=.35?'warn':'bad').replace(/<b>\d+ %<\/b>/,`<b>${pct(w.growth)}</b>`)+uiKV('Spotřeba jídla v domech',pct(w.use))+uiKV('Spotřeba vody v domech',pct(w.water))+uiKV('Kažení chleba v sýpce',pct(w.loss)),true)+uiSec('cal-note','Poznámka',`<p class="ui-flavour" style="border:0;margin:0;padding:0">100 % je základní tempo. Vliv počasí se mezi obdobími mění postupně; podklad pole působí navíc.</p>`,false)+(editorMode?uiSec('cal-set','Nastavit datum',`<div class="month-grid">${MONTHS.map((n,i)=>`<button data-month="${i}" class="${i===state.month?'active':''}">${n.slice(0,3)}</button>`).join('')}</div><div class="year-row"><button id="year-minus">−</button><input id="year-input" type="number" min="1" max="9999" value="${state.year}"><button id="year-plus">+</button></div>`,true):'');

 if(editorMode){const inspector=document.getElementById('inspector'),apply=()=>{state.dayTick=0;updateUI();render();calendarPanel();};
  for(const b of inspector.querySelectorAll('[data-month]'))b.onclick=()=>{state.month=Number(b.dataset.month);apply();};
  const yi=inspector.querySelector('#year-input'),setY=v=>{state.year=Math.max(1,Math.min(9999,Math.round(Number(v))||state.year));apply();};
  inspector.querySelector('#year-minus').onclick=()=>setY(state.year-1);inspector.querySelector('#year-plus').onclick=()=>setY(state.year+1);yi.onchange=()=>setY(yi.value);}
 if(first){const a=detail.offsetParent.getBoundingClientRect(),b=document.getElementById('calendar-btn').getBoundingClientRect(),dw=detail.offsetWidth,[x,y]=overlayPosition(b.left+b.width/2-a.left-dw/2,b.bottom-a.top+6,dw,detail.offsetHeight,a);Object.assign(detail.style,{left:x+'px',top:y+'px',right:'auto',bottom:'auto',transform:'none'});detail.dataset.cal='1';}
}
setInterval(()=>{if(!calendarOpen&&detail.dataset.cal){delete detail.dataset.cal;Object.assign(detail.style,{left:'',top:'',right:'',bottom:'',transform:''});}},120);

const saints={
 wenceslas:{name:'Sv. Václav',sign:'✦',goal:'Alespoň 75 % obyvatel má vodu; město má nejméně 50 obyvatel.',gift:'O čtvrtinu vyšší daňový příjem.'},
 nicholas:{name:'Sv. Mikuláš',sign:'✚',goal:'Alespoň 70 % obyvatel má jídlo, ve skladech je 40 jídla a město má nejméně 35 obyvatel.',gift:'Poloviční kažení chleba v sýpkách.'},
 martin:{name:'Sv. Martin',sign:'♞',goal:'Alespoň 80 % obyvatel má jídlo; město má nejméně 40 obyvatel.',gift:'O čtvrtinu pomalejší úbytek zásob jídla v domech.'},
 barbara:{name:'Sv. Barbora',sign:'♜',goal:'Alespoň 60 % obyvatel žije v domech pod dohledem ponocných. Navíc 40 obyvatel, připojený lom a 30 kamene.',gift:'Každý vůz z lomu přiveze o 4 kameny víc.'},
 elizabeth:{name:'Sv. Alžběta',sign:'✿',goal:'Alespoň 70 % obyvatel má duchovní péči; město má nejméně 35 obyvatel.',gift:'Duchovní péče v domech ubývá o polovinu pomaleji.'},
 george:{name:'Sv. Jiří',sign:'⚔',goal:'Alespoň 80 % obyvatel žije v domech se zločinem do 20 %. Město má nejméně 50 obyvatel a fungující rychtu.',gift:'Zločin během požehnání narůstá dvakrát pomaleji.'}
};
let chosenSaint='wenceslas', saintsOpen=false, saintFocus=null;
function activeBless(key){return (state.blessings?.[key]?.left||0)>0;}
function saintMetrics(){
 const all=state.grid.flat(),homes=all.filter(t=>HOMES.includes(t.building)&&t.pop>=1&&!t.burning),pop=homes.reduce((n,t)=>n+Math.floor(t.pop),0);
 const count=fn=>homes.reduce((n,t)=>n+(fn(t)?Math.floor(t.pop):0),0), pct=n=>Math.floor(100*n/Math.max(1,pop));
 const bread=Math.floor(all.reduce((a,t)=>a+(['granary','market'].includes(t.building)&&!t.burning?t.stock:0),0));
 const stone=all.filter(t=>t.building==='yard').reduce((n,t)=>n+(t.stone||0),0);
 const quarry=all.some(t=>t.building==='quarry'&&hasRoadAccess(t.x,t.y)&&!t.burning),court=all.some(t=>t.building==='court'&&hasRoadAccess(t.x,t.y)&&!t.burning);
 const water=count(t=>t.water>10),food=count(t=>t.food>10),watch=count(t=>t.watchCover>0),faith=count(t=>t.faith>10),safe=count(t=>(t.crime||0)<=20);
 function goal(n,minP,minN,label,extras=[]){return {ok:pop>=minN&&100*n>=minP*pop&&extras.every(e=>e[0]),lines:[`${label}: ${n} z ${pop} (${pct(n)} %) · požadováno ${minP} %`,`Obyvatelé: ${pop} / ${minN}`,...extras.map(e=>e[1])]};}
 return {wenceslas:goal(water,75,50,'Zásobení vodou'),nicholas:goal(food,70,35,'Zásobení jídlem',[[bread>=40,`Jídlo (chléb nebo zvěřina): ${bread} / 40`]]),martin:goal(food,80,40,'Zásobení jídlem'),barbara:goal(watch,60,40,'Pod dohledem ponocných',[[quarry,`Připojený lom: ${quarry?'ano':'ne'}`],[stone>=30,`Kámen: ${stone} / 30`]]),elizabeth:goal(faith,70,35,'Duchovní péče'),george:goal(safe,80,50,'Obyvatelé v bezpečných domech',[[court,`Připojená rychta: ${court?'ano':'ne'}`]])};
}
function blessedTick(dt){
 state.blessings||={};for(const v of Object.values(state.blessings)){v.left=Math.max(0,v.left-dt);v.cool=Math.max(0,v.cool-dt);}
 state.saintTimer=(state.saintTimer||0)-dt;if(state.saintTimer>0)return;state.saintTimer=1;
 const all=state.grid.flat(),achieved=Object.fromEntries(Object.entries(saintMetrics()).map(([k,v])=>[k,v.ok]));
 for(const [key,ok] of Object.entries(achieved)){
  const shrine=all.find(t=>['chapel','church'].includes(t.building)&&!t.burning&&hasRoadAccess(t.x,t.y)&&(t.patron||'wenceslas')===key);
  if(shrine&&ok&&!(state.blessings[key]?.cool>0)){
   state.blessings[key]={left:MONTH_TIME*(shrine.building==='church'?24:12),cool:MONTH_TIME*60};showToast(`${saints[key].name}: město získalo požehnání.`,shrine);
  }
 }
}
function showSaints(build=null,focus=build?null:saintFocus){
 calendarOpen=false;saintsOpen=true;milestoneOpen=false;focusedWalker=null;state.selected=null;detail.hidden=false;detail.classList.toggle('wide',!focus);
 const box=document.getElementById('inspector');
 const church=state.grid.flat().some(t=>t.building==='church'&&!t.burning);
 const chapel=state.grid.flat().some(t=>t.building==='chapel'&&!t.burning);
 const metrics=saintMetrics();
 const note=!church?(chapel?'Kostel zatím nemáš. Kaple už mohou svým patronům získávat požehnání.':'Zatím nemáš kostel ani kapli. Bez svatyně patron požehnání neudílí.'):'Kostel už ve městě stojí. Nová volba nemění patrocinium stávajících staveb.';
 box.innerHTML=uiHead('church',build?'Vyber patrona · '+(build==='church'?'Kostel':'Kaple'):focus?saints[focus].name:'Patroni města',uiChip('Předvolený: '+saints[chosenSaint].name,'info'))+`<p class="note" style="margin:0 0 8px">${note}</p><div class="saint-grid${focus?' one':''}">${Object.entries(saints).filter(([id])=>!focus||id===focus).map(([id,a])=>{const [img,ref]=portraitFiles[id],b=state.blessings?.[id];return `<article class="saint-card"><a target="_blank" rel="noopener" href="${ref}"><img loading="lazy" src="${img}" alt="${a.name} · dobové vyobrazení" onerror="this.hidden=true;this.parentElement.textContent='${a.sign}';"></a><strong>${a.name}</strong><div class="saint-req"><b>Podmínka</b><br>${a.goal}<br><span style="color:${metrics[id].ok?'#b5cd8c':'#eadbb7'}">${metrics[id].lines.join('<br>')}</span></div><div class="saint-gift"><b>Požehnání</b><br>${a.gift}</div><small>${b?.left>0?'Požehnání: zbývá '+Math.ceil(b.left/MONTH_TIME)+' měs.':b?.cool>0?'Další možné požehnání za '+Math.ceil(b.cool/MONTH_TIME)+' měs.':'Bez požehnání'}</small><button data-patron="${id}">${build?'Zvolit a umístit':focus?'Vybrán':'Zvolit patrona'}</button></article>`;}).join('')}</div>${focus&&!build?'<button id="all-saints">Všichni sví</button>':''}`;
 const back=box.querySelector('#all-saints');if(back)back.onclick=()=>{saintFocus=null;showSaints();};
 for(const b of box.querySelectorAll('[data-patron]'))b.onclick=()=>{chosenSaint=b.dataset.patron;saintFocus=chosenSaint;if(build){closeDetail();state.tool=build;buildToolUI();}else showSaints();};
}
