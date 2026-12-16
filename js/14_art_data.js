const ART={
 stall(t,p,z,time){const K=KIT(t),g=marketSlots(t)[0],c=GOOD_COLORS[g];
  for(const [u,v] of [[.14,.14],[.82,.14],[.14,.78],[.82,.78]])rod(K,u,v,0,13,'#705638',1.5);
  slab(K,.18,.3,.8,.7,0,5,['#a1865f','#715a42','#5c4836'],{noWin:true});
  const tt=gridPoint(K.e,K.x+.5,K.y+.5,6);for(let j=0;j<6;j++)artCircle(tt[0]+(-6+j*2.4)*z,tt[1]-(j%2)*z,2*z,1.5*z,tint(c,(j%3)*12));
  roofG(K,.08,.1,.9,.86,13,4,tint(c,-30),tint(c,-14),'x');
 },
 sheepfold(t,p,z,time){const K=KIT(t),A=ART_PAL;
  flat(K,[[.06,.06],[.94,.06],[.94,.94],[.06,.94]],0,'#7d9556','rgba(0,0,0,.2)');
  slab(K,.1,.08,.5,.4,0,9,A.log,{door:['L',.5]});roofG(K,.1,.08,.5,.4,9,6,'#8b7647','#af9a69','x');
  for(const [u,v] of [[.1,.5],[.5,.5],[.9,.5],[.9,.9],[.5,.9],[.1,.9]])rod(K,u,v,0,5,'#6b5236',1.2);
  rod(K,.1,.5,4,4,'#6b5236',1,.9,.5);rod(K,.9,.5,4,4,'#6b5236',1,.9,.9);rod(K,.9,.9,4,4,'#6b5236',1,.1,.9);rod(K,.1,.9,4,4,'#6b5236',1,.1,.5);
  for(let i=0;i<5;i++){const a=time*.25+i*1.7,c=gridPoint(K.e,K.x+.5+Math.cos(a+i)*.28,K.y+.7+Math.sin(a*1.3+i)*.14,2);artCircle(c[0],c[1],4.2*z,3.1*z,'#ece7d8');artCircle(c[0]+3*z,c[1]-1*z,1.7*z,1.5*z,'#3c3430');artRect(c[0]-2*z,c[1]+2*z,1*z,2*z,'#3c3430');artRect(c[0]+1*z,c[1]+2*z,1*z,2*z,'#3c3430');}
  for(const [u,v] of [[.62,.18],[.78,.24]]){drum(K,u,v,.06,0,6,'#c9b05a','#e0c870');}
 },
 dairy(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.08,.62,.46,0,10,A.log,{door:['L',.35]});roofG(K,.08,.08,.62,.46,10,8,'#7b5a3c','#9d7a58','x');
  slab(K,.66,.1,.9,.34,0,18,A.stone,{door:['L',.5]});roofP(K,.66,.1,.9,.34,18,8,'#5c5750');
  for(let i=0;i<3;i++){const a=time*.2+i*2.1,c=gridPoint(K.e,K.x+.3+i*.2+Math.sin(a)*.04,K.y+.72+(i%2)*.08,2);artCircle(c[0],c[1],5*z,3.2*z,i%2?'#f0ece0':'#c9a888');artCircle(c[0]+3.6*z,c[1]-1*z,2*z,1.7*z,i%2?'#f0ece0':'#c9a888');artRect(c[0]+1*z,c[1]-3*z,3*z,1*z,'#ffffff');artRect(c[0]-3*z,c[1]+2*z,1*z,2.4*z,'#4a3f36');artRect(c[0]+2*z,c[1]+2*z,1*z,2.4*z,'#4a3f36');}
  drum(K,.8,.62,.06,0,6,'#8a8a8a','#dcdcd0');drum(K,.8,.8,.06,0,6,'#8a8a8a','#dcdcd0');
 },
 dyer(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.08,.6,.4,0,11,A.plaster,{door:['L',.5]});roofG(K,.08,.08,.6,.4,11,7,'#6a5440','#8d7762','x');
  for(const [u,v,c] of [[.2,.62,'#a8465a'],[.4,.62,'#3f6fa6'],[.6,.62,'#d1a540'],[.8,.62,'#5f8a4e']]){drum(K,u,v,.07,0,5,'#6e5238',c);steam(K,u,v,5,time,1,'230,225,215');}
  rod(K,.1,.85,0,15,'#5d452f',1.4);rod(K,.9,.85,0,15,'#5d452f',1.4);rod(K,.1,.85,15,15,'#5d452f',1.2,.9,.85);
  [['#a8465a',.2],['#3f6fa6',.36],['#d1a540',.52],['#7b4fa0',.68]].forEach(([c,u],i)=>{const sw=Math.sin(time*2+i)*z,a=gridPoint(K.e,K.x+u,K.y+.85,15),b=gridPoint(K.e,K.x+u+.1,K.y+.85,15);poly([a,b,[b[0]+sw,b[1]+11*z],[a[0]+sw,a[1]+11*z]],c,'rgba(0,0,0,.25)');});
 },
 wood(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.1,.12,.5,.56,0,10,A.log,{door:['L',.5]});roofG(K,.1,.12,.5,.56,10,7,'#6f5b3b','#a58a5c','x');
  logPile(K,.58,.9,.16,.5,[4,3,2],.032);
  drum(K,.74,.78,.07,0,5,'#7a5a3a','#c6a273');
  const s=Math.sin(time*5+t.x)*.5,a=gridPoint(K.e,K.x+.74,K.y+.78,5),b=gridPoint(K.e,K.x+.8,K.y+.74,11+s*3);artLine(a,b,'#6b4c31',1.4*z);artRect(b[0]-1*z,b[1]-1.5*z,3.5*z,2.5*z,'#aeb0aa');
  rod(K,.22,.78,0,7,'#5d452f',1.4,.34,.88);rod(K,.34,.78,0,7,'#5d452f',1.4,.22,.88);rod(K,.26,.82,6,6,'#6d5438',1.6,.38,.84);
 },
  fisher(t,p,z,time){const K=KIT(t),A=ART_PAL;
  const wd=[[0,1],[0,-1],[1,0],[-1,0]].find(([dx,dy])=>getTile(t.x+dx,t.y+dy)?.terrain==='water')||[0,1];
  const T=(u,v)=>wd[1]>0?[u,v]:wd[1]<0?[u,1-v]:wd[0]>0?[v,u]:[1-v,u];
  const R=(u0,v0,u1,v1)=>{const a=T(u0,v0),b=T(u1,v1);return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];};
  const ax=wd[0]?'y':'x',Q=(u,v,h)=>{const c=T(u,v);return gridPoint(K.e,K.x+c[0],K.y+c[1],h);};
  const rodT=(u,v,h0,h1,c,w,u2,v2)=>{const a=T(u,v);if(u2===undefined)rod(K,a[0],a[1],h0,h1,c,w);else{const b=T(u2,v2);rod(K,a[0],a[1],h0,h1,c,w,b[0],b[1]);}};
  const quad=(pts,h,f,s)=>flat(K,pts.map(([u,v])=>T(u,v)),h,f,s);
  quad([[.04,.04],[.96,.04],[.96,.52],[.04,.52]],0,'#8d8156','rgba(0,0,0,.18)');
  slab(K,...R(.1,.08,.5,.46),0,9,A.log,{door:['L',.5]});roofG(K,...R(.1,.08,.5,.46),9,6,'#6d6a52','#8f8c6c',ax);
  for(const [u,v] of [[.6,.14],[.92,.14]])rodT(u,v,0,14,'#5d452f',1.3);rodT(.6,.14,14,14,'#5d452f',1.2,.92,.14);
  for(let i=0;i<5;i++){const q=Q(.66+i*.055,.14,14);artRect(q[0]-1*z,q[1],2.2*z,6*z,i%2?'#a9b4b8':'#cdd5d6');artRect(q[0]-1*z,q[1]+6*z,2.2*z,1*z,'#6f7b80');}
  for(const [u,v] of [[.1,.56],[.5,.56]])rodT(u,v,0,11,'#5d452f',1.2);
  const n1=Q(.1,.56,11),n2=Q(.5,.56,11),sw=Math.sin(time*1.4+t.x)*z;
  poly([n1,n2,[n2[0]+sw,n2[1]+12*z],[n1[0]+sw,n1[1]+12*z]],'rgba(176,170,140,.55)','rgba(70,60,40,.55)');
  for(let i=1;i<4;i++){const a=[n1[0]+(n2[0]-n1[0])*i/4,n1[1]+(n2[1]-n1[1])*i/4];artLine(a,[a[0]+sw,a[1]+12*z],'rgba(70,60,40,.5)',.8*z);}
  quad([[.56,.6],[.9,.6],[.9,.99],[.56,.99]],1,'#8a6b45','rgba(0,0,0,.3)');
  for(let i=1;i<5;i++)artLine(Q(.56+i*.068,.6,1),Q(.56+i*.068,.99,1),'rgba(50,35,20,.45)',.8*z);
  const bob=Math.sin(time*2+t.y)*1.2;
  poly([Q(.12,.7,2+bob),Q(.46,.7,2+bob),Q(.52,.82,2+bob),Q(.46,.95,2+bob),Q(.12,.95,2+bob),Q(.06,.82,2+bob)],'#6b4a30','#3f2d1d');
  poly([Q(.16,.74,3+bob),Q(.42,.74,3+bob),Q(.46,.82,3+bob),Q(.42,.91,3+bob),Q(.16,.91,3+bob),Q(.12,.82,3+bob)],'#8a6a44',null);
  drum(K,...T(.7,.78),.06,1,6,'#8a6a44','#b08a58');
 },
 pigpen(t,p,z,time){const K=KIT(t),A=ART_PAL;
  flat(K,[[.04,.04],[.96,.04],[.96,.96],[.04,.96]],0,'#7d6c47','rgba(0,0,0,.2)');
  flat(K,[[.42,.5],[.82,.46],[.9,.72],[.5,.8]],0,'#5a4730',null);
  slab(K,.08,.08,.46,.4,0,10,A.log,{door:['L',.5]});roofG(K,.08,.08,.46,.4,10,7,'#7a5c3a','#a07f56','x');
  for(const [u0,v0,u1,v1] of [[.06,.94,.94,.94],[.94,.94,.94,.46]]){const n=8;for(let i=0;i<=n;i++)rod(K,u0+(u1-u0)*i/n,v0+(v1-v0)*i/n,0,6,'#6b5236',1.3);}
  rod(K,.06,.94,5,5,'#7b6140',1,.94,.94);rod(K,.94,.94,5,5,'#7b6140',1,.94,.46);rod(K,.06,.94,2.5,2.5,'#7b6140',1,.94,.94);rod(K,.94,.94,2.5,2.5,'#7b6140',1,.94,.46);
  slab(K,.62,.1,.9,.2,0,3,A.log,{open:true,noWin:true});
  drum(K,.82,.34,.1,0,8,'#c9b05a','#e0c870');
  for(let i=0;i<4;i++){const a=time*.22+i*1.9,c=gridPoint(K.e,K.x+.4+(i%2)*.28+Math.cos(a+i)*.14,K.y+.62+Math.floor(i/2)*.16+Math.sin(a*1.3+i)*.06,2),dark=i===2,col=dark?'#6f4f43':'#e7a99c';
   artCircle(c[0],c[1],5.2*z,3.4*z,col);artCircle(c[0]+4.2*z,c[1]-.5*z,2.3*z,2*z,col);artRect(c[0]+6*z,c[1]-.5*z,1.4*z,1.4*z,dark?'#4f362d':'#d98a7e');artRect(c[0]+3*z,c[1]-3.2*z,1.5*z,1.6*z,dark?'#4f362d':'#d98a7e');
   const g=Math.sin(time*5+i)*.6*z;artRect(c[0]-3*z,c[1]+2.4*z,1*z,2.2*z+g,'#4a3a32');artRect(c[0]+2*z,c[1]+2.4*z,1*z,2.2*z-g,'#4a3a32');}
 },
 fowler(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.08,.4,.4,0,8,A.log,{door:['L',.5]});roofG(K,.08,.08,.4,.4,8,6,'#a58f4c','#c9b46a','x');
  slab(K,.6,.1,.84,.3,0,6,A.dark,{noWin:true,open:true});
  for(let i=0;i<4;i++){const q=gridPoint(K.e,K.x+.63+i*.065,K.y+.3,6);artLine(q,[q[0],q[1]+6*z],'#4a3b2a',1*z);}
  const bc=gridPoint(K.e,K.x+.72,K.y+.2,7);artCircle(bc[0]+Math.sin(time*6)*.6*z,bc[1],2.2*z,1.8*z,'#c27a3c');
  rod(K,.18,.62,0,24,'#5d452f',1.5);rod(K,.9,.62,0,24,'#5d452f',1.5);rod(K,.18,.62,24,24,'#5d452f',1.2,.9,.62);
  const a=gridPoint(K.e,K.x+.18,K.y+.62,24),b=gridPoint(K.e,K.x+.9,K.y+.62,24),sag=Math.sin(time*1.1)*z;
  poly([a,b,[b[0]+sag,b[1]+19*z],[a[0]+sag,a[1]+19*z]],'rgba(205,198,170,.22)','rgba(80,66,44,.6)');
  for(let i=1;i<6;i++){const u=i/6;artLine([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],[a[0]+(b[0]-a[0])*u+sag,a[1]+(b[1]-a[1])*u+19*z],'rgba(80,66,44,.45)',.7*z);}
  for(let j=1;j<4;j++)artLine([a[0]+sag*j/4,a[1]+19*z*j/4],[b[0]+sag*j/4,b[1]+19*z*j/4],'rgba(80,66,44,.4)',.7*z);
  for(const [u,v,c] of [[.3,.84,'#7b5a3c'],[.5,.9,'#8a6a46'],[.7,.84,'#6d513a']]){const q=gridPoint(K.e,K.x+u,K.y+v,1);artCircle(q[0],q[1],2.6*z,1.8*z,c);artCircle(q[0]+2*z,q[1]-1.2*z,1.2*z,1.1*z,c);}
  for(let i=0;i<3;i++){const f=(time*.07+i*.34)%1,q=gridPoint(K.e,K.x+.1+f*.85,K.y+.15+i*.13,30+Math.sin(time*3+i)*2),w=Math.sin(time*9+i)*1.6*z;artLine([q[0]-3*z,q[1]+w],q,'#3b3430',1*z);artLine(q,[q[0]+3*z,q[1]+w],'#3b3430',1*z);}
 },
 hunt(t,p,z,time){const K=KIT(t),A=ART_PAL;
  for(const [u,v] of [[.62,.08],[.8,.08],[.62,.26],[.8,.26]])rod(K,u,v,0,18,'#5a4630',1.5);
  slab(K,.6,.06,.82,.28,18,20,A.dark,{noWin:true});rod(K,.6,.28,20,25,'#5a4630',1,.82,.28);rod(K,.6,.06,20,25,'#5a4630',1,.6,.28);
  slab(K,.1,.36,.5,.82,0,9,A.dark,{door:['L',.5]});roofG(K,.1,.36,.5,.82,9,6,'#566342','#7d8a60','x');
  rod(K,.26,.82,6,10,'#e5d7b6',1,.22,.82);rod(K,.34,.82,6,10,'#e5d7b6',1,.38,.82);
  rod(K,.58,.62,0,15,'#53402d',1.5);rod(K,.9,.62,0,15,'#53402d',1.5);rod(K,.58,.62,15,15,'#53402d',1.5,.9,.62);
  for(const [u,c] of [[.64,'#8b6544'],[.73,'#a47c58'],[.82,'#6f4f39']]){const sw=Math.sin(time*3+u*9)*z,q=gridPoint(K.e,K.x+u,K.y+.62,15);artRect(q[0]-2*z+sw,q[1],4*z,9*z,c);}
 },
 smoke(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.12,.16,.56,.6,0,16,A.stone,{door:['L',.5]});roofP(K,.12,.16,.56,.6,16,9,'#59514c');
  slab(K,.36,.26,.46,.36,12,32,A.brick,{noWin:true});steam(K,.41,.31,32,time,4,'168,160,146');
  logPile(K,.62,.9,.62,.9,[3,2],.03);
  for(let i=0;i<4;i++)rod(K,.28+i*.04,.6,5,9,'#9d4538',1.4);
 },
 potter(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.12,.48,.56,0,9,A.plaster,{door:['L',.5]});roofG(K,.08,.12,.48,.56,9,7,'#a16046','#c98a6a','x');
  dome(K,.72,.6,.17,0,12,'#8f4f3b','#b8694a');
  const g=.65+Math.sin(time*7+t.y)*.25,m=gridPoint(K.e,K.x+.72,K.y+.77,3);artCircle(m[0],m[1],3.4*z,2.5*z,`rgba(255,${Math.round(142+40*g)},58,${.55+g*.3})`);
  drum(K,.72,.5,.035,10,17,'#6b4337','#4a2f27');
  for(const [u,v,s] of [[.18,.72,.06],[.3,.82,.07],[.42,.74,.055],[.16,.88,.05]]){drum(K,u,v,s,0,6,'#b9714e','#d79a76');drum(K,u,v,s*.55,6,8,'#8e5237','#5b3425');}
  drum(K,.54,.88,.07,0,2,'#76543b','#a48055');
 },
 weaver(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.1,.08,.78,.44,0,9,A.plaster,{door:['L',.5]});roofG(K,.1,.08,.78,.44,9,6,'#9d8b58','#c4b27c','x');
  rod(K,.12,.62,0,16,'#5d452f',1.6);rod(K,.12,.9,0,16,'#5d452f',1.6);rod(K,.12,.62,16,16,'#5d452f',1.6,.12,.9);rod(K,.12,.62,4,4,'#5d452f',1.4,.12,.9);
  for(let i=0;i<7;i++){const v=.64+i*.04;rod(K,.12,v,4,16,['#d8c493','#a95a6d','#4f7ba5','#789055'][i%4],.9);}
  rod(K,.42,.7,0,13,'#5d452f',1.4);rod(K,.9,.7,0,13,'#5d452f',1.4);rod(K,.42,.7,13,13,'#6d5438',1.2,.9,.7);
  [['#d8c493',.5],['#a95a6d',.6],['#4f7ba5',.7],['#789055',.8]].forEach(([c,u],i)=>{const sw=Math.sin(time*2+i)*z,a=gridPoint(K.e,K.x+u,K.y+.7,13),b=gridPoint(K.e,K.x+u+.06,K.y+.7,13);poly([a,b,[b[0]+sw,b[1]+10*z],[a[0]+sw,a[1]+9*z]],c,'rgba(0,0,0,.25)');});
 },
 mill(t,p,z,time){const K=KIT(t),A=ART_PAL;
  for(const [u,v] of [[.36,.4],[.64,.4],[.36,.7],[.64,.7]])rod(K,u,v,0,8,'#5a4731',2,.5,.55);
  drum(K,.5,.55,.12,0,6,'#8a8272','#a49c8a');
  slab(K,.38,.42,.62,.66,8,26,A.log,{door:['L',.5],noWin:true});roofG(K,.38,.42,.62,.66,26,7,'#7b6a47','#a58a5c','y');
  const h=gridPoint(K.e,K.x+.5,K.y+.69,18),a=time*.9+t.x;
  for(let i=0;i<4;i++){const b=a+i*Math.PI/2,ex=h[0]+Math.cos(b)*17*z,ey=h[1]+Math.sin(b)*17*z;artLine(h,[ex,ey],'#6d573a',1.8*z);poly([[h[0]+Math.cos(b)*5*z,h[1]+Math.sin(b)*5*z],[ex,ey],[ex-Math.sin(b)*4.5*z,ey+Math.cos(b)*4.5*z],[h[0]+Math.cos(b)*5*z-Math.sin(b)*3.2*z,h[1]+Math.sin(b)*5*z+Math.cos(b)*3.2*z]],'#d9cfaa','#5f5037');}
  artCircle(h[0],h[1],2.4*z,2.4*z,'#4d3a29');
  for(const [u,v] of [[.18,.78],[.28,.86],[.2,.9]])sack(K,u,v,0,'#e7e0cd');
 },
 bakery(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.1,.54,.56,0,12,A.plaster,{door:['L',.5]});roofG(K,.08,.1,.54,.56,12,8,'#a64e3c','#c9806a','x');
  slab(K,.32,.2,.42,.3,10,26,A.brick,{noWin:true});
  dome(K,.74,.62,.15,0,10,'#8f5039','#b86a4a');
  const m=gridPoint(K.e,K.x+.74,K.y+.77,3),g=150+Math.round(Math.sin(time*5)*30);artCircle(m[0],m[1],3*z,2.2*z,`rgba(255,${g},64,.9)`);
  for(let i=0;i<4;i++){const q=gridPoint(K.e,K.x+.14+i*.1,K.y+.78+(i%2)*.06,2);artCircle(q[0],q[1],2.6*z,1.7*z,i%2?'#d79a52':'#c4833f');}
  if(t.stock>20)steam(K,.37,.25,26,time,3,'210,205,190');
 },
 farm(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.08,.58,.46,0,12,A.red,{door:['L',.5]});roofG(K,.08,.08,.58,.46,12,10,'#7b5640','#9d7058','x');
  slab(K,.1,.58,.4,.86,0,8,A.plaster,{door:['L',.5]});roofG(K,.1,.58,.4,.86,8,6,'#aa924f','#cdb878','x');
  const c=gridPoint(K.e,K.x+.76,K.y+.72,0);artCircle(c[0],c[1]-1*z,8*z,3.6*z,'#a28942');poly([[c[0]-8*z,c[1]-z],[c[0],c[1]-14*z],[c[0]+8*z,c[1]-z]],'#d3b45f','#8b723d');
  for(let i=0;i<5;i++)rod(K,.5+i*.09,.92,0,5,'#765a3b',1);rod(K,.5,.92,4,4,'#765a3b',1,.9,.92);
 },
 taxoffice(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.1,.1,.6,.56,0,17,A.stone,{door:['L',.5]});roofG(K,.1,.1,.6,.56,17,9,'#5b6573','#8590a0','x');
  rod(K,.78,.18,0,28,'#5a4330',1.8);const f=gridPoint(K.e,K.x+.78,K.y+.18,27);poly([f,[f[0]+9*z,f[1]+2*z+Math.sin(time*3)*z],[f[0],f[1]+8*z]],'#9d352f','#5e211f');artCircle(f[0]+3*z,f[1]+4*z,1.6*z,1.6*z,'#e0b44b');
  slab(K,.6,.72,.84,.88,0,5,A.dark,{noWin:true});rod(K,.7,.8,5,12,'#cbb782',1);rod(K,.64,.8,12,12,'#cbb782',1,.76,.8);
  slab(K,.12,.72,.3,.88,0,5,[ '#5d5148','#40372f','#2f2924'],{noWin:true});
 },
 court(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.08,.72,.5,0,13,A.plaster,{door:['L',.5]});roofG(K,.08,.08,.72,.5,13,10,'#80403c','#a8645e','x');
  for(const u of [.14,.28,.44,.58])rod(K,u,.6,0,11,'#b8aa8d',2.2);slab(K,.1,.56,.64,.66,11,13,A.dark,{noWin:true});
  rod(K,.82,.76,0,13,'#654a32',1.8);rod(K,.9,.76,0,13,'#654a32',1.8);rod(K,.82,.76,9,9,'#8a6a45',2,.9,.76);
  rod(K,.78,.18,13,30,'#5a4330',1.2,.78,.18);
 },
 watch(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.52,.46,.9,.88,0,8,A.dark,{door:['L',.5]});roofG(K,.52,.46,.9,.88,8,5,'#5d5148','#837464','x');
  slab(K,.12,.12,.46,.46,0,30,A.stone,{door:['L',.5]});slab(K,.1,.1,.48,.48,30,33,A.stone,{noWin:true});
  for(const [u,v] of [[.1,.1],[.4,.1],[.1,.4],[.4,.4]])slab(K,u,v,u+.08,v+.08,33,37,A.stone,{noWin:true,open:false});
  const b=gridPoint(K.e,K.x+.29,K.y+.29,33),f=Math.sin(time*9+t.x)*z;poly([[b[0]-3*z,b[1]],[b[0],b[1]-10*z+f],[b[0]+3*z,b[1]]],'#f0a64c');poly([[b[0]-1.6*z,b[1]],[b[0],b[1]-6*z+f],[b[0]+1.6*z,b[1]]],'#ffe09a');
 },
 chapel(t,p,z,time){const K=KIT(t),A=ART_PAL,side='#a69e8c',top='#c1b9a4';
  flat(K,[[.03,.03],[.97,.03],[.97,.97],[.03,.97]],0,'#7b8157','rgba(0,0,0,.15)');
  for(const [u,v] of [[.14,.84],[.3,.9],[.52,.88],[.7,.9],[.86,.82]])graveCross(K,u,v,z);
  slab(K,.08,.42,.26,.66,0,9,A.stone,{door:['L',.5],noWin:true});roofG(K,.06,.4,.28,.68,9,5,'#6b5a4e','#8e7d6f','y');
  drum(K,.5,.54,.24,0,15,side,top);
  for(const a of [0,1,2]){const q=gridPoint(K.e,K.x+.5+(a-1)*.12,K.y+.54+.235,8);artRect(q[0]-1*z,q[1]-2*z,2*z,4.5*z,'#2f2a26');}
  coneRoof(K,.5,.54,.27,15,25,'#7d4f3e','#9e6a56');
  drum(K,.5,.54,.05,25,31,'#b7ad92','#d2c8ac');crossAt(K,.5,.54,31,z);
  drum(K,.8,.54,.12,0,10,side,top);coneRoof(K,.8,.54,.14,10,16,'#6d4a3e','#8e6454');
  const w=gridPoint(K.e,K.x+.8,K.y+.66,5);artRect(w[0]-1*z,w[1]-2*z,2*z,4*z,'rgba(138,180,214,.9)');
 },
 infirmary(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.08,.66,.46,0,10,A.plaster,{door:['L',.45]});roofG(K,.08,.08,.66,.46,10,8,'#8c6a49','#b08e6a','x');
  rod(K,.8,.2,0,24,'#5a4330',1.5);const f=gridPoint(K.e,K.x+.8,K.y+.2,24);poly([f,[f[0]+8*z,f[1]+Math.sin(time*3)*z],[f[0]+8*z,f[1]+9*z],[f[0],f[1]+9*z]],'#ece7d5','#7a7060');artRect(f[0]+3*z,f[1]+z,2*z,7*z,'#3f8054');artRect(f[0]+z,f[1]+3.5*z,6*z,2*z,'#3f8054');
  for(let r=0;r<2;r++)for(let c=0;c<4;c++){const q=gridPoint(K.e,K.x+.12+c*.17,K.y+.62+r*.14,0);artCircle(q[0],q[1],2.2*z,1.4*z,['#7ca65f','#9bbd74','#d7d27c'][(r+c)%3]);}
  rod(K,.12,.6,10,10,'#5d482f',1,.8,.6);
 },
 school(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.1,.1,.58,.54,0,16,A.plaster,{door:['L',.5]});roofG(K,.1,.1,.58,.54,16,11,'#695039','#8d7058','x');
  slab(K,.3,.24,.38,.32,24,30,A.dark,{noWin:true});const b=gridPoint(K.e,K.x+.34,K.y+.28,22);artCircle(b[0],b[1],1.6*z,2*z,'#d1a84f');
  const q=gridPoint(K.e,K.x+.78,K.y+.55,0);artRect(q[0]-1*z,q[1]-14*z,9*z,11*z,'#3a423d');artRect(q[0],q[1]-12*z,7*z,.9*z,'#d7d4c5');artRect(q[0],q[1]-9*z,5*z,.9*z,'#d7d4c5');
  slab(K,.62,.74,.9,.84,0,3,A.dark,{noWin:true});const bob=Math.sin(time*2)*z;for(const [u,c] of [[.68,'#d9b78a'],[.8,'#a9c6d8']]){const w=gridPoint(K.e,K.x+u,K.y+.78,3);artRect(w[0]-1.5*z,w[1]-5*z+bob,3*z,5*z,c);}
 },
 carpenter(t,p,z,time){const K=KIT(t),A=ART_PAL;
  for(const [u,v] of [[.1,.1],[.56,.1],[.1,.56],[.56,.56]])rod(K,u,v,0,12,'#55422d',1.8);
  roofG(K,.06,.06,.6,.6,12,7,'#8a6f45','#a8895a','x');
  slab(K,.2,.2,.46,.46,0,3,A.dark,{noWin:true});
  for(let i=0;i<3;i++)flat(K,[[.22,.24+i*.07],[.44,.24+i*.07],[.44,.28+i*.07],[.22,.28+i*.07]],3+i*1,['#d1b17c','#c19e68','#dec08c'][i],'rgba(0,0,0,.25)');
  logPile(K,.64,.92,.12,.48,[3,2],.03);
  for(const [u,v] of [[.7,.7],[.84,.7]]){rod(K,u,v,0,8,'#6a5236',1.5,u+.04,v+.1);rod(K,u,v+.1,0,8,'#6a5236',1.5,u+.04,v);}rod(K,.7,.75,8,8,'#6a5236',1.8,.84,.75);
  const sw=Math.sin(time*5+t.x)*1.5*z,a=gridPoint(K.e,K.x+.62,K.y+.78,10),b=gridPoint(K.e,K.x+.9,K.y+.78,10);artLine([a[0],a[1]+sw],b,'#aeb0aa',1.4*z);
 },
 smithy(t,p,z,time){const K=KIT(t),A=ART_PAL,glow=.65+Math.sin(time*9+t.x)*.25;
  slab(K,.08,.1,.54,.56,0,14,A.stone,{door:['R',.5]});roofG(K,.08,.1,.54,.56,14,8,'#4f4a47','#756f6a','x');
  slab(K,.36,.18,.46,.28,12,36,A.stone,{noWin:true});steam(K,.41,.23,36,time,4,'120,114,106');
  const f=gridPoint(K.e,K.x+.3,K.y+.56,3);artRect(f[0]-4*z,f[1]-4*z,8*z,6*z,`rgba(255,${130+Math.round(70*glow)},50,.95)`);
  for(let i=0;i<4;i++){const q=(time*1.4+i*.27)%1,s=gridPoint(K.e,K.x+.3+Math.sin(i*3+q*5)*.1,K.y+.6,3+q*12);artRect(s[0],s[1],1.3*z,1.3*z,'#ffd978');}
  slab(K,.64,.72,.78,.84,0,5,['#5e5f66','#44464d','#34363c'],{noWin:true});slab(K,.58,.74,.84,.8,5,7,['#7c7f86','#5a5c63','#44464b'],{noWin:true});
  drum(K,.86,.6,.07,0,8,'#6e5238','#4a96a8');
  for(let i=0;i<3;i++)rod(K,.14+i*.06,.64,6,12,'#8b8e93',1.1);
 },
 orchard(t,p,z,time){const K=KIT(t),A=ART_PAL;
  flat(K,[[.04,.04],[.96,.04],[.96,.96],[.04,.96]],0,'#6e8b4c','#4e6b36');
  for(const [u,v] of [[.26,.26],[.74,.26],[.26,.72],[.74,.72]]){
   rod(K,u,v,0,8,'#5d452f',1.8);const c=gridPoint(K.e,K.x+u,K.y+v,13);
   artCircle(c[0],c[1],7.5*z,6*z,'#3f6e37');artCircle(c[0]-2.5*z,c[1]-2*z,5*z,4*z,'#58863f');artCircle(c[0]+3*z,c[1]-2*z,4.6*z,3.8*z,'#6a9a49');
   for(let a=0;a<5;a++)artRect(c[0]+(-5+a*2.4)*z,c[1]+(-3+(a*5)%6)*z,1.7*z,1.7*z,['#c1432f','#d8bb4c','#b93a2a'][(a+u*7|0)%3]);
  }
  slab(K,.44,.46,.58,.56,0,3,['#b78f56','#8a6a3b','#6b522d'],{noWin:true});
 },
 bathhouse(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.1,.58,.54,0,12,A.stone,{door:['L',.4]});roofG(K,.08,.1,.58,.54,12,8,'#5d7a86','#88a3ad','x');
  slab(K,.4,.18,.5,.28,10,26,A.brick,{noWin:true});steam(K,.45,.23,26,time,4);
  drum(K,.76,.7,.13,0,5,'#7a5a38','#68b0c4');steam(K,.76,.7,5,time,3);
  rod(K,.1,.8,0,10,'#6a5236',1.2);rod(K,.5,.8,0,10,'#6a5236',1.2);rod(K,.1,.8,10,10,'#6a5236',1,.5,.8);
  for(const [u,c] of [[.18,'#eceae0'],[.3,'#c2b6dd'],[.4,'#b7d5b8']]){const sw=Math.sin(time*2+u*8)*z,a=gridPoint(K.e,K.x+u,K.y+.8,10);artRect(a[0]+sw,a[1],3.4*z,8*z,c);}
 },
 scriptorium(t,p,z,time){const K=KIT(t),A=ART_PAL,roof=['#5c5459','#81787e'];
  flat(K,[[.03,.03],[1.97,.03],[1.97,1.97],[.03,1.97]],0,'#8a8765','rgba(0,0,0,.16)');
  flat(K,[[.56,.56],[1.44,.56],[1.44,1.44],[.56,1.44]],0,'#6d8d50','rgba(0,0,0,.2)');
  for(let i=0;i<4;i++)flat(K,[[.66,.66+i*.2],[.9,.66+i*.2],[.9,.74+i*.2],[.66,.74+i*.2]],0,i%2?'#8aa35e':'#5a7a40',null);
  for(let i=0;i<4;i++)flat(K,[[1.1,.66+i*.2],[1.34,.66+i*.2],[1.34,.74+i*.2],[1.1,.74+i*.2]],0,i%2?'#a2b46a':'#6f8b47',null);
  slab(K,.16,.16,1.84,.5,0,17,A.plaster,{noWin:true});roofG(K,.12,.12,1.88,.54,17,10,roof[0],roof[1],'x');
  const Fn=(s,f)=>gridPoint(K.e,K.x+.16+1.68*s,K.y+.5,17*f);
  for(let i=0;i<7;i++){const s0=.04+i*.135,s1=s0+.08,lit=Math.sin(time*1.7+i*2.3)>-.3;poly([Fn(s0,.18),Fn(s1,.18),Fn(s1,.66),Fn((s0+s1)/2,.8),Fn(s0,.66)],lit?'#e7c36d':'#2e2822','rgba(200,180,130,.6)');}
  slab(K,.16,.5,.5,1.66,0,12,A.plaster,{noWin:true});roofG(K,.12,.46,.54,1.7,12,8,roof[0],roof[1],'y');
  drum(K,1,1,.07,0,5,'#98907d','#a8a08c');drum(K,1,1,.04,5,6,'#587f8f','#6fa5b6');
  slab(K,1.5,.5,1.84,1.66,0,19,A.stone,{noWin:true});roofG(K,1.46,.46,1.88,1.7,19,12,'#6b5a4e','#8e7d6f','y');
  for(let i=0;i<4;i++){const q=gridPoint(K.e,K.x+1.5,K.y+.72+i*.26,11);artRect(q[0]-1.2*z,q[1]-3*z,2.4*z,6*z,'#25211d');}
  slab(K,1.56,1.58,1.92,1.94,0,34,A.stone,{noWin:true});roofP(K,1.56,1.58,1.92,1.94,34,15,'#515a64');crossAt(K,1.74,1.76,49,z);
  for(let i=0;i<=8;i++){const u=.5+i*.125;rod(K,u,1.64,0,7,'#9a9382',1.8);}
  rod(K,.5,1.64,7,7,'#8a8372',1.6,1.5,1.64);
  roofG(K,.46,1.58,1.54,1.7,7,3,'#6d5842','#8e7960','x');
  for(const [u,v] of [[.2,1.76],[.34,1.82],[.2,1.9]])drum(K,u,v,.05,0,3,'#4f7a36','#6f9a4a');
 },
 brewery(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.08,.58,.54,0,13,A.plaster,{door:['L',.45]});roofG(K,.08,.08,.58,.54,13,9,'#7e4a3a','#a46e5c','x');
  slab(K,.18,.16,.28,.26,11,30,A.brick,{noWin:true});steam(K,.23,.21,30,time,3,'214,210,196');
  drum(K,.78,.68,.12,0,8,'#8f5230','#c27a46');steam(K,.78,.68,8,time,2);
  for(const [u,v] of [[.14,.76],[.26,.84],[.12,.9]]){drum(K,u,v,.06,0,7,'#8a643d','#b48650');}
  for(const v of [.2,.42]){rod(K,.9,v,0,20,'#5d452f',1.2);for(let j=0;j<5;j++){const q=gridPoint(K.e,K.x+.9,K.y+v,3+j*3.4);artRect(q[0]+(j%2?-1:1)*z,q[1],2*z,2*z,'#6c9448');}}
 },
 tavern(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.1,.12,.6,.58,0,7,A.stone,{noWin:true,door:['L',.5]});slab(K,.1,.12,.6,.58,7,16,A.plaster,{});roofG(K,.1,.12,.6,.58,16,9,'#7b4638','#a56a58','x');
  slab(K,.5,.16,.58,.24,14,26,A.brick,{noWin:true});
  rod(K,.7,.62,0,16,'#4f3b28',1.5);rod(K,.7,.62,16,16,'#4f3b28',1.2,.84,.62);const sw=Math.sin(time*1.7+t.x)*2*z,s=gridPoint(K.e,K.x+.82,K.y+.62,16);poly([[s[0]+sw,s[1]],[s[0]+6*z+sw,s[1]],[s[0]+6*z+sw,s[1]+7*z],[s[0]+sw,s[1]+7*z]],'#c9a24f','#5a4228');artRect(s[0]+2*z+sw,s[1]+2*z,3*z,3*z,'#f0e8cf');
  slab(K,.12,.72,.4,.82,0,4,A.dark,{noWin:true});slab(K,.12,.84,.4,.92,0,2,A.dark,{noWin:true});
  drum(K,.8,.82,.06,0,6,'#7f5a36','#a4825a');
 },
 chandler(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.1,.1,.62,.5,0,11,A.plaster,{door:['L',.5]});roofG(K,.1,.1,.62,.5,11,8,'#7a5a3a','#9d7650','x');
  const w=gridPoint(K.e,K.x+.36,K.y+.5,6);artRect(w[0]-2.5*z,w[1]-3*z,5*z,5*z,`rgba(255,${190+Math.sin(time*5+t.x)*20|0},90,.9)`);
  rod(K,.78,.18,0,18,'#5a4330',1.3);rod(K,.78,.18,18,18,'#5a4330',1.1,.95,.18);
  for(let i=0;i<4;i++){const q=gridPoint(K.e,K.x+.8+(i%2)*.06,K.y+.2+i*.012,16-i*3);artLine(q,[q[0],q[1]+6*z],'#f2e6b4',2*z);}
  drum(K,.34,.78,.1,0,5,'#8a6b3a','#b08a4a');
  for(let i=0;i<3;i++){const q=gridPoint(K.e,K.x+.18+i*.12,K.y+.82,2);artRect(q[0],q[1]-3*z,2*z,6*z,'#f2e6b4');const fl=1+Math.sin(time*7+i*2+t.y)*.6;artRect(q[0]+.2*z,q[1]-5.5*z,1.4*z,2*z*fl,'#ffcf5a');}
 },
 apiary(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.1,.4,.42,0,8,A.log,{door:['L',.5]});roofG(K,.08,.1,.4,.42,8,5,'#8b7647','#af9a69','x');
  for(const [u,v] of [[.62,.2],[.82,.32],[.64,.5],[.84,.68],[.5,.76],[.3,.62]]){drum(K,u,v,.05,0,3,'#6e5636','#8a6e46');dome(K,u,v,.06,3,5,'#bf9740','#dcb862');}
  for(let i=0;i<7;i++){const q=gridPoint(K.e,K.x+.15+(i*.37)%.8,K.y+.88-(i%3)*.04,1);artRect(q[0],q[1],1.6*z,1.6*z,['#e9d36a','#d98ca0','#e8e2d0','#9a8bd0'][i%4]);}
  for(let i=0;i<5;i++){const a=time*2.1+i*1.3,q=gridPoint(K.e,K.x+.62+Math.cos(a)*.2,K.y+.45+Math.sin(a*1.4)*.2,8);artRect(q[0],q[1],1.5*z,1.5*z,'#2f2417');}
 },
 guild(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.08,.62,.46,0,12,A.log,{door:['L',.5]});roofG(K,.08,.08,.62,.46,12,8,'#7b6244','#a58a60','x');
  rod(K,.8,.2,0,22,'#5a4330',1.5);rod(K,.8,.2,22,22,'#5a4330',1.2,.9,.2);const sg=gridPoint(K.e,K.x+.88,K.y+.2,22),sw=Math.sin(time*1.8+t.x)*z;poly([[sg[0]+sw,sg[1]],[sg[0]+7*z+sw,sg[1]],[sg[0]+7*z+sw,sg[1]+7*z],[sg[0]+sw,sg[1]+7*z]],'#c9a24f','#5a4228');artLine([sg[0]+2*z+sw,sg[1]+5*z],[sg[0]+5*z+sw,sg[1]+2*z],'#3a2d20',1.2*z);
  logPile(K,.1,.5,.6,.9,[3,2],.032);
  for(let i=0;i<3;i++)stoneChunk(K,.65+i*.1,.7+(i%2)*.1,0,3.6,'#b0aa9a',i+t.x);
 },
 workcamp(t,p,z,time){const K=KIT(t),A=ART_PAL;
  for(const [u0,v0,c] of [[.08,.08,'#b9a77a'],[.54,.12,'#a89570']]){roofP(K,u0,v0,u0+.38,v0+.38,0,13,c);const d=gridPoint(K.e,K.x+u0+.19,K.y+v0+.38,0);poly([[d[0]-3*z,d[1]],[d[0],d[1]-7*z],[d[0]+3*z,d[1]]],'#2f261f',null);}
  const f=gridPoint(K.e,K.x+.5,K.y+.72,0);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;artCircle(f[0]+Math.cos(a)*5*z,f[1]+Math.sin(a)*2.4*z,1.6*z,1.2*z,'#8f897d');}
  const fl=Math.sin(time*9+t.x)*z;poly([[f[0]-3*z,f[1]],[f[0],f[1]-8*z+fl],[f[0]+3*z,f[1]]],'#f0a64c');poly([[f[0]-1.5*z,f[1]],[f[0],f[1]-5*z+fl],[f[0]+1.5*z,f[1]]],'#ffe09a');
  rod(K,.8,.6,0,9,'#5d452f',1.2);rod(K,.9,.6,0,9,'#5d452f',1.2);rod(K,.8,.6,9,9,'#5d452f',1.2,.9,.6);for(const [u,c] of [[.82,'#8b8e93'],[.88,'#9a9d9b']]){rod(K,u,.6,2,9,'#6a5236',1.1);const q=gridPoint(K.e,K.x+u,K.y+.6,9);artLine([q[0]-3*z,q[1]],[q[0]+3*z,q[1]+1*z],c,1.4*z);}
  slab(K,.18,.82,.38,.94,0,3,A.dark,{noWin:true});drum(K,.45,.88,.04,0,3,'#6a5236','#8a6a42');
  for(let i=0;i<4;i++)stoneChunk(K,.62+i*.07,.8+(i%2)*.08,0,3.4,'#a7a294',i+t.x);
 },
 granary(t,p,z,time){const K=KIT(t),A=ART_PAL,[w,h]=dims('granary',t.rotation||0),axis=w>=h?'x':'y',open=roofLift(t);
  for(const [u,v] of [[.14,.14],[w-.14,.14],[.14,h-.14],[w-.14,h-.14]])slab(K,u-.06,v-.06,u+.06,v+.06,0,5,['#b9ad92','#8c8269','#6f6655'],{noWin:true});
  const door=axis==='x'?['R',.5]:['L',.5];
  if(open){
   room(K,.1,.1,w-.1,h-.1,19,A.log,'#9c8660',3);

  }else{
   slab(K,.1,.1,w-.1,h-.1,5,19,A.log,{door});roofG(K,.04,.04,w-.04,h-.04,19,10,'#9a523d','#b99c6a',axis);
  }
 },
 yard(t,p,z,time){const K=KIT(t),A=ART_PAL,open=roofLift(t);
  if(open){
   room(K,.12,.12,1.88,1.88,15,A.log,'#8e7a58',3);

  }else{
   slab(K,.12,.12,1.88,1.88,0,15,A.log,{door:['L',.5]});roofG(K,.06,.06,1.94,1.94,15,12,'#6f5b3b','#9a8260','x');
   const wood=Math.min(1,(t.timber||0)/400),stone=Math.min(1,(t.stone||0)/400);
   logPile(K,.2,.6,1.96,2.02,[Math.ceil(wood*3)||1],.025,0);
  }
 },
 palace(t,p,z,time){const K=KIT(t),A=ART_PAL,open=roofLift(t);
  slab(K,.12,.12,.52,.52,0,38,A.stone,{noWin:true});roofP(K,.12,.12,.52,.52,38,16,'#4f5764');
  if(open){
   room(K,.5,.15,1.5,1.2,22,A.plaster,'#a58f6e',3);
   flat(K,[[.9,.2],[1.1,.2],[1.1,1.15],[.9,1.15]],.2,'#8e2f35','rgba(0,0,0,.3)');
   slab(K,.8,.2,1.2,.45,0,3,A.dark,{noWin:true});slab(K,.95,.25,1.05,.38,3,9,['#c5a24f','#9b7d34','#7c6228'],{noWin:true});
   for(const v of [.3,.7,1.05]){slab(K,.55,v,.68,v+.1,0,5,['#7a5a38','#5f4529','#4a3520'],{noWin:true});slab(K,1.32,v,1.45,v+.1,0,5,['#7a5a38','#5f4529','#4a3520'],{noWin:true});}
  }else{
   slab(K,.5,.15,1.5,1.2,0,22,A.plaster,{});roofG(K,.46,.12,1.54,1.24,22,14,'#7c4339','#a56a5c','x');
  }
  slab(K,1.48,.12,1.88,.52,0,38,A.stone,{noWin:true});roofP(K,1.48,.12,1.88,.52,38,16,'#4f5764');
  for(const u of [.32,1.68]){const q=gridPoint(K.e,K.x+u,K.y+.32,54);artLine(q,[q[0],q[1]-9*z],'#4a3b2d',z);poly([[q[0],q[1]-9*z],[q[0]+8*z,q[1]-7*z+Math.sin(time*3+u)*z],[q[0],q[1]-4*z]],'#9d352f');}
  slab(K,.14,1.55,.74,1.72,0,11,A.stone,{noWin:true,door:['L',.5]});slab(K,1.26,1.55,1.86,1.72,0,11,A.stone,{noWin:true});
  slab(K,.74,1.55,1.26,1.72,8,13,A.stone,{noWin:true});
  for(let i=0;i<3;i++)slab(K,.86,1.72+i*.06,1.14,1.78+i*.06,0,2-i*.5,['#a89d86','#847a66','#6b6354'],{noWin:true});
 },
 manor(t,p,z,time){const K=KIT(t),A=ART_PAL;
  flat(K,[[.04,.04],[1.96,.04],[1.96,1.96],[.04,1.96]],0,'#9f9167','#5d5038');
  slab(K,.14,.14,1.32,1.0,0,12,A.stone,{});slab(K,.14,.14,1.32,1.0,12,22,A.plaster,{});roofG(K,.1,.1,1.36,1.04,22,15,'#7c4339','#a56a5c','x');
  slab(K,1.42,.14,1.86,.58,0,36,A.stone,{noWin:true});roofP(K,1.42,.14,1.86,.58,36,16,'#4f5764');
  const q=gridPoint(K.e,K.x+1.64,K.y+.36,52);artLine(q,[q[0],q[1]-9*z],'#4a3b2d',z);poly([[q[0],q[1]-9*z],[q[0]+8*z,q[1]-7*z+Math.sin(time*3)*z],[q[0],q[1]-4*z]],'#9d352f');
  slab(K,.9,1.3,1.86,1.86,0,8,A.dark,{door:['L',.5]});roofG(K,.86,1.26,1.9,1.9,8,8,'#6d5842','#8e7960','x');
  slab(K,.14,1.4,.44,1.7,0,18,A.stone,{noWin:true});roofP(K,.14,1.4,.44,1.7,18,10,'#5a4f48');
 },
 manorK(t,p,z,time){const K=KIT(t),A=ART_PAL;
  flat(K,[[.03,.03],[1.97,.03],[1.97,1.97],[.03,1.97]],0,'#8b8265','#5d5038');
  for(let i=0;i<=14;i++){const u=.06+i*.134;if(!(u>.82&&u<1.18))rod(K,u,.06,0,9,'#6b5236',1.5);rod(K,.06,u,0,9,'#6b5236',1.5);}
  slab(K,.34,.3,.98,.9,0,34,A.stone,{});
  for(let i=0;i<5;i++){const u=.36+i*.14;slab(K,u,.3,u+.07,.36,34,39,A.stone,{noWin:true});slab(K,u,.84,u+.07,.9,34,39,A.stone,{noWin:true});slab(K,.34,.34+i*.12,.4,.4+i*.12,34,39,A.stone,{noWin:true});slab(K,.92,.34+i*.12,.98,.4+i*.12,34,39,A.stone,{noWin:true});}
  const f=gridPoint(K.e,K.x+.66,K.y+.6,44);artLine(f,[f[0],f[1]-14*z],'#4a3b2d',z);poly([[f[0],f[1]-14*z],[f[0]+9*z,f[1]-11*z+Math.sin(time*3)*z],[f[0],f[1]-8*z]],'#9d352f');
  slab(K,1.02,.6,1.78,1.22,0,15,A.plaster,{});roofG(K,.98,.56,1.82,1.26,15,11,'#6d3f35','#935c4e','x');
  slab(K,.24,1.2,.92,1.72,0,9,A.log,{door:['L',.5]});roofG(K,.2,1.16,.96,1.76,9,8,'#7a5c3a','#a07f56','x');
  slab(K,1.1,1.5,1.5,1.86,0,15,A.stone,{door:['L',.5],noWin:true});roofG(K,1.06,1.46,1.54,1.9,15,9,'#515a64','#6d7480','y');
  for(let i=0;i<3;i++){const q=gridPoint(K.e,K.x+1.6+i*.1,K.y+1.4,0);artLine(q,[q[0],q[1]-14*z],'#5d452f',1.2*z);artLine([q[0]-3*z,q[1]-12*z],[q[0]+3*z,q[1]-8*z],'#8a9096',1*z);}
  drum(K,.5,1.0,.05,0,5,'#9a9382','#b4ad99');
 },
 manorM(t,p,z,time){const K=KIT(t),A=ART_PAL;
  flat(K,[[.03,.03],[1.97,.03],[1.97,1.97],[.03,1.97]],0,'#a39877','rgba(0,0,0,.2)');
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2)flat(K,[[.12+i*.29,.12+j*.29],[.4+i*.29,.12+j*.29],[.4+i*.29,.4+j*.29],[.12+i*.29,.4+j*.29]],0,'rgba(140,128,98,.35)',null);
  slab(K,.14,.14,1.16,.74,0,12,A.plaster,{});slab(K,.1,.12,1.2,.78,12,23,A.log,{});roofG(K,.06,.08,1.24,.82,23,14,'#7d3d33','#a85d4f','x');
  const G=gridPoint(K.e,K.x+.4,K.y+.78,20);poly([[G[0]-6*z,G[1]],[G[0]+6*z,G[1]],[G[0]+6*z,G[1]+7*z],[G[0]-6*z,G[1]+7*z]],'#e0c14f','rgba(0,0,0,.4)');
  slab(K,1.26,.2,1.86,1.2,0,14,A.log,{door:['L',.4]});roofG(K,1.22,.16,1.9,1.24,14,10,'#6d5842','#8e7960','y');
  rod(K,1.56,1.22,0,28,'#5d452f',1.6);rod(K,1.56,1.22,28,28,'#5d452f',1.4,1.56,1.5);const h=gridPoint(K.e,K.x+1.56,K.y+1.5,28),sw=Math.sin(time*1.6)*2*z;artLine(h,[h[0]+sw,h[1]+9*z],'#9a8a62',z);artRect(h[0]+sw-3*z,h[1]+9*z,6*z,5*z,'#8a6a42');
  slab(K,.2,1.56,1.0,1.66,0,6,A.stone,{noWin:true});slab(K,.2,1.56,.3,1.9,0,6,A.stone,{noWin:true});
  drum(K,.62,1.18,.1,0,6,'#98907d','#a8a08c');drum(K,.62,1.18,.06,6,7,'#587f8f','#6fa5b6');
  for(const [u,v] of [[.9,1.0],[1.0,1.1],[.82,1.14]])slab(K,u,v,u+.13,v+.13,0,6,A.log,{noWin:true});
  for(const [u,v] of [[.3,1.3],[.4,1.38]])drum(K,u,v,.05,0,6,'#8b6a43','#a57f52');
 },
 goldsmith(t,p,z,time){const K=KIT(t),A=ART_PAL;
  slab(K,.08,.08,.58,.5,0,11,A.plaster,{door:['L',.5]});roofG(K,.08,.08,.58,.5,11,7,'#5c5459','#81787e','x');
  slab(K,.44,.1,.54,.22,11,25,A.stone,{noWin:true});steam(K,.49,.16,25,time,2,'200,200,196');
  for(const [u,v] of [[.12,.7],[.64,.7],[.12,.94],[.64,.94]])rod(K,u,v,0,13,'#5d452f',1.3);
  slab(K,.14,.74,.62,.9,0,4,A.log,{noWin:true});
  roofG(K,.08,.66,.68,.98,13,4,'#b8902f','#e0c14f','x');
  for(let i=0;i<5;i++){const q=gridPoint(K.e,K.x+.2+i*.08,K.y+.82,5),tw=Math.sin(time*5+i*1.9)>.55;artRect(q[0]-1*z,q[1]-1*z,2.2*z,1.6*z,tw?'#fff3b0':'#e0c14f');}
  const s=gridPoint(K.e,K.x+.75,K.y+.58,16);artLine([s[0]-6*z,s[1]-5*z],s,'#4a3b2d',1.1*z);artCircle(s[0]+Math.sin(time*1.8)*1.2*z,s[1]+3*z,3*z,3*z,'#e0c14f');
  drum(K,.8,.28,.06,0,5,'#5f5f64','#8a8a90');
 },
 medic(t,p,z,time){const K=KIT(t),A=ART_PAL;
  flat(K,[[.03,.03],[.97,.03],[.97,.97],[.03,.97]],0,'#7e8e5a','rgba(0,0,0,.15)');
  slab(K,.1,.1,.56,.52,0,10,A.plaster,{door:['L',.5]});roofG(K,.08,.08,.58,.54,10,7,'#5f6d4a','#85966a','x');
  const sg=gridPoint(K.e,K.x+.34,K.y+.56,6);artRect(sg[0]-3*z,sg[1]-3*z,6*z,6*z,'#f0ece0');artRect(sg[0]-.8*z,sg[1]-2.6*z,1.6*z,5.2*z,'#b3382d');artRect(sg[0]-2.6*z,sg[1]-.8*z,5.2*z,1.6*z,'#b3382d');
  rod(K,.66,.14,0,16,'#5d452f',1.3);rod(K,.9,.14,0,16,'#5d452f',1.3);rod(K,.66,.14,16,16,'#5d452f',1.1,.9,.14);
  for(let i=0;i<4;i++){const q=gridPoint(K.e,K.x+.69+i*.06,K.y+.14,16),sw=Math.sin(time*1.5+i)*z;artLine(q,[q[0]+sw,q[1]+7*z],['#6f9a4a','#8aa65c','#a2b46a','#5f8a4e'][i],1.6*z);}
  slab(K,.62,.62,.9,.84,0,5,A.log,{noWin:true});for(const [u,c] of [[.67,'#6f9ad6'],[.75,'#c9a64e'],[.83,'#9a5a8a']])drum(K,u,.72,.03,5,9,c,tint(c,24));
  for(const [u,v] of [[.14,.78],[.28,.84]])drum(K,u,v,.05,0,3,'#4f7a36','#6f9a4a');
 },
 tower(t,p,z,time){const K=KIT(t),A=ART_PAL;
  flat(K,[[.1,.1],[.9,.1],[.9,.9],[.1,.9]],0,'#8d8a78','rgba(0,0,0,.2)');
  slab(K,.22,.22,.78,.78,0,34,A.stone,{noWin:true});
  for(const [u,v] of [[.22,.22],[.5,.22],[.72,.22],[.22,.5],[.22,.72],[.72,.5],[.72,.72],[.5,.72]])slab(K,u,v,u+.08,v+.08,34,40,A.stone,{noWin:true});
  slab(K,.3,.3,.7,.7,34,36,A.dark,{noWin:true});
  const f=gridPoint(K.e,K.x+.5,K.y+.5,44);artLine(f,[f[0],f[1]-14*z],'#4a3b2d',z);poly([[f[0],f[1]-14*z],[f[0]+9*z,f[1]-11*z+Math.sin(time*3)*z],[f[0],f[1]-8*z]],'#9d352f');
  for(const fr of [.45,.75]){const q=gridPoint(K.e,K.x+.5,K.y+.78,34*fr);artRect(q[0]-1.2*z,q[1]-3*z,2.4*z,6*z,'#25211d');}
  const d=gridPoint(K.e,K.x+.5,K.y+.78,0);artRect(d[0]-3*z,d[1]-8*z,6*z,8*z,'#3a2f25');
 },
 armory(t,p,z,time){const K=KIT(t),A=ART_PAL;
  flat(K,[[.04,.04],[.96,.04],[.96,.96],[.04,.96]],0,'#7e7864','rgba(0,0,0,.18)');
  slab(K,.08,.08,.56,.5,0,11,A.stone,{door:['L',.5]});roofG(K,.06,.06,.58,.52,11,7,'#4f545c','#6f7680','x');
  slab(K,.44,.1,.54,.22,11,24,A.stone,{noWin:true});steam(K,.49,.16,24,time,2,'210,200,190');
  const g=gridPoint(K.e,K.x+.32,K.y+.52,5),fl=.6+Math.sin(time*9)*.3;artCircle(g[0],g[1],4*z,2.4*z,`rgba(255,${150+fl*60|0},60,.85)`);
  rod(K,.62,.12,0,14,'#5d452f',1.3);rod(K,.9,.12,0,14,'#5d452f',1.3);rod(K,.62,.12,14,14,'#5d452f',1.2,.9,.12);
  for(let i=0;i<5;i++){const q=gridPoint(K.e,K.x+.66+i*.055,K.y+.12,14);artLine(q,[q[0]-1*z,q[1]+11*z],'#9aa0a8',1.4*z);artLine([q[0]-2.5*z,q[1]+7*z],[q[0]+2.5*z,q[1]+7*z],'#6b5236',1.2*z);}
  slab(K,.62,.64,.82,.8,0,5,A.dark,{noWin:true});slab(K,.66,.6,.78,.7,5,8,A.dark,{noWin:true});
  for(let i=0;i<3;i++)stoneChunk(K,.15+i*.1,.78+(i%2)*.08,0,3,'#7b7f86',i+t.x);
 },
 barracks(t,p,z,time){const K=KIT(t),A=ART_PAL;
  flat(K,[[.03,.03],[1.97,.03],[1.97,1.97],[.03,1.97]],0,'#8b8266','rgba(0,0,0,.2)');
  slab(K,.14,.14,1.86,.62,0,16,A.stone,{});roofG(K,.1,.1,1.9,.66,16,10,'#5a4a42','#7d6a5e','x');
  for(const [u0,u1] of [[.1,.5],[1.5,1.9]]){slab(K,u0+.04,.62,u1-.04,.9,0,22,A.stone,{noWin:true});roofP(K,u0+.04,.62,u1-.04,.9,22,12,'#4f545c');}
  const fl=gridPoint(K.e,K.x+.3,K.y+.9,38);artLine(fl,[fl[0],fl[1]-12*z],'#4a3b2d',z);poly([[fl[0],fl[1]-12*z],[fl[0]+8*z,fl[1]-9*z+Math.sin(time*3)*z],[fl[0],fl[1]-6*z]],'#9d352f');
  for(let i=0;i<=8;i++){const u=.1+i*.222;if(!(u>.8&&u<1.2))rod(K,u,1.94,0,6,'#6b5236',1.3);rod(K,.06,.92+i*.12,0,6,'#6b5236',1.3);rod(K,1.94,.92+i*.12,0,6,'#6b5236',1.3);}
  for(const [u,v] of [[.42,1.38],[.9,1.55],[1.4,1.34]]){rod(K,u,v,0,10,'#5d452f',1.5);drum(K,u,v,.07,10,15,'#c7a96c','#dcc088');const q=gridPoint(K.e,K.x+u,K.y+v,11);artLine([q[0]-3.5*z,q[1]],[q[0]+3.5*z,q[1]],'#5d452f',1.4*z);}
  for(const [u,v] of [[.62,1.62],[1.18,1.5]]){const a=time*.8+u*9,q=gridPoint(K.e,K.x+u+Math.sin(a)*.04,K.y+v,0);artRect(q[0]-1.5*z,q[1]-9*z,3*z,9*z,'#5a6068');artCircle(q[0],q[1]-11*z,1.9*z,1.9*z,'#d8b895');artLine([q[0]+1.5*z,q[1]-6*z],[q[0]+6*z,q[1]-12*z+Math.sin(a*4)*2*z],'#c8ccd2',1.2*z);}
  for(let i=0;i<4;i++)rod(K,1.46+i*.08,.96,0,9,'#7b7f86',1);
 },
 castle(t,p,z,time){monParts(t,time);},
 cathedral(t,p,z,time){monParts(t,time);},
 royalpalace(t,p,z,time){monParts(t,time);},
 market(t,p,z,time){const K=KIT(t),A=ART_PAL;
  const stalls=[[.1,.1,'#a59472'],[1.05,.1,'#8e624e'],[.1,1.05,'#898775'],[1.05,1.05,'#ad9c78']];
  flat(K,[[.04,.04],[1.96,.04],[1.96,1.96],[.04,1.96]],0,'#b3a07a','rgba(0,0,0,.2)');
  drum(K,1,1,.12,0,5,'#98907d','#a8a08c');drum(K,1,1,.07,5,6,'#587f8f','#6fa5b6');
  stalls.forEach(([u,v,c],i)=>{
   for(const [a,b] of [[.04,.04],[.76,.04],[.04,.76],[.76,.76]])rod(K,u+a+.06,v+b+.06,0,11,'#705638',1.4);
   slab(K,u+.08,v+.12,u+.76,v+.7,0,4,['#a1865f','#715a42','#5c4836'],{noWin:true});
   const goods=GOOD_COLORS[marketSlots(t)[i]||'food'],tt=gridPoint(K.e,K.x+u+.42,K.y+v+.42,5);for(let j=0;j<5;j++)artCircle(tt[0]+(-5+j*2.6)*z,tt[1]-(j%2)*z,1.9*z,1.4*z,tint(goods,(j%3)*12));
   roofG(K,u+.02,v+.04,u+.84,v+.78,11,4,tint(goods,-24),tint(goods,-4),'x');
  });
 },
 church(t,p,z,time){const K=KIT(t),A=ART_PAL,roof=['#6b5a4e','#8e7d6f'];
  flat(K,[[.03,.03],[1.97,.03],[1.97,1.97],[.03,1.97]],0,'#868a5f','rgba(0,0,0,.18)');
  flat(K,[[.06,1.7],[1.94,1.7],[1.94,1.94],[.06,1.94]],0,'#9a926f',null);
  for(const [u,v] of [[.18,.14],[.34,.2],[.5,.12],[.66,.2],[.2,.3]])graveCross(K,u,v,z);
  slab(K,.2,.34,1.32,.72,0,13,A.stone,{noWin:true});roofG(K,.18,.32,1.34,.74,13,7,roof[0],roof[1],'x');
  slab(K,.14,.72,1.34,1.2,0,22,A.stone,{noWin:true});roofG(K,.12,.7,1.36,1.22,22,12,roof[0],roof[1],'x');
  slab(K,1.34,.72,1.62,1.2,0,17,A.stone,{noWin:true});roofG(K,1.32,.7,1.64,1.22,17,9,roof[0],roof[1],'y');
  slab(K,1.34,.3,1.6,.72,0,38,A.stone,{noWin:true});roofP(K,1.34,.3,1.6,.72,38,17,'#515a64');crossAt(K,1.47,.51,55,z);
  drum(K,1.72,.96,.24,0,15,'#a69e8c','#c1b9a4');coneRoof(K,1.72,.96,.27,15,24,'#6b5a4e','#8e7d6f');
  slab(K,.2,1.2,1.34,1.54,0,13,A.stone,{noWin:true});roofG(K,.18,1.18,1.36,1.56,13,7,roof[0],roof[1],'x');
  const F=(s,f)=>gridPoint(K.e,K.x+.2+1.14*s,K.y+1.54,13*f);
  for(const s of [.14,.34,.54,.74,.92]){const c=((s*7)|0)%3;poly([F(s-.04,.3),F(s+.04,.3),F(s+.04,.62),F(s,.74),F(s-.04,.62)],`rgba(${[138,235,150][c]},${[180,190,190][c]},${[214,110,222][c]},.9)`,'rgba(30,24,20,.6)');}
  slab(K,1.34,1.2,1.68,1.62,0,32,A.stone,{noWin:true});roofP(K,1.34,1.2,1.68,1.62,32,15,'#515a64');crossAt(K,1.51,1.41,47,z);
  for(const f of [.35,.6]){const q=gridPoint(K.e,K.x+1.51,K.y+1.62,32*f);artRect(q[0]-1.5*z,q[1]-2.5*z,3*z,5*z,'#2d2723');}
  slab(K,.02,.78,.16,1.14,0,10,A.stone,{door:['L',.5],noWin:true});roofG(K,0,.76,.18,1.16,10,5,roof[0],roof[1],'y');
  slab(K,.5,1.6,.92,1.86,0,10,A.stone,{noWin:true});roofG(K,.48,1.58,.94,1.88,10,6,'#7d5545','#a1705d','x');
 },
};

