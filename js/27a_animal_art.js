// ===== Zvířata: jelen, kanec, domácí prase =====
// Společné kreslicí funkce + přepsání míst, kde se zvířata kreslila (divoká zvěř, výběh prasat, chlév).
const ANIM_SEED=new WeakMap(),ANIM_FACE=new WeakMap();
function animSeed(o){let s=ANIM_SEED.get(o);if(s===undefined){s=Math.random()*100;ANIM_SEED.set(o,s);}return s;}
function aEll(x,y,rx,ry,col,rot=0){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,Math.max(.25,rx),Math.max(.25,ry),rot,0,Math.PI*2);ctx.fill();}
function aPoly(pts,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();ctx.fill();}
function aLine(x0,y0,x1,y1,w,col){ctx.strokeStyle=col;ctx.lineWidth=Math.max(.6,w);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.lineCap='butt';}
function aLeg(hx,hy,fx,fy,bend,w,col,hoof,z){
 const kx=(hx+fx)/2+bend,ky=hy+(fy-hy)*.52;
 ctx.strokeStyle=col;ctx.lineWidth=Math.max(.6,w);ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(kx,ky);ctx.lineTo(fx,fy);ctx.stroke();ctx.lineCap='butt';
 aEll(fx,fy,w*.62,Math.max(.3,w*.38),hoof);
}
function aGait(T,seed,moving,run,walkHz,runHz){return T*(run?runHz:moving?walkHz:0)+seed*3;}

function drawDeer(x,y,z,d,s){
 const T=performance.now()/1000,ph=aGait(T,s.seed,s.moving,s.run,5.4,12),w=!!s.winter;
 const C=w?{b:'#8b7662',b2:'#6c5a49',bel:'#c9b9a0',leg:'#5b4a3c',far:'#463829'}:{b:'#a56f40',b2:'#7f512e',bel:'#dcc294',leg:'#6c4b31',far:'#4e3622'};
 const bob=s.moving?Math.abs(Math.sin(ph))*(s.run?1.3:.45)*z:0,by=y-9.4*z-bob;
 aEll(x,y+.3*z,8*z,1.9*z,'rgba(18,22,12,.28)');
 const sw=s.moving?(s.run?3.6:2.1)*z:0,lift=s.moving?(s.run?2.8:1.5)*z:0;
 const leg=(hx,p0,col,hind)=>{const a=ph+p0,fx=hx+d*Math.sin(a)*sw,fy=y-(s.moving?Math.max(0,Math.cos(a))*lift:0);aLeg(hx,by+1.6*z,fx,fy,d*(hind?-1:.5)*z,1.25*z,col,'#241a12',z);};
 leg(x+d*3.5*z,Math.PI,C.far,false);leg(x-d*3.7*z,0,C.far,true);
 aEll(x,by,6.4*z,3.1*z,C.b);aEll(x-d*3.7*z,by-.3*z,3.5*z,3.3*z,C.b);aEll(x+d*3.4*z,by,3.2*z,3.1*z,C.b);
 aEll(x,by-1.7*z,5.6*z,1.2*z,C.b2);aEll(x,by+1.9*z,5*z,1.1*z,C.bel);
 aEll(x-d*6.1*z,by-.6*z,1.25*z,1.8*z,'#ecdcb8');aEll(x-d*6.8*z,by-1.7*z,.8*z,1.2*z,w?'#d8cdb5':C.b2);
 const hd=s.graze?{x:x+d*8.2*z,y:y-4.6*z}:(s.alert||s.run)?{x:x+d*8.4*z,y:y-18*z}:{x:x+d*8.2*z,y:y-15.6*z+(s.moving?Math.sin(ph*2)*.4*z:0)};
 aLine(x+d*3.6*z,by-.8*z,hd.x-d*1.1*z,hd.y+.9*z,3*z,C.b);aLine(x+d*3.4*z,by+.4*z,hd.x-d*1.2*z,hd.y+1.5*z,1.6*z,C.bel);
 const r=s.graze?d*1.15:d*.5,sx=hd.x+d*Math.cos(s.graze?1.15:.5)*2.3*z,sy=hd.y+Math.sin(s.graze?1.15:.5)*2.3*z;
 aEll(hd.x,hd.y,2.4*z,1.4*z,C.b,r);aEll(sx,sy,1.25*z,.95*z,C.bel,r);aEll(sx+d*.9*z,sy+.25*z,.55*z,.45*z,'#2c211a');
 const flick=Math.sin(T*3+s.seed)>.92?.4:0;
 aEll(hd.x-d*1.1*z,hd.y-1.5*z,.75*z,1.55*z,C.b2,-d*(.7+flick));aEll(hd.x+d*.55*z,hd.y-.35*z,.36*z,.36*z,'#100b08');
 if(s.stag&&!w){const A='#d6c49c',A2='#a8966f',ax=hd.x-d*.5*z,ay=hd.y-1.4*z;
  for(const [o,col] of [[.9,A2],[0,A]]){const bx=ax+d*o*z;
   aLine(bx,ay,bx-d*1.1*z,ay-3*z,.95*z,col);aLine(bx-d*1.1*z,ay-3*z,bx-d*.2*z,ay-6.4*z,.85*z,col);
   aLine(bx-d*.7*z,ay-1.7*z,bx+d*1.3*z,ay-2.9*z,.7*z,col);aLine(bx-d*.9*z,ay-3.2*z,bx+d*.7*z,ay-5.2*z,.7*z,col);
   aLine(bx-d*.2*z,ay-6.4*z,bx+d*1.1*z,ay-7.6*z,.65*z,col);aLine(bx-d*.2*z,ay-6.4*z,bx-d*1.6*z,ay-7.8*z,.65*z,col);}}
 leg(x+d*3.4*z,0,C.leg,false);leg(x-d*3.6*z,Math.PI,C.leg,true);
}

