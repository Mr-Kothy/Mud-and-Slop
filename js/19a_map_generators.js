// Generátory map: Kamenité vrchoviny (polovina mapy rovná), Rozdělená řekou, Stolová hora.
(function(){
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
mapHooks.push(()=>{
 try{
  if(missionId===null&&!editorMode){
   if(freeMode===2)rockyHalf();else if(freeMode===MODE_RIVER)genRiver();else if(freeMode===MODE_MESA)genMesa();
  }
 }catch(e){try{console.error(e);}catch(_){}}
});
})();
