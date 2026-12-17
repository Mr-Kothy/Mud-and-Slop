const resourceLabels={gold:'Zlato',food:'Jídlo',timber:'Dřevo',stone:'Kámen'};
const resourceIcons={gold:'<path d="M6 2.4h4M6 2.4c.3 1.3.3 1.9-.9 2.9C3.4 6.7 2.6 8.6 3 10.6c.4 2.2 2.4 3.4 5 3.4s4.6-1.2 5-3.4c.4-2-.4-3.9-2.1-5.3C9.7 4.3 9.7 3.7 10 2.4M5.4 5.4h5.2"/><path d="M8 7.6v3.6M6.8 8.6h2.4"/>',food:'<path d="M5.4 2h5.2M5.4 2l-.7 2.4C2.7 6 2.2 8 2.5 10c.3 2.4 2.2 4 5.5 4s5.2-1.6 5.5-4c.3-2-.2-4-2.2-5.6L10.6 2M4.8 5.4h6.4M6.2 8.2l1.4 1.2M9.6 9.6l.6 1.6"/>',timber:'<path d="m3 6 8-4 3 3v4l-8 5-4-2V8zm0 0 3 3v5m0-5 8-4"/>',stone:'<path d="m1 11 3-6 6-2 5 5-2 5H4zm3-6 3 4 8-1"/>'};
function icon(body){return `<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;}

function parseColor(v){if(v[0]==='#'){const n=v.length===4?v.slice(1).split('').map(x=>parseInt(x+x,16)):v.slice(1).match(/../g).map(x=>parseInt(x,16));return n;}const m=v.match(/[\d.]+/g);return m?m.slice(0,3).map(Number):null;}
function mixColor(a,b,t){const x=parseColor(a),y=parseColor(b);if(!x||!y)return a;return `rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')})`;}
function plotMaterial(t){const q=root(t);return t.bridge?'water':q.building==='road'?t.terrain:q.building||t.terrain;}
function blendPoint(a,b,f){return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];}
function roadEdgeInfo(t,dx,dy){
 const n=getTile(t.x+dx,t.y+dy);
 return {n, linked:n? n.building==='road'&&(n.bridge||roadLink(t,n)):true};
}
function drawRoadSurface(t,p){
 if(t.building!=='road'||t.bridge)return;
 const z=cam.zoom,center=blendPoint(p[0],p[2],.5),inner=p.map(q=>blendPoint(q,center,.45)),dirs=[[0,0,-1],[1,1,0],[2,0,1],[3,-1,0]],plaza=roadPlaza(t);
 const O=[cam.x,cam.y-t.elevation*RISE*z],uv=[O,[O[0]+32*z,O[1]+16*z],[O[0]-32*z,O[1]+16*z]];
 const outline=[];
 for(const [i,dx,dy] of dirs){
   const A=p[i],B=p[(i+1)%4],{n,linked}=roadEdgeInfo(t,dx,dy),np=linked&&n&&roadPlaza(n);
   const A0=plaza?A:inner[i];outline.push(A0);
   if(linked){
     const w=plaza||np?1:n?.bridge ? .40 : .55;
     const extend=(v)=>n&&!n.bridge?blendPoint(center,v,1+Math.min(.065,.65/(16*z))):v;
     outline.push(extend(blendPoint(A,B,(1-w)/2)),extend(blendPoint(A,B,(1+w)/2)));
   }else if(plaza){outline.push(blendPoint(blendPoint(A,B,.25),center,.10),blendPoint(blendPoint(A,B,.56),center,.06),blendPoint(blendPoint(A,B,.80),center,.09));}
 }
 surface(outline,t.paved?'#9b968a':'#ad9066',null,t.paved?3:2,uv,O);
}
function drawTransitions(t,p,material){
 const edgeColors={water:'#497f7c',bank:'#a28d67',fertile:'#657746',grass:'#727f4d',forest:'#465a39',heath:'#888059',marsh:'#637c61',rock:'#87908b',scree:'#8a918e'};
 const center=blendPoint(p[0],p[2],.5);
 if(!edgeColors[material]){
   return;
 }
 const time=performance.now()/1000,landMat=material!=='water';
 const strip=(a,b,f,col,al)=>{const s=blendPoint(a,center,f),e=blendPoint(b,center,f);ctx.globalAlpha=al;poly([a,b,e,s],col,null);ctx.globalAlpha=1;};
 for(const [i,dx,dy] of [[0,0,-1],[1,1,0],[2,0,1],[3,-1,0]]){
   const n=getTile(t.x+dx,t.y+dy);if(!n||Math.abs(n.elevation-t.elevation)>0)continue;const m=plotMaterial(n);if(m===material||!edgeColors[m])continue;
   const a=p[i],b=p[(i+1)%4],j=((t.x*31+t.y*19+i*7)%5)*.012;
   if(material==='water'){
     strip(a,b,.40+j,'#6aa8a2',.20);strip(a,b,.27+j,'#7fb8aa',.28);strip(a,b,.15,'#a4cfbd',.34);
     const f=(Math.sin(time*1.6+t.x*.7+t.y*.9+i)+1)/2;strip(a,b,.055+f*.025,'#e4efe2',.30+f*.22);
   }else if(m==='water'){
     strip(a,b,.44+j,'#8a8158',.20);strip(a,b,.30+j,'#b7a36f',.34);strip(a,b,.18,'#cdb985',.40);strip(a,b,.07,'#5d5a45',.45);
   }else{
     const col=edgeColors[m];
     const A=blendPoint(a,b,.12),B=blendPoint(a,b,.88);
     strip(A,B,.29,col,.12);strip(blendPoint(a,b,.04),blendPoint(a,b,.96),.11,col,.15);
   }
 }
}

