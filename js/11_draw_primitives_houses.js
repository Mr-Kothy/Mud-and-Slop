// Drawing helpers
function drawDiamond(cx, cy, w, h, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + w / 2, cy + h / 2);
  ctx.lineTo(cx, cy + h);
  ctx.lineTo(cx - w / 2, cy + h / 2);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}

function drawIsoBox(cx, cy, w, h, height, topCol, leftCol, rightCol) {
  const hw = w / 2, hh = h / 2;
  wallSurface([[cx-hw,cy+hh],[cx,cy+h],[cx,cy+h-height],[cx-hw,cy+hh-height]],leftCol,'rgba(0,0,0,.28)');
  wallSurface([[cx+hw,cy+hh],[cx,cy+h],[cx,cy+h-height],[cx+hw,cy+hh-height]],rightCol,'rgba(0,0,0,.28)');

  // Top face
  drawDiamond(cx, cy - height, w, h, topCol, 'rgba(0,0,0,0.25)');
}

function drawPitchedRoof(cx, cy, w, h, wallH, roofH, color) {
  const hw = w / 2, hh = h / 2;
  const peakY = cy + hh - wallH - roofH;
  // Left slope
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy + hh - wallH);
  ctx.lineTo(cx, cy + h - wallH);
  ctx.lineTo(cx, peakY);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.stroke();

  // Right slope
  ctx.beginPath();
  ctx.moveTo(cx + hw, cy + hh - wallH);
  ctx.lineTo(cx, cy + h - wallH);
  ctx.lineTo(cx, peakY);
  ctx.closePath();
  ctx.fillStyle = shadeColor(color, -18);
  ctx.fill();
  ctx.stroke();
}

function shadeColor(hex, pct) {
  let num = parseInt(hex.slice(1), 16);
  let r = Math.min(255, Math.max(0, (num >> 16) + pct));
  let g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + pct));
  let b = Math.min(255, Math.max(0, (num & 0x0000FF) + pct));
  return `rgb(${r},${g},${b})`;
}


