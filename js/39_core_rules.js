
// Základní pravidla a úpravy rozhraní: palác = 5 stálých obyvatel, pořadí úvodních staveb, menu, popup skladů, sjednocené výběry, mobilní zásuvky.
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

// --- hlavní menu: Vlastní mapy bez počtu, dole Konec hry ---
const oSF=showFront;
showFront=function(){
 oSF.apply(this,arguments);
 const c=document.getElementById('front-content'),st=c&&c.querySelector('.front-stack');
 if(!st)return;
 const cm=st.querySelector('#front-custom');if(cm)cm.textContent='Vlastní mapy';
 if(!st.querySelector('#front-quit')){
  const b=document.createElement('button');b.id='front-quit';b.textContent='Konec hry';
  b.onclick=()=>{
   if(frontSession&&!confirm('Opravdu ukončit hru? Neuložený postup se ztratí.'))return;
   window.close();setTimeout(()=>{location.replace('about:blank');},150);
  };
  st.appendChild(b);
 }
};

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
window.storageOverlay=function(){used=0;try{popup();}finally{for(let i=used;i<els.length;i++)els[i].hidden=true;}};

// --- sjednocený vzhled vybraných tlačítek (jemná zlatohnědá místo zelené) ---
const st=document.createElement('style');
const SEL=['.settings-box button.active','.tool-btn.active','#categories button.active','#topbar button.active','#topbar .icon-btn.active','#game-dialog button.active','.grid-levels button.active','#views button.active','#crop-menu button.active','#field-menu button.active','#stall-menu button.active','#founding button.active','#quick button.active'];
st.textContent=SEL.map(s=>'body '+s).join(',')+'{background:#46391f!important;color:#f6e6bd!important;border-color:#bf9a45!important;box-shadow:inset 0 0 0 1px rgba(191,154,69,.45)!important;opacity:1!important}'
 +'body:not(.m-ui) #topbar .controls .m-extra{display:none!important}'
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
})();