function th(x,y,n){const v=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-Math.floor(v);}
function windGust(x,y,time){const a=Math.sin(time*.55-(x*.62+y*.38)*.42),b=Math.sin(time*.23-(x*.2-y*.5)*.3+1.7),g=Math.max(0,a*.6+b*.5+.1);return Math.min(1,g*g*1.6);}
const fastGraphics=()=>settings.fastGraphics===true;
const fxOn=()=>!fastGraphics()&&settings.fx!==false&&state.overlay==='normal';
const GROUND_TERR=['grass','fertile','heath','marsh','bank','scree'];
function groundTint(t,fill){
 if(!GROUND_TERR.includes(t.terrain)||t.building||t.owner||typeof fill!=='string')return fill;
 const v=Math.sin(t.x*.52+Math.sin(t.y*.31)*1.7)*Math.cos(t.y*.47+t.x*.19),j=th(t.x,t.y,5),s=v*.5+(j-.5)*.9;
 return s>.28?mixColor(fill,'#8fb061',.07+j*.1):s<-.28?mixColor(fill,'#40613a',.08+j*.1):mixColor(fill,j>.5?'#7a9a52':'#587a45',.03+j*.05);
}
function drawGroundDecor(t,p,z,w,h){
 if(t.building||t.owner||t.slope||t.ruin||!GROUND_TERR.includes(t.terrain)||z<.45)return;
 const ter=t.terrain,sea=renderWeather?.name||'Léto',win=sea==='Zima',TM=performance.now()/1000,H=n=>th(t.x,t.y,n);
 const kind=H(1),sway=H(2)<.125,gust=sway?windGust(t.x,t.y,TM):0,zs=Math.max(1,z*.95),lod=z>=1?1:.6;
 const pt=(u,v)=>[p.x+(u-v)*w*.42,p.y+(u+v)*h*.43+h*.07];
 const G=({Jaro:['#93b862','#7aa650','#a9cb70'],Léto:['#7fa24b','#6a8f3f','#94b556'],Podzim:['#a2904c','#8a7441','#b59851'],Zima:['#aeb09c','#929381','#c6c9bb']})[sea]||['#7fa24b','#6a8f3f','#94b556'];
 const pal=ter==='heath'&&!win?['#8d7b9a','#7a6a85','#a08aa3']:ter==='marsh'?['#5f8460','#4c6f50','#7aa077']:ter==='bank'?['#b9a77a','#9a8a62','#c6b68c']:G;
 const blade=(u,v,hh,col,flower)=>{const [x,y]=pt(u,v),lean=sway?gust*2.4*z*Math.sin(TM*7+u*9+v*5)+.7*z*gust:0;ctx.fillStyle=col;ctx.fillRect(Math.floor(x),Math.floor(y-hh*.5),zs,Math.ceil(hh*.5)+1);ctx.fillRect(Math.floor(x+lean),Math.floor(y-hh),zs,Math.ceil(hh*.5)+1);if(flower){ctx.fillStyle=flower;ctx.fillRect(Math.floor(x+lean-zs*.5),Math.floor(y-hh-zs),zs*2,zs*2);}};
 if(H(7)<.12&&!win){const [x,y]=pt(.5,.5);ctx.globalAlpha=.22;ctx.fillStyle='#6b563a';ctx.beginPath();ctx.ellipse(x+(H(8)-.5)*8*z,y,(5+H(9)*5)*z,(2+H(10)*2)*z,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
 const n=ter==='scree'?0:Math.round((2+Math.floor(H(3)*4)+(kind<.34?3:0))*lod);
 const FL={Jaro:['#f3ecd0','#e6c64a','#c98ac5','#8fb0e0'],Léto:['#f3ecd0','#e6c64a','#d8708a','#7ea0dc','#d9503f']}[sea];
 for(let i=0;i<n;i++){const u=H(20+i),v=H(40+i),hh=(2.6+H(60+i)*3.4)*z*(ter==='marsh'?1.5:1);blade(u,v,hh,pal[i%3],kind<.18&&FL&&i<5&&ter!=='marsh'?FL[Math.floor(H(80+i)*FL.length)]:null);}
 if(FL&&kind>=.18&&H(6)<.12){const [x,y]=pt(H(11),H(12));blade(H(11),H(12),3.5*z,pal[0],FL[Math.floor(H(13)*FL.length)]);}
 const peb=ter==='scree'||ter==='bank'?3+Math.floor(H(4)*4):kind>=.34&&kind<.46?3+Math.floor(H(4)*3):H(4)<.3?1:0;
 for(let i=0;i<peb;i++){const [x,y]=pt(H(90+i),H(110+i));ctx.fillStyle=i%2?'#8f9288':'#a7a99d';ctx.fillRect(Math.floor(x),Math.floor(y),Math.max(1,zs*(1+H(130+i))),Math.max(1,zs));ctx.fillStyle='#d0d1c6';ctx.fillRect(Math.floor(x),Math.floor(y),Math.max(1,zs*.8),1);}
 if((sea==='Podzim'||sea==='Jaro')&&kind>=.55&&kind<.68&&ter!=='scree'){for(let i=0;i<2+Math.floor(H(14)*2);i++){const [x,y]=pt(H(150+i),H(170+i));ctx.fillStyle='#e8dfc8';ctx.fillRect(Math.floor(x),Math.floor(y-zs),zs,Math.ceil(zs*1.5));ctx.fillStyle=i%2?'#c4573d':'#8b5e3c';ctx.fillRect(Math.floor(x-zs),Math.floor(y-zs*2),zs*3,Math.ceil(zs*1.3));}}
 if(sea==='Podzim'&&H(15)<.35){for(let i=0;i<3;i++){const [x,y]=pt(H(190+i),H(200+i));ctx.fillStyle=['#c3763a','#a65a2b','#d0a042'][i];ctx.fillRect(Math.floor(x),Math.floor(y),zs*1.5,zs);}}
 if(win&&H(16)<.3){const [x,y]=pt(H(17),H(18));ctx.fillStyle='rgba(240,244,246,.75)';ctx.fillRect(Math.floor(x),Math.floor(y),zs*2,zs);}
}
function cropGrowth(){const m=state.month+state.dayTick/MONTH_TIME;if(m<3||m>=11.5)return 0;if(m<4)return .1*(m-3);if(m<6.2)return .1+.65*(m-4)/2.2;if(m<7.45)return .75+.25*(m-6.2)/1.25;if(m<9)return -1;return 0;}
function drawCrops(t,p,z,w,h){
 const g=cropGrowth(),TM=performance.now()/1000;if(g===0||z<.5)return;
 const crop=t.crop||'rye',gust=windGust(t.x,t.y,TM),pt=(u,v)=>[p.x+(u-v)*w*.4,p.y+(u+v)*h*.42+h*.08],zs=Math.max(1,z*.9);
 const N=z>=1?4:3;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const u=(i+.5)/N+(th(t.x*7+i,t.y*5+j,1)-.5)*.1,v=(j+.5)/N+(th(t.x*3+i,t.y*9+j,2)-.5)*.1,[x,y]=pt(u,v);
  if(g<0){ctx.fillStyle='#a8945a';ctx.fillRect(Math.floor(x),Math.floor(y-2*z),zs,Math.max(1,Math.round(2*z)));continue;}
  const mj=th(t.x*5+i,t.y*3+j,3),hs=g*(.85+mj*.3),sw=Math.sin(TM*2.4+(t.x+t.y)*.9+u*3.2)*gust*1.8*z+Math.sin(TM*1.1+i+j)*.25*z*(g>.4?1:0);
  const ripe=g>.8,m=state.month+state.dayTick/MONTH_TIME;
  if(crop==='hops'){const H2=hs*11*z;ctx.fillStyle='#6a5232';ctx.fillRect(Math.floor(x),Math.floor(y-H2),zs,Math.ceil(H2));ctx.fillStyle=ripe?'#9aa856':'#6f9140';for(let q=0;q<Math.floor(hs*5);q++)ctx.fillRect(Math.floor(x-zs+(q%2)*zs*1.5+sw*q*.12),Math.floor(y-H2*(q+1)/6),zs*1.6,zs*1.4);}
  else if(crop==='flax'){const H2=hs*7*z;ctx.fillStyle=ripe?'#bda862':'#7da060';ctx.fillRect(Math.floor(x),Math.floor(y-H2*.5),zs,Math.ceil(H2*.5));ctx.fillRect(Math.floor(x+sw),Math.floor(y-H2),zs,Math.ceil(H2*.5)+1);if(m>5.2&&m<7){ctx.fillStyle='#8fb4e6';ctx.fillRect(Math.floor(x+sw-zs*.5),Math.floor(y-H2-zs),zs*2,zs*1.6);}else if(ripe){ctx.fillStyle='#d7c27a';ctx.fillRect(Math.floor(x+sw-zs*.5),Math.floor(y-H2-zs),zs*1.6,zs*1.6);}}
  else if(crop==='madder'){const H2=hs*4.5*z;ctx.fillStyle=ripe?'#9d4a58':'#6f9446';ctx.fillRect(Math.floor(x-zs),Math.floor(y-H2),zs*3,Math.ceil(H2));ctx.fillStyle=ripe?'#bd6674':'#8db55a';ctx.fillRect(Math.floor(x-zs+sw*.4),Math.floor(y-H2-zs),zs*2,zs*1.4);}
  else{const H2=hs*8*z,stalk=crop==='wheat'?(ripe?'#c9a850':'#7ea845'):(ripe?'#b79d58':'#76a048');ctx.fillStyle=stalk;ctx.fillRect(Math.floor(x),Math.floor(y-H2*.5),zs,Math.ceil(H2*.5)+1);ctx.fillRect(Math.floor(x+sw*.6),Math.floor(y-H2),zs,Math.ceil(H2*.5)+1);if(hs>.55){ctx.fillStyle=ripe?'#e5c76a':'#9ab552';ctx.fillRect(Math.floor(x+sw-zs*.3),Math.floor(y-H2-zs*1.6),zs*1.5,zs*2.2);}}
 }
}
function drawCloudShadows(){
 const z=cam.zoom,TM=performance.now()/1000;if(z<.35)return;
 const tl=corners(getTile(0,0))[0],tr=corners(getTile(mapW-1,0))[1],br=corners(getTile(mapW-1,mapH-1))[2],bl=corners(getTile(0,mapH-1))[3];
 ctx.save();ctx.beginPath();ctx.moveTo(...tl);ctx.lineTo(...tr);ctx.lineTo(...br);ctx.lineTo(...bl);ctx.closePath();ctx.clip();
 const sea=renderWeather?.name,base=sea==='Zima'?.12:sea==='Podzim'?.19:.17;
 for(let c=0;c<3;c++){
  const span=mapW+mapH+36,cx=((TM*(.3+c*.06)+c*span/3*1.37)%span)-18-mapH*.2,cy=mapH*[.22,.68,.45][c]+Math.sin(TM*.05+c)*2,sz=[6.4,5.8,3.4][c];
  for(const [ox,oy,r,a] of [[0,0,1,1],[1.5,-.6,.8,.9],[-1.4,.7,.75,.85],[.3,1.6,.6,.8],[2.6,.5,.55,.7]]){
   const q=gridToScreen(cx+ox*sz*.8,cy+oy*sz*.8);
   for(let l=0;l<3;l++){ctx.globalAlpha=base*a*(l===0?.55:l===1?.5:.5)*.56;ctx.fillStyle='#0f2a30';ctx.beginPath();ctx.ellipse(q.x,q.y+16*z,sz*r*(46-l*8)*z,sz*r*(23-l*4)*z,0,0,Math.PI*2);ctx.fill();}
  }
 }
 ctx.globalAlpha=1;ctx.restore();
}
function drawBirds(){
 const z=cam.zoom,TM=performance.now()/1000,sea=renderWeather?.name;if(z<.35)return;
 const flocks=[[96,3,.15],[131,5,.52],[173,4,.8],[117,2,.33]];
 flocks.forEach(([P,n,off],f)=>{
  const ph=((TM/P+off)%1)/.62;if(ph>1)return;
  const y0=mapH*(.2+.6*((f*.37+.11)%1)),y1=mapH*(.15+.7*((f*.61+.3)%1)),gx=-8+ph*(mapW+16),gy=y0+(y1-y0)*ph,dir=f%2?1:1;
  for(let i=0;i<n;i++){
   const ox=-Math.abs(i-(n-1)/2)*.9,oy=(i-(n-1)/2)*.8,q=gridToScreen(gx+ox,gy+oy),bx=q.x,by=q.y-62*z-Math.sin(TM*1.7+i)*3*z;
   if(bx<-30||bx>canvas.width+30||by<-30||by>canvas.height+30)continue;
   const fl=Math.sin(TM*9+i*1.9+f*2),wing=(2.2+fl*2.4)*z;
   ctx.globalAlpha=.1;ctx.fillStyle='#10201a';ctx.beginPath();ctx.ellipse(q.x,q.y+16*z,3.2*z,1.4*z,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
   ctx.strokeStyle=sea==='Zima'?'#22262a':'#2d3033';ctx.lineWidth=Math.max(1,1.2*z);ctx.beginPath();ctx.moveTo(bx-5*z,by-wing);ctx.lineTo(bx-.5*z,by+.6*z);ctx.lineTo(bx+4.5*z,by-wing*.9);ctx.stroke();
  }
 });
}
const ambient={grid:null,list:[],last:0};
const critOK=(t,kind)=>t&&!t.building&&!t.owner&&!t.ruin&&!t.slope&&(kind==='frog'?['marsh','bank'].includes(t.terrain)||neighbors(t.x,t.y).some(q=>q.terrain==='water')&&t.terrain!=='water':kind==='butterfly'?t.terrain!=='water'&&t.terrain!=='rock':['grass','fertile','heath'].includes(t.terrain));
function ambientInit(){
 ambient.grid=state.grid;ambient.list=[];const all=state.grid.flat(),n=Math.min(46,Math.floor(all.length/20));
 const kinds=['hamster','hamster','hamster','rabbit','butterfly','butterfly','frog','hamster'];
 for(let i=0;i<n;i++){
  const kind=kinds[i%kinds.length],pool=all.filter(t=>critOK(t,kind));if(!pool.length)continue;
  const t=pool[Math.floor(th(i,3,9)*pool.length)];
  ambient.list.push({kind,x:t.x,y:t.y,tx:t.x,ty:t.y,st:'idle',timer:th(i,5,1)*5,ph:th(i,7,2)*6.28,v:Math.floor(th(i,9,3)*3),dir:th(i,4,4)>.5?1:-1,hop:0});
 }
}
function updateAmbient(dt){
 if(ambient.grid!==state.grid)ambientInit();
 const sea=renderWeather?.name;
 for(const c of ambient.list){
  const home=getTile(Math.round(c.x),Math.round(c.y));
  if(c.st!=='move'&&!critOK(home,c.kind)){const pool=state.grid.flat().filter(t=>critOK(t,c.kind));if(pool.length){const t=pool[Math.floor(Math.random()*pool.length)];c.x=c.tx=t.x;c.y=c.ty=t.y;}}
  c.timer-=dt;c.hop+=dt;
  if(c.st==='move'){
   const sp=({hamster:1.5,rabbit:2.6,butterfly:1.1,frog:1.5})[c.kind],dx=c.tx-c.x,dy=c.ty-c.y,d=Math.hypot(dx,dy);
   if(d<.06){c.x=c.tx;c.y=c.ty;c.st='idle';c.timer=c.kind==='butterfly'?.2+Math.random()*1.2:1.6+Math.random()*(c.kind==='hamster'?6:4.5);c.hop=0;if(c.kind==='hamster'&&Math.random()<.28){c.st='hide';c.timer=3+Math.random()*4;}}
   else{const s=Math.min(d,sp*dt);c.x+=dx/d*s;c.y+=dy/d*s;c.dir=Math.sign(dx-dy)||c.dir;}
  }else if(c.timer<=0){
   if(c.st==='hide'){c.st='idle';c.timer=2+Math.random()*3;continue;}
   const R=c.kind==='butterfly'?3:c.kind==='rabbit'?3:2,tx=Math.round(c.x)+Math.floor(Math.random()*(2*R+1))-R,ty=Math.round(c.y)+Math.floor(Math.random()*(2*R+1))-R,tt=getTile(tx,ty);
   if(critOK(tt,c.kind)&&(sea!=='Zima'||c.kind==='rabbit')){c.tx=tx+(c.kind==='butterfly'?Math.random()*.6-.3:0);c.ty=ty+(c.kind==='butterfly'?Math.random()*.6-.3:0);c.st='move';}
   else c.timer=1+Math.random()*2;
  }
 }
}
function drawCritters(list){
 const TM=performance.now()/1000,sea=renderWeather?.name,z=Math.max(.6,cam.zoom);
 for(const c of list){
  if(sea==='Zima'&&c.kind!=='rabbit')continue;
  if(c.kind==='butterfly'&&!['Jaro','Léto'].includes(sea))continue;
  if(c.kind==='frog'&&sea==='Podzim'&&Math.floor(c.ph)%2)continue;
  const p=gridToScreen(c.x,c.y),x=p.x,y=p.y+15*cam.zoom,d=c.dir||1,mv=c.st==='move';
  if(x<-30||x>canvas.width+30||y<-40||y>canvas.height+30)continue;
  if(c.kind==='hamster'){
   const cols=[['#c7955b','#e4c79a','#8a5f36'],['#8e8a82','#cbc6bb','#5a564f'],['#e6dccb','#b5835a','#8a6f55']][c.v];
   if(c.st==='hide'){ctx.fillStyle='#4b3a29';ctx.beginPath();ctx.ellipse(x,y,3.8*z,1.8*z,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#1d1610';ctx.beginPath();ctx.ellipse(x,y,2.6*z,1.1*z,0,0,Math.PI*2);ctx.fill();if(Math.sin(TM*3+c.ph)>.6){ctx.fillStyle=cols[0];ctx.fillRect(x-z,y-2.4*z,2*z,1.6*z);ctx.fillStyle='#111';ctx.fillRect(x-.6*z,y-1.9*z,.8*z,.8*z);}continue;}
   const bob=mv?Math.abs(Math.sin(TM*14+c.ph))*1.4*z:0,nib=!mv?Math.sin(TM*9+c.ph)*.7*z:0;
   ctx.fillStyle='rgba(20,30,15,.25)';ctx.beginPath();ctx.ellipse(x,y+.5*z,4*z,1.4*z,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=cols[0];ctx.beginPath();ctx.ellipse(x,y-3*z-bob,3.6*z,2.6*z,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=cols[1];ctx.beginPath();ctx.ellipse(x+d*.6*z,y-2.2*z-bob,2.3*z,1.4*z,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=cols[0];ctx.beginPath();ctx.ellipse(x+d*3.2*z,y-4.2*z-bob+nib*.4,2*z,1.8*z,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=cols[2];ctx.fillRect(x+d*2.4*z-z,y-6.4*z-bob,1.2*z,1.4*z);ctx.fillRect(x+d*3.9*z-.4*z,y-6.2*z-bob,1.2*z,1.2*z);
   ctx.fillStyle='#17110c';ctx.fillRect(x+d*4*z,y-4.6*z-bob+nib*.4,.9*z,.9*z);ctx.fillStyle='#d68f84';ctx.fillRect(x+d*5.1*z,y-3.9*z-bob+nib*.4,.8*z,.7*z);
   if(!mv){ctx.fillStyle=cols[2];ctx.fillRect(x+d*3.3*z,y-2.8*z+nib*.5,1.2*z,1.2*z);}
   else{ctx.fillStyle=cols[2];const s=Math.sin(TM*22+c.ph)*1.2*z;ctx.fillRect(x-2*z+s,y-1.4*z,1.2*z,1.4*z);ctx.fillRect(x+2*z-s,y-1.4*z,1.2*z,1.4*z);}
  }else if(c.kind==='rabbit'){
   const hop=mv?Math.abs(Math.sin(TM*7+c.ph))*5*z:0,col=sea==='Zima'?['#e6e8e4','#cfd3cf']:['#9b7f5e','#b99a76'];
   ctx.fillStyle='rgba(20,30,15,.25)';ctx.beginPath();ctx.ellipse(x,y+.5*z,4.5*z,1.5*z,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=col[0];ctx.beginPath();ctx.ellipse(x,y-4*z-hop,4.2*z,3*z,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=col[1];ctx.beginPath();ctx.ellipse(x+d*3.8*z,y-6*z-hop,2.2*z,2*z,0,0,Math.PI*2);ctx.fill();
   const ear=mv?0:Math.sin(TM*2+c.ph)*.7*z;ctx.fillStyle=col[0];ctx.fillRect(x+d*3*z,y-11*z-hop+ear,1.2*z,4.2*z);ctx.fillRect(x+d*4.6*z,y-10.6*z-hop,1.2*z,3.8*z);
   ctx.fillStyle='#f3f1ea';ctx.beginPath();ctx.arc(x-d*4.2*z,y-4.2*z-hop,1.3*z,0,Math.PI*2);ctx.fill();ctx.fillStyle='#17110c';ctx.fillRect(x+d*4.6*z,y-6.6*z-hop,.9*z,.9*z);
  }else if(c.kind==='butterfly'){
   const fl=Math.abs(Math.sin(TM*14+c.ph)),by=y-(12+Math.sin(TM*2+c.ph)*3)*cam.zoom,cc=[['#e8a33d','#8a4a1c'],['#6fa0e0','#2c4f8a'],['#f1e9c9','#a89f78']][c.v];
   ctx.fillStyle='rgba(20,30,15,.18)';ctx.beginPath();ctx.ellipse(x,y,2.4*z,1*z,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=cc[0];ctx.beginPath();ctx.ellipse(x-1.7*z*fl,by,2*z*fl+.3,2.3*z,0,0,Math.PI*2);ctx.ellipse(x+1.7*z*fl,by,2*z*fl+.3,2.3*z,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=cc[1];ctx.fillRect(x-.4*z,by-1.6*z,.9*z,3.2*z);
  }else if(c.kind==='frog'){
   const hop=mv?Math.abs(Math.sin(TM*8+c.ph))*4*z:0,throat=!mv?Math.sin(TM*5+c.ph)*.5*z:0;
   ctx.fillStyle='rgba(20,30,15,.25)';ctx.beginPath();ctx.ellipse(x,y+.4*z,3.4*z,1.2*z,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#4f8f45';ctx.beginPath();ctx.ellipse(x,y-2.2*z-hop,3*z,2*z+throat*.4,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#78b45f';ctx.fillRect(x+d*1.8*z,y-4.6*z-hop,1.5*z,1.5*z);ctx.fillRect(x+d*.4*z,y-4.6*z-hop,1.5*z,1.5*z);ctx.fillStyle='#10140c';ctx.fillRect(x+d*2.2*z,y-4.2*z-hop,.7*z,.8*z);ctx.fillRect(x+d*.7*z,y-4.2*z-hop,.7*z,.8*z);
  }
 }
}


const TERRAIN_IDX={grass:0,fertile:1,heath:2,marsh:3,bank:4,scree:5,rock:6,forest:7};
const terrainAtlas={img:null,ok:false};
(function(){const im=new Image();im.onload=()=>{terrainAtlas.img=im;terrainAtlas.ok=true;};im.onerror=()=>{terrainAtlas.ok=false;};im.src=ASSET_DIR+'terrain_atlas.png';})();
function drawTerrainTexture(t,c,fill){
 if(!terrainAtlas.ok||settings.terrainTex===false||state.overlay!=='normal'||t.terrain==='water')return;
 const ti=TERRAIN_IDX[t.terrain];if(ti===undefined)return;
 const [T,R,,L]=c,z=cam.zoom,wa=renderWeather||seasonBlend(),win=wa.winter||0;
 ctx.save();
 ctx.transform((R[0]-T[0])/64,(R[1]-T[1])/64,(L[0]-T[0])/64,(L[1]-T[1])/64,T[0],T[1]);
 ctx.imageSmoothingEnabled=true;ctx.globalAlpha=(1-Math.min(.55,win*.6))*(.74-win*.2);
 const pad=t.slope||!getTile(t.x+1,t.y)||!getTile(t.x,t.y+1)?0:Math.min(1.5,.7/z);
 ctx.drawImage(terrainAtlas.img,0,ti*64,64,64,0,0,64+pad,64+pad);
 ctx.restore();
 if(win>.05&&wa.color){ctx.globalAlpha=Math.min(.5,win*.5);poly(c,wa.color,null);ctx.globalAlpha=1;}
}
function drawTile(t) {
  const p = gridToScreen(t.x, t.y);
  const w = TILE_W * cam.zoom;
  const h = TILE_H * cam.zoom;

  let fill = '#628a3d';
  if (t.terrain === 'fertile') fill = '#527f33';
  else if (t.terrain === 'water') fill = '#32748f';
  else if (t.terrain === 'forest') fill = '#456d3a';



  // Overlays
  if(state.overlay==='beauty'){if(!beautyGrid)rebuildBeauty();const v=beautyGrid[t.y][t.x];if(t.terrain!=='water')fill=v>0?`rgb(${Math.max(48,108-v)},${Math.min(155,113+v)},67)`:v<0?`rgb(${Math.min(164,114-v)},${Math.max(55,109+v)},64)`:'#77745e';}
  else if(state.overlay==='crime'&&root(t).building==='house'){const k=root(t).crime||0;fill=k>=75?'#a4473b':k>=35?'#ac8850':'#526e58';}
  else if(state.overlay==='health'&&HOMES.includes(root(t).building)){const d=root(t).disease||0;fill=d>=60?'#a4473b':d>=30?'#ac8850':'#526e58';}
  else if (state.overlay === 'fire' && t.building && t.building !== 'road') {
    const r = Math.min(255, Math.floor(t.fireRisk * 2.55));
    fill = `rgb(${r}, ${200 - Math.floor(r * 0.7)}, 60)`;
  } else if (state.overlay === 'supply' && t.building === 'house') {
    const ok = (t.water > 10 ? 1 : 0) + (t.food > 10 ? 1 : 0);
    fill = ok === 2 ? '#4db85c' : (ok === 1 ? '#d4b44a' : '#b84b4b');
  }

  if(state.overlay==='normal'&&!t.building&&!t.owner)fill=({bank:'#ab926a',heath:'#807755',scree:'#6d7475',marsh:'#566b50',rock:'#79786d'})[t.terrain]||fill;
  const c=corners(t);
  for(const [i,j,dx,dy,col] of [[1,2,1,0,'#504c40'],[2,3,0,1,'#615d4c']]){
    const n=getTile(t.x+dx,t.y+dy),nc=n?corners(n):null;
    const a=nc?nc[i===1?0:1]:[c[i][0],c[i][1]+t.elevation*RISE*cam.zoom];
    const b=nc?nc[i===1?3:0]:[c[j][0],c[j][1]+t.elevation*RISE*cam.zoom];
    if(a[1]>c[i][1]+.1||b[1]>c[j][1]+.1){
      const A=c[i],B=c[j],face=[A,B,b,a];poly(face,col,null);if(fastGraphics())continue;
      ctx.save();ctx.beginPath();face.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();
      for(let k=0,n=cam.zoom<.8?4:8;k<n;k++){
        const u=k/n,v=(k+1)/n,top1=blendPoint(A,B,u),top2=blendPoint(A,B,v),low1=blendPoint(a,b,u),low2=blendPoint(a,b,v);
        const mask=(Math.sin(k*2.7+t.x*.8+t.y*1.1)+1)/2;
        poly([top1,top2,blendPoint(top2,low2,.30+mask*.35),blendPoint(top1,low1,.25+mask*.39)],k%2?'#636d47':'#6d7650');
        const mid=blendPoint(blendPoint(top1,top2,.5),blendPoint(low1,low2,.5),.44+mask*.45);ctx.fillStyle=k%3?'#7b765d':'#514c3e';ctx.fillRect(Math.floor(mid[0]),Math.floor(mid[1]),Math.max(1,2*cam.zoom),1);
      }
      ctx.restore();
    }
  }
  if(fxOn()&&settings.terrainTex===false)fill=groundTint(t,fill);
  if(state.overlay==='normal'&&t.terrain!=='water'&&typeof fill==='string'){const wa=renderWeather||seasonBlend();fill=mixColor(fill,wa.color,.10+wa.winter*(t.building&&t.building!=='road'?.20:.47));}
  {const cc=blendPoint(c[0],c[2],.5),ex=c.map(q=>[cc[0]+(q[0]-cc[0])*1.03,cc[1]+(q[1]-cc[1])*1.03]);poly(ex,fill,null);}
  if(state.overlay==='normal'){
    drawTerrainTexture(t,c,fill);
    drawTransitions(t,c,plotMaterial(t));
  }

  const z=cam.zoom;
  const noise=(i)=>{let r=Math.sin(t.x*41.7+t.y*91.3+i*78.23)*43758.5453;return r-Math.floor(r);};
  const plot=root(t).building;
  if((plot==='field'||plot==='farm'||t.owner)&&!t.slope){const cc=blendPoint(c[0],c[2],.5);poly(c.map(q=>[cc[0]+(q[0]-cc[0])*1.03,cc[1]+(q[1]-cc[1])*1.03]),plot==='field'||plot==='farm'?'#665435':'#867a61',null);}
  if(!fastGraphics()&&state.overlay==='normal'&&!t.slope&&(!terrainAtlas.ok||settings.terrainTex===false||(t.building&&t.building!=='road')||t.terrain==='water'))for(let i=0,n=t.terrain==='water'?11:t.building?8:24;i<n;i++){
    const u=noise(i*3),v=noise(i*3+1), xx=p.x+(u-v)*w*.45, yy=p.y+(u+v)*h*.45+h*.05;
    if(t.terrain==='water'){
      const fv=flowField().dir.get(t.x+','+t.y)||FLOW_DIRS[flowIndex()],tm=(performance.now()/4200+i*.19)%1,u2=((u+fv[0]*tm*.9)%1+1)%1,v2=((v+fv[1]*tm*.9)%1+1)%1;
      const rx=p.x+(u2-v2)*w*.45,ry=p.y+(u2+v2)*h*.45+h*.05,sx=Math.sign(fv[0]-fv[1])*4*z,sy=Math.sign(fv[0]+fv[1])*2*z;
      ctx.globalAlpha=Math.sin(Math.PI*tm)*.85;ctx.strokeStyle=i%3?'#75a4a2':'#9ac4c0';ctx.lineWidth=Math.max(1,z);
      ctx.beginPath();ctx.moveTo(rx-sx*.5,ry-sy*.5);ctx.lineTo(rx+sx*.5,ry+sy*.5);ctx.stroke();ctx.globalAlpha=1;
    }else{
      const terrainPixels={bank:['#a99569','#7c7058','#b09c78'],heath:['#8c8460','#666546','#a69576'],scree:['#a1a7a3','#596266','#838b89'],marsh:['#6d8259','#3f5950','#819064']};
      const palette=plot==='farm'?['#b09247','#a18451','#51432d']:plot==='road'?['#97805d','#6d6649','#b79a71']:(terrainPixels[t.terrain]||['#69794b','#79864e','#53633e']);
      ctx.fillStyle=palette[i%3];ctx.fillRect(Math.floor(xx),Math.floor(yy),i%4?1:2,1);
    }
  }
  if(plot==='field')for(let i=1;i<5;i++){
    {const fc=fieldColors(t);ctx.strokeStyle=fc[i%2?0:1];}ctx.lineWidth=Math.max(1,z);
    ctx.beginPath();ctx.moveTo(p.x+w*(i/12-.37),p.y+h*(i/12+.4));ctx.lineTo(p.x+w*i/12,p.y+h*(i/12+.03));ctx.stroke();
  }
  
  if(plot==='field'&&t.building==='field'&&fxOn())drawCrops(t,p,z,w,h);
  if(fxOn())drawGroundDecor(t,p,z,w,h);
  if(settings.grid>0){ctx.strokeStyle=`rgba(24,20,12,${GRID_ALPHA[settings.grid]})`;ctx.lineWidth=1;ctx.beginPath();c.forEach(([x,y],q)=>q?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.stroke();}
}
const BRIDGE_RISE=16;
function bridgeTop(t){return t?.bridge?BRIDGE_RISE:0;}
function roadHeightAt(gx,gy){
 const x=Math.floor(gx+.5),y=Math.floor(gy+.5),t=getTile(x,y);if(t?.building!=='road')return 0;
 const dx=gx-x,dy=gy-y,n=getTile(x+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):0),y+(Math.abs(dy)>=Math.abs(dx)?Math.sign(dy):0));
 return bridgeTop(t)+(bridgeTop(n)-bridgeTop(t))*Math.max(Math.abs(dx),Math.abs(dy));
}
function drawBridge(t,p){
 const z=cam.zoom, h=bridgeTop(t),q=(u,v,e)=>[p.x+(u-v)*32*z,p.y+((u+v)*16-e)*z];
 const top=(pts,c,e)=>poly(pts.map(k=>q(...k)),c,e);
 const arms=[[1,0],[0,1],[-1,0],[0,-1]].filter(([dx,dy])=>{const n=getTile(t.x+dx,t.y+dy),axis=dx?'x':'y';return n?.building==='road'&&(!t.bridgeAxis||t.bridgeAxis===axis)&&(!n.bridgeAxis||n.bridgeAxis===axis);});
 if(t.bridge){
  for(const [u,v] of [[.28,.28],[.72,.72]]){const [x,y]=q(u,v,0);drawIsoBox(x,y,7*z,4*z,BRIDGE_RISE*z,'#a68860','#786044','#554533');}
  top([[.28,.28,h+2],[.72,.28,h+2],[.72,.72,h+2],[.28,.72,h+2]],'#b29468','#6b543a');
 }
 for(const [dx,dy] of arms){
   const n=getTile(t.x+dx,t.y+dy);if(!t.bridge&&!n.bridge)continue;
   const f=(along,side,e)=>[.5+along*dx+side*dy,.5+along*dy+side*dx,e];
   const bend=(h+bridgeTop(n))/2;
   for(let i=0;i<5;i++){const u=i/10,v=(i+1)/10,e=h+(bend-h)*u*2,g=h+(bend-h)*v*2;
     top([f(u,-.19,e+2),f(v,-.19,g+2),f(v,.19,g+2),f(u,.19,e+2)],i%2?'#a98a60':'#bc9e70','#725a3f');
   }
   for(const side of [-.20,.20]){const A=q(...f(.12,side,h+(bend-h)*.24+5)),B=q(...f(.5,side,bend+5));ctx.strokeStyle='#715437';ctx.lineWidth=Math.max(1,2*z);ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.stroke();}
 }
}