function poly(points, color, edge) {
  ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.closePath();
  ctx.fillStyle=color;ctx.fill();if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.55;ctx.stroke();}
}
const surfacePatterns=[];
(function(){const im=new Image();im.onload=()=>{for(let i=0;i<4;i++){const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').drawImage(im,i*64,0,64,64,0,0,64,64);surfacePatterns[i]=ctx.createPattern(c,'repeat');}};im.src=ASSET_DIR+'surface_textures.png';})();
function surface(points,color,edge,kind,uv,origin){
 poly(points,color,null);
 const pat=surfacePatterns[kind];
 if(pat&&(!fastGraphics()||kind>=2)&&typeof DOMMatrix!=='undefined'){
   const [a,b,d]=uv, z=cam.zoom, O=origin||a;
   const div=kind>=2?64:Math.max(14,Math.hypot(b[0]-a[0],b[1]-a[1])/z*3),dv=kind>=2?64:Math.max(12,Math.hypot(d[0]-a[0],d[1]-a[1])/z*3);
   pat.setTransform(new DOMMatrix([(b[0]-a[0])/div,(b[1]-a[1])/div,(d[0]-a[0])/dv,(d[1]-a[1])/dv,O[0],O[1]]));
   ctx.save();ctx.globalAlpha*=kind>=2?.9:.15;ctx.fillStyle=pat;ctx.fill();ctx.restore();
 }
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.55;ctx.stroke();}
}
function roofSurface(pts,col,edge){surface(pts,col,edge,1,[pts[0],pts[1],pts[pts.length-1]]);}
function wallSurface(pts,col,edge){surface(pts,col,edge,0,[pts[0],pts[1],pts[3]]);}
function houseProps(t,p,z,stage,hr){
 const cx=p.x,cy=p.y+16*z,now=performance.now()/1000,sd=hr(31);
 let ox=0,oy=0;const S=.7,X=x=>cx+(ox+x*S)*z,Y=y=>cy+(oy+y*S)*z;
 const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(X(x)),Math.round(Y(y)),Math.max(1,Math.round(w*S*z)),Math.max(1,Math.round(h*S*z)));};
 const E=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(X(x),Y(y),Math.max(.8,rx*S*z),Math.max(.6,ry*S*z),0,0,Math.PI*2);ctx.fill();};
 const items={
  trash:(x,y)=>{E(x,y+2,8,3.4,'rgba(20,16,10,.28)');for(let i=0;i<7;i++){const c=['#6b5d48','#8a7a5a','#4f4538','#9a8e6e','#7c6a4c'][i%5];R(x-7+(i*5)%12,y-2-(i*3)%5,3+i%3,2+i%2,c);}R(x+1,y-6,5,1.2,'#d8d0b8');R(x-5,y-1,1.2,5,'#3d3228');},
  wood:(x,y)=>{E(x,y+3,8,3,'rgba(20,16,10,.25)');for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){R(x-7+r*2+i*4,y-r*3,4,3,(i+r)%2?'#7a5a38':'#8c6b44');R(x-7+r*2+i*4,y-r*3,1,3,'#c4a574');}},
  barrel:(x,y)=>{E(x,y+4,5,2.2,'rgba(20,16,10,.28)');R(x-3.5,y-5,7,9,'#7a5a38');R(x-3.5,y-3,7,1,'#4a3a28');R(x-3.5,y+1,7,1,'#4a3a28');E(x,y-5,3.5,1.6,'#a8845a');},
  hay:(x,y)=>{E(x,y+2,8,3,'rgba(20,16,10,.25)');E(x,y-1,7,5,'#c9ab4f');E(x+1,y-3,4.5,3.4,'#dcc068');R(x-6,y,12,.8,'#a8893a');},
  chickens:(x,y)=>{for(let i=0;i<3;i++){const cxp=x-6+i*6+Math.sin(now*1.3+i*2+sd*9)*2,peck=Math.sin(now*5+i*3)>.6?1.5:0;E(cxp,y+i%2*2,2.4,1.8,'#eee9d8');E(cxp+2.2,y-1.8+i%2*2+peck,1.2,1.2,'#eee9d8');R(cxp+3.2,y-1.6+i%2*2+peck,1,.8,'#d89a36');R(cxp+2.1,y-3.2+i%2*2+peck,1,.8,'#b3382d');R(cxp-1,y+1.6+i%2*2,.8,1.6,'#c78a3a');}},
  cart:(x,y)=>{E(x,y+4,9,3,'rgba(20,16,10,.25)');R(x-7,y-3,14,4,'#7a5a3a');R(x-7,y-3,14,1,'#a07f56');R(x-10,y-1,4,1,'#5d452f');E(x-3,y+3,3,3,'#3e3226');E(x-3,y+3,1.2,1.2,'#8c7a5a');E(x+4,y+3,3,3,'#3e3226');E(x+4,y+3,1.2,1.2,'#8c7a5a');},
  cat:(x,y)=>{const c=['#b9743a','#6f6a62','#2f2c2a','#d8d1c0'][Math.floor(sd*4)%4],tail=Math.sin(now*2.4+sd*7)*2;E(x,y+3,5,2,'rgba(20,16,10,.25)');E(x,y,3.4,2.8,c);E(x+3,y-2.4,2.2,2,c);R(x+2,y-5,1,1.6,c);R(x+4,y-5,1,1.6,c);R(x-4+tail*.2,y-1+tail*.3,1.2,3.4,c);R(x+3.4,y-2.6,.8,.8,'#d8e870');},
  dog:(x,y)=>{const mv=Math.sin(now*.45+sd*12)*7,dir=Math.cos(now*.45+sd*12)>0?1:-1,leg=Math.sin(now*7)*1.2,c=sd>.5?'#8a6a45':'#d8cdb5',xx=x+mv;E(xx,y+4,6,2,'rgba(20,16,10,.25)');E(xx,y,5,3,c);E(xx+dir*5,y-2,2.6,2.2,c);R(xx+dir*6-(dir<0?2:0)+ (dir<0?-1:0),y-4.4,1.4,2,'#4a3a2a');R(xx-3,y+2,1.2,3+leg,'#4a3a2a');R(xx+2,y+2,1.2,3-leg,'#4a3a2a');R(xx-dir*5,y-2.6,1.2,3,c);},
  laundry:(x,y)=>{R(x-11,y-10,1.2,12,'#5d452f');R(x+10,y-10,1.2,12,'#5d452f');ctx.strokeStyle='#8a8070';ctx.lineWidth=Math.max(1,z*.7);ctx.beginPath();ctx.moveTo(X(x-11),Y(y-9));ctx.lineTo(X(x+11),Y(y-9));ctx.stroke();[['#d9d2b6',-7],['#a8465a',-1],['#5f84a8',5]].forEach(([c,u],i)=>{const sw=Math.sin(now*1.6+i*2+sd*8)*.8;R(x+u+sw,y-9,4,6,c);});},
  flowers:(x,y)=>{E(x,y+1,9,3.6,'#5d7a40');for(let i=0;i<9;i++)E(x-7+(i*7)%14,y-1+(i*3)%4,1.2,1.2,['#d9748e','#e8d24f','#f0ece0','#9a7bd6'][(i+Math.floor(sd*4))%4]);},
  crates:(x,y)=>{E(x,y+4,7,2.6,'rgba(20,16,10,.25)');R(x-5,y-1,7,6,'#8a6a42');R(x-5,y-1,7,1,'#b08a58');R(x+1,y-6,6,6,'#7a5a38');R(x+1,y-6,6,1,'#a07f56');},
  bench:(x,y)=>{R(x-7,y-3,14,2,'#8a6a42');R(x-6,y-1,1.4,4,'#5d452f');R(x+5,y-1,1.4,4,'#5d452f');R(x-7,y-6,14,1.4,'#7a5a38');},
  pots:(x,y)=>{for(let i=0;i<3;i++){R(x-8+i*7,y,4,4,'#b8683f');R(x-9+i*7,y-1,6,1.4,'#c9794f');E(x-6+i*7,y-3,3,2.6,['#4f7a36','#6f9a4a','#7d3b5e'][i]);}},
  topiary:(x,y)=>{R(x-.6,y-2,1.2,6,'#5d452f');E(x,y-5,3.6,3.6,'#4a7a3a');E(x-1,y-6,1.6,1.6,'#6f9a4a');R(x-2.5,y+4,5,1.4,'#7b7468');}
 };
 const pool=stage<=2?['trash','wood','barrel','hay','chickens','cart','cat','dog']:stage<=5?['wood','barrel','laundry','flowers','cat','dog','crates','chickens']:['flowers','bench','cat','dog','pots','topiary'];
 const slots=[[-10,3],[10,3],[0,6],[-14,-1],[14,-1]],n=stage<=2?3:2,used=new Set();
 for(let i=0;i<n;i++){let a=Math.floor(hr(40+i)*pool.length),guard=0;while(used.has(a)&&guard++<8)a=(a+1)%pool.length;used.add(a);const [sx,sy]=slots[(i+Math.floor(hr(50)*5))%5];ox=sx;oy=sy;items[pool[a]](0,0);}
}
function historicHouse(t,p,z){
  const stage=t.level;
  const hs=t.x*137+t.y*697,hr=(n)=>{const a=Math.sin(hs+n*57.31)*43758.5453;return a-Math.floor(a);},shape=Math.floor(hr(1)*3);
  const z0=z;z=z0*(.78+hr(11)*.12);
  if(t.building==='house'&&stage===0){
    const x=p.x,y=p.y+13*z;ctx.save();ctx.translate(x,y);ctx.scale(z*(.92+hr(3)*.16),z);const tc=Math.round((hr(4)-.5)*34);
    const tr=(u,v,h=0)=>[u-v,(u+v)*.5-h];
    const face=(arr,c,e)=>poly(arr.map(p=>tr(...p)),c,e);
    face([[-15,-13],[14,-13],[16,12],[-14,13]],'#746446');
    face([[-13,-11],[13,-11],[13,11],[-13,11]],'#493b28');
    face([[-12,10,1],[12,10,1],[12,10,5],[-12,10,5]],'#7a6950','#4c3b2b');
    face([[-13,11,5],[0,11,17],[0,-12,17],[-13,-12,5]],shadeColor('#8f794b',tc),'#5b5035');
    face([[0,-12,17],[0,11,17],[13,11,5],[13,-12,5]],shadeColor('#a08751',tc),'#5a4b31');
    for(let i=0;i<18;i++){
      const u=i*.68+.2,v=-12+(i*7%21);face([[u,v,17-u*.92],[u+.7,v+1,17-(u+.7)*.92],[u+2.7,v+1,17-(u+2.7)*.92],[u+1.6,v,17-(u+1.6)*.92]],i%2?shadeColor('#a89059',tc):shadeColor('#756540',tc));
    }
    face([[-13,11,5],[0,11,17],[13,11,5]],'#6c5739','#4f412b');
    face([[-4,11,-1],[4,11,-1],[4,11,7],[-4,11,7]],'#302821','#4a392a');
    for(let i=0;i<3;i++){const v=11+i*2;face([[-5,v,-1+i],[5,v,-1+i],[5,v+2,-1+i],[-5,v+2,-1+i]],i%2?'#a28b64':'#897451');}
    face([[8,11,1],[9,11,1],[9,11,8],[8,11,8]],'#574631');
    if(shape===1){face([[13,-6,0],[22,-6,0],[22,-6,7],[13,-6,7]],'#6e604e','#4c3b2b');face([[22,-6,0],[22,8,0],[22,8,7],[22,-6,7]],'#82735e','#4c3b2b');face([[12,-7,10],[23,-7,6],[23,9,6],[12,9,10]],shadeColor('#8f794b',tc-10),'#5b5035');}
    if(shape===2){face([[-13,11,0],[-13,-2,0],[-13,-2,9],[-13,11,9]],'#6e604e','#4c3b2b');for(let i=0;i<4;i++)face([[-14+i*.4,-4,9+i*1.4],[-14+i*.4,12,9+i*1.4],[-14+i*.4,12,11+i*1.4],[-14+i*.4,-4,11+i*1.4]],shadeColor('#756540',tc+i*4));}
    ctx.restore();if(!t.estate)houseProps(t,p,z0,stage,hr);return;
  }
  const lv=stage<2?0:stage<4?1:stage<7?2:3, seed=t.x*137+t.y*697;
  const rnd=(n)=>{const a=Math.sin(seed+n*91.73)*43758.5453;return a-Math.floor(a);};
  let w=[9,12,15,16][lv]+Math.round(hr(6)*2-1), d=[9,11,12,13][lv]+Math.round(hr(16)*2-1);if(hr(5)>.5){const q=w;w=d;d=q;}if(shape===2)w=Math.max(7,w-3);const H=Math.round(([11,15,17,20,23,27,34,32,39][stage]||20)*(.94+hr(7)*.12)), R=Math.round([13,16,20,22][lv]*(.9+hr(17)*.2)),ov=.6+hr(12)*1.6,wt=Math.round((hr(8)-.5)*24);
  ctx.save();ctx.translate(p.x,p.y+16*z);ctx.scale(z,z);
  const P=(x,y,h)=>[x-y,(x+y)*.5-h];
  const turn=(t.rotation||0)%2;
  const A=(u,v)=>P(w,-d+2*d*u,H*v), B=(u,v)=>P(-w+2*w*u,d,H*v);
  const face=(f,u,v,a,b,c,e)=>poly([f(u,v),f(a,v),f(a,b),f(u,b)],c,e);
  const stone=stage>=7;
  for(const [f,k] of [[A,0],[B,1]]){
    const palette=stone?['#a79c87','#908775']:lv===0?['#82735e','#6e604e']:['#c2af8a','#a39375'];
    face(f,0,0,1,1,shadeColor(palette[k],wt),'#504437');
    const rows=stone?10:4;
    for(let i=0;i<rows;i++)for(let j=0;j<6;j++){
      const a=Math.max(0,(j-(i%2)*.5)/5), b=Math.min(1,(j+1-(i%2)*.5)/5);
      if(b<=a||a>=1)continue;
      if(stone||i===0)face(f,a+.004,i/rows+.009,b-.004,(i+1)/rows-.009,shadeColor(stone?palette[k]:'#817768',Math.round(rnd(i*13+j+k*80)*25-13)));
    }
    if(stage>=2&&stage<=6){
      const beam='#544435';
      for(const u of [0,.31,.67,.95])face(f,u,.22,u+.045,1,beam);
      for(const v of (lv===2?[.23,.54,.93]:[.24,.92]))face(f,0,v,1,v+.045,beam);
      for(const [a,b] of [[.035,.31],[.67,.96]])poly([f(a,.55),f(a+.035,.55),f(b,.93),f(b-.035,.93)],beam);
    }
    if(stage===1){for(let i=1;i<6;i++)face(f,0,i/7,1,i/7+.025,'#554838');}
    if(k===((turn^(hr(9)>.5?1:0))?0:1)){face(f,.41,0,.62,Math.min(.67,8/H),'#49392d','#352b24');for(const u of [.46,.51,.56])face(f,u,.02,u+.01,Math.min(.64,7.7/H),'#6b5440');}
    const bands=lv>=2?[.36,.71]:[.53];
    for(const v of bands) for(const u of (lv===0?[.68]:[.14,.73])){
      face(f,u,v,u+.13,v+.14,'#5e4d3b');face(f,u+.021,v+.024,u+.109,v+.12,'#272923');
      if(lv>=2)face(f,u+.063,v+.02,u+.076,v+.124,'#938471');
    }
  }
  const roofs=[['#81714d','#7a6a46','#8a7a52','#6f6445'],['#605953','#6a625a','#57514c','#6b6154'],['#8a5040','#7d4a3c','#94574a','#6f4a3f'],['#754e43','#6b4b44','#80594b','#5f4a45']][lv],roof=roofs[Math.floor(hr(10)*roofs.length)];
  const gable=(y)=>poly([P(-w,y,H),P(w,y,H),P(0,y,H+R)],stone?'#9d917e':'#a08c6b','#5b5040');
  const hipL=Math.max(1.5,d-w),hip=shape===1;
  const rp=(u,v)=>hip?P((w+ov)*(1-v),(-d-ov+(d+ov-hipL)*v)+u*(2*(d+ov)-2*(d+ov-hipL)*v),H+R*v):P((w+ov)*(1-v),(-d-ov)+(2*d+2*ov)*u,H+R*v);
  const rows=lv===0?10:8, cols=lv===0?12:9;
  if(hip){
   poly([P(-w-ov,d+ov,H),P(w+ov,d+ov,H),P(0,hipL,H+R)],shadeColor(roof,-18),'#483e32');
   for(let i=1;i<5;i++){const v=i/5;poly([P(-(w+ov)*(1-v),d+ov,H+R*v),P((w+ov)*(1-v),d+ov,H+R*v),P((w+ov)*(1-v)*.96,d+ov,H+R*v-1.2)],'rgba(46,32,27,.3)',null);}
  }else{
   if(shape!==1)gable(d);
   poly([P(-w-ov,-d-ov,H),P(-w-ov,d+ov,H),rp(1,1),rp(0,1)],shadeColor(roof,-15),'#483e32');
  }
  poly([rp(0,0),rp(1,0),rp(1,1),rp(0,1)],roof,'#493c32');
  for(let i=0;i<rows;i++)for(let j=0;j<=cols;j++){
    const a=Math.max(0,(j-(i%2)*.5)/cols),b=Math.min(1,(j+1-(i%2)*.5)/cols);
    if(b>a)face(rp,a,i/rows,b,(i+1)/rows-.012,shadeColor(roof,Math.round(rnd(300+i*19+j)*32-17)),lv===0?null:'rgba(46,32,27,.32)');
  }
  if(shape===2){
   const aw=7,ay0=-d*.55,ay1=d*.6,Ha=Math.max(7,Math.round(H*.5)),pa=stone?['#a79c87','#908775']:lv===0?['#82735e','#6e604e']:['#c2af8a','#a39375'];
   poly([P(w+aw,ay0,0),P(w+aw,ay1,0),P(w+aw,ay1,Ha),P(w+aw,ay0,Ha)],shadeColor(pa[0],wt),'#504437');
   poly([P(w,ay1,0),P(w+aw,ay1,0),P(w+aw,ay1,Ha),P(w,ay1,Ha)],shadeColor(pa[1],wt),'#504437');
   poly([P(w+aw*.35,ay1,0),P(w+aw*.75,ay1,0),P(w+aw*.75,ay1,Ha*.6),P(w+aw*.35,ay1,Ha*.6)],'#49392d','#352b24');
   poly([P(w-.5,ay0-1,Ha+5),P(w+aw+1.2,ay0-1,Ha),P(w+aw+1.2,ay1+1,Ha),P(w-.5,ay1+1,Ha+5)],shadeColor(roof,-6),'#483e32');
  }
  if(stage===6){const [x,y]=P(0,d,H*.7);poly([[x-5,y+4],[x+5,y+8],[x+5,y-7],[x-5,y-11]],'#493b2c');}
  if(stage===8){const [x,y]=P(0,d,H*.82);poly([[x-7,y+6],[x+7,y+12],[x+7,y-7],[x-7,y-13]],'#9f927e','#514737');for(let i=-1;i<=1;i++){ctx.fillStyle='#393834';ctx.fillRect(x+i*4-1,y-6+i*2,2,9);}}
  if(hr(19)>.55){const a=.12+hr(20)*.5,b=.1+hr(21)*.4,pc=shadeColor(roof,hr(22)>.5?24:-22);poly([rp(a,b),rp(a+.22,b),rp(a+.22,b+.26),rp(a,b+.26)],pc,null);}
  if(lv>=2&&hr(18)>.45){const [x,y]=rp(.62+hr(23)*.2,.38);drawIsoBox(x,y-1,5,3,5,'#8a7c62','#6a5d49','#574b3a');poly([[x-2,y-5],[x+1,y-4],[x+1,y-1],[x-2,y-2]],'#2b2a26',null);}
  if(lv>=2||hr(13)>.55){const [x,y]=rp(.16+hr(14)*.55,.5+hr(15)*.25);drawIsoBox(x,y-2,5,3,7+hr(24)*4,'#a29783','#766b5b','#62594d');if(lv>=3&&hr(25)>.5){const [x2,y2]=rp(.2+hr(26)*.6,.7);drawIsoBox(x2,y2-2,4,3,6,'#a29783','#766b5b','#62594d');}}
  ctx.restore();if(!t.estate)houseProps(t,p,z0,stage,hr);
}
const symbols={chandler:'<path d="M5 14h6M6 14V7h4v7M8 7V5.200M8 2.500q-1.500 1.300 0 2.700 1.500-1.400 0-2.700zM3 14h10"/>',pasture:'<path d="M1 13h14M2 13V8m4 5V8m4 5V8m4 5V8M1 9h14M1 11.500h14M7 5.500a2 2 0 0 1 3 0 1.500 1.500 0 0 1 2 1.500H6a1.500 1.500 0 0 1 1-1.500z"/>',pigyard:'<path d="M1 13h14M2 13v-4m4 4V9m4 4V9m4 4V9M1 10h14M4 7.500a3.500 3 0 0 1 8 0 3.500 2 0 0 1-8 0zM6.500 7.500h3"/>',hives:'<path d="M4 13a4 5 0 0 1 8 0zM5 10.500h6M4.500 12h7M8 3.500V2M3 4q1 .8 2 0M11 4q1 .8 2 0"/>',stoneroad:'<path d="M1 12 5 4h6l4 8zM3 8.500h10M5.500 6h5M2 12h12M6 12 7 8.500M10 12 9 8.500"/>',inspect:'<circle cx="7" cy="7" r="4"/><path d="m10 10 5 5"/>',demolish:'<path d="m3 14 9-9M8 3l2-2 5 5-2 2z"/>',road:'<path d="M4 1 1 15M12 1l3 14M8 2v3m0 2v3m0 2v3"/>',house:'<path d="M1 8.500 8 2.500l7 6M3 7.500V14h10V7.500M6.500 14v-3.500h3V14M11 4.500V2.500h1.800v4M5 9.500h1.500"/>',well:'<ellipse cx="8" cy="8" rx="6" ry="3"/><path d="M2 8v4c0 4 12 4 12 0V8M5 5V2h6v3"/>',castle:'<path d="M1 14V4h1.6v1.6h1V4H5v10M11 14V4h1.6v1.6h1V4H15v10M5 8.5h6M6 14v-2.6a2 2 0 0 1 4 0V14M1 14h14"/>',cathedral:'<path d="M6 14V6.5L8 1l2 5.5V14M2 14V9.5l4-3M14 14V9.5l-4-3M1 14h14M7.2 14v-2.2h1.6V14"/><circle cx="8" cy="9" r="1.1"/>',royalpalace:'<path d="M3 7.5 2.5 3.5 5.5 5.5 8 2.5l2.5 3 3-2-.5 4zM3 7.5h10M3.5 9v5h9V9M6.5 14v-2.5h3V14"/>',barracks:'<path d="M1 14V8.5l7-4 7 4V14zM8 4.5V1l3 1-3 1M4 14v-3h2.5v3M9.5 11l3 3M12.5 11l-3 3"/>',armory:'<path d="M3 13.5V8a5 5 0 0 1 10 0v5.5M3 10h10M8 3v7M5.5 13.5h5M3 13.5h10"/>',tower:'<path d="M5 15V5.5h6V15M4 5.5V3h1.7v1.2H7.2V3h1.6v1.2h1.5V3H12v2.5zM8 8v3M5 15h6"/>',medic:'<path d="M3 8.5h10c0 3.8-2 5.5-5 5.5s-5-1.7-5-5.5zM8 8.5V4.5M8 6.2C6 6.2 5 5 5 3.2c2 0 3 1.2 3 3zM8 7.2c2 0 3-1.2 3-3-2 0-3 1.2-3 3z"/>',fisher:'<path d="M1 9q4-6 9-1l4-2v6l-4-2q-5 5-9-1z"/><circle cx="11.2" cy="7.6" r="0.7" fill="currentColor" stroke="none"/><path d="M5 7.4q1 1.5 0 3"/>',pigpen:'<path d="M2.5 6.5 4 3l3 1.8M13.5 6.5 12 3 9 4.8M2.5 7a5.5 5 0 0 0 11 0 5.5 4 0 0 0-11 0zM5.5 9h5v3.3h-5z"/><circle cx="7" cy="10.6" r="0.6" fill="currentColor" stroke="none"/><circle cx="9" cy="10.6" r="0.6" fill="currentColor" stroke="none"/><circle cx="5.4" cy="7" r="0.6" fill="currentColor" stroke="none"/><circle cx="10.6" cy="7" r="0.6" fill="currentColor" stroke="none"/>',fowler:'<path d="M2 11c1-5 5-6 8-5l3-2-.8 3c.6 2.5-1 5.200-4 6.500H4zM2 11l-1 2M6 14v1.200M9 14v1.200M13 4l1.800.5"/><circle cx="10.8" cy="6.4" r="0.6" fill="currentColor" stroke="none"/>',workcamp:'<path d="M8 15V5.500M1.800 7.500C3 3.500 6 2.500 8 2.500s5 1 6.200 5M3 7l.8 2.200M13 7l-.8 2.200M6 15h4"/>',guild:'<path d="M4 15V1M12 15V1M4 4h8M4 8h8M4 12h8M4 4l8 4M4 8l8 4"/>',sheepfold:'<path d="M3.500 6.500a2.500 2.500 0 0 1 4-2 2.500 2.500 0 0 1 4.500 1.500 2.500 2.500 0 0 1-.5 4.500H5a2.500 2.500 0 0 1-1.500-4zM12 7.500l2.500.5-.7 2.300M5.500 11v3M10 11v3"/><circle cx="13" cy="8.2" r="0.5" fill="currentColor" stroke="none"/>',dairy:'<path d="M1 12V8l13-5v9zM1 8l13 4"/><circle cx="5" cy="10.2" r="0.7"/><circle cx="9" cy="8.5" r="0.6"/><circle cx="11.5" cy="5.8" r="0.5"/>',dyer:'<path d="M2 2h12M3.500 2v9l1.500 2 1.500-2V2M7.500 2v7l1.500 2 1.500-2V2M11.500 2v10l1.500 2 1.500-2V2"/>',stall:'<path d="M2 7 3 3h10l1 4zM2 7q1.500 2 3 0 1.500 2 3 0 1.500 2 3 0 1.500 2 3 0M3 9v6M13 9v6M2 12h12"/>',carpenter:'<path d="M2 4.500h3v3H2zM5 5h9.500l-.8 3.500-2-1.800-2 1.800-2-1.800-2 1.800zM3.500 7.500V13M2 13h3"/><path d="M8 11h6"/>',smithy:'<path d="M2 5h9l3 2h-3c0 2-1 3-3 3v2h3v2H4v-2h3V8C4 8 3 7 2 5z"/>',orchard:'<path d="M8 15V9.500M3 6a5 4 0 0 1 10 0 5 3.500 0 0 1-10 0zM5.500 15h5"/><circle cx="6" cy="6" r="0.8" fill="currentColor" stroke="none"/><circle cx="10" cy="5" r="0.8" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="0.8" fill="currentColor" stroke="none"/>',bathhouse:'<path d="M2 8.500h12v1.500a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4zM4.500 8.500V6a2 2 0 0 1 4 0M5 14.500l-1 1M11 14.500l1 1M8 2.500q1 1 0 2M11 2q1 1 0 2"/>',scriptorium:'<path d="M13.500 2C8 3 5.200 6.500 4 12l-1 2.500 2.500-1.200C11 12 13.500 8 13.500 2zM4 12 9.500 6.500"/>',brewery:'<path d="M4 2h8q2.500 6 0 12H4q-2.500-6 0-12zM4.200 5.500h7.600M4.200 10.500h7.600"/>',tavern:'<path d="M3 5h8v9H3zM11 6.500h1.800a1.200 1.200 0 0 1 1.200 1.200v2.600a1.200 1.200 0 0 1-1.200 1.200H11M3 5q1-2.500 3-1.500 1.200-1.500 3 0 1.500-.5 2 1.500M6 8v4M8.500 8v4"/>',apiary:'<path d="M8 2c-3 0-5 2-5 5 0 1.500 1 2.500 1 4v3h8v-3c0-1.500 1-2.500 1-4 0-3-2-5-5-5zM4.500 7h7M4 10h8M6.500 14v-2h3v2"/>',infirmary:'<path d="M1 13V6M1 10.500h14V13M1 13h14M3.500 10.500V8.500h3.500v2M11 2.500v5M8.500 5h5"/>',school:'<path d="M2 4h5q1 0 1 1v8q0-1-1-1H2zM14 4H9q-1 0-1 1v8q0-1 1-1h5zM4 6.500h2M4 8.500h2M10 6.500h2M10 8.500h2"/>',claypit:'<path d="M1 13h14M2.500 13q2-5.500 5.500-5.500T13.500 13M10.500 2.500l3 3M9.500 3.500 6.500 9.500"/>',potter:'<path d="M6 2h4M7 2v2.200Q4 5 4 9q0 5 4 5t4-5q0-4-3-4.800V2M4.300 8.500h7.400"/>',weaver:'<path d="M2 3h12v10H2zM5 3v10M8 3v10M11 3v10M2 6.500h12M2 9.500h12"/><path d="M3.500 8l9 1.500"/>',wharf:'<circle cx="8" cy="3.2" r="1.5"/><path d="M8 4.700V14M4.500 7.500h7M2 10Q3 14 8 14t6-4M2 10 1 11.500M14 10l1 1.500"/>',hunt:'<path d="M3 2q10 6 0 12M3 2v12m2-6h10m-3-3 3 3-3 3"/>',smoke:'<path d="M2 14h12V7.500L8 3.500 2 7.500zM10 5.500V2.500h2v4M5 10.500h6M12 1q-1 1 0 2"/>',taxoffice:'<path d="M4 2h8v12H4zM6 5h4M6 7.500h4M6 10h2"/><circle cx="11" cy="11.5" r="1.7"/>',manorK:'<path d="M3 2h10v6q0 5-5 7-5-2-5-7zM8 2v13M3 7.500h10"/>',manorM:'<path d="M1 8l7-5 7 5M3 8v6h10V8"/><circle cx="8" cy="10.5" r="1.8"/><path d="M8 9.800v1.400"/>',manor:'<path d="M1 8.500 8 3.500l7 5M3 8.500V14h10V8.500M5 8.500v2h2v-2M9 8.500v2h2v-2M7 14v-2h2v2M11 5V2h2v4"/>',goldsmith:'<path d="M8 14.500a4 4 0 1 1 .01 0zM5.500 6.200 8 2.500l2.500 3.700zM5.500 6.200h5"/>',garden:'<path d="M8 14.500V9M6 14.500h4M8 9a2 2 0 1 0 .01 0M8 7V3.500M5.800 8l-2-1.500M10.200 8l2-1.500M6.200 10.500l-2 1M9.800 10.500l2 1"/>',statue:'<path d="M4 14.500h8M5 14.500V12.500h6v2M8 12.500V8.500M6 8.500h4M6.500 5.500h3L10 8.500H6z"/><circle cx="8" cy="3.7" r="1.8"/>',palace:'<path d="M2 7a6 3 0 0 1 12 0v6.500H2zM2 7h12M7 7v3h2V7M8 8.500h.01"/>',yard:'<path d="M2 8h6v6H2zM8 8h6v6H8zM5 2h6v6H5zM2 8l6 6M8 8l6 6M5 2l6 6"/>',wood:'<path d="M3 14.500 11 4.500M8 4.500q3-3 6-1-1 4-5 5z"/>',quarry:'<path d="M1 13l3-6 4 1 3-5 4 10zM6 8l2 5M11 3l-1 5"/>',wall:'<path d="M1 14V6h2V4h2v2h2V4h2v2h2V4h2v2h2v8zM1 10h14M5 10v4M10 10v4M3 6v4M8 6v4M13 6v4"/>',field:'<path d="M1 8 8 3l7 5-7 5zM4.500 5.500 11.500 10.500M6.200 4.200l7 5M2.800 6.800l7 5"/>',mill:'<path d="M6 15 7 7.500h2l1 7.500zM8 7.500 3 2.500M8 7.500l5 5M8 7.500l5-5M8 7.500l-5 5"/>',bakery:'<path d="M2 10.500a6 4 0 0 1 12 0V13H2zM5 8.500l1 2M8 7.500l1 3M11 8.500l1 2"/>',court:'<path d="M3.500 6 7 2.500 10.500 6 7 9.500zM8.500 8.500l5 5M2 14.500h6M10.500 13.500h3"/>',church:'<path d="M5 14V7.500L8 3.500l3 4V14M2 14V9.500l3-2M14 14V9.500l-3-2M8 1v2.500M6.800 2.200h2.400M7 14v-3h2v3"/>',chapel:'<path d="M8 1v3M6.500 2.500h3M3 14V8l5-3.500L13 8v6zM7 14v-3h2v3"/><circle cx="8" cy="8.2" r="0.9" fill="currentColor" stroke="none"/>',granary:'<path d="M5 3h6M4 6q-2 3-1 8h10q1-5-1-8M5 3 4 6h8l-1-3M7 9h2"/>',market:'<path d="M3 5.500a5 2 0 0 0 10 0 5 2 0 0 0-10 0zM3 5.500v3a5 2 0 0 0 10 0v-3M3 8.500v3a5 2 0 0 0 10 0v-3"/>',watch:'<path d="M8 1v2M5.500 5h5l1.500 8H4zM4.500 5 6 3h4l1.500 2M8 7v4M6.500 9h3"/>',farm:'<path d="M8 15V6M8 6c-2-1-2-3-2-4 2 0 2 2 2 4zM8 6c2-1 2-3 2-4-2 0-2 2-2 4zM8 9.500c-2 0-3-1-3-3 2 0 3 1 3 3zM8 9.500c2 0 3-1 3-3-2 0-3 1-3 3zM8 13c-2 0-3-1-3-3M8 13c2 0 3-1 3-3"/>',cat_town:'<path d="M1 14V8l3-2 3 2v6M7 14V6l3-3 3 3v8M1 14h14M3 11h1.500M9 9h2M9 11.500h2"/>',cat_food:'<path d="M2.500 8h11l-1.500 6H4zM5 8a3 3 0 0 1 6 0M1.500 8h13M6.500 11h3"/>',cat_animals:'<path d="M5 4.500a2 2 0 1 0-1.500 3.200M11 4.500a2 2 0 1 1 1.500 3.200M5 5.500q3 2 6 0v4.500q-3 4-6 0z"/><circle cx="6.5" cy="8" r="0.6" fill="currentColor" stroke="none"/><circle cx="9.5" cy="8" r="0.6" fill="currentColor" stroke="none"/><path d="M7.200 11.200h1.600"/>',cat_craft:'<path d="M3 14 9.500 7.500M7 3.500h4.500L14 6 11.500 8.500 9.500 7zM3 14l1.500 1"/>',cat_trade:'<path d="M8 2v12M4 14h8M2 5h12M2 5 .5 10h3zM14 5l1.500 5h-3zM.5 10a1.500 1.500 0 0 0 3 0M12.500 10a1.500 1.500 0 0 0 3 0"/>',cat_resources:'<path d="M1 11h9M1 12.500a1.500 1.500 0 0 0 1.500 1.500h6A1.500 1.500 0 0 0 10 12.500V11M1 11v1.500M10.500 11 12 7l3 2-1.500 5"/>',cat_admin:'<path d="M4 2h8a2 2 0 0 1 2 2v8H6a2 2 0 0 0-2 2V2zM4 14a2 2 0 1 1-2-2V4a2 2 0 0 1 2-2M7 6h4M7 9h4"/>',cat_faith:'<path d="M8 3v10M5 6h6M2 2l2 2M14 2l-2 2M2 14l2-2M14 14l-2-2"/>',cat_health:'<path d="M2 8l6-1 6 1v6l-6-1-6 1zM8 7v6M8 1.500v4M6 3.500h4"/>',cat_military:'<path d="M2.500 13 11 4.500l2-.5-.5 2L4 14.500M13.500 13 5 4.500l-2-.5.5 2L12 14.500M1.500 14l2-2M14.500 14l-2-2"/>',cat_monuments:'<path d="M1 14.500h14M3 14.500V11.500h10v3M5 11.500V8h6v3.500M7 8V5h2v3M8 5V1.500l2 1-2 1"/>',cat_recent:'<circle cx="8" cy="8" r="6"/><path d="M8 4.500V8l2.500 2"/>'};
