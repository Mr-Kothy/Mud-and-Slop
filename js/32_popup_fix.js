const GAME_BUILD2='0.111';
(function(){
{const o=frontButtons;frontButtons=function(h){const c=o(h);const v=c.querySelector('.game-ver');if(v)v.textContent='build '+GAME_BUILD2;return c;};}
const cv0=document.querySelector('#front-content .game-ver');if(cv0)cv0.textContent='build '+GAME_BUILD2;
const els=[];let used=0;
function stockText(text,x,y,align,color){
 const box=document.getElementById('hud-labels');if(!box)return;
 let el=els[used];
 if(!el){el=document.createElement('div');el.style.cssText='position:absolute;white-space:nowrap;pointer-events:none;font-family:Georgia,serif;line-height:1;z-index:5';box.appendChild(el);els[used]=el;}
 used++;
 const rx=(canvas.clientWidth||canvas.width*2)/canvas.width,ry=(canvas.clientHeight||canvas.height*2)/canvas.height;
 el.textContent=text;el.style.fontSize=Math.round(11*rx)+'px';el.style.color=color;el.style.left=Math.round(x*rx)+'px';el.style.top=Math.round(y*ry)+'px';el.style.transform=align==='right'?'translate(-100%,-50%)':'translateY(-50%)';el.hidden=false;
}
function inner(){
 if(frontOpen()||!hoverTile)return;
 const t=root(getTile(hoverTile.x,hoverTile.y));if(!t?.building||!roofLift(t)||t.construction<100||t.ruin)return;
 const rows={granary:granaryRows(t),yard:[['wood',t.timber],['stone',t.stone],['grain',t.grain],['hops',t.hops]],palace:[['gold',state.gold]],farm:[['rye',t.store?.rye],['wheat',t.store?.wheat],['flax',t.store?.flax],['hops',t.store?.hops],['madder',t.store?.madder]]}[t.building];if(!rows)return;
 const labels={bread:'Chléb',saltfish:'Solené ryby',ham:'Uzené maso',food:'Jídlo',grain:'Obilí',wood:'Dřevo',stone:'Kámen',gold:'Groše',rye:'Žito',wheat:'Pšenice',flax:'Len',hops:'Chmel',madder:'Mořena'};
 const [w,h]=dims(t.building,t.rotation||0),p=gridToScreen(t.x+(w-1)/2,t.y+(h-1)/2),W=181,H=rows.length*19+20,x=Math.max(2,Math.min(canvas.width-W-2,p.x-W/2)),y=Math.max(2,Math.min(canvas.height-H-2,p.y+18*cam.zoom));
 ctx.save();ctx.globalAlpha=1;ctx.fillStyle='#252219';ctx.fillRect(x,y,W,H);ctx.strokeStyle='#a18b64';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,W-1,H-1);
 stockText('1 ikona = 20 jednotek',x+7,y+10,'left','#d2c19f');
 rows.forEach(([id,value],i)=>{
  const n=Math.max(0,Math.floor(value||0)),full=Math.floor(n/20),rem=n%20,Y=y+25+i*19;
  stockText(labels[id],x+7,Y,'left','#eee2ca');
  const mark=X=>resourceModel(id==='wood'?'timber':id,X,Y+2,.65);
  if(full>4){mark(x+65);stockText('×'+full,x+73,Y,'left','#eee2ca');}else for(let j=0;j<full;j++)mark(x+65+j*12);
  if(rem)stockText('+'+rem,x+117,Y,'left','#eee2ca');
  stockText(String(n),x+174,Y,'right','#eee2ca');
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
})();
