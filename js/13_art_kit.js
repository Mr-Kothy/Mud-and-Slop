const ART_PAL={log:['#bb9660','#8d6c42','#6c4f31'],stone:['#c2baa6','#968e7b','#756e5f'],plaster:['#dbcdab','#b2a483','#8c8068'],brick:['#bd6d4e','#924f39','#704030'],dark:['#826a4b','#614c37','#493a2b'],red:['#b6574a','#8a4038','#6b312c']};
let artSeed=0;
const ART_TEX=new Map();
function tint(hex,d){if(typeof hex!=='string'||hex[0]!=='#'||hex.length!==7)return hex;const n=parseInt(hex.slice(1),16),c=v=>Math.max(0,Math.min(255,v+d));return '#'+[(n>>16)&255,(n>>8)&255,n&255].map(v=>c(v).toString(16).padStart(2,'0')).join('');}
for(const [name,tex] of [['log','plank'],['dark','plank'],['red','plank'],['stone','stone'],['plaster','timber'],['brick','brick']])ART_TEX.set(ART_PAL[name][1],tex);
function artCircle(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2);ctx.fill();}
function artRect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
function artLine(a,b,c,w){ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,w);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}

function gridPoint(e,u,v,lift=0){return [cam.x+(u-v)*32*cam.zoom,cam.y+((u+v)*16-RISE*e-lift)*cam.zoom];}
function gridGable(e,gx,gy,a,b,wall,rise,color,gableColor,axis){
 const P=(u,v,l)=>gridPoint(e,u,v,l),N=[gx-a,gy-b],E=[gx+a,gy-b],S=[gx+a,gy+b],W=[gx-a,gy+b],alongX=axis?axis==='x':a>=b;
 const R1=alongX?[gx-a,gy]:[gx,gy-b],R2=alongX?[gx+a,gy]:[gx,gy+b];
 const dark=tint(color,-20);
 if(alongX){
  roofSurface([P(...N,wall),P(...E,wall),P(...R2,wall+rise),P(...R1,wall+rise)],dark,'rgba(0,0,0,.35)');
  poly([P(...S,wall),P(...E,wall),P(...R2,wall+rise)],gableColor,'rgba(0,0,0,.3)');
  roofSurface([P(...W,wall),P(...S,wall),P(...R2,wall+rise),P(...R1,wall+rise)],color,'rgba(0,0,0,.35)');
 }else{
  roofSurface([P(...E,wall),P(...S,wall),P(...R2,wall+rise),P(...R1,wall+rise)],dark,'rgba(0,0,0,.35)');
  poly([P(...W,wall),P(...S,wall),P(...R2,wall+rise)],gableColor,'rgba(0,0,0,.3)');
  roofSurface([P(...N,wall),P(...W,wall),P(...R2,wall+rise),P(...R1,wall+rise)],color,'rgba(0,0,0,.35)');
 }
 ctx.strokeStyle='rgba(0,0,0,.2)';ctx.lineWidth=Math.max(.6,cam.zoom*.6);
 for(let i=1;i<5;i++){const f=i/5,A=alongX?[R1[0]+(W[0]-R1[0])*f,R1[1]+(W[1]-R1[1])*f]:[R1[0]+(N[0]-R1[0])*f,R1[1]+(N[1]-R1[1])*f],B=alongX?[R2[0]+(S[0]-R2[0])*f,R2[1]+(S[1]-R2[1])*f]:[R2[0]+(W[0]-R2[0])*f,R2[1]+(W[1]-R2[1])*f];const p1=P(...A,wall+rise*(1-f)),p2=P(...B,wall+rise*(1-f));ctx.beginPath();ctx.moveTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1]);ctx.stroke();}
}

