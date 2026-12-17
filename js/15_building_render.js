const MP=(t,u0,v0,u1,v1,h,s,e,o={})=>({t:'b',u0,v0,u1,v1,h,s,e,k:u0+u1+v0+v1,...o});
const MC=(cx,cy,r,h,s,e,rise,c1,c2,o={})=>({t:'cone',cx,cy,r,h,s,e,rise,c1,c2,k:(cx+cy)*2,...o});
const MON_PARTS={
 castle:[
  MP('w',.3,.3,2.7,.55,18,.1,.45),MP('w',.3,.3,.55,2.7,18,.1,.45),MP('w',2.45,.3,2.7,2.7,18,.12,.45),MP('w',.3,2.45,1.2,2.7,18,.14,.45),MP('w',1.8,2.45,2.7,2.7,18,.14,.45),
  MC(.42,.42,.27,36,.3,.7,16,'#4f5764','#6d7480'),MC(2.58,.42,.27,36,.3,.7,16,'#4f5764','#6d7480'),MC(.42,2.58,.27,36,.32,.72,16,'#4f5764','#6d7480'),MC(2.58,2.58,.27,36,.32,.72,16,'#4f5764','#6d7480'),
  MP('g',1.2,2.35,1.8,2.8,26,.2,.55,{roof:'p',rise:12,c1:'#4f5764'}),
  MP('k',1.05,1.0,1.95,1.9,48,.45,.88,{roof:'p',rise:22,c1:'#5c5760',win:true}),
  MP('h',.6,.65,1.0,1.3,24,.55,.85,{roof:'g',rise:10,c1:'#6d3f35',c2:'#935c4e',axis:'y',win:true}),
  MP('s',2.0,1.4,2.35,1.9,12,.7,.9,{roof:'g',rise:6,c1:'#6a5440',c2:'#8d7762',pal:'log'})
 ],
 cathedral:[
  MP('na',.7,.45,3.1,1.0,20,.2,.55,{roof:'g',rise:9,c1:'#6b5a4e',c2:'#8e7d6f',win:true}),
  MP('sa',.7,2.0,3.1,2.55,20,.2,.55,{roof:'g',rise:9,c1:'#6b5a4e',c2:'#8e7d6f',win:true}),
  MP('n',.7,1.0,3.1,2.0,32,.15,.6,{roof:'g',rise:18,c1:'#6b5a4e',c2:'#8e7d6f',win:true}),
  MP('t',1.8,.2,2.5,2.8,30,.3,.65,{roof:'g',rise:14,c1:'#6b5a4e',c2:'#8e7d6f',axis:'y',win:true}),
  MP('w1',.2,.5,.7,1.0,62,.4,.85,{roof:'p',rise:28,c1:'#515a64'}),MP('w2',.2,2.0,.7,2.5,62,.4,.85,{roof:'p',rise:28,c1:'#515a64'}),
  MC(3.4,1.5,.55,26,.35,.75,14,'#6b5a4e','#8e7d6f'),
  MP('c',3.2,.3,3.7,.9,14,.6,.8,{roof:'g',rise:7,c1:'#7d5545',c2:'#a1705d'}),
  MP('sp',2.0,1.15,2.3,1.45,76,.78,.97,{roof:'p',rise:32,c1:'#515a64'})
 ],
 royalpalace:[
  MP('h',.4,.3,3.6,1.3,34,.15,.55,{roof:'g',rise:16,c1:'#7d3d33',c2:'#a85d4f',pal:'plaster',win:true}),
  MP('w',.4,1.3,1.2,3.5,28,.3,.65,{roof:'g',rise:12,c1:'#7d3d33',c2:'#a85d4f',axis:'y',pal:'plaster',win:true}),
  MP('e',2.8,1.3,3.6,3.5,28,.3,.65,{roof:'g',rise:12,c1:'#7d3d33',c2:'#a85d4f',axis:'y',pal:'plaster',win:true}),
  MP('g',1.6,3.3,2.4,3.8,30,.4,.75,{roof:'p',rise:14,c1:'#4f5764'}),
  MC(.5,.45,.32,50,.45,.9,20,'#8d3a32','#b25346'),MC(3.5,.45,.32,50,.45,.9,20,'#8d3a32','#b25346'),MC(.5,3.4,.32,46,.47,.9,20,'#8d3a32','#b25346'),MC(3.5,3.4,.32,46,.47,.9,20,'#8d3a32','#b25346'),
  MP('gt',1.7,.5,2.3,1.1,64,.6,.96,{roof:'p',rise:26,c1:'#c9a24a'})
 ]
};
function monParts(t,time){
 const K=KIT(t),A=ART_PAL,f=monF(t),name=t.building,parts=MON_PARTS[name];
 const fl=(u0,v0,u1,v1,h,c,e)=>flat(K,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],h,c,e);
 const [W,H]=MONUMENTS[name].dims;
 if(name==='castle'){fl(0,0,3,3,0,'#4d8699','rgba(0,0,0,.25)');fl(.2,.2,2.8,2.8,0,'#8d8467','#5d5038');fl(1.2,2.7,1.8,3,0,'#8a6b45',null);}
 else if(name==='cathedral'){fl(.03,.03,W-.03,H-.03,0,'#868a5f','rgba(0,0,0,.18)');fl(.1,.1,3.9,2.9,0,'#8f8a70',null);}
 else{fl(.03,.03,W-.03,H-.03,0,'#a39a7b','rgba(0,0,0,.2)');if(f>.65)fl(1.4,1.6,2.6,3.0,0,'#6d8d50',null);}
 const list=parts.map(p=>({...p,g:lift(f,p.s,p.e)})).filter(p=>p.g>0).sort((a,b)=>a.k-b.k);
 for(const p of list){
  const pal=p.pal==='plaster'?A.plaster:p.pal==='log'?A.log:A.stone,h=Math.max(2,p.h*p.g);
  if(p.t==='cone'){drum(K,p.cx,p.cy,p.r,0,h,pal[1],pal[0]);if(p.g>=1)coneRoof(K,p.cx,p.cy,p.r+.04,h,h+p.rise,p.c1,p.c2);}
  else{
   slab(K,p.u0,p.v0,p.u1,p.v1,0,h,pal,{noWin:!p.win});
   if(p.g>=1&&p.roof==='g')roofG(K,p.u0-.03,p.v0-.03,p.u1+.03,p.v1+.03,h,p.rise,p.c1,p.c2||tint(p.c1,22),p.axis||'x');
   else if(p.g>=1&&p.roof==='p')roofP(K,p.u0-.02,p.v0-.02,p.u1+.02,p.v1+.02,h,p.rise,p.c1);
  }
  if(p.g<1){
   const [a,b,c,d]=p.t==='cone'?[p.cx-p.r,p.cy-p.r,p.cx+p.r,p.cy+p.r]:[p.u0,p.v0,p.u1,p.v1],top=h+9;
   for(const [u,v] of [[a,b],[c,b],[a,d],[c,d]])rod(K,u,v,0,top,'#8a6c42',1.1);
   rod(K,a,d,top*.55,top*.55,'#8a6c42',1,c,d);rod(K,c,b,top*.55,top*.55,'#8a6c42',1,c,d);rod(K,a,d,top,top,'#8a6c42',.9,c,d);
  }
 }
 if(f<1){for(let i=0;i<3;i++){const u=.4+i*(W-.8)/2.2,v=H-.15;const q=gridPoint(K.e,K.x+u,K.y+v,0);artRect(q[0]-2*z0(),q[1]-2.5*z0(),4*z0(),2.5*z0(),'#8a6c42');}}
 if(f>=.96){const fx=name==='castle'?[1.5,1.45,48+22]:name==='cathedral'?[2.15,1.3,76+32]:[2,.8,64+26];const q=gridPoint(K.e,K.x+fx[0],K.y+fx[1],fx[2]);artLine(q,[q[0],q[1]-14*cam.zoom],'#4a3b2d',cam.zoom);poly([[q[0],q[1]-14*cam.zoom],[q[0]+9*cam.zoom,q[1]-11*cam.zoom+Math.sin(time*3)*cam.zoom],[q[0],q[1]-8*cam.zoom]],name==='royalpalace'?'#c9a24a':'#9d352f');}
 if(name==='royalpalace'&&f>.85){drum(K,2,2.3,.12,0,5,'#98907d','#a8a08c');drum(K,2,2.3,.07,5,6,'#587f8f','#6fa5b6');}
 if(name==='cathedral'&&f>.9)for(const [u,v] of [[3.4,2.5],[3.6,2.2],[3.2,2.7],[3.7,2.65]])graveCross(K,u,v,cam.zoom);
}
const z0=()=>cam.zoom;
const ART_SCALE={guild:2,workcamp:2,brewery:2,mill:2,infirmary:2,bathhouse:2,tavern:2,dairy:2,dyer:2};
const BIG_STYLE={guild:['#8a7a5a','#7b5a3c','crate','logs'],workcamp:['#80704d','#8f7a52','logs','barrel'],brewery:['#85785a','#6a5440','barrel','barrel'],mill:['#8a7e60','#6e5a46','crate','hay'],infirmary:['#7f8a63','#6c5d4e','herbs','crate'],bathhouse:['#87846a','#5f6d68','barrel','herbs'],scriptorium:['#80805f','#63594a','crate','herbs'],court:['#8b8265','#5c564f','crate','barrel'],tavern:['#887a5a','#7a5538','barrel','crate'],dairy:['#7f9358','#7b5a3c','barrel','hay'],dyer:['#82785c','#6a5440','barrel','crate']};
function bigProp(K,kind,u,v){const A=ART_PAL;
 if(kind==='hay')drum(K,u,v,.06,0,6,'#c9b05a','#e0c870');
 else if(kind==='barrel')drum(K,u,v,.05,0,6,'#8b6a43','#a57f52');
 else if(kind==='herbs')drum(K,u,v,.06,0,3,'#4f7a36','#6f9a4a');
 else if(kind==='logs')slab(K,u,v,u+.22,v+.11,0,4,A.log,{noWin:true});
 else slab(K,u,v,u+.13,v+.13,0,5,A.log,{noWin:true});
}
function bigFence(K,edges,gap){
 for(const [u0,v0,u1,v1] of edges){const n=8;for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n,v=v0+(v1-v0)*i/n;if(gap&&gap(u,v))continue;rod(K,u,v,0,6,'#6b5236',1.2);
  if(i<n){const u2=u0+(u1-u0)*(i+1)/n,v2=v0+(v1-v0)*(i+1)/n;if(!(gap&&gap(u2,v2))){rod(K,u,v,4.6,4.6,'#7b6140',.9,u2,v2);rod(K,u,v,2.4,2.4,'#7b6140',.9,u2,v2);}}}}
}

