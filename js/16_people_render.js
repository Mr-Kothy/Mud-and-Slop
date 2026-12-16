function personSprite(x,y,z,coat,walk,face,tool=false){
 const k=Math.max(.56,z),sh=Math.round(walk*1.3);
 function rect(a,b,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x+a*k),Math.round(y+b*k),Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)));}
 rect(-4,-1,8,2,'rgba(18,16,12,.34)');
 rect(-2,-6,2,5+sh,'#473c32');rect(1,-6,2,5-sh,'#5e4d3d');rect(-3,-1+sh,3,1,'#342b24');rect(1,-1-sh,3,1,'#342b24');
 rect(-3,-12,6,7,coat);rect(-2,-13,4,2,coat);rect(-4,-11,2,4-sh,shadeColor(coat,-22));rect(3,-11,2,4+sh,shadeColor(coat,14));rect(-3,-7,6,1,'#4e4033');
 rect(-2,-17,4,4,'#b79877');rect(face>0?1:-2,-16,1,2,'#d7b797');rect(-2,-18,4,2,'#5c4a3b');
 if(tool){rect(face*5-1,-9,1,8,'#5e4932');rect(face*5,-3,3,2,'#a7a192');}
}
const CART_TYPES=['wool','cloth','dye','dyed','cheese','fodder','settlers','timber','stone','cart_grain','grain_mill','grain_brew','hops_brew','saltfish','ham','buyer','flour','bread','clay','flax','pottery','linen','game','meat','hops','beer','honey','wax','candle','plank','ore','furniture','tools','fruit','fish','jewel','weapon'];
const CARGO={wool:'#e9e4d2',cloth:'#c9bfa0',dye:'#a8465a',dyed:'#7b4fa0',cheese:'#e8cf72',fodder:'#c7b05a',timber:'#ac8a56',stone:'#9b988e',settlers:'#c2af8d',cart_grain:'#d8bd57',flour:'#e6dcc3',bread:'#d6a35c',clay:'#a8654a',flax:'#b9c28a',pottery:'#c27a52',linen:'#d9d2b6',game:'#7b5a3c',fish:'#8fb0bb',jewel:'#e0c14f',weapon:'#8a8f96',candle:'#f1e4a8',meat:'#a8554d',hops:'#7d9a4e',beer:'#8a5a2c',honey:'#d9a53b',wax:'#e4d38a',plank:'#c9a674',ore:'#85878f',furniture:'#8a5a38',tools:'#7b7f86',fruit:'#c0493a',buyer:'#ac8a56'};