let KIT_OFF=[0,0];
function KIT(t){return {e:t.elevation||0,x:t.x+KIT_OFF[0],y:t.y+KIT_OFF[1]};}
function roofLift(t){if(state.tool||roadDrag||!hoverTile||editorMode)return false;const h=getTile(hoverTile.x,hoverTile.y);return !!h&&root(h)===t;}
function slab(K,u0,v0,u1,v1,h0,h1,pal,o={}){
 const d=((artSeed%5)-2)*3,top=tint(pal[0],d),left=tint(pal[1],d),right=tint(pal[2],d),z=cam.zoom,ht=h1-h0;
 const P=(u,v,h)=>gridPoint(K.e,K.x+u,K.y+v,h);
 wallSurface([P(u0,v1,h0),P(u1,v1,h0),P(u1,v1,h1),P(u0,v1,h1)],left,'rgba(0,0,0,.28)');
 wallSurface([P(u1,v1,h0),P(u1,v0,h0),P(u1,v0,h1),P(u1,v1,h1)],right,'rgba(0,0,0,.28)');
 if(!o.open)poly([P(u0,v0,h1),P(u1,v0,h1),P(u1,v1,h1),P(u0,v1,h1)],top,'rgba(0,0,0,.25)');
 {const A1=P(u0,v1,h0),A2=P(u1,v1,h0),A3=P(u1,v0,h0);ctx.strokeStyle='rgba(0,0,0,.32)';ctx.lineWidth=Math.max(1,1.6*z);ctx.beginPath();ctx.moveTo(A1[0],A1[1]);ctx.lineTo(A2[0],A2[1]);ctx.lineTo(A3[0],A3[1]);ctx.stroke();
  if(!o.open){const B1=P(u0,v1,h1),B2=P(u1,v1,h1),B3=P(u1,v0,h1);ctx.strokeStyle='rgba(255,246,220,.3)';ctx.lineWidth=Math.max(.8,z);ctx.beginPath();ctx.moveTo(B1[0],B1[1]);ctx.lineTo(B2[0],B2[1]);ctx.lineTo(B3[0],B3[1]);ctx.stroke();}}
 const tex=ART_TEX.get(pal[1]);ctx.lineWidth=Math.max(.6,z*.7);
 const line=(a,b,c)=>{ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();};
 const FL=(s,f)=>P(u0+(u1-u0)*s,v1,h0+ht*f),FR=(s,f)=>P(u1,v1-(v1-v0)*s,h0+ht*f);
 if(tex&&ht>=6)for(const [F,col] of [[FL,'rgba(0,0,0,.18)'],[FR,'rgba(0,0,0,.26)']]){
  if(tex==='plank')for(let f=.17;f<1;f+=.17)line(F(0,f),F(1,f),col);
  else if(tex==='stone'){let r=0;for(let f=.2;f<1;f+=.2,r++){line(F(0,f),F(1,f),col);for(let s=(r%2?.15:.4);s<1;s+=.4)line(F(s,f-.2),F(s,f),col);}}
  else if(tex==='brick'){let r=0;for(let f=.14;f<1;f+=.14,r++){line(F(0,f),F(1,f),col);for(let s=(r%2?.1:.3);s<1;s+=.25)line(F(s,f-.14),F(s,f),col);}}
  else if(tex==='timber'){const c='rgba(70,48,30,.62)';for(const s of [.03,.5,.97])line(F(s,0),F(s,1),c);line(F(0,.5),F(1,.5),c);line(F(.03,0),F(.5,.5),c);line(F(.97,0),F(.5,.5),c);}
 }
 if(ht>=9&&!o.noWin){
  for(const [F,len,face] of [[FL,u1-u0,'L'],[FR,v1-v0,'R']]){
   const n=len>.62?3:len>.36?2:len>.2?1:0;
   for(let i=0;i<n;i++){const sc=(i+1)/(n+1);if(o.door&&o.door[0]===face&&Math.abs(o.door[1]-sc)<.2)continue;
    poly([F(sc-.07,.42),F(sc+.07,.42),F(sc+.07,.78),F(sc-.07,.78)],face==='L'?'#2f261f':'#251d17','rgba(215,190,135,.7)');
    poly([F(sc-.07,.42),F(sc+.07,.42),F(sc+.07,.6),F(sc-.07,.6)],'rgba(240,205,120,.25)',null);}
  }
 }
 if(o.door){const [face,sc]=o.door,F=face==='L'?FL:FR,dh=Math.min(.7,12/ht);poly([F(sc-.08,0),F(sc+.08,0),F(sc+.08,dh),F(sc-.08,dh)],'#33271f','#6a5236');}
}
function roofG(K,u0,v0,u1,v1,h,rise,color,gable,axis){
 color=tint(color,((artSeed%7)-3)*4);gridGable(K.e,K.x+(u0+u1)/2,K.y+(v0+v1)/2,(u1-u0)/2,(v1-v0)/2,h,rise,color,gable||tint(color,18),axis);
}
function roofP(K,u0,v0,u1,v1,h,rise,color){
 color=tint(color,((artSeed%7)-3)*4);
 const P=(u,v,l)=>gridPoint(K.e,K.x+u,K.y+v,l),um=(u0+u1)/2,vm=(v0+v1)/2,A=P(um,vm,h+rise);
 roofSurface([P(u0,v0,h),P(u1,v0,h),A],tint(color,-26),'rgba(0,0,0,.35)');roofSurface([P(u0,v0,h),P(u0,v1,h),A],tint(color,-14),'rgba(0,0,0,.35)');
 roofSurface([P(u0,v1,h),P(u1,v1,h),A],color,'rgba(0,0,0,.35)');roofSurface([P(u1,v1,h),P(u1,v0,h),A],tint(color,-8),'rgba(0,0,0,.35)');
}
function drum(K,u,v,r,h0,h1,side,top){
 const z=cam.zoom,c0=gridPoint(K.e,K.x+u,K.y+v,h0),c1=gridPoint(K.e,K.x+u,K.y+v,h1),rx=Math.max(1,45.25*r*z),ry=Math.max(.6,22.6*r*z);
 ctx.fillStyle=side;ctx.beginPath();ctx.ellipse(c0[0],c0[1],rx,ry,0,0,Math.PI*2);ctx.fill();ctx.fillRect(c0[0]-rx,c1[1],2*rx,Math.max(1,c0[1]-c1[1]));
 ctx.fillStyle=top;ctx.beginPath();ctx.ellipse(c1[0],c1[1],rx,ry,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=Math.max(.5,z*.5);ctx.stroke();
}
function dome(K,u,v,r,h0,rise,side,color){
 const z=cam.zoom,c=gridPoint(K.e,K.x+u,K.y+v,h0),rx=Math.max(1,45.25*r*z),ry=Math.max(.6,22.6*r*z);
 ctx.fillStyle=side;ctx.beginPath();ctx.ellipse(c[0],c[1],rx,ry,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(c[0],c[1],rx,rise*z,0,Math.PI,0);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=Math.max(.5,z*.5);ctx.stroke();
 ctx.fillStyle='rgba(255,230,190,.2)';ctx.beginPath();ctx.ellipse(c[0]-rx*.3,c[1]-rise*z*.45,rx*.32,rise*z*.28,0,0,Math.PI*2);ctx.fill();
}
function rod(K,u,v,h0,h1,color,w,u2,v2){const a=gridPoint(K.e,K.x+u,K.y+v,h0),b=gridPoint(K.e,K.x+(u2??u),K.y+(v2??v),h1);artLine(a,b,color,w*cam.zoom);}
function flat(K,pts,h,color,edge){poly(pts.map(([u,v])=>gridPoint(K.e,K.x+u,K.y+v,h)),color,edge);}
function sack(K,u,v,h,color){const z=cam.zoom,c=gridPoint(K.e,K.x+u,K.y+v,h);artCircle(c[0],c[1]-2.4*z,3.1*z,2.7*z,color);artCircle(c[0],c[1]-5*z,1.8*z,1.5*z,tint(color,-24));artRect(c[0]-2.2*z,c[1]-3*z,4.4*z,.8*z,'#6a553a');}
function stoneChunk(K,u,v,h,s,color,seed){
 const z=cam.zoom,c=gridPoint(K.e,K.x+u,K.y+v,h),r=(n)=>{const q=Math.sin(seed*91.7+n*12.9)*43758.5;return q-Math.floor(q);};
 const pts=[];for(let i=0;i<7;i++){const a=i/7*Math.PI*2;pts.push([c[0]+Math.cos(a)*s*(.75+r(i)*.5)*z,c[1]-s*.55*z+Math.sin(a)*s*(.5+r(i+9)*.3)*z*.8]);}
 poly(pts,color,'rgba(40,36,30,.5)');poly(pts.slice(0,4).map(([x,y])=>[x,y-.8*z]),tint(color,22),null);
}
function logRow(K,u0,u1,v,h,r,tone){
 const z=cam.zoom,a=gridPoint(K.e,K.x+u0,K.y+v,h),b=gridPoint(K.e,K.x+u1,K.y+v,h),rp=Math.max(1.1,45*r*z);
 ctx.lineCap='round';ctx.strokeStyle=tint('#8a6740',tone);ctx.lineWidth=rp*1.9;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
 ctx.strokeStyle=tint('#a98355',tone);ctx.lineWidth=rp*.7;ctx.beginPath();ctx.moveTo(a[0],a[1]-rp*.4);ctx.lineTo(b[0],b[1]-rp*.4);ctx.stroke();ctx.lineCap='butt';
 artCircle(b[0],b[1],rp*.92,rp*.8,tint('#d2ad76',tone));artCircle(b[0],b[1],rp*.45,rp*.38,tint('#b88c57',tone));
}
function logPile(K,u0,u1,v0,v1,rows,r=.034,h=0){
 for(let j=0;j<rows.length;j++){const n=rows[j];for(let i=0;i<n;i++){const v=v0+(v1-v0)*(rows[0]>1?(i+.5+(rows[0]-n)/2)/rows[0]:.5);logRow(K,u0,u1,v,h+r*50*(.9+j*1.45),r,(i*7+j*5)%9-4);}}
}
function steam(K,u,v,h,time,n,color='235,238,236'){for(let i=0;i<n;i++){const f=(time/2.4+i/n)%1,c=gridPoint(K.e,K.x+u,K.y+v,h+f*20);artCircle(c[0]+Math.sin(f*6+i)*3*cam.zoom,c[1],(2+f*3.5)*cam.zoom,(2+f*3.5)*cam.zoom,`rgba(${color},${.5*(1-f)})`);}}
function room(K,u0,v0,u1,v1,H,pal,floor,cut=3){
 const P=(u,v,h)=>gridPoint(K.e,K.x+u,K.y+v,h);
 flat(K,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],0,floor,'rgba(0,0,0,.3)');
 for(let i=1;i<6;i++){const f=i/6;ctx.strokeStyle='rgba(0,0,0,.14)';ctx.lineWidth=Math.max(.6,cam.zoom*.6);const a=P(u0+(u1-u0)*f,v0,0),b=P(u0+(u1-u0)*f,v1,0);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}
 poly([P(u0,v1,0),P(u0,v0,0),P(u0,v0,H),P(u0,v1,H)],tint(pal[1],-18),'rgba(0,0,0,.35)');
 poly([P(u0,v0,0),P(u1,v0,0),P(u1,v0,H),P(u0,v0,H)],tint(pal[2],-6),'rgba(0,0,0,.35)');
 poly([P(u0,v1,0),P(u1,v1,0),P(u1,v1,cut),P(u0,v1,cut)],pal[1],'rgba(0,0,0,.35)');poly([P(u1,v1,0),P(u1,v0,0),P(u1,v0,cut),P(u1,v1,cut)],pal[2],'rgba(0,0,0,.35)');
}

function coneRoof(K,u,v,r,h0,h1,c1,c2){
 const z=cam.zoom,b=gridPoint(K.e,K.x+u,K.y+v,h0),a=gridPoint(K.e,K.x+u,K.y+v,h1),rx=Math.max(1,45.25*r*z),ry=Math.max(.6,22.6*r*z);
 ctx.fillStyle=c1;ctx.beginPath();ctx.moveTo(b[0]-rx,b[1]);ctx.lineTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.ellipse(b[0],b[1],rx,ry,0,Math.PI,0,true);ctx.closePath();ctx.fill();
 ctx.fillStyle=c2;ctx.beginPath();ctx.moveTo(b[0],b[1]);ctx.lineTo(a[0],a[1]);ctx.lineTo(b[0]+rx,b[1]);ctx.ellipse(b[0],b[1],rx,ry,0,0,Math.PI);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=Math.max(.8,z*.8);ctx.beginPath();ctx.moveTo(b[0]-rx,b[1]);ctx.lineTo(a[0],a[1]);ctx.lineTo(b[0]+rx,b[1]);ctx.stroke();
}
function crossAt(K,u,v,h,z,c='#d3aa5d'){const q=gridPoint(K.e,K.x+u,K.y+v,h);artLine(q,[q[0],q[1]-8*z],c,1.3*z);artLine([q[0]-2.6*z,q[1]-5.5*z],[q[0]+2.6*z,q[1]-5.5*z],c,1.3*z);}
function graveCross(K,u,v,z,c='#8c8576'){const q=gridPoint(K.e,K.x+u,K.y+v,0);artLine(q,[q[0],q[1]-5*z],c,1.2*z);artLine([q[0]-1.8*z,q[1]-3.6*z],[q[0]+1.8*z,q[1]-3.6*z],c,1.2*z);}
