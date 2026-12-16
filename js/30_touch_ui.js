settings.musicSource='builtin';settings.ytList='';
(function(){
const st=document.createElement('style');
st.textContent=['#yt-dock{display:none!important}','.settings-box button{background:#2b2418!important;color:#cfc3a3!important;border:2px solid #4a3c22!important;opacity:.85}','.settings-box button.active{background:#4d6b2f!important;color:#f4efdc!important;border-color:#b5cd8c!important;opacity:1;box-shadow:0 0 0 2px rgba(181,205,140,.55),0 0 12px rgba(181,205,140,.45)}','html,body{touch-action:manipulation}','#game{touch-action:none}','#ui-toggle{position:fixed;right:14px;bottom:14px;width:56px;height:56px;border-radius:50%;z-index:40;font-size:26px;line-height:1;background:rgba(43,36,24,.92);color:#f4efdc;border:2px solid #b5cd8c;box-shadow:0 2px 10px rgba(0,0,0,.5);padding:0;display:none}','body.touch-ui #ui-toggle{display:block}','body.front-open #ui-toggle{display:none!important}','body.ui-hidden #topbar,body.ui-hidden #sidebar,body.ui-hidden #log-dock,body.ui-hidden #founding,body.ui-hidden #quick,body.ui-hidden #mission-goals,body.ui-hidden #res-panel{display:none!important}','@media (pointer:coarse){.tool-btn,#categories button,#topbar button,#game-dialog button,#front button{min-height:42px}}'].join('');
document.head.appendChild(st);
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
if(touch)document.body.classList.add('touch-ui');
const tb=document.createElement('button');tb.id='ui-toggle';tb.type='button';tb.textContent='✕';tb.setAttribute('aria-label','Zobrazit nebo skrýt ovládání');document.body.appendChild(tb);
const setUi=hide=>{document.body.classList.toggle('ui-hidden',hide);tb.textContent=hide?'☰':'✕';requestAnimationFrame(()=>{resize();});};
let lp=null,lpFired=false;
tb.addEventListener('pointerdown',()=>{lpFired=false;lp=setTimeout(()=>{lpFired=true;if(!frontOpen())openPauseMenu();},550);});
for(const ev of ['pointerup','pointerleave','pointercancel'])tb.addEventListener(ev,()=>clearTimeout(lp));
tb.addEventListener('click',()=>{if(lpFired){lpFired=false;return;}setUi(!document.body.classList.contains('ui-hidden'));});
const cv=document.getElementById('game'),pts=new Map();let g=null;
const fire=(type,p,btn)=>cv.dispatchEvent(new MouseEvent(type,{clientX:p.x,clientY:p.y,button:btn||0,buttons:type==='mouseup'?0:1,bubbles:true,cancelable:true}));
const painting=()=>!!(state.tool||(editorMode&&editorBrush));
const scale=()=>{const r=cv.getBoundingClientRect();return {r,k:canvas.width/Math.max(1,r.width)};};
const startPaint=p=>{fire('mousemove',p);fire('mousedown',p);};
cv.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse')return;
 e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch{}
 pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pts.size===1){
  g={mode:painting()?'paint':'pan',sx:e.clientX,sy:e.clientY,moved:false,last:{x:e.clientX,y:e.clientY}};
  if(g.mode==='paint')g.pending=setTimeout(()=>{if(g&&g.pending){g.pending=null;startPaint(g.last);}},110);
  else g.long=setTimeout(()=>{if(g&&g.mode==='pan'&&!g.moved&&pts.size===1){g.fired=true;fire('mousedown',{x:g.sx,y:g.sy},2);}},550);
 }else if(pts.size===2){
  if(g){clearTimeout(g.long);clearTimeout(g.pending);}
  roadDrag=null;isPainting=false;lastPaintKey='';
  const [a,b]=[...pts.values()];g={mode:'pinch',d:Math.hypot(a.x-b.x,a.y-b.y)||1,mx:(a.x+b.x)/2,my:(a.y+b.y)/2};
 }
});
cv.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'||!pts.has(e.pointerId))return;
 e.preventDefault();
 const prev=pts.get(e.pointerId),cur={x:e.clientX,y:e.clientY};pts.set(e.pointerId,cur);
 if(!g)return;
 const {r,k}=scale();
 if(g.mode==='pinch'&&pts.size>=2){
  const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y)||1,mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  cam.x+=(mx-g.mx)*k;cam.y+=(my-g.my)*k;
  zoomAt((mx-r.left)*k,(my-r.top)*k,d/g.d);
  g.d=d;g.mx=mx;g.my=my;return;
 }
 if(g.mode==='pan'){
  if(!g.moved&&Math.hypot(cur.x-g.sx,cur.y-g.sy)>8){g.moved=true;clearTimeout(g.long);}
  if(g.moved){cam.x+=(cur.x-prev.x)*k;cam.y+=(cur.y-prev.y)*k;}
  return;
 }
 if(g.mode==='paint'){g.last=cur;if(!g.pending)fire('mousemove',cur);}
});
const endTouch=e=>{
 if(e.pointerType==='mouse'||!pts.has(e.pointerId))return;
 const p=pts.get(e.pointerId),up=e.type==='pointerup';pts.delete(e.pointerId);
 if(!g)return;
 if(g.mode==='pinch'){g=pts.size?{mode:'idle'}:null;return;}
 if(g.mode==='idle'){if(!pts.size)g=null;return;}
 if(g.mode==='pan'){clearTimeout(g.long);if(up&&!g.moved&&!g.fired){fire('mousemove',p);fire('mousedown',p);fire('mouseup',p);}g=null;return;}
 if(g.mode==='paint'){
  if(g.pending){clearTimeout(g.pending);g.pending=null;if(up)startPaint(p);}
  if(up)fire('mouseup',p);else{roadDrag=null;isPainting=false;lastPaintKey='';}
  g=null;
 }
};
cv.addEventListener('pointerup',endTouch);cv.addEventListener('pointercancel',endTouch);
const arrow=String.fromCharCode(0x25be);
const cleanCal=()=>{const cl=document.querySelector('#calendar-btn .cal-line');if(!cl)return;for(const n of [...cl.childNodes])if(n.nodeType===3&&n.textContent.trim()===arrow)n.remove();};
cleanCal();setInterval(cleanCal,1000);
window.openSettings=function(){
 gameMenu('Nastavení','Hudba, zvuk a vzhled mapy.',[['Zpět do menu',openPauseMenu]]);
 const body=document.getElementById('game-dialog-body'),box=document.createElement('div');box.className='settings-box';
 const toggle=(label,get,set)=>{const b=document.createElement('button');b.type='button';b.textContent=label;const paint=()=>{const on=!!get();b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));};b.onclick=()=>{set();paint();};paint();return b;};
 const lab=t=>{const d=document.createElement('div');d.className='settings-label';d.textContent=t;return d;};
 const music=toggle('Hudba',()=>settings.music,()=>{settings.music=!settings.music;saveSettings();if(settings.music)startMusic();else stopMusic();});
 const styRow=document.createElement('div');styRow.className='grid-levels';
 const sty=[['barok','Barokní'],['klidna','Klidná']].map(([k,n])=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{settings.musicStyle=k;saveSettings();paintSty();stopMusic();if(settings.music)startMusic();};styRow.append(b);return [k,b];});
 const paintSty=()=>sty.forEach(([k,b])=>{const on=(settings.musicStyle==='klidna')===(k==='klidna');b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});paintSty();
 const sfxb=toggle('Zvukové efekty',()=>settings.sfx!==false,()=>{settings.sfx=settings.sfx===false;saveSettings();sfx('complete');});
 const ambb=toggle('Zvuky okolí',()=>settings.ambient!==false,()=>{settings.ambient=settings.ambient===false;saveSettings();});
 const fxb=toggle('Animace přírody',()=>settings.fx!==false,()=>{settings.fx=settings.fx===false;saveSettings();});
 const txb=toggle('Textury terénu'+(terrainAtlas.ok?'':' (chybí terrain_atlas.png)'),()=>settings.terrainTex!==false&&terrainAtlas.ok,()=>{settings.terrainTex=settings.terrainTex===false;saveSettings();});
 const fastb=toggle('Úsporná grafika',()=>fastGraphics(),()=>{settings.fastGraphics=!fastGraphics();saveSettings();});
 const gl=lab(''),row=document.createElement('div');row.className='grid-levels';
 const paintGrid=()=>{gl.textContent='Mřížka: '+GRID_NAMES[settings.grid];[...row.children].forEach((b,i)=>{b.classList.toggle('active',i===settings.grid);b.setAttribute('aria-pressed',String(i===settings.grid));});};
 for(let i=0;i<5;i++){const b=document.createElement('button');b.type='button';b.textContent=i===0?'Vyp':String(i);b.onclick=()=>{settings.grid=i;saveSettings();paintGrid();};row.append(b);}
 paintGrid();
 box.append(music,lab('Styl hudby'),styRow,sfxb,ambb,fxb,txb,fastb,gl,row);body.insertBefore(box,body.children[1]||null);
};
})();
for(const f of ['js/31_world_update.js','js/32_popup_fix.js']){const s=document.createElement('script');s.src=f;s.async=false;document.head.appendChild(s);}