const KITS={candle:{coat:'#d8c88e',hat:'veil:#c8b56c',item:'whip'},chandler:{coat:'#cdbb82',hat:'cap:#6a4f2a',apron:'#8a6b3a',item:'jar'},field:{coat:'#8a7248',hat:'straw:#d4bb70',item:'hoe'},castle:{coat:'#5a6068',hat:'cap:#c8ccd2',item:'staff'},cathedral:{coat:'#4d3d58',hat:'cap:#1f1a24',item:'book:#7d3f35'},royalpalace:{coat:'#7a2e35',hat:'cap:#d6aa4c',item:'scroll'},barracks:{coat:'#5a6068',hat:'cap:#c8ccd2',item:'staff'},soldier:{coat:'#5a6068',hat:'cap:#c8ccd2',item:'staff'},armory:{coat:'#5d5d63',hat:'cap:#2d2823',apron:'#3d342c',item:'hammer'},tower:{coat:'#5a6068',hat:'cap:#c8ccd2',item:'staff'},weapon:{coat:'#5d5d63',hat:'cap:#2d2823',item:'hammer'},medic:{coat:'#d6d1bd',hat:'greencap:#4f8b5d',apron:'#e8e2cf',item:'herbs'},laborer:{coat:'#8a7a58',hat:'cap:#6b5a3e',apron:'#5a4a36',item:'pick'},workcamp:{coat:'#8a7a58',hat:'cap:#6b5a3e',apron:'#5a4a36',item:'pick'},builder:{coat:'#8f7a52',hat:'cap:#6a4a2d',apron:'#6d553a',item:'hammer'},guild:{coat:'#8f7a52',hat:'cap:#6a4a2d',apron:'#6d553a',item:'hammer'},sheepfold:{coat:'#8f8467',hat:'straw:#c3a65a',item:'staff'},dairy:{coat:'#d6cfbd',hat:'coif:#ece6d4',apron:'#e8e2cf',item:'bucket'},dyer:{coat:'#6a4e7c',hat:'cap:#3b2a47',apron:'#8b3f56',item:'paddle'},stall:{coat:'#8f6e52',hat:'coif:#e6dfcc',apron:'#e1d9c4',item:'basket:#a37c45'},wool:{coat:'#c3b99a',hat:'straw:#c3a65a',item:'whip'},cloth:{coat:'#a39674',hat:'coif:#e0d8c0',item:'whip'},dye:{coat:'#8f3f52',hat:'cap:#3b2a47',item:'whip'},dyed:{coat:'#6a4e7c',hat:'cap:#3b2a47',item:'whip'},cheese:{coat:'#d6cfbd',hat:'coif:#ece6d4',item:'whip'},fodder:{coat:'#8b8350',hat:'straw:#c9aa5c',item:'whip'},
 faith:{coat:'#5a4f43',hat:'cowl:#4a4036',item:'crossstaff'},
 watch:{coat:'#8d5a4e',hat:'helmet:#9aa0a4',item:'spear'},
 food:{coat:'#8c745e',hat:'coif:#e8e2d0',apron:'#e1d9c4',item:'basket:#a37c45'},
 water:{coat:'#6a8180',hat:'cap:#4c5b5a',item:'bucket'},
 reeve:{coat:'#9d6860',hat:'redcap:#8e2f2d',item:'staff'},
 taxman:{coat:'#756846',hat:'cap:#2d2823',item:'scroll'},
 healer:{coat:'#d6d1bd',hat:'greencap:#4f8b5d',item:'herbs'},
 teacher:{coat:'#67587a',hat:'cap:#2f2a38',item:'book:#7d3f35'},
 drink:{coat:'#a77b46',hat:'none',apron:'#ece4cc',item:'mug'},
 bather:{coat:'#d9d2bd',hat:'cap:#c8c1aa',item:'towel'},
 scribe:{coat:'#4b4036',hat:'cowl:#3d342c',item:'book:#2f4b6b'},
 carter:{coat:'#82704f',hat:'cap:#4d4033',item:'whip'},
 settlers:{coat:'#a38e66',hat:'cap:#6a5a42',item:'bundle'},
 cart_grain:{coat:'#8a8350',hat:'straw:#c9aa5c',item:'whip'},flour:{coat:'#d8d0bd',hat:'cap:#e7e0cd',item:'whip'},bread:{coat:'#aa8157',hat:'tall:#f0ebde',item:'whip'},
 timber:{coat:'#7b6040',hat:'cap:#51402f',item:'whip'},stone:{coat:'#70706a',hat:'cap:#5a5a54',item:'whip'},clay:{coat:'#8a5b44',hat:'cap:#5d3f31',item:'whip'},
 flax:{coat:'#8d9468',hat:'straw:#b9a965',item:'whip'},pottery:{coat:'#a1664a',hat:'cap:#5f4133',item:'whip'},linen:{coat:'#c9c1a5',hat:'coif:#e8e2d0',item:'whip'},
 game:{coat:'#5f6d44',hat:'feather:#44543a',item:'bow'},fish:{coat:'#5d7a8a',hat:'straw:#c9b06a',item:'basket:#6f93a0'},fisher:{coat:'#5d7a8a',hat:'straw:#c9b06a',item:'basket:#6f93a0'},pigpen:{coat:'#8a6f55',hat:'cap:#6f553d',apron:'#d8c9a5',item:'bucket'},fowler:{coat:'#6b7048',hat:'feather:#8a5a3a',item:'staff'},meat:{coat:'#7d4a43',hat:'cap:#e4dccb',item:'whip'},buyer:{coat:'#7e6850',hat:'cap:#8a3f35',item:'basket:#7c5e3c'},
 hops:{coat:'#6d8a45',hat:'straw:#b8a463',item:'whip'},beer:{coat:'#8a5a2c',hat:'cap:#2f2a24',item:'whip'},honey:{coat:'#b4872c',hat:'veil:#c8b56c',item:'whip'},wax:{coat:'#c9b56a',hat:'veil:#c8b56c',item:'whip'},
 plank:{coat:'#8a6b41',hat:'cap:#58442f',item:'whip'},ore:{coat:'#5e6066',hat:'helmet:#7a7e84',item:'whip'},furniture:{coat:'#7a5532',hat:'cap:#45331f',item:'whip'},tools:{coat:'#575b61',hat:'cap:#2d2f33',item:'whip'},fruit:{coat:'#a65546',hat:'straw:#c8b266',item:'whip'},
 resident:{coat:'#827c59',hat:'cap:#5a4a38',item:'none'},
 farm:{coat:'#8b8350',hat:'straw:#c9aa5c',item:'scythe'},field:{coat:'#777a54',hat:'straw:#bfa159',item:'hoe'},wood:{coat:'#7a5d3f',hat:'cap:#4f3d2c',item:'axe'},quarry:{coat:'#6e6e68',hat:'cap:#8a8a80',item:'pick'},
 yard:{coat:'#7e6b4a',hat:'cap:#5b4a35',item:'plankpile'},granary:{coat:'#8d7b55',hat:'coif:#d9d0b8',item:'sack:#cdb98a'},market:{coat:'#8f6e52',hat:'coif:#e6dfcc',apron:'#e1d9c4',item:'basket:#a37c45'},
 mill:{coat:'#d6cfbd',hat:'cap:#eee9dc',item:'sack:#e7e0cd'},bakery:{coat:'#e1dac8',hat:'tall:#f2eee1',apron:'#f0ebde',item:'loaf'},claypit:{coat:'#845c47',hat:'cap:#5a4033',item:'shovel'},
 potter:{coat:'#9a6b4c',hat:'cap:#5f4333',apron:'#d8c8a8',item:'jar'},weaver:{coat:'#a39674',hat:'coif:#e0d8c0',item:'spool'},hunt:{coat:'#5f6d44',hat:'feather:#44543a',item:'bow'},
 smoke:{coat:'#7d4a43',hat:'cap:#e4dccb',apron:'#e6dfd0',item:'sausage'},brewery:{coat:'#8a6038',hat:'cap:#4a3a2b',apron:'#d8c9a5',item:'barrel'},tavern:{coat:'#a77b46',hat:'none',apron:'#ece4cc',item:'mug'},
 apiary:{coat:'#c9bd8a',hat:'veil:#c8b56c',item:'smoker'},taxoffice:{coat:'#756846',hat:'cap:#2d2823',item:'scroll'},court:{coat:'#9d6860',hat:'redcap:#8e2f2d',item:'staff'},
 infirmary:{coat:'#d6d1bd',hat:'greencap:#4f8b5d',item:'herbs'},school:{coat:'#67587a',hat:'cap:#2f2a38',item:'book:#7d3f35'},church:{coat:'#5a4f43',hat:'cowl:#4a4036',item:'crossstaff'},chapel:{coat:'#5a4f43',hat:'cowl:#4a4036',item:'crossstaff'},
 carpenter:{coat:'#8a6b41',hat:'cap:#58442f',apron:'#6d553a',item:'saw'},smithy:{coat:'#575b61',hat:'none',apron:'#3d342c',item:'hammer'},orchard:{coat:'#a65546',hat:'straw:#c8b266',item:'basket:#a8503f'},
 bathhouse:{coat:'#d9d2bd',hat:'cap:#c8c1aa',item:'towel'},scriptorium:{coat:'#4b4036',hat:'cowl:#3d342c',item:'book:#2f4b6b'},wharf:{coat:'#6e7f86',hat:'cap:#394a52',item:'rope'},well:{coat:'#6a8180',hat:'cap:#4c5b5a',item:'bucket'},
 watchhouse:{coat:'#8d5a4e',hat:'helmet:#9aa0a4',item:'spear'},palace:{coat:'#7a2e35',hat:'cap:#d6aa4c',item:'scroll'},manor:{coat:'#5b4170',hat:'cap:#d6aa4c',item:'staff'},manorK:{coat:'#4d5560',hat:'cap:#c8ccd2',item:'staff'},manorM:{coat:'#7a4a2d',hat:'cap:#d6aa4c',item:'scroll'},goldsmith:{coat:'#6b5a2f',hat:'cap:#2e2a24',apron:'#4a3b20',item:'hammer'},jewel:{coat:'#6b5a2f',hat:'cap:#2e2a24',item:'basket:#e0c14f'},house:{coat:'#847057',hat:'cap:#5a4a38',item:'tool'}
};
function drawPerson(x,y,z,walk,face,kit,swing=0){
 kit=kit||KITS.resident;personSprite(x,y,z,kit.coat,walk,face,false);
 const k=Math.max(.56,z),fx=face>0?1:-1,R=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x+a*k),Math.round(y+b*k),Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)));};
 const L=(a,b,c,d,col,wd=1)=>{ctx.strokeStyle=col;ctx.lineWidth=Math.max(1,wd*k);ctx.beginPath();ctx.moveTo(x+a*k,y+b*k);ctx.lineTo(x+c*k,y+d*k);ctx.stroke();};
 const [hat,hc]=(kit.hat||'none').split(':'),[item,ic]=(kit.item||'none').split(':');
 if(kit.apron)R(-3,-9,6,5,kit.apron);
 switch(hat){
  case 'cap':R(-2.6,-19.5,5.2,2.4,hc);R(face>0?1:-4,-18,3,1,shadeColor(hc,-16));break;
  case 'straw':R(-5.5,-18,11,1.6,hc);R(-2.4,-21,4.8,3,shadeColor(hc,10));break;
  case 'cowl':R(-3.2,-19.5,6.4,5,hc);R(-3.6,-15,7.2,2,hc);break;
  case 'helmet':R(-3,-20,6,3.4,hc);R(face>0?1.5:-2.5,-17,1,2,hc);R(-.5,-22,1,2,'#8e2f2d');break;
  case 'coif':R(-2.8,-19.5,5.6,3,hc);R(-3.2,-17,1.6,3,hc);R(1.6,-17,1.6,3,hc);break;
  case 'tall':R(-2.4,-23,4.8,5,hc);R(-3,-19,6,1.5,hc);break;
  case 'redcap':R(-2.8,-19.8,5.6,2.8,hc);R(-.5,-22,2,2,hc);break;
  case 'greencap':R(-2.8,-19.6,5.6,2.6,hc);R(-.6,-20,1.2,1.6,'#f0f0e8');break;
  case 'feather':R(-2.8,-19.6,5.6,2.6,hc);L(face*2,-20,face*5,-24,'#c9b86a',1);break;
  case 'veil':R(-5.5,-18,11,1.6,hc);R(-2.4,-21,4.8,3,shadeColor(hc,10));ctx.globalAlpha=.55;R(-3.3,-16.5,6.6,5.5,'#d8d8cc');ctx.globalAlpha=1;break;
  default:break;
 }
 const hx=fx*5,s=Math.sin(swing)*1.6;
 switch(item){
  case 'basket':R(hx-2.5,-9,5,4,ic||'#a37c45');R(hx-2,-10,4,1,'#c05040');break;
  case 'bucket':R(hx-2,-8,4,4,'#8a7a5a');L(hx-2,-8,hx+2,-8,'#d8d1b6');R(hx-1.5,-7,3,1,'#6fa5b6');break;
  case 'sack':R(hx-2.5,-10,5,6,ic||'#cdb98a');R(hx-1,-11,2,1.4,'#8a7a5a');break;
  case 'axe':L(hx,-10+s,hx,-2,'#5e4932',1.2);R(hx-.5,-11+s,3.5,2.5,'#aeb0aa');break;
  case 'pick':L(hx,-11+s,hx,-1,'#5e4932',1.2);L(hx-3,-11+s,hx+3,-10+s,'#9a9d9b',1.5);break;
  case 'scythe':L(hx,-14,hx,-1,'#5e4932',1.1);L(hx,-14,hx+fx*6,-12+s,'#c0c3c1',1.3);break;
  case 'hoe':L(hx,-12+s,hx,-1,'#5e4932',1.1);R(hx-2,-12+s,4,1.5,'#9a9d9b');break;
  case 'shovel':L(hx,-12,hx,-1,'#5e4932',1.1);R(hx-1.5,-13+s,3,3,'#9a9d9b');break;
  case 'spear':L(hx,-17,hx,0,'#6a5236',1);R(hx-1,-19,2,3,'#c3c7c6');break;
  case 'staff':L(hx,-15,hx,0,'#6a5236',1);R(hx-1,-16,2,2,'#c9ad63');break;
  case 'crossstaff':L(hx,-16,hx,0,'#6a5236',1);L(hx-2,-14,hx+2,-14,'#c9ad63',1.2);L(hx,-17,hx,-11,'#c9ad63',1.2);break;
  case 'scroll':R(hx-2.5,-9,5,2,'#e5d9b6');R(hx-2.5,-10,5,1,'#b89a58');break;
  case 'book':R(hx-2.5,-10,5,4,ic||'#7d3f35');R(hx-2,-9,4,1,'#e6dcc0');break;
  case 'herbs':R(hx-1,-10,2,5,'#4d7c3e');R(hx-2.5,-11,2,2,'#7ba859');R(hx+.5,-12,2,2,'#c9d36a');break;
  case 'mug':R(hx-2,-9,3,3,'#b9956b');R(hx-2,-10,3,1.4,'#f1e6c8');R(hx+1,-8,1.5,1.5,'#8a6d48');break;
  case 'towel':R(hx-2.5,-10,5,4,'#f1eee0');R(hx-2.5,-8,5,1,'#8ab0c8');break;
  case 'jar':R(hx-2,-9,4,4,'#b9714e');R(hx-1.4,-10,2.8,1.2,'#8e5237');break;
  case 'spool':L(hx,-11,hx,-5,'#5e4932',1);R(hx-2,-11,4,1.4,'#d9ccb0');R(hx-2,-6,4,1.4,'#d9ccb0');R(hx-1.5,-9,3,2,'#a95a6d');break;
  case 'loaf':R(hx-3,-9,6,2.5,'#d9a65a');R(hx-2,-10.5,4,1.8,'#e6b66a');break;
  case 'sausage':for(let i=0;i<3;i++)R(hx-2+i*1.7,-9+(i%2),1.6,4,'#a9453b');L(hx-2.5,-9,hx+3,-9,'#6a5236',1);break;
  case 'barrel':R(hx-3,-11,6,6,'#8a5c33');R(hx-3,-10,6,1,'#40372c');R(hx-3,-7,6,1,'#40372c');break;
  case 'smoker':R(hx-2,-9,4,4,'#6f6a60');R(hx-.5,-11,1,2,'#9c978a');ctx.globalAlpha=.5;R(hx-1.6,-14+s*.4,3,2,'#d8d6cc');ctx.globalAlpha=1;break;
  case 'saw':R(hx-4,-10+s*.6,8,2,'#aeb0aa');for(let i=0;i<4;i++)R(hx-3.5+i*2,-8+s*.6,1,1,'#aeb0aa');R(hx-4.8,-11+s*.6,1.6,3,'#6a5236');break;
  case 'hammer':L(hx,-11+s,hx,-3,'#5e4932',1.3);R(hx-2.2,-12+s,4.4,2.6,'#6a6d73');break;
  case 'rope':ctx.strokeStyle='#b99d63';ctx.lineWidth=Math.max(1,k);ctx.beginPath();ctx.arc(x+hx*k,y-7*k,2.6*k,0,Math.PI*2);ctx.stroke();break;
  case 'bow':ctx.strokeStyle='#6a5236';ctx.lineWidth=Math.max(1,k*1.1);ctx.beginPath();ctx.arc(x+hx*k-fx*2*k,y-9*k,5*k,-1.2,1.2);ctx.stroke();break;
  case 'plankpile':R(hx-4,-8,8,1.6,'#c9a674');R(hx-4,-6.4,8,1.6,'#b08e5d');R(hx-3,-9.6,7,1.6,'#d3b27c');break;
  case 'bundle':R(hx-3,-11,6,6,'#8a7556');L(hx-3,-11,hx+3,-5,'#5a4a37',1);break;
  case 'whip':L(hx,-10,hx+fx*5,-5+s,'#5a4a37',1);break;
  case 'paddle':L(hx,-13,hx,-2,'#6a5236',1.2);R(hx-2,-5,4,4,'#8b3f56');break;
  case 'tool':R(hx-.5,-10,1,8,'#5e4932');R(hx-1.5,-11,3,1.5,'#a7a192');break;
  default:break;
 }
}