function drawBoar(x,y,z,d,s){
 const T=performance.now()/1000,ph=aGait(T,s.seed,s.moving,s.run,6.2,13),w=!!s.winter;
 const C=w?{b:'#5d4d41',b2:'#3a2e25',m:'#2a2019',sn:'#80685a'}:{b:'#4e3e31',b2:'#31261d',m:'#211812',sn:'#7a6050'};
 const bob=s.moving?Math.abs(Math.sin(ph))*(s.run?1:.35)*z:0,by=y-5.6*z-bob;
 aEll(x,y+.3*z,7.6*z,1.8*z,'rgba(18,22,12,.3)');
 const sw=s.moving?(s.run?2.4:1.5)*z:0,lift=s.moving?(s.run?1.8:.9)*z:0;
 const leg=(hx,p0,col)=>{const a=ph+p0,fx=hx+d*Math.sin(a)*sw,fy=y-(s.moving?Math.max(0,Math.cos(a))*lift:0);aLeg(hx,by+1.8*z,fx,fy,d*.3*z,1.7*z,col,'#16100b',z);};
 leg(x+d*3.2*z,Math.PI,'#241b14');leg(x-d*3.4*z,0,'#241b14');
 aEll(x,by,5.9*z,3.4*z,C.b);aEll(x+d*2.6*z,by-.9*z,3.7*z,3.9*z,C.b);aEll(x-d*3.6*z,by+.3*z,3*z,3*z,C.b);aEll(x,by+2*z,4.8*z,1.1*z,C.b2);
 for(let i=0;i<7;i++){const tx=x+d*(4.2-i*1.35)*z,ty=by-(4.7-Math.abs(i-1.5)*.28)*z;aPoly([[tx-d*.8*z,ty+1*z],[tx+d*.1*z,ty-1.6*z],[tx+d*.9*z,ty+1*z]],C.m);}
 const hd=s.graze?{x:x+d*8.2*z,y:y-2.7*z+Math.sin(T*6+s.seed)*.25*z}:{x:x+d*8.1*z,y:y-5.4*z};
 aLine(x+d*4.2*z,by-.4*z,hd.x-d*1.6*z,hd.y-.2*z,4.2*z,C.b);
 const rr=d*(s.graze?.75:.3),sc=Math.cos(s.graze?.75:.3),ss=Math.sin(s.graze?.75:.3),sx=hd.x+d*sc*3.2*z,sy=hd.y+ss*3.2*z+.3*z;
 aEll(hd.x,hd.y,3.4*z,2.4*z,C.b,rr);aEll(sx,sy,1.8*z,1.35*z,C.sn,rr);aEll(sx+d*1.1*z,sy+.1*z,.5*z,.45*z,'#120c08');
 aLine(hd.x+d*2.2*z,hd.y+1.4*z,hd.x+d*3.3*z,hd.y-.5*z,.75*z,'#eae2c9');
 aPoly([[hd.x-d*.5*z,hd.y-1.8*z],[hd.x-d*1.5*z,hd.y-4.2*z],[hd.x+d*.9*z,hd.y-2.1*z]],C.b2);aEll(hd.x+d*.9*z,hd.y-.5*z,.4*z,.4*z,'#0e0907');
 aLine(x-d*6.3*z,by-1*z,x-d*7.3*z,by+1.6*z+Math.sin(T*4+s.seed)*.4*z,.65*z,C.b2);
 leg(x+d*3.4*z,0,'#352a21');leg(x-d*3.6*z,Math.PI,'#352a21');
}

