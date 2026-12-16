
// Solný řetězec: Solná huť (sůl) + Solírna (syrové maso + sůl -> solené maso v sudu) -> sýpka.
(function(){
if(!window.MS_walk)return;
const {bfs}=window.MS_walk,SPEED=1.8,CURE=MONTH_TIME*1.5;
let lastDraw=0;

// --- registrace budov ---
if(!TOOLS.some(d=>d.id==='saltworks'))TOOLS.push(
 {id:'saltworks',name:'Solná huť',cost:30,workers:3,desc:'Vaří sůl. Sůl vozí do solírny.'},
 {id:'salting',name:'Solírna',cost:36,workers:3,desc:'Z čerstvého masa od lovců a soli ze solné huti dělá solené maso: maso dozrává v sudu a hotové jídlo jde do sýpky.'});
costs.saltworks=[10,6];costs.salting=[12,8];
for(const id of ['saltworks','salting']){
  if(!groups['Obživa'].includes(id))groups['Obživa'].push(id);
  if(!CAMPAIGN_UNLOCK[2].includes(id))CAMPAIGN_UNLOCK[2].push(id);
  try{ROAD_NEEDERS.add(id);}catch(e){}
  try{if(ART.smoke)ART[id]=ART.smoke;}catch(e){}
  try{if(symbols.smoke)symbols[id]=symbols.smoke;}catch(e){}
  try{if(footprints.smoke)footprints[id]=footprints.smoke;}catch(e){}
}
try{STOCK_MODELS.salting=[['meat','stock']];}catch(e){}

// --- vozíky ---
const key=t=>t.x+','+t.y;
const KINDS={
  salt:{dst:'salting',ok:(q,n)=>(q.salt||0)<=40-n,put:(q,n)=>{q.salt=Math.min(50,(q.salt||0)+n);},back:(t,n)=>{t.out=(t.out||0)+n;}},
  saltmeat:{dst:'granary',ok:(q,n)=>(q.stock||0)<=GRANARY_LIMIT-n,put:(q,n)=>{q.stock=Math.min(GRANARY_LIMIT,(q.stock||0)+n);},back:(t,n)=>{t.out=(t.out||0)+n;}}
};
const acceptAt=(kind,n)=>t=>neighbors(t.x,t.y).map(q=>root(q)).find(r=>r&&r.building===KINDS[kind].dst&&!r.burning&&!(r.construction<100)&&KINDS[kind].ok(r,n));
function send(t,kind,n){
  const p=bfs(t.x,t.y,acceptAt(kind,n),70);if(!p)return false;
  (state.carriers=state.carriers||[]).push({x:t.x,y:t.y,path:p,i:0,src:key(t),kind,n,back:false});return true;
}
function moveC(c,dt){
  c.moving=false;let left=dt*SPEED;
  while(left>0&&c.i<c.path.length){
    const [nx,ny]=c.path[c.i],dx=nx-c.x,dy=ny-c.y,d=Math.hypot(dx,dy);
    if(d<=left){c.x=nx;c.y=ny;left-=d;c.i++;}
    else{c.x+=dx/d*left;c.y+=dy/d*left;left=0;c.moving=true;c.dir=Math.sign(dx-dy)||c.dir||1;}
  }
  return c.i>=c.path.length;
}
function carriersTick(dt){
  state.carriers=(state.carriers||[]).filter(c=>{
    const src=state.grid.flat().find(t=>key(t)===c.src);
    if(!moveC(c,dt))return true;
    if(c.back){if(src&&src.building)KINDS[c.kind].back(src,c.n);return false;}
    const r=acceptAt(c.kind,c.n)(getTile(Math.round(c.x),Math.round(c.y)));
    if(r){KINDS[c.kind].put(r,c.n);return false;}
    const home=bfs(Math.round(c.x),Math.round(c.y),q=>q.x===Number(c.src.split(',')[0])&&q.y===Number(c.src.split(',')[1]),90);
    if(home){c.path=home;c.i=0;c.back=true;return true;}
    return false;
  });
}

// --- výroba ---
function saltTick(dt){
  carriersTick(dt);
  const busy=new Set((state.carriers||[]).map(c=>c.src));
  for(const t of state.grid.flat()){
    if((t.building!=='saltworks'&&t.building!=='salting')||t.burning||t.construction<100)continue;
    const eff=state.staff?.get(t)??1,k=key(t);
    t.sendT=(t.sendT||0)-dt;
    if(t.building==='saltworks'){
      if(eff>.15&&(t.out||0)<40){t.brewProgress=(t.brewProgress||0)+dt*eff*3;if(t.brewProgress>=100){t.brewProgress=0;t.out=(t.out||0)+6;}}
      if((t.out||0)>=6&&!busy.has(k)&&t.sendT<=0){t.sendT=3;if(send(t,'salt',6)){t.out-=6;busy.add(k);}}
    }else{
      t.cure=t.cure||[];
      for(const c of t.cure)c.left-=dt;
      const done=t.cure.filter(c=>c.left<=0);if(done.length){t.out=(t.out||0)+done.reduce((a,c)=>a+c.n,0);t.cure=t.cure.filter(c=>c.left>0);}
      if(eff>.15&&t.cure.length<3&&(t.out||0)<40&&(t.stock||0)>=8&&(t.salt||0)>=2){t.stock-=8;t.salt-=2;t.cure.push({n:8,left:CURE});}
      if((t.out||0)>=8&&!busy.has(k)&&t.sendT<=0){t.sendT=3;if(send(t,'saltmeat',8)){t.out-=8;busy.add(k);}}
    }
  }
}
const prevAW=advanceWildlife;
advanceWildlife=function(dt){prevAW(dt);saltTick(dt);};

const prevDraw=drawWildlife;
drawWildlife=function(list){
  prevDraw(list);
  const now=performance.now();if(now-lastDraw<4)return;lastDraw=now;
  const z=Math.max(.45,cam.zoom);
  for(const c of state.carriers||[]){
    const p=gridToScreen(c.x,c.y),x=p.x,y=p.y+13*z;
    personSprite(x,y,z*.8,c.kind==='salt'?'#cfc8b6':'#a8896a',c.moving?Math.sin(now/110):0,c.dir||1);
    if(!c.back){ctx.fillStyle=c.kind==='salt'?'#eceae0':'#9a4a3c';ctx.fillRect(x-3*z,y-17*z,6*z,4*z);}
  }
};
})();
