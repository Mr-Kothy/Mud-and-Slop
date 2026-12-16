const GAME_BUILD2='0.112';
(function(){
{const o=frontButtons;frontButtons=function(h){const c=o(h);const v=c.querySelector('.game-ver');if(v)v.textContent='build '+GAME_BUILD2;return c;};}
const cv0=document.querySelector('#front-content .game-ver');if(cv0)cv0.textContent='build '+GAME_BUILD2;
const els=[];let used=0;
function stockText(text,x,y,align,color,size){
 const box=document.getElementById('hud-labels');if(!box)return;
 let el=els[used];
 if(!el){el=document.createElement('div');el.style.cssText='position:absolute;white-space:nowrap;pointer-events:none;font-family:Georgia,serif;line-height:1;z-index:5';box.appendChild(el);els[used]=el;}
 used++;
 const rx=(canvas.clientWidth||canvas.width*2)/canvas.width,ry=(canvas.clientHeight||canvas.height*2)/canvas.height;
 el.textContent=text;el.style.fontSize=Math.round(size*rx)+'px';el.style.color=color;el.style.left=Math.round(x*rx)+'px';el.style.top=Math.round(y*ry)+'px';el.style.transform=align==='right'?'translate(-100%,-50%)':'translateY(-50%)';el.hidden=false;
}
function inner(){
 if(frontOpen()||!hoverTile)return;
 const t=root(getTile(hoverTile.x,hoverTile.y));if(!t?.building||!roofLift(t)||t.construction<100||t.ruin)return;
 const rows={granary:granaryRows(t),yard:[['wood',t.timber],['stone',t.stone],['grain',t.grain],['hops',t.hops]],palace:[['gold',state.gold]],farm:[['rye',t.store?.rye],['wheat',t.store?.wheat],['flax',t.store?.flax],['hops',t.store?.hops],['madder',t.store?.madder]]}[t.building];if(!rows)return;
 const labels={bread:'Chléb',saltfish:'Solené ryby',ham:'Uzené maso',food:'Jídlo',grain:'Obilí',wood:'Dřevo',stone:'Kámen',gold:'Groše',rye:'Žito',wheat:'Pšenice',flax:'Len',hops:'Chmel',madder:'Mořena'};
 const k=['yard','palace'].includes(t.building)?.73:1;
 const [w,h]=dims(t.building,t.rotation||0),p=gridToScreen(t.x+(w-1)/2,t.y+(h-1)/2),W=181*k,H=(rows.length*19+20)*k,x=Math.max(2,Math.min(canvas.width-W-2,p.x-W/2)),y=Math.max(2,Math.min(canvas.height-H-2,p.y+18*cam.zoom));
 const text=(s,X,Y,a,c)=>stockText(s,x+X*k,y+Y*k,a,c,11*k);
 ctx.save();ctx.globalAlpha=1;ctx.fillStyle='#252219';ctx.fillRect(x,y,W,H);ctx.strokeStyle='#a18b64';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,W-1,H-1);
 text('1 ikona = 20 jednotek',7,10,'left','#d2c19f');
 rows.forEach(([id,value],i)=>{
  const n=Math.max(0,Math.floor(value||0)),full=Math.floor(n/20),rem=n%20,Y=25+i*19;
  text(labels[id],7,Y,'left','#eee2ca');
  const mark=X=>resourceModel(id==='wood'?'timber':id,x+X*k,y+(Y+2)*k,.65*k);
  if(full>4){mark(65);text('×'+full,73,Y,'left','#eee2ca');}else for(let j=0;j<full;j++)mark(65+j*12);
  if(rem)text('+'+rem,117,Y,'left','#eee2ca');
  text(String(n),174,Y,'right','#eee2ca');
 });
 ctx.restore();
}
window.storageOverlay=function(){used=0;try{inner();}finally{for(let i=used;i<els.length;i++)els[i].hidden=true;}};
{const o=applyTool;applyTool=function(gx,gy){
 const tool=state.tool,founding=(tool==='yard'||tool==='palace')&&!editorMode,bad=founding&&!!getTile(gx,gy)&&!canPlace(gx,gy,tool);
 const r=o(gx,gy);
 if(founding){const t=getTile(gx,gy);if(bad){const why=whyNot(gx,gy,tool);if(why)showToast(why);}else if(t&&t.building===tool)showToast((tool==='yard'?'Sklad':'Palác')+' je postavený. Napoj ho cestou.');}
 return r;
};}
const has=b=>state.grid.flat().some(q=>q.building===b&&!q.owner);
function siteWhy(t){
 const block=[],slow=[],base=costs[t.building]||[0,0],ex=t.siteExtra||[0,0],need=[base[0]+ex[0],base[1]+ex[1]];
 const guild=guildRef(),pal=palaceRef();
 if(!pal&&!guild)block.push('chybí palác, odkud vycházejí stavitelé');
 if(!hasRoadAccess(t.x,t.y))block.push('staveniště nemá přilehlou cestu');
 if(!t.matsOk&&(need[0]||need[1])){
  const [wd,st]=materials();
  if(!yards().length)block.push(state.grid.flat().some(q=>q.building==='yard'&&!(q.construction<100)&&!q.burning)?'sklad nemá navázaný na cestu':'chybí sklad');
  else{
   if(wd<need[0])block.push('ve skladech je '+Math.floor(wd)+' dřeva, potřeba '+need[0]+(has('wood')?'':' – postav dřevorubce'));
   if(st<need[1])block.push('ve skladech je '+Math.floor(st)+' kamene, potřeba '+need[1]+(has('quarry')?'':' – postav kamenolom'));
  }
 }
 if(t.building==='house'&&!(t.settlers>0)&&!guild)block.push('bez cechu stavitelů staví domy jen osadníci, a ti ještě nedorazili');
 if(guild&&guild.staff!==undefined&&guild.staff<.3)slow.push('cech stavitelů má jen '+Math.round(guild.staff*100)+' % docházky');
 let s='';
 if(block.length){const m=block.join('; ');s+='<br><strong>Proč se nestaví:</strong> '+m.charAt(0).toUpperCase()+m.slice(1)+'.';}
 if(slow.length){const m=slow.join('; ');s+='<br><strong>Zpomaluje:</strong> '+m.charAt(0).toUpperCase()+m.slice(1)+'.';}
 return s;
}
{const o=siteInfo;siteInfo=function(t){let s=o(t);if(t&&t.building&&t.building!=='jobsite'&&t.construction<100){try{s+=siteWhy(t);}catch{}}return s;};}

// Keep chapter IDs and seeds stable for existing saves.
const landscapes={0:12,4:13,5:15,10:14};
{const o=initMap;initMap=function(seed){
 const i=missionId,j=landscapes[i];if(j===undefined||editorMode)return o(seed);
 const shape=scenarioShapes[i];scenarioShapes[i]=scenarioShapes[j];
 try{return o(seed);}finally{scenarioShapes[i]=shape;}
};}
{const o=landscapeIdentity;landscapeIdentity=function(i){
 const j=landscapes[i];if(missionId!==i||j===undefined||editorMode)return o(i);
 o(j);
 // The new lowland templates have no rock. Keep local stone production available.
 if(j!==14){
  const all=state.grid.flat(),x=Math.round(mapW*.76),y=Math.round(mapH*.76);
  const anchor=all.filter(t=>t.terrain!=='water'&&t.elevation===0&&neighbors(t.x,t.y).filter(n=>n.terrain!=='water'&&n.elevation===0).length>=3)
   .sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
  if(anchor){anchor.terrain='rock';const adjacent=neighbors(anchor.x,anchor.y).filter(t=>t.terrain!=='water'&&t.elevation===0);adjacent[0].terrain='rock';adjacent[1].terrain='grass';}
 }
};}
function chapter(i,title,summary,letter,tool){
 missions[i][0]=title;missions[i][1]=summary;missionLetters[i]=letter;if(tool)missions[i][4]=tool;
}
chapter(0,'Králův list · Úrodná pláň','Založ osadu a rozjeď výrobu chleba.','Na úrodné pláni je místa dost. Napoj palác a sklad na cestu, potom založ hospodářství s obilným polem. Zrno putuje do mlýna a mouka do pekárny. V sýpce drž zásobu na zimu.','bakery');
chapter(4,'Přístaviště u jezera','Zásob město rybami ze zdejšího jezera.','Jezero nemá spojení s okolním světem, takže tu nečekej obchodní lodě. Postav rybárnu u břehu a napoj ji na město. Ryby můžeš zpracovat v udírně.','fisher');
chapter(5,'Hlína a oheň · Mokřady','Přiveď jíl k hrnčířům a vyzkoušej kupecké bydlení.','Na mokré půdě založ jílovou jámu a napoj ji na hrnčírnu. Po dosažení 100 obyvatel můžeš u paláce založit kupecké sídlo. Nestačí ho postavit: potřebuje přístup k zásobám, aby se v něm někdo usadil.');
chapter(9,'Město poutníků','Dokonči Katedrálu a zajisti zásoby pro město.','Král chce v novém městě Katedrálu. Začni kostelem a skriptoriem, buduj duchovní péči a připrav nářadí, nábytek, barvené sukno i šperky. Podmínky každé fáze najdeš v detailu stavby.','church');
chapter(10,'Pevnost v horském průsmyku','Zabezpeč průsmyk a dokonči Velký hrad.','V průsmyku je málo rovné půdy. Nech místo pro hrad a rozjeď těžbu kamene. Založ kasárna a zbrojírnu, posiluj posádku a udržuj zásobu jídla.','barracks');
chapter(11,'Koruna pohraničí','Osídli šlechtická sídla a dokonči Královský palác.','Postav Královský palác a přilákej šlechtice. Král uznává hrad i katedrálu jako hotové úkoly předchozích kapitol: na této mapě je znovu stavět nemusíš. Pro palác ale pořád potřebuješ špitál, rychtu, zásoby luxusního zboží a obydlená sídla.');
campaignStandards[5]=['Obyvatelé v kupeckých a šlechtických sídlech','nobles',1];
CAMPAIGN_UNLOCK[10]=CAMPAIGN_UNLOCK[10].filter(id=>id!=='manorM'&&id!=='cathedral');
CAMPAIGN_UNLOCK[5].push('manorM');
CAMPAIGN_UNLOCK[9]=CAMPAIGN_UNLOCK[9].filter(id=>id!=='castle');
CAMPAIGN_UNLOCK[9].push('cathedral');CAMPAIGN_UNLOCK[10].push('castle');
MISSION_MONUMENTS[9]=['cathedral'];MISSION_MONUMENTS[10]=['castle'];MISSION_MONUMENTS[11]=['royalpalace'];
for(const [phase,index] of [[0,0],[2,0]]){
 const req=MONUMENTS.royalpalace.phases[phase].reqs[index],test=req[1];
 req[1]=()=> (missionId===11&&!editorMode)||test();
 req[0]+=' (ve finále kampaně uznáno)';
}
})();