function drawPig(x,y,z,d,s){
 const T=performance.now()/1000,ph=aGait(T,s.seed,s.moving,false,4.6,0),k=s.kind||0;
 const P=[{b:'#e8afa7',b2:'#d4928b',bel:'#f3cdc6',sn:'#d98c85'},{b:'#eab9b0',b2:'#d4928b',bel:'#f3d0c9',sn:'#d98c85',pt:'#4a3d3a'},{b:'#a98073',b2:'#8b6559',bel:'#c39a8d',sn:'#c07d73'}][k];
 const bob=s.moving?Math.abs(Math.sin(ph))*.5*z:0,by=y-4.7*z-bob;
 aEll(x,y+.3*z,6.2*z,1.6*z,'rgba(20,15,10,.3)');
 const sw=s.moving?1.3*z:0,lift=s.moving?.8*z:0;
 const leg=(hx,p0,col)=>{const a=ph+p0,fx=hx+d*Math.sin(a)*sw,fy=y-(s.moving?Math.max(0,Math.cos(a))*lift:0);aLeg(hx,by+1.5*z,fx,fy,0,1.5*z,col,'#3e302b',z);};
 leg(x+d*2.9*z,Math.PI,P.b2);leg(x-d*2.9*z,0,P.b2);
 aEll(x,by,5.5*z,3.5*z,P.b);aEll(x-d*3*z,by+.3*z,3.1*z,3.3*z,P.b);aEll(x+d*2.8*z,by,3*z,3.2*z,P.b);
 aEll(x,by+1.9*z,4.4*z,1.2*z,P.bel);aEll(x-d*.4*z,by-1.8*z,4*z,1*z,'rgba(255,240,235,.28)');
 if(P.pt){aEll(x-d*1.6*z,by-.6*z,2.1*z,1.7*z,P.pt);aEll(x+d*3.1*z,by-1.1*z,1.3*z,1.2*z,P.pt);aEll(x-d*4*z,by+1*z,1.2*z,1*z,P.pt);}
 const eat=!!s.eat,hd={x:x+d*(eat?6.4:6)*z,y:y-(eat?2.6:4.4)*z+(s.moving?Math.sin(ph*2)*.3*z:0)};
 aEll(hd.x,hd.y,2.8*z,2.5*z,P.b);
 const sx=hd.x+d*(eat?2.1:2.5)*z,sy=hd.y+(eat?1.1:.5)*z+(!s.moving&&!eat?Math.sin(T*9+s.seed)*.18*z:0);
 aEll(sx,sy,1.15*z,1.55*z,P.sn,eat?.5*d:0);aEll(sx+d*.55*z,sy-.35*z,.28*z,.28*z,'#3b2622');aEll(sx+d*.55*z,sy+.45*z,.28*z,.28*z,'#3b2622');
 aPoly([[hd.x-d*1*z,hd.y-2*z],[hd.x+d*1.9*z,hd.y-1.1*z],[hd.x+d*.7*z,hd.y+.9*z]],P.b2);aEll(hd.x+d*.95*z,hd.y-.45*z,.34*z,.34*z,'#1c1210');
 const wag=Math.sin(T*6+s.seed*2)*.35*z;ctx.strokeStyle=P.b2;ctx.lineWidth=Math.max(.6,.8*z);ctx.lineCap='round';ctx.beginPath();ctx.arc(x-d*6.1*z,by-1.2*z+wag*.3,1.05*z,Math.PI*.9,Math.PI*2.5);ctx.stroke();ctx.lineCap='butt';
 leg(x+d*3.1*z,0,P.b2);leg(x-d*3.1*z,Math.PI,P.b2);
}