const STOCK_MODELS={yard:[['timber','timber'],['stone','stone'],['grain','grain'],['hops','hops']],granary:[['grain','stock']],mill:[['grain','stock']],bakery:[['flour','stock']],smoke:[['game','stock'],['fish','rawFish']],potter:[['clay','stock']],weaver:[['flax','stock'],['wool','wool'],['cloth','cloth']],dyer:[['cloth','cloth'],['dye','dye'],['dyed','out']],brewery:[['hops','stock'],['grain','grain'],['beer','beer']],tavern:[['beer','stock']],chandler:[['wax','wax'],['candle','out']],carpenter:[['plank','stock']],smithy:[['ore','stock']],armory:[['weapon','out']],barracks:[['weapon','weapons']],goldsmith:[['jewel','out']],sheepfold:[['fodder','stock'],['wool','out']],dairy:[['fodder','stock'],['cheese','out']],pigpen:[['fodder','stock']],church:[['candle','candles']],chapel:[['candle','candles']],school:[['candle','candles']],scriptorium:[['candle','candles']]};
function modelRows(t){
 if(t.building==='granary')return granaryRows(t);
 if(t.building==='farm')return Object.entries(t.store||{});
 if(t.building==='palace')return [['gold',state.gold]];
 if(t.building==='market'||t.building==='stall')return [['food',t.stock],...['pottery','linen','fruit','furniture','tools','dyed','cheese','jewel'].map(id=>[id,t[id]])];
 return (STOCK_MODELS[t.building]||[]).map(([id,f])=>[id,t[f]]);
}
function resourceModel(id,x,y,z){
 if(id==='wood')id='timber';if(id==='saltmeat')id='saltfish';if(id==='food')id='grain';
 const base=CARGO[id]||({grain:'#d8c58e',rye:'#b79a5c',wheat:'#d9bb6a',madder:'#985353',gold:'#d7ad4a',saltfish:'#b8693f',ham:'#b9605a'})[id]||'#b99562';
 const c=({grain:'#d8c58e',rye:'#bfa466',wheat:'#dcc176',flour:'#ece5d2'})[id]||base;
 const dark=shadeColor(c,-38),light=shadeColor(c,26),P=(a,b)=>[x+a*z,y+b*z];
 const face=(pts,col)=>poly(pts.map(([a,b])=>P(a,b)),col,null);
 const oval=(a,b,w,h,col)=>artCircle(x+a*z,y+b*z,w*z,h*z,col);
 const rect=(a,b,w,h,col)=>artRect(x+a*z,y+b*z,w*z,h*z,col);
 const shadow=(w=5)=>oval(0,.4,w,1.6,'rgba(20,14,8,.28)');
 const sack=(col,ox=0,oy=0,tie='#6b5232')=>{const d=shadeColor(col,-34),l=shadeColor(col,22);
  face([[ox-4.6,oy],[ox-3.8,oy-5.6],[ox+3.8,oy-5.6],[ox+4.6,oy]],col);
  face([[ox-4.6,oy],[ox-3.8,oy-5.6],[ox-1.6,oy-5.6],[ox-2.2,oy]],l);
  face([[ox+2.4,oy],[ox+1.8,oy-5.6],[ox+3.8,oy-5.6],[ox+4.6,oy]],d);
  oval(ox,oy,4.6,1.7,d);
  face([[ox-1.9,oy-5.6],[ox+1.9,oy-5.6],[ox+1.3,oy-7.6],[ox-1.3,oy-7.6]],col);
  oval(ox-1.3,oy-7.8,1.2,.9,l);oval(ox+1.3,oy-7.8,1.2,.9,col);
  rect(ox-2.3,oy-6,4.6,.9,tie);rect(ox-2.6,oy-3.2,.7,1.2,d);rect(ox+1.6,oy-2.6,.7,1.2,d);};
 const log=(ox,oy,col)=>{rect(ox-4.5,oy-2.6,8,2.8,col);rect(ox-4.5,oy-2.6,8,.8,shadeColor(col,18));oval(ox+3.5,oy-1.2,1.5,1.5,'#d9b280');oval(ox+3.5,oy-1.2,.7,.7,'#a67c4f');};
 shadow();
 if(id==='gold'){
  oval(0,-2.4,4.4,3.4,'#7a4a22');oval(-1.2,-3.3,2.1,1.6,'#9a6330');
  face([[-1.9,-4.9],[1.9,-4.9],[1.3,-6.6],[-1.3,-6.6]],'#7a4a22');
  oval(-1.4,-7,1.5,1,'#7a4a22');oval(1.4,-7,1.5,1,'#8a5628');
  rect(-2.3,-5.3,4.6,1,'#d7ad4a');
  oval(0,-2.2,1.7,1.7,'#e6c068');oval(0,-2.2,.8,.8,'#a8802c');
 }else if(['grain','rye','wheat','flour'].includes(id)){sack(c);}
 else if(id==='hops'){sack('#b9bf7a');oval(-1.5,-8.3,1,1.4,'#7ea04a');oval(.2,-8.8,1,1.4,'#8fb056');oval(1.8,-8.2,1,1.3,'#6f9140');}
 else if(id==='saltfish'){
  oval(0,-3.2,3.9,3.7,'#a85b35');oval(-1.3,-4.1,1.6,2,'#c47a4a');
  rect(-1.9,-7.6,3.8,2.6,'#a85b35');rect(-1.9,-7.6,1.2,2.6,'#c47a4a');
  oval(0,-7.6,2.6,1,'#c98756');oval(0,-7.5,1.7,.6,'#4a2a18');
  rect(-3.7,-4.6,7.4,.7,'#6e3a1f');rect(-3.4,-2.3,6.8,.6,'#6e3a1f');
  oval(-3.9,-5.6,.9,1.5,'#8f4c2a');oval(3.9,-5.6,.9,1.5,'#8f4c2a');
  rect(-1.4,-8.4,2.8,.9,'#efe8d6');
 }else if(id==='beer'){
  face([[-3.6,-1],[-4.5,-3.8],[-3.6,-7],[3.6,-7],[4.5,-3.8],[3.6,-1]],'#9a6a3a');
  face([[-3.6,-1],[-4.5,-3.8],[-3.6,-7],[-1.8,-7],[-2.4,-3.8],[-1.8,-1]],'#b88550');
  face([[1.9,-1],[2.5,-3.8],[1.9,-7],[3.6,-7],[4.5,-3.8],[3.6,-1]],'#7c5128');
  rect(-4.3,-6.1,8.6,.9,'#4a4036');rect(-4.5,-4.2,9,.9,'#4a4036');rect(-4.1,-2.3,8.2,.9,'#4a4036');
  oval(0,-7,3.6,1.4,'#c79a62');oval(0,-7,2.5,.9,'#a97b46');oval(0,-1,3.6,1.1,'#5e3d1e');rect(-.5,-6.7,1,1,'#3a2c1c');
 }else if(id==='timber'){log(-1.5,0,'#7a5430');log(3,0,'#6b4728');log(.8,-2.6,'#855c36');}
 else if(id==='plank'){for(let i=0;i<4;i++){const yy=-i*1.8;face([[-5,yy],[4,yy-1],[5,yy],[-4,yy+1]],'#d1a870');face([[-5,yy],[-4,yy+1],[-4,yy+2],[-5,yy+1]],'#8a6a40');face([[-4,yy+1],[5,yy],[5,yy+1],[-4,yy+2]],'#b88f58');}}
 else if(['stone','ore','clay'].includes(id)){
  const col=id==='stone'?'#a3a199':id==='ore'?'#6f727a':'#a0623f',l2=shadeColor(col,28),d2=shadeColor(col,-34);
  for(let i=0;i<3;i++){const a=i*3.4-5,b=i%2?-3.6:-.4;
   face([[a,b],[a+1,b-3],[a+4.4,b-3.4],[a+5.2,b-.6],[a+3.6,b+1.6]],col);
   face([[a+1,b-3],[a+4.4,b-3.4],[a+3.8,b-2.2],[a+1.2,b-1.6]],l2);
   face([[a,b],[a+1.2,b-1.6],[a+1.8,b+1.2],[a+3.6,b+1.6]],d2);}
  if(id==='ore'){rect(-2.5,-3,1,1,'#d6b25e');rect(1,-4,1,1,'#c9d2da');}
 }else if(id==='honey'){oval(0,-2.2,3.6,2.9,'#b97935');oval(0,-4.2,2,.9,'#d9a53b');rect(-2,-6.6,4,2,'#b97935');oval(0,-6.6,2.1,.8,'#f2cf74');}
 else if(id==='dye'){oval(0,-2.4,3.6,3,'#6f5a4a');rect(-1.6,-6.6,3.2,2.4,'#6f5a4a');oval(0,-6.6,1.9,.8,'#a8465a');oval(0,-2.4,2,1.5,'#a8465a');}
 else if(id==='pottery'){for(let i=0;i<2;i++){const a=-2.6+i*5.2,b=i?-.2:0;oval(a,b-2.2,2.9,2.6,'#b9683f');oval(a-.8,b-3,1.1,1.5,'#d38a5a');rect(a-1.3,b-5.6,2.6,1.8,'#b9683f');oval(a,b-5.6,1.5,.6,'#e3a46f');}}
 else if(['flax','fodder','madder'].includes(id)){const col=id==='flax'?'#c9b86e':id==='madder'?'#a24f4a':'#cdb35e';
  for(let i=0;i<6;i++)face([[-4+i*1.4,0],[-3+i*1.4,-7],[-2.2+i*1.4,-7],[-3+i*1.4,0]],i%2?shadeColor(col,18):col);
  rect(-4.5,-3.4,9,1.3,'#7a5a34');}
 else if(id==='wool'){oval(-2,-2.2,3.2,2.6,'#f1ede0');oval(2,-2.4,3,2.5,'#ece7d8');oval(0,-4.4,3,2.4,'#f7f4ea');oval(-1.6,-3,1,.8,'#d9d3be');}
 else if(['cloth','linen','dyed'].includes(id)){const col=id==='dyed'?'#7b4fa0':id==='linen'?'#ddd5ba':'#cfc4a2';
  for(let i=0;i<2;i++){const b=-i*3.6;rect(-5,b-3.4,10,3.4,col);rect(-5,b-3.4,10,.9,shadeColor(col,24));oval(-5,b-1.7,1.1,1.8,shadeColor(col,-28));oval(5,b-1.7,1.1,1.8,shadeColor(col,12));rect(-1,b-3.4,.7,3.4,shadeColor(col,-24));}}
 else if(id==='furniture'){rect(-4.5,-3.8,9,1.2,'#a8774a');rect(-4,-2.6,1.2,2.6,'#7a5230');rect(2.8,-2.6,1.2,2.6,'#7a5230');rect(-3,-8,1,4.2,'#7a5230');rect(-3,-8,5,1,'#8a5a38');rect(1,-8,1,4.2,'#7a5230');}
 else if(id==='tools'){face([[-4,-1],[2,-7],[3.5,-5.6],[-2.6,.2]],'#8b8f95');rect(-5,-1.8,3.6,1.5,'#7a5230');face([[0,0],[5,-1],[5,-4],[1,-3.6]],'#9aa0a6');for(let i=0;i<4;i++)rect(.5+i*1.1,-3.4,.5,1,'#5b6066');}
 else if(id==='weapon'){for(let i=0;i<2;i++){face([[-4.5+i*3.4,1],[1.6+i*3.4,-7.4],[3+i*3.4,-6.8],[-2.6+i*3.4,1]],'#c4c9ce');rect(-5.4+i*3.4,-1.2,3.4,1,'#5b4630');rect(-3.5+i*3.4,-.4,1,2,'#6b5232');}}
 else if(id==='jewel'){face([[0,-7.4],[3.6,-4.4],[0,-.8],[-3.6,-4.4]],'#4fa6c4');face([[0,-7.4],[3.6,-4.4],[0,-4.4]],'#8fd3e6');face([[0,-4.4],[3.6,-4.4],[0,-.8]],'#2f7f9c');oval(0,-.6,3.8,1.2,'#d7ad4a');}
 else if(id==='candle'){for(let i=0;i<3;i++){rect(-4+i*3,-6+i%2,2.4,7-i%2,'#f1e4a8');rect(-4+i*3,-6+i%2,.8,7-i%2,'#fff5cc');rect(-2.9+i*3,-7.5+i%2,.6,1.5,'#4a3a22');oval(-2.6+i*3,-8.4+i%2,.7,1,'#f7b84a');}}
 else if(id==='wax'){for(let i=0;i<2;i++){const a=-3+i*5,b=i?-.5:0;face([[a-3,b],[a+3,b],[a+3,b-3],[a-3,b-3]],'#e0cf80');face([[a-3,b-3],[a+3,b-3],[a+2,b-4.4],[a-2,b-4.4]],'#f1e5a2');}}
 else if(id==='cheese'){face([[-5,0],[0,2],[5,0],[5,-3],[-1,-5]],'#e8cf72');face([[-5,0],[-1,-5],[5,-3],[0,-1]],'#f3df8c');oval(1,-1.6,.8,.7,'#c9a94c');oval(-2,-1.2,.7,.6,'#c9a94c');}
 else if(id==='bread'){for(let i=0;i<3;i++){const a=-4+i*4,b=i%2?-3.8:-.6;oval(a,b,2.7,1.9,'#a8702f');oval(a,b-.8,2.4,1.6,'#d6a35c');rect(a-1.2,b-1.4,.6,1,'#a8702f');rect(a+.4,b-1.6,.6,1,'#a8702f');}}
 else if(id==='fruit'){oval(0,-1.3,5,1.8,'#8a6a3e');for(let i=0;i<4;i++)oval(-3+i*2,-3.4-(i%2)*.8,1.6,1.6,i%2?'#c0493a':'#d9743a');rect(-5,-1.8,10,.8,'#a07f4f');}
 else if(id==='fish'){face([[-3,-2.6],[-7,-5.4],[-7,.6],[-3,-1.4]],'#6f8f9b');oval(0,-2,5,2.2,'#9ab5c0');oval(-1,-2.6,3,1,'#b9ced6');oval(3,-2.4,.6,.6,'#252629');}
 else if(id==='ham'){face([[-4,-2],[-1,-6.4],[3,-6],[4.6,-3],[2,-.4],[-2,-.6]],'#b9605a');face([[-1,-6.4],[3,-6],[2,-5],[-1.4,-5.2]],'#d98b82');rect(3.6,-3.8,3,1.2,'#eadfc9');oval(6.6,-3.2,.9,.9,'#d9ceb4');rect(-3,-3.2,5,.7,'#8a3f3a');}
 else if(id==='meat'||id==='game'){oval(-1,-1.6,4.6,2.6,'#a8554d');oval(-2.2,-2.6,2.5,1.3,'#c9776e');rect(2,-3,4.4,1.4,'#e1cbb0');}
 else if(id==='wood'){log(-1.5,0,'#7a5430');}
 else {sack(c);}
}
function drawStocks(t,z){
 const b=t.building;if(t.construction<100||t.ruin)return;
 if(b==='yard'||b==='granary')return drawPiles(t,z);
 const open=roofLift(t);if(b==='palace'&&!open)return;
 if(!STOCK_MODELS[b]&&!['farm','palace','market','stall'].includes(b))return;
 const rows=modelRows(t).filter(([,n])=>n>0);if(!rows.length)return;
 const [w,h]=dims(b,t.rotation||0),K=KIT(t);
 for(let r=0;r<Math.min(rows.length,5);r++){const [id,n]=rows[r];const p=gridPoint(K.e,t.x+w*(.26+r*.12),t.y+h*(open&&['granary','palace'].includes(b)?.56:.84),1);
  for(let j=Math.min(3,Math.ceil(n/20))-1;j>=0;j--)resourceModel(id,p[0]+j*5*z,p[1]-j*3.4*z,1.05*z);
 }
}
function drawPiles(t,z){
 const b=t.building,K=KIT(t);
 const src=b==='granary'?granaryRows(t):[['timber',t.timber],['stone',t.stone],['grain',t.grain],['hops',t.hops]];
 const rows=src.map(([id,n])=>[id,Math.floor(n||0)]).filter(([,n])=>n>0);if(!rows.length)return;
 const [w,h]=dims(b,t.rotation||0),slots=[],open=roofLift(t);
 const lane=(len,c)=>len<=0?0:c*(len/Math.max(1,Math.floor(len/.24)));
 if(open){
  if(b==='granary'){const alongU=w>=h,len=(alongU?w:h)-.5,cols=Math.floor(len/.24)+1,edge=alongU?h:w;
   for(let L=0;L<3;L++)for(let r=0;r<2;r++)for(let c=0;c<cols;c++){const a=.25+lane(len,c),d=edge*.5-.14+r*.24;slots.push(alongU?[a,d,L]:[d,a,L]);}
  }else for(let L=0;L<2;L++)for(let i=0;i<6;i++)for(let j=0;j<6;j++)slots.push([.3+i*.28,.3+j*.28,L]);
 }else if(b==='granary'){
  const alongU=w>=h,len=(alongU?w:h)-.3,cols=Math.floor(len/.24)+1,edge=alongU?h:w;
  for(let L=0;L<3;L++)for(let r=0;r<2;r++)for(let c=0;c<cols;c++){const a=.15+lane(len,c),d=edge+.14+r*.24;slots.push(alongU?[a,d,L]:[d,a,L]);}
 }else{
  const lu=w-.1,lv=h-.3,cu=Math.floor(lu/.24)+1,cv=Math.floor(lv/.24)+1;
  for(let L=0;L<3;L++)for(let r=0;r<2;r++){
   for(let c=0;c<cu;c++)slots.push([.15+lane(lu,c),h+.14+r*.24,L]);
   for(let c=0;c<cv;c++)slots.push([w+.14+r*.24,.15+lane(lv,c),L]);}
 }
 let cnt=rows.map(([id,n])=>Math.max(1,Math.ceil(n/20))),tot=cnt.reduce((a,c)=>a+c,0);
 if(tot>slots.length){cnt=cnt.map(c=>Math.max(1,Math.floor(c*slots.length/tot)));tot=cnt.reduce((a,c)=>a+c,0);while(tot>slots.length){const m=cnt.indexOf(Math.max(...cnt));cnt[m]--;tot--;}}
 const items=[];let k=0;
 rows.forEach(([id],ri)=>{for(let i=0;i<cnt[ri]&&k<slots.length;i++,k++){const [u,v,L]=slots[k];items.push([id,t.x+u,t.y+v,L]);}});
 items.sort((a,c)=>(a[1]+a[2])-(c[1]+c[2])||a[3]-c[3]);
 for(const [id,u,v,L] of items){const p=gridPoint(K.e,u,v,1);resourceModel(id,p[0],p[1]-L*3.6*z,1.0*z);}
}
function roadPlaza(t){
 const flat=q=>q?.building==='road'&&!q.bridge&&!q.defGate&&!q.gate&&!q.slope&&q.elevation===t.elevation;
 if(!flat(t))return false;
 for(const dx of [-1,1])for(const dy of [-1,1])if(flat(getTile(t.x+dx,t.y))&&flat(getTile(t.x,t.y+dy))&&flat(getTile(t.x+dx,t.y+dy)))return true;
 return false;
}
function drawBuildingArt(t,p,z){
 const draw=ART[t.building];if(!draw||t.ruin)return;artSeed=(t.x*7+t.y*13)&255;
 const sc=ART_SCALE[t.building]||1,fp=footprints[t.building],square=!fp||fp[0]===fp[1],flip=square&&(t.rotation||0)%2===1,time=performance.now()/1000;
 ctx.save();
 if(flip){ctx.translate(p.x*2,0);ctx.scale(-1,1);}
 if(sc>1){
  const st=BIG_STYLE[t.building]||['#85785a','#6a5440','crate','barrel'],K=KIT(t),A=ART_PAL;
  drawDiamond(p.x,p.y+1*z,124*z,62*z,'rgba(98,82,56,.32)',null);
  flat(K,[[.03,.03],[1.97,.03],[1.97,1.97],[.03,1.97]],0,st[0],'rgba(0,0,0,.18)');
  bigFence(K,[[.05,1.95,.05,.05],[.05,.05,1.95,.05]],null);
  for(const [u0,v0,u1,v1] of [[1.5,.1,1.92,.48],[.1,1.52,.48,1.94]]){slab(K,u0,v0,u1,v1,0,8,A.log,{door:['L',.5]});roofG(K,u0,v0,u1,v1,8,5,st[1],tint(st[1],22),'x');}
  bigProp(K,st[2],.18,.18);bigProp(K,st[3],1.62,1.62);bigProp(K,st[2],1.7,.86);
  const prev=KIT_OFF;KIT_OFF=[.5,.5];try{draw(t,gridToScreen(t.x+.5,t.y+.5),z,time);}finally{KIT_OFF=prev;}
  bigFence(K,[[.05,1.95,1.95,1.95],[1.95,1.95,1.95,.05]],(u,v)=>v>1.9&&u>.8&&u<1.2);
 }else{
  if(!fp){drawDiamond(p.x,p.y+3*z,58*z,29*z,'rgba(98,82,56,.42)',null);artCircle(p.x+3*z,p.y+17*z,18*z,6*z,'rgba(22,19,12,.20)');}
  draw(t,p,z,time);
 }
 drawStocks(t,z);
 ctx.restore();
}