function drawWalkers(group=state.walkers) {
  const z = cam.zoom;
  for (const w of group) {
    const f=walkerProgress(w),gx=w.x+(w.tx-w.x)*f,gy=w.y+(w.ty-w.y)*f;
    const p = gridToScreen(gx, gy);p.y-=roadHeightAt(gx,gy)*cam.zoom;
    const cy = p.y + (TILE_H * z) / 2;

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(p.x, cy + 2 * z, 4.5 * z, 2.5 * z, 0, 0, Math.PI * 2);
    ctx.fill();

    const cart=CART_TYPES.includes(w.type);
    const x=Math.round(p.x),y=Math.round(cy),k=Math.max(.65,z),flip=(w.tx-w.x)-(w.ty-w.y)<0?-1:1;
    const gait=Math.sin(performance.now()/90+w.x*1.7+w.y)*2;
    function px(dx,dy,ww,hh,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x+dx*k),Math.round(y+dy*k),Math.max(1,Math.round(ww*k)),Math.max(1,Math.round(hh*k)));}
    if(cart){
      const shift=flip*7;px(shift-3,-7,7,5,'#78614a');px(shift+flip*3-1,-10,3,5,'#8e7758');
      px(shift-2,-3,1,3+gait*.5,'#4c3b2b');px(shift+2,-3,1,3-gait*.5,'#4c3b2b');
      drawIsoBox(x-flip*4*k,y-7*k,14*k,7*k,4*k,'#99764c','#806144','#584431');
      if(w.type!=='settlers'&&w.type!=='buyer'&&w.payload>0)resourceModel(({cart_grain:'grain',grain_mill:'grain',grain_brew:'grain',hops_brew:'hops'})[w.type]||w.type,x-flip*4*k,y-9*k,.83*k);
      for(const d of [-7,1]){px(d-flip*3,-1,4,4,'#352b22');px(d+1-flip*3,0,2,2,'#ac8d61');}
      if(w.type!=='settlers')drawPerson(x+flip*(w.type==='buyer'?-12:11)*k,y+1*k,z*.78,gait/3,flip,KITS[w.type]||KITS.carter,0);
      continue;
    }
    drawPerson(x,y,z*1.03,gait/2,flip,KITS[w.type]||KITS.resident,performance.now()/260+w.x);

  }
}