function drawWildlife(list=state.herds||[]){
 const T=performance.now()/1000,z=Math.max(.45,cam.zoom),winter=renderWeather?.name==='Zima';
 for(const a of list){
  const p=gridToScreen(a.x,a.y),x=p.x,y=p.y+13*z;
  if(x<-50||x>canvas.width+50||y<-50||y>canvas.height+70)continue;
  const seed=animSeed(a),dir=Math.sign((a.tx-a.x)-(a.ty-a.y)),d=dir||ANIM_FACE.get(a)||1;ANIM_FACE.set(a,d);
  const moving=Math.hypot(a.tx-a.x,a.ty-a.y)>.06,run=a.fright>0,graze=!moving&&Math.sin(T*.35+seed*5)>.1,alert=!moving&&!graze&&Math.sin(T*.8+seed)>.75;
  const s={moving,run,graze,alert,seed,winter,stag:((seed*.37)%1)>.42};
  if(a.kind==='deer')drawDeer(x,y,z*.88,d,s);else drawBoar(x,y,z,d,s);
 }
}

// Výběh prasat (přepisuje starší verzi z modulu 15)
function drawPlotDecor(t,p,z,w,h){
 const type=t.building,TM=performance.now()/1000,ref=t.farmRef;
 const corn=[[p.x,p.y+2*z],[p.x+w/2,p.y+h/2+2*z],[p.x,p.y+h+2*z],[p.x-w/2,p.y+h/2+2*z]];
 const same=(dx,dy)=>{const n=getTile(t.x+dx,t.y+dy);return n&&n.building===type&&n.farmRef?.[0]===ref?.[0]&&n.farmRef?.[1]===ref?.[1];};
 const base=type==='pasture'?'#7aa04c':type==='pigyard'?'#6d5436':'#7d9a50';
 ctx.globalAlpha=.55;poly(corn.map(q=>blendPoint(q,[p.x,p.y+h/2+2*z],.04)),base,null);ctx.globalAlpha=1;
 if(type==='pigyard'){ctx.fillStyle='#4e3a24';ctx.beginPath();ctx.ellipse(p.x+((t.x*7+t.y*3)%5-2)*z,p.y+h/2+4*z,10*z,4.2*z,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#3d2d1b';ctx.beginPath();ctx.ellipse(p.x+((t.x*7+t.y*3)%5-2)*z,p.y+h/2+3.5*z,6*z,2.4*z,0,0,Math.PI*2);ctx.fill();}
 // fences along edges that are not shared with the same plot
 const edges=[[0,-1,0,1],[1,0,1,2],[0,1,2,3],[-1,0,3,0]];
 for(const [dx,dy,a,b] of edges){if(same(dx,dy))continue;const A=corn[a],B=corn[b];
  ctx.strokeStyle=type==='hives'?'#8a7a52':'#7a5d3a';ctx.lineWidth=Math.max(1,1.1*z);
  for(const hh of [3.2,6]){ctx.beginPath();ctx.moveTo(A[0],A[1]-hh*z);ctx.lineTo(B[0],B[1]-hh*z);ctx.stroke();}
  ctx.fillStyle='#5e4730';for(const f of [0,.5,1]){const x=A[0]+(B[0]-A[0])*f,y=A[1]+(B[1]-A[1])*f;ctx.fillRect(Math.round(x-.7*z),Math.round(y-7*z),Math.max(1,1.6*z),Math.max(2,7*z));}}
 const cx=p.x,cy=p.y+h/2+4*z,hash=(n)=>{const v=Math.sin(t.x*91.7+t.y*37.3+n*17.1)*43758.5;return v-Math.floor(v);};
 if(type==='pasture'){
  for(let i=0;i<2;i++){const ox=(hash(i)-.5)*16*z+Math.sin(TM*.3+i+t.x)*3*z,oy=(hash(i+4)-.5)*6*z,x=cx+ox,y=cy+oy,graze=Math.sin(TM*1.6+i*2+t.y)>0;
   ctx.fillStyle='rgba(20,30,15,.25)';ctx.beginPath();ctx.ellipse(x,y+z,4.5*z,1.6*z,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#ece6d6';ctx.beginPath();ctx.ellipse(x,y-3*z,4.2*z,3*z,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d8d0bc';ctx.fillRect(x-3*z,y-2*z,6*z,1.4*z);
   ctx.fillStyle='#3a3029';const d=hash(i+8)>.5?1:-1;ctx.beginPath();ctx.ellipse(x+d*4.2*z,y-(graze?1.6:3.4)*z,1.8*z,1.5*z,0,0,Math.PI*2);ctx.fill();ctx.fillRect(x-2.5*z,y-1*z,1*z,2*z);ctx.fillRect(x+1.5*z,y-1*z,1*z,2*z);}
 }else if(type==='pigyard'){
  for(let i=0;i<2;i++){const ph=TM*.5+i*3,x=cx+(hash(i)-.5)*14*z+Math.sin(ph)*2*z,y=cy+(hash(i+3)-.5)*5*z,vx=Math.cos(ph);
   drawPig(x,y+z,z,vx>=0?1:-1,{moving:Math.abs(vx)>.35,eat:Math.sin(TM*.7+i*2+t.x)>.55,kind:(t.x+t.y+i)%3,seed:i*2.1+t.x*.7+t.y*.3});}
 }else{
  const x=cx+((t.x*5+t.y*3)%3-1)*3*z,y=cy;
  ctx.fillStyle='rgba(20,30,15,.3)';ctx.beginPath();ctx.ellipse(x,y+z,5*z,1.8*z,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#6e5636';ctx.fillRect(x-4*z,y-2*z,8*z,2*z);
  ctx.fillStyle='#c79e45';ctx.beginPath();ctx.moveTo(x-4.4*z,y-2*z);ctx.quadraticCurveTo(x-4.4*z,y-9.5*z,x,y-10*z);ctx.quadraticCurveTo(x+4.4*z,y-9.5*z,x+4.4*z,y-2*z);ctx.fill();
  ctx.strokeStyle='#8f6e28';ctx.lineWidth=Math.max(1,z*.9);for(const yy of [4.2,6.4,8.4]){ctx.beginPath();ctx.moveTo(x-4*z,y-yy*z);ctx.lineTo(x+4*z,y-yy*z);ctx.stroke();}
  ctx.fillStyle='#2b2016';ctx.fillRect(x-.9*z,y-3.5*z,1.8*z,1.5*z);
  ctx.fillStyle='#2f2417';for(let i=0;i<3;i++){const a=TM*2.4+i*2.1+t.x,bx=x+Math.cos(a)*6*z,by=y-8*z+Math.sin(a*1.3)*3*z;ctx.fillRect(Math.round(bx),Math.round(by),Math.max(1,1.4*z),Math.max(1,1.4*z));}
 }
}

// Chlév (přepisuje ART.pigpen z modulu 14)
ART.pigpen=function(t,p,z,time){const K=KIT(t),A=ART_PAL;
  flat(K,[[.04,.04],[.96,.04],[.96,.96],[.04,.96]],0,'#7d6c47','rgba(0,0,0,.2)');
  flat(K,[[.42,.5],[.82,.46],[.9,.72],[.5,.8]],0,'#5a4730',null);
  slab(K,.08,.08,.46,.4,0,10,A.log,{door:['L',.5]});roofG(K,.08,.08,.46,.4,10,7,'#7a5c3a','#a07f56','x');
  for(const [u0,v0,u1,v1] of [[.06,.94,.94,.94],[.94,.94,.94,.46]]){const n=8;for(let i=0;i<=n;i++)rod(K,u0+(u1-u0)*i/n,v0+(v1-v0)*i/n,0,6,'#6b5236',1.3);}
  rod(K,.06,.94,5,5,'#7b6140',1,.94,.94);rod(K,.94,.94,5,5,'#7b6140',1,.94,.46);rod(K,.06,.94,2.5,2.5,'#7b6140',1,.94,.94);rod(K,.94,.94,2.5,2.5,'#7b6140',1,.94,.46);
  slab(K,.62,.1,.9,.2,0,3,A.log,{open:true,noWin:true});
  drum(K,.82,.34,.1,0,8,'#c9b05a','#e0c870');
  for(let i=0;i<4;i++){const a=time*.22+i*1.9,c=gridPoint(K.e,K.x+.4+(i%2)*.28+Math.cos(a+i)*.14,K.y+.62+Math.floor(i/2)*.16+Math.sin(a*1.3+i)*.06,2);
   drawPig(c[0],c[1]+2.8*z,z,Math.sin(a+i)>0?-1:1,{moving:Math.sin(time*.7+i*2.3)>-.2,eat:Math.sin(time*.5+i)>.6,kind:i===2?2:i===1?1:0,seed:i*1.7+t.x*.3});}
 };