function footprintClip(t){
 const b=t.building;if(!b||t.owner||['road','wall','field','pasture','pigyard','hives','garden','statue','wharf','quarry'].includes(b))return null;
 const [w,h]=t.estate?[t.estate,t.estate]:dims(b,t.rotation||0),z=cam.zoom,e=RISE*(t.elevation||0);
 const S=(u,v)=>[cam.x+(u-v)*32*z,cam.y+((u+v)*16-e)*z],L=S(t.x,t.y+h),B=S(t.x+w,t.y+h),R=S(t.x+w,t.y),top=cam.y-3000,m=6*z;
 return [[L[0]-m,L[1]],[B[0],B[1]+m*.6],[R[0]+m,R[1]],[R[0]+m,top],[L[0]-m,top]];
}


function drawSite(t,p,z,time){
 if(t.building==='jobsite'){
  const K=KIT(t),f=(t.construction||0)/100;
  flat(K,[[.04,.04],[.96,.04],[.96,.96],[.04,.96]],0,'rgba(120,70,50,.28)','rgba(180,60,40,.7)');
  for(const [u,v] of [[.1,.1],[.9,.1],[.9,.9],[.1,.9]]){rod(K,u,v,0,10,'#6b5236',1.3);const q=gridPoint(K.e,K.x+u,K.y+v,10);poly([q,[q[0]+5*z,q[1]+1*z],[q[0],q[1]+4*z]],'#b3392b',null);}
  rod(K,.1,.1,7,7,'#c8b27a',.8,.9,.1);rod(K,.9,.1,7,7,'#c8b27a',.8,.9,.9);rod(K,.9,.9,7,7,'#c8b27a',.8,.1,.9);rod(K,.1,.9,7,7,'#c8b27a',.8,.1,.1);
  for(let i=0;i<Math.min(8,2+Math.round(f*7));i++)stoneChunk(K,.2+((i*37)%7)/10,.25+((i*23)%6)/10,0,3+(i%3),['#9a968a','#aaa699','#837f74'][i%3],i+t.x);
  const crew=(t.crew||[]).length;for(let i=0;i<Math.min(3,crew);i++){const q=gridPoint(K.e,K.x+.3+i*.22,K.y+.55,0);drawPerson(q[0],q[1]+4*z,z*.9,Math.sin(time*3+i),i%2?1:-1,KITS.laborer,time*4+i);if((Math.sin(time*7+i)>.6)){artRect(q[0]+(i%2?5:-6)*z,q[1]-2*z,1.4*z,1.4*z,'#d8d2c0');}}
  return;
 }
 const K=KIT(t),A=ART_PAL,[w,h]=t.estate?[t.estate,t.estate]:dims(t.building,t.rotation||0),f=(t.construction||0)/100;
 const stoneish=['church','chapel','watch','taxoffice','scriptorium','bathhouse','smithy','smoke','manor','manorK','manorM','goldsmith','barracks','armory','tower','court','school'].includes(t.building);
 const pal=stoneish?A.stone:A.log,hh=SITE_H[t.building]||14,u0=.1,v0=.1,u1=w-.1,v1=h-.1;
 flat(K,[[.03,.03],[w-.03,.03],[w-.03,h-.03],[.03,h-.03]],0,'#8a7650','rgba(0,0,0,.25)');
 if(t.building==='house'&&!(t.settlers>0)){
  for(const [u,v,s] of [[.1,.1,3.4],[.9,.1,3.2],[.9,.9,3.6],[.1,.9,3.3]])stoneChunk(K,u,v,0,s,'#b8b2a2',u*9+v*5+t.x);
  rod(K,.1,.1,2,2,'#c8b27a',.8,.9,.1);rod(K,.9,.1,2,2,'#c8b27a',.8,.9,.9);rod(K,.9,.9,2,2,'#c8b27a',.8,.1,.9);rod(K,.1,.9,2,2,'#c8b27a',.8,.1,.1);
  for(const [u,v] of [[.1,.1],[.9,.1],[.9,.9],[.1,.9]])rod(K,u,v,0,7,'#6b5236',1.2);
  return;
 }
 if(f<.34){
  flat(K,[[.2,.2],[w-.2,.2],[w-.2,h-.2],[.2,h-.2]],0,'#5f4f35','rgba(0,0,0,.3)');
  for(const [u,v] of [[u0,v0],[u1,v0],[u1,v1],[u0,v1]])rod(K,u,v,0,8,'#6b5236',1.3);
  rod(K,u0,v1,5,5,'#c8b27a',.8,u1,v1);rod(K,u1,v0,5,5,'#c8b27a',.8,u1,v1);
  logPile(K,u0+.05,u0+.4,v1-.15,v1-.05,[2,1],.03);for(let i=0;i<4;i++)stoneChunk(K,u1-.2-i*.07,v0+.2+(i%2)*.08,0,3,'#b0aa9a',i+t.y);
 }else if(f<.67){
  const H=hh*.45;room(K,u0,v0,u1,v1,H,pal,'#6a5738',H);
  for(const [u,v] of [[u0-.02,v1+.02],[u1+.02,v1+.02],[u1+.02,v0-.02],[(u0+u1)/2,v1+.03]])rod(K,u,v,0,H+9,'#7a5d3b',1.4);
  rod(K,u0-.02,v1+.02,H*.55,H*.55,'#b08a54',1.8,u1+.02,v1+.02);rod(K,u1+.02,v1+.02,H*.75,H*.75,'#b08a54',1.8,u1+.02,v0-.02);
  logPile(K,u1-.5,u1-.1,v1-.12,v1-.02,[2],.03);
 }else{
  const H=hh*.82;room(K,u0,v0,u1,v1,H,pal,'#6a5738',H);
  const vm=(v0+v1)/2,steps=Math.max(2,Math.round((u1-u0)/.4));
  for(let i=0;i<=steps;i++){const u=u0+(u1-u0)*i/steps;rod(K,u,v0,H,H+hh*.28,'#8a6a42',1.3,u,vm);rod(K,u,vm,H+hh*.28,H,'#8a6a42',1.3,u,v1);}
  rod(K,u0,vm,H+hh*.28,H+hh*.28,'#9a7a4e',1.6,u1,vm);
  for(const [u,v] of [[u0-.02,v1+.02],[u1+.02,v1+.02],[u1+.02,v0-.02]])rod(K,u,v,0,H+hh*.2,'#7a5d3b',1.4);
  rod(K,u0-.02,v1+.02,H*.5,H*.5,'#b08a54',1.8,u1+.02,v1+.02);rod(K,u1+.02,v1+.02,H*.5,H*.5,'#b08a54',1.8,u1+.02,v0-.02);
 }
 const crew=(t.crew||[]).length+(t.building==='house'?(t.settlers||0):0);
 for(let i=0;i<Math.min(4,crew);i++){const q=gridPoint(K.e,K.x+u0+.15+i*.17*w,K.y+v1+.03,0);drawPerson(q[0],q[1]+4*z,z*.9,Math.sin(time*3+i),i%2?1:-1,KITS.builder,time*4+i);}
}
function drawStructure(t){
 const clip=footprintClip(t);
 if(!clip)return drawStructureBody(t);
 ctx.save();ctx.beginPath();clip.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();
 try{drawStructureBody(t);}finally{ctx.restore();}
}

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
  for(let i=0;i<2;i++){const x=cx+(hash(i)-.5)*14*z+Math.sin(TM*.5+i*3)*2*z,y=cy+(hash(i+3)-.5)*5*z,snort=Math.sin(TM*2.2+i+t.x)>.4;
   ctx.fillStyle='rgba(20,15,10,.3)';ctx.beginPath();ctx.ellipse(x,y+z,4.4*z,1.5*z,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#d9a1a0';ctx.beginPath();ctx.ellipse(x,y-2.8*z,4.4*z,2.9*z,0,0,Math.PI*2);ctx.fill();
   const d=hash(i+8)>.5?1:-1;ctx.fillStyle='#c98887';ctx.beginPath();ctx.ellipse(x+d*4.6*z,y-(snort?2.2:3)*z,2*z,1.8*z,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a56a6a';ctx.fillRect(x+d*5.8*z,y-3*z,1.1*z,1.1*z);ctx.fillRect(x-4.8*z*d,y-3.5*z,1.2*z,1.2*z);ctx.fillRect(x-2.6*z,y-.6*z,1*z,1.8*z);ctx.fillRect(x+1.6*z,y-.6*z,1*z,1.8*z);}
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
function drawStructureBody(t){
  if(t.building&&t.construction<100){drawSite(t,gridToScreen(t.x,t.y),cam.zoom,performance.now()/1000);return;}
  if(t.building&&PLOTS[t.building]&&t.building!=='field'&&t.farmRef){const pp=gridToScreen(t.x,t.y);drawPlotDecor(t,pp,cam.zoom,TILE_W*cam.zoom,TILE_H*cam.zoom);return;}
  const p=gridToScreen(t.x,t.y),z=cam.zoom,w=TILE_W*z,h=TILE_H*z;
  if(!t.building&&!t.owner&&['grass','fertile','heath'].includes(t.terrain)&&['Jaro','Podzim'].includes(renderWeather?.name)){
    const springs=renderWeather.name==='Jaro';for(let i=0;i<5;i++){const dx=(t.x*7+i*19)%28-14,dy=10+(t.y*5+i*7)%11;ctx.fillStyle=springs?['#a0af6b','#c1b884','#c6a6a0'][i%3]:['#aa7348','#bd8b52','#8e6940'][i%3];ctx.fillRect(Math.floor(p.x+dx*z),Math.floor(p.y+dy*z),Math.max(1,z*1.3),1);}
  }
  if(t.terrain==='forest'&&!t.building&&!t.owner){
    const dense=neighbors(t.x,t.y).filter(q=>q.terrain==='forest').length,season=renderWeather?.name,winter=renderWeather?.winter||0;
    const H=(n)=>{const v=Math.sin((t.x*127.1+t.y*311.7+n*74.7))*43758.5453;return v-Math.floor(v);};
    const leaf=season==='Podzim'?[['#4a3a27','#5c452c','#7c5334','#9b6d3c','#b98d4c'],['#52402a','#6a4d2f','#8b5c35','#aa7a3f','#c99a50'],['#5b4a2a','#7a5f30','#a57c35','#c79a3e','#dfb856']]:season==='Jaro'?[['#2e4531','#3f5c38','#53743f','#6d8f4b','#8cad5d'],['#35502f','#476c38','#5d8442','#7da34f','#a0c164'],['#3d5a35','#4f7a3d','#689146','#8bb356','#add06c']]:[['#243729','#344b31','#46603a','#587646','#6e8c55'],['#2a4029','#3c5a34','#50703e','#668b4a','#7fa359'],['#33472a','#45603a','#5b7b43','#729651','#8aae61']];
    const slots=[[-14,8],[10,8],[-3,17],[15,17],[-8,2],[5,1]].slice(0,dense>=3?6:dense>=2?5:4).map(([dx,dy],i)=>[dx+(H(i)-.5)*4,dy+(H(i+9)-.5)*3,H(i+20),i]).sort((u,v)=>u[1]-v[1]);
    for(const [dx,dy,r,i] of slots){
      const x=p.x+dx*z,y=p.y+dy*z,sc=.62+r*.46,u=z*sc,kind=Math.floor(H(i+40)*4),pal=leaf[Math.floor(H(i+60)*3)];
      poly([[x-9*u,y+4*u],[x+7*u,y-u],[x+14*u,y+3*u],[x+2*u,y+8*u]],'rgba(24,28,16,.34)');
      ctx.save();const swayTree=fxOn()&&H(i+100)<.125?-.1*windGust(t.x+dx*.03,t.y+dy*.03,performance.now()/1000)*(.55+.45*Math.sin(performance.now()/160+H(i+101)*6)):0;if(swayTree)ctx.transform(1,0,swayTree,1,-swayTree*y,0);
      if(kind===0||kind===3){
        ctx.fillStyle='#4b392b';ctx.fillRect(Math.round(x-u),Math.round(y-(kind===3?22:12)*u),Math.max(1,2*u),Math.max(2,(kind===3?22:12)*u));
        const tiers=kind===3?5:4;
        for(let j=0;j<tiers;j++){const hgt=(kind===3?9:6)+j*(kind===3?6:5.2),rad=(kind===3?5.2:8.4)-j*(kind===3?.7:1.55);
          poly([[x-rad*u,y-hgt*u],[x-(rad-1.5)*u,y-(hgt+1.7)*u],[x,y-(hgt+(kind===3?9:10.5))*u],[x+(rad-1)*u,y-(hgt+1.7)*u],[x+rad*u,y-hgt*u],[x+rad*.45*u,y-(hgt-1.3)*u],[x,y-(hgt-.4)*u],[x-rad*.5*u,y-(hgt-1.3)*u]],pal[Math.min(4,j)],'rgba(10,18,8,.35)');
          ctx.fillStyle=pal[4];ctx.fillRect(Math.round(x-rad*.5*u),Math.round(y-(hgt+3)*u),Math.max(1,u*1.4),1);
          if(winter>.25){ctx.globalAlpha=Math.min(.85,winter*.9);poly([[x-rad*.8*u,y-(hgt+.5)*u],[x,y-(hgt+(kind===3?9:10.5))*u],[x+rad*.8*u,y-(hgt+.5)*u],[x,y-(hgt-.8)*u]],'#e9eef0',null);ctx.globalAlpha=1;}}
      }else{
        const birch=kind===2;ctx.fillStyle=birch?'#d9d3c3':'#5a4331';ctx.fillRect(Math.round(x-1.2*u),Math.round(y-15*u),Math.max(1,2.6*u),Math.max(2,15*u));
        if(birch)for(let m=0;m<4;m++){ctx.fillStyle='#40382e';ctx.fillRect(Math.round(x-1.1*u),Math.round(y-(3+m*3.4)*u),Math.max(1,1.3*u),Math.max(1,u*.8));}
        else{ctx.strokeStyle='#4a392b';ctx.lineWidth=Math.max(1,1.2*u);ctx.beginPath();ctx.moveTo(x,y-9*u);ctx.lineTo(x-5*u,y-14*u);ctx.moveTo(x,y-10*u);ctx.lineTo(x+5*u,y-15*u);ctx.stroke();}
        const blob=(ox,oy,rr,c)=>poly([[x+(ox-rr)*u,y+(oy+.4*rr)*u],[x+(ox-.78*rr)*u,y+(oy-.5*rr)*u],[x+(ox-.2*rr)*u,y+(oy-rr)*u],[x+(ox+.6*rr)*u,y+(oy-.85*rr)*u],[x+(ox+rr)*u,y+(oy-.1*rr)*u],[x+(ox+.8*rr)*u,y+(oy+.65*rr)*u],[x+(ox-.1*rr)*u,y+(oy+.85*rr)*u]],c,'rgba(12,22,8,.28)');
        const k2=birch?[pal[2],pal[3],pal[4]]:[pal[1],pal[2],pal[3]];
        blob(-4,-14,6.5,k2[0]);blob(5,-15,6,k2[0]);blob(0,-19,7.2,k2[1]);blob(-5,-21,4.5,k2[2]);blob(4,-22,4,k2[2]);
        ctx.fillStyle=pal[4];for(let m=0;m<8;m++)ctx.fillRect(Math.round(x+(-7+((m*5+i*3)%15))*u),Math.round(y-(24-(m*7)%10)*u),Math.max(1,u*1.3),1);
        if(season==='Jaro'&&H(i+80)>.5){for(let m=0;m<5;m++){ctx.fillStyle=['#f0d6e0','#f7f0d8','#ecc0cf'][m%3];ctx.fillRect(Math.round(x+(-6+m*3.1)*u),Math.round(y-(17+(m%2)*5)*u),Math.max(1,u*1.2),Math.max(1,u*1.2));}}
        if(winter>.25){ctx.globalAlpha=Math.min(.8,winter*.85);blob(0,-23,5.6,'#eef2f2');blob(-4,-16,4.5,'#e4eaec');ctx.globalAlpha=1;}
      }
      ctx.restore();
    }
    for(let m=0;m<5;m++){
      const gx=p.x+(-22+H(m+100)*44)*z,gy=p.y+(6+H(m+110)*20)*z,w=H(m+120);
      if(w<.34){ctx.strokeStyle=leaf[0][2];ctx.lineWidth=Math.max(1,z);for(let f=-2;f<=2;f++){ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx+f*2.4*z,gy-(4+Math.abs(f)*-.6+2)*z);ctx.stroke();}}
      else if(w<.55){ctx.fillStyle='#6b5039';ctx.fillRect(Math.round(gx-3*z),Math.round(gy-3*z),Math.max(2,6*z),Math.max(2,3*z));ctx.fillStyle='#b99a6b';ctx.fillRect(Math.round(gx-3*z),Math.round(gy-3*z),Math.max(2,6*z),1);}
      else if(w<.72){ctx.fillStyle='#a8a69a';ctx.fillRect(Math.round(gx),Math.round(gy-2*z),Math.max(2,4*z),Math.max(2,2.5*z));}
      else if(w<.82){ctx.fillStyle='#d6d1c2';ctx.fillRect(Math.round(gx),Math.round(gy-2*z),Math.max(1,z),Math.max(1,2*z));ctx.fillStyle='#b9482f';ctx.fillRect(Math.round(gx-z),Math.round(gy-3*z),Math.max(2,3*z),Math.max(1,z*1.4));}
      else{artCircle(gx,gy-2*z,3*z,2*z,leaf[1][1]);artCircle(gx+z,gy-3*z,2*z,1.5*z,leaf[1][3]);}
    }
  }
  if(!t.building&&!t.owner&&!t.ruin&&['marsh','bank'].includes(t.terrain))for(let i=0;i<5;i++){const x=p.x+(i*7%23-11)*z,y=p.y+(10+i*3%7)*z;ctx.fillStyle=i%2?'#8a8b55':'#485939';ctx.fillRect(x,y-4*z,z,5*z);}
  if(t.terrain==='scree'&&!t.building&&!t.owner)for(let i=0;i<5;i++){const x=p.x+(i*11%28-14)*z,y=p.y+(10+i*5%10)*z;poly([[x-3*z,y],[x,y-3*z],[x+4*z,y-z],[x+2*z,y+2*z]],i%2?'#aab0aa':'#596566','#657172');}
  if(t.salvage==='timber'){logPile(KIT(t),.2,.8,.25,.7,[3,2],.04);}
  if(t.salvage==='gold'){const K=KIT(t);for(let i=0;i<4;i++)drum(K,.25+i*.16,.5+(i%2)*.14,.07,0,4+i%2*2,'#c9a64e','#ecd073');}
  if(t.ruin==='abandoned'){
    const K=KIT(t),A=ART_PAL;
    drawDiamond(p.x,p.y+h*.12,w*.8,h*.8,'#5b6a43','#4a5738');
    slab(K,.16,.16,.66,.25,0,8,A.stone,{noWin:true});slab(K,.16,.16,.25,.66,0,5,A.stone,{noWin:true});slab(K,.5,.62,.8,.7,0,3,A.stone,{noWin:true});
    rod(K,.4,.42,0,10,'#4a3a2a',1.7,.5,.34);rod(K,.62,.4,0,7,'#4a3a2a',1.5,.58,.46);rod(K,.34,.62,0,5,'#4a3a2a',1.4,.3,.7);
    for(let i=0;i<9;i++){const q=gridPoint(K.e,K.x+.15+((i*37)%8)/10,K.y+.2+((i*23)%7)/9,0);artLine(q,[q[0]-1.5*z,q[1]-5*z],i%2?'#7f9a55':'#6a8444',1*z);artLine(q,[q[0]+1.5*z,q[1]-4*z],'#8aa65c',1*z);}
    for(let i=0;i<4;i++)stoneChunk(K,.3+((i*29)%6)/10,.5+((i*17)%5)/9,0,3+(i%3),['#7b7568','#5f5a4f'][i%2],i+t.x);
  }
  if(t.ruin&&t.ruin!=='abandoned'&&(!t.salvage||t.salvage==='stone')){
    drawDiamond(p.x,p.y+h*.15,w*.74,h*.74,'#4e493e','#443a30');
    {const K=KIT(t);for(let i=0;i<8;i++)stoneChunk(K,.16+((i*37)%7)/9,.22+((i*23)%7)/9,0,3+(i%4),['#62574a','#817564','#49443b'][i%3],i+t.x);}
  }
  if(t.terrain==='rock'&&t.building!=='quarry'){
    for(const [dx,dy,k] of [[-8,5,1],[6,9,.71],[1,3,.52]]){
      const x=p.x+dx*z,y=p.y+dy*z;
      poly([[x-9*z*k,y+4*z],[x-5*z*k,y-7*z*k],[x+2*z*k,y-11*z*k],[x+8*z*k,y-3*z],[x+9*z*k,y+5*z],[x,y+8*z]],'#858278','#514e45');
      poly([[x+2*z*k,y-11*z*k],[x+8*z*k,y-3*z],[x+9*z*k,y+5*z],[x,y+8*z]],'#605e55');
    }
  }
  if(t.building==='wall'){
    const c=corners(t),mid=(i,j)=>[(c[i][0]+c[j][0])/2,(c[i][1]+c[j][1])/2],M=[(c[0][0]+c[2][0])/2,(c[0][1]+c[2][1])/2];
    const isW=n=>n&&(n.building==='wall'||n.defGate);
    const dirs=[{dx:0,dy:-1,E:mid(0,1)},{dx:-1,dy:0,E:mid(0,3)},{dx:1,dy:0,E:mid(1,2)},{dx:0,dy:1,E:mid(2,3)}];
    const arms=dirs.filter(d=>isW(getTile(t.x+d.dx,t.y+d.dy)));
    const straight=arms.length===2&&arms[0].dx===-arms[1].dx&&arms[0].dy===-arms[1].dy;
    const arm=d=>{for(let i=0;i<4;i++){const u=(i+.5)/4,x=M[0]+(d.E[0]-M[0])*u,y=M[1]+(d.E[1]-M[1])*u;drawIsoBox(x,y-2*z,9*z,5*z,((i+t.x+t.y)%3===0?13:10)*z,i%2?'#a29a87':'#aba18d','#80786a','#70695c');}};
    const post=()=>{drawIsoBox(M[0],M[1]-2*z,13*z,7.5*z,20*z,'#b6ad99','#8a8270','#756d5d');drawIsoBox(M[0],M[1]-22*z,14*z,8.5*z,3*z,'#c6beaa','#968d7b','#7d7565');for(const [ox,oy] of [[-4.5,-2.5],[4.5,-2.5],[0,-5],[0,0.5]])drawIsoBox(M[0]+ox*z,M[1]-24*z+oy*z,3*z,2*z,3*z,'#c6beaa','#968d7b','#7d7565');};
    const back=arms.filter(d=>d.E[1]<M[1]-.5),front=arms.filter(d=>d.E[1]>=M[1]-.5);
    back.forEach(arm);
    if(!arms.length||!straight)post();else drawIsoBox(M[0],M[1]-2*z,9*z,5*z,12*z,'#aba18d','#80786a','#70695c');
    front.forEach(arm);
  }
  if(t.bridge||(t.building==='road'&&neighbors(t.x,t.y).some(q=>q.bridge)))drawBridge(t,p);
  if(t.building==='garden'){
    const complete=(x,y)=>[[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>getTile(x+a,y+b)?.building==='garden');
    const merged=[[0,0],[-1,0],[0,-1],[-1,-1]].map(([a,b])=>[t.x+a,t.y+b]).find(([x,y])=>complete(x,y));
    if(merged&&merged[0]===t.x&&merged[1]===t.y){
      poly([[p.x,p.y+4*z],[p.x+60*z,p.y+32*z],[p.x,p.y+61*z],[p.x-60*z,p.y+32*z]],'#747b55','#8e7a54');
      drawDiamond(p.x,p.y+23*z,29*z,15*z,'#b3a078','#675b43');drawDiamond(p.x,p.y+26*z,17*z,9*z,'#64877e','#506c65');
      for(const [a,b] of [[-29,29],[29,29],[-14,43],[14,43],[-14,16],[14,16]]){drawDiamond(p.x+a*z,p.y+b*z,19*z,9*z,'#4e6746','#a18d65');for(let j=0;j<4;j++){ctx.fillStyle=['#a36a62','#c5a970','#748954','#a88291'][j];ctx.fillRect(p.x+(a-4+j*3)*z,p.y+(b+4)*z,2*z,2*z);}}
    }
    if(!merged){drawDiamond(p.x,p.y+3*z,w*.82,h*.82,'#757751','#4d583d');
    const beds=[[-12,12],[12,12],[0,20],[0,6]];for(let i=0;i<4;i++){const [x,y]=beds[i];drawDiamond(p.x+x*z,p.y+y*z,15*z,8*z,'#4e6344','#a39066');for(let j=0;j<4;j++){ctx.fillStyle=['#a36a62','#c5a970','#748954','#a88291'][(i+j)%4];ctx.fillRect(p.x+(x-4+j*2)*z,p.y+(y+2+j%2)*z,2*z,2*z);}}}
  }
  if(t.building==='statue'){
    drawIsoBox(p.x,p.y+9*z,25*z,12*z,4*z,'#c4b498','#887c67','#706656');
    drawIsoBox(p.x,p.y+11*z,10*z,5*z,8*z,'#bdb298','#99917c','#776d5d');
    ctx.fillStyle='#cec3a7';ctx.fillRect(p.x-3*z,p.y-7*z,6*z,9*z);ctx.fillRect(p.x-2*z,p.y-11*z,4*z,4*z);ctx.fillStyle='#918877';ctx.fillRect(p.x+2*z,p.y-6*z,2*z,8*z);
  }
  if(t.defGate){
    const nw=neighbors(t.x,t.y).filter(q=>q.building==='wall'||q.defGate),nr=neighbors(t.x,t.y).filter(q=>q.building==='road'&&!q.defGate),wx=nw.filter(q=>q.y===t.y).length,wy=nw.filter(q=>q.x===t.x).length,alongY=wx!==wy?wx>wy:nr.filter(q=>q.x===t.x).length>=nr.filter(q=>q.y===t.y).length;
    const c=corners(t);let a=[(c[0][0]+c[3][0])/2,(c[0][1]+c[3][1])/2],b=[(c[1][0]+c[2][0])/2,(c[1][1]+c[2][1])/2];
    if(!alongY){a=[(c[0][0]+c[1][0])/2,(c[0][1]+c[1][1])/2];b=[(c[2][0]+c[3][0])/2,(c[2][1]+c[3][1])/2];}
    for(let i=0;i<8;i++){
      const u=(i+.5)/8,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u-2*z;
      if(i<2||i>5){
        drawIsoBox(x,y,9*z,5*z,28*z,'#b8ac94','#8b8272','#6d6558');
        if(i===1||i===6)for(let m=0;m<2;m++)drawIsoBox(x+(m?2.5:-2.5)*z,y-28*z,3.5*z,2.2*z,3*z,'#c5baa3','#948b78','#756c5d');
        else drawIsoBox(x,y-28*z,6*z,3.5*z,3*z,'#c5baa3','#948b78','#756c5d');
      }else{
        const arch=i===3||i===4?5:0;
        drawIsoBox(x,y-17*z,9*z,5*z,(7+arch)*z,'#aaa08a','#7f7667','#625b4f');
        if(arch)drawIsoBox(x,y-24*z-arch*z,9*z,5*z,3*z,'#c0b49b','#8f8674','#71695b');
      }
    }
    const f=Math.sin(performance.now()/500+t.x)*z,top=blendPoint(a,b,.06);
    ctx.fillStyle='#8f3d34';ctx.fillRect(top[0]-1*z,top[1]-44*z+f*.4,2*z,16*z);ctx.fillRect(top[0]+1*z,top[1]-43*z+f*.4,7*z,6*z);
  }
  if(t.building==='house'){
    const lit=t.pop>0, yy=p.y+h*.77, offset=(t.rotation%2)?4:-6;
    if(t.estate){
      const n=t.estate,mid=(n-1)/2,c=gridToScreen(t.x+mid,t.y+mid);
      drawDiamond(c.x,c.y+11*z,49*n*z,24*n*z,'#a3946a','#756342');
      const buildings=n===2?[[0,0,t.level,.91],[1,0,2,.75],[1,1,1,.68]]:[[0,0,t.level,1.10],[1,0,3,.78],[0,2,2,.83],[2,1,4,.85],[2,2,1,.69]];
      for(const [dx,dy,level,scale] of buildings.sort((a,b)=>a[0]+a[1]-b[0]-b[1])){const q=gridToScreen(t.x+dx,t.y+dy);historicHouse({...t,x:t.x+dx,y:t.y+dy,level},q,z*scale);}
      const yard=gridToScreen(t.x+mid*.48,t.y+mid*1.8);for(let i=0;i<3;i++)drawIsoBox(yard.x+(i*4-4)*z,yard.y+(12+i%2*4)*z,4*z,3*z,3*z,'#b39056','#8a603e','#63462e');
    }
    else historicHouse(t,p,z);
    if(!t.estate){
      if(t.building==='house'){ctx.fillStyle=lit?'#a77f46':'#393a33';ctx.fillRect(Math.round(p.x+offset*z),Math.round(yy-(t.level>1?12:7)*z),Math.max(1,2*z),Math.max(1,2*z));}

      if(lit&&(t.water<=10||t.food<=10)&&hasRoadAccess(t.x,t.y)){
        ctx.fillStyle=t.water<=10?'#71a5b1':'#d6a959';ctx.fillRect(Math.round(p.x+13*z),Math.round(yy-3*z),Math.max(2,3*z),Math.max(2,3*z));
      }
    }
  }
  if(t.building==='quarry'){
    drawDiamond(p.x,p.y+h*.1,w*.86,h*.82,'#a09883','#514d42');
    {const K=KIT(t);for(let i=0;i<4;i++)stoneChunk(K,.22+i*.18,.28+(i%2)*.22,0,9-i,['#b5ad9a','#a39b88','#bdb5a2','#9a9282'][i],i+t.x);for(let i=0;i<5;i++)stoneChunk(K,.2+(i*.17)%.64,.62+(i%3)*.1,0,4,'#c1b6a0',i+9+t.y);}
  }
  drawBuildingArt(t,p,z);
  if(t.building==='wharf'){
    const wet=neighbors(t.x,t.y).find(q=>q.terrain==='water');const dx=wet?wet.x-t.x:0,dy=wet?wet.y-t.y:0;
    drawDiamond(p.x,p.y+5*z,w*.82,h*.72,'#967953','#654e36');
    const x=p.x+(dx-dy)*15*z,y=p.y+(13+(dx+dy)*8)*z;
    for(let i=0;i<6;i++)drawIsoBox(x+(i%3-1)*8*z,y+Math.floor(i/3)*5*z,11*z,6*z,4*z,i%2?'#b49668':'#9d8058','#796047','#55432f');
    for(const d of [-11,11])drawIsoBox(x+d*z,y+5*z,5*z,4*z,12*z,'#b29563','#80613c','#58442f');
    drawIsoBox(p.x-8*z,p.y+8*z,17*z,8*z,9*z,'#b19262','#80623b','#64462f');
    drawPitchedRoof(p.x-8*z,p.y+8*z,20*z,10*z,9*z,6*z,'#755947');
    ctx.strokeStyle='#d3b784';ctx.lineWidth=Math.max(1,2*z);ctx.beginPath();ctx.moveTo(p.x,p.y+15*z);ctx.lineTo(x,y+5*z);ctx.stroke();
  }
  if(t.building==='claypit'){
    drawDiamond(p.x,p.y+5*z,w*.79,h*.76,'#865949','#493c31');for(let i=0;i<5;i++)drawIsoBox(p.x+(i*7-14)*z,p.y+(10+i%2*4)*z,8*z,5*z,(3+i%3)*z,'#ad785d','#835441','#694236');
  }
  if(t.building==='well'){
    const y=p.y+h*.4;
    drawIsoBox(p.x,y,w*.32,h*.32,5*z,'#98907d','#7e7766','#655e50');
    drawDiamond(p.x,y-3*z,w*.19,h*.19,'#405c5c',null);
    ctx.fillStyle='#634f37';ctx.fillRect(p.x-6*z,y-12*z,2*z,13*z);ctx.fillRect(p.x+5*z,y-12*z,2*z,13*z);
    drawPitchedRoof(p.x,y-12*z,19*z,9*z,0,6*z,'#73624b');
  }
  const inhabited=t.building==='house'&&t.pop>=1&&!t.burning;
  if(inhabited){const base=p;const hh=[4,12,16,19,23,26,34,32,41][t.level];
    for(let i=0;i<7;i++){const f=(performance.now()/3200+i/7+t.x*.17+t.y*.13)%1,x=Math.round(base.x+(6+f*15+Math.sin(f*7)*4)*z),y=Math.round(base.y-(hh+27*f)*z);const k=Math.max(2,Math.round((3+f*7)*z));ctx.fillStyle=`rgba(65,59,53,${.42*(1-f)})`;ctx.fillRect(x+z,y+z,k,k);ctx.fillStyle=`rgba(214,207,187,${.74*(1-f)})`;ctx.fillRect(x,y,k,Math.max(2,k-1));}
  }
  if(activeWorkers.has(t)||workingFields.has(t)){
    const time=performance.now()/1000,phase=time*1.6+t.x*7+t.y*3;
    const x=p.x+Math.sin(phase)*(inhabited?3:6)*z+(inhabited?10*z:0),y=p.y+(inhabited?24:19)*z+Math.cos(phase)*2*z;
    const kit=t.building==='field'&&state.month>=6&&state.month<=8?{...KITS.field,item:'scythe'}:KITS[inhabited?'house':t.building]||KITS.carter;drawPerson(x,y,z*(t.building==='field'?1.15:.95),Math.sin(phase*3),t.x%2?1:-1,kit,phase*3);
  }else if(t.building==='field'&&t.farmRef&&z>=.5&&state.overlay==='normal'){
    const x=p.x+8*z,y=p.y+24*z;ctx.strokeStyle='#6b4f33';ctx.lineWidth=Math.max(1,1.4*z);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2*z,y-9*z);ctx.stroke();ctx.fillStyle='#8f9296';ctx.fillRect(x-5*z,y-10*z,5*z,1.6*z);
    ctx.fillStyle='rgba(190,80,60,.9)';ctx.fillRect(x+3*z,y-5*z,2.2*z,2.2*z);
  }
  if(root(t).burning){
    const time=performance.now()/1000;
    for(let j=0;j<4;j++){
      const x=p.x+(j-1.5)*7*z,y=p.y+(7+j%2*4)*z,f=(8+Math.sin(time*8+j*4)*4)*z;
      poly([[x-5*z,y],[x-3*z,y-f*.6],[x+Math.sin(time*7+j)*4*z,y-f-7*z],[x+4*z,y-f*.45],[x+5*z,y]],'#d95a2e');
      poly([[x-3*z,y],[x+z,y-f*.72],[x+3*z,y]],'#f7ab4c');poly([[x-z,y],[x+z,y-f*.39],[x+2*z,y]],'#ffdb83');
    }
    for(let i=0;i<13;i++){
      const phase=(time*.68+i*.137)%1, sway=Math.sin(time*5+i)*3;
      const x=Math.round(p.x+((i%4-1.5)*5+sway)*z),y=Math.round(p.y+(11-phase*49)*z);
      ctx.fillStyle=phase>.47?`rgba(103,95,88,${(1-phase)*.72})`:phase>.28?'#e26f32':'#ffce69';
      const sz=Math.max(2,Math.round((phase>.61?8:5)*z));ctx.fillRect(x,y,sz,phase>.61?sz:sz+2);
    }
  }
}


// Popup nad sklady a ukazatele požáru kreslí modul pravidel (36_game_rules.js).
let storageOverlayHook=null;
function storageOverlay(){if(storageOverlayHook)storageOverlayHook();}
