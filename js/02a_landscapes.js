// Nové krajiny (Úrodná pláň, Jezerní kraj, Horský průsmyk, Mokřady): tvar terénu a pojistka kamene pro kapitoly.
function newTerrain(i){
 const all=state.grid.flat(),seed=state.seed>>>0,ph=(seed%628)/100,W=mapW-1,H=mapH-1;
 const hr=t=>(((t.x*73856093)^(t.y*19349663)^seed)>>>0)%100;
 const nz=(t,a,b,p)=>(Math.sin(t.x*a+ph+(p||0))*Math.cos(t.y*b-ph)+1)/2;
 const put=(t,terrain,el)=>{t.terrain=terrain;t.elevation=el;t.slope=null;};
 for(const t of all){
  const u=t.x/W,v=t.y/H;
  if(i===12){
   const c=.68+.12*Math.sin(v*4+ph);put(t,'grass',0);
   if(Math.abs(u-c)<.016)t.terrain='water';
   else if(nz(t,.3,.27)>.86&&hr(t)<60)t.terrain='forest';
   else if(nz(t,.22,.2,1)>.42)t.terrain='fertile';
  }else if(i===13){
   const rx=.22+.035*Math.sin(v*13+ph),lake=((u-.55)/rx)**2+((v-.5)/.2)**2<1;
   put(t,'grass',0);
   if(lake)t.terrain='water';
   else{const n=nz(t,.31,.26);if(n>.7&&hr(t)<70)t.elevation=1;else if(n<.38&&hr(t)<65)t.terrain='forest';}
  }else if(i===14){
   const cx=.5+.08*Math.sin(v*5+ph*.2),gap=Math.abs(u-cx),el=gap<.07?0:gap<.14?1:gap<.22?2:3;
   put(t,'grass',el);
   if(gap<.022){t.terrain='water';t.elevation=0;}
   else if(el===0)t.terrain='fertile';
   else if(el>=2&&hr(t)<38)t.terrain='rock';
   else if(el===1&&hr(t)<14)t.terrain='scree';
   else if(el<=1&&nz(t,.33,.29)>.5&&hr(t)<55)t.terrain='forest';
  }else if(i===15){
   const cs=[.2+.07*Math.sin(v*5+ph),.55+.06*Math.sin(v*4+1+ph),.82+.05*Math.sin(v*6+2+ph)],g=Math.min(...cs.map(c=>Math.abs(u-c)));
   put(t,'grass',0);
   if(g<.016)t.terrain='water';
   else if(g<.06&&hr(t)<75)t.terrain='marsh';
   else if(g<.13)t.terrain='fertile';
   else if(nz(t,.29,.25)>.74&&hr(t)<65)t.terrain='forest';
  }
 }
 if(i===12||i===13){
  const dist=new Map(),q=all.filter(t=>t.terrain==='water');q.forEach(t=>dist.set(t,0));
  for(let k=0;k<q.length;k++){const t=q[k],d=dist.get(t);if(d>=6)continue;for(const n of neighbors(t.x,t.y))if(!dist.has(n)){dist.set(n,d+1);q.push(n);}}
  for(const t of all){if(t.terrain==='water')continue;const d=dist.get(t);if(d===undefined||t.elevation!==0)continue;if(d===1)t.terrain='bank';else if(d<=(i===13?3:5)&&t.terrain!=='forest')t.terrain='fertile';}
 }
}

// Nové nížinné šablony nemají skály; kapitola potřebuje místní kámen.
function keepLocalStone(){
const all=state.grid.flat(),x=Math.round(mapW*.76),y=Math.round(mapH*.76);
 const anchor=all.filter(t=>t.terrain!=='water'&&t.elevation===0&&neighbors(t.x,t.y).filter(n=>n.terrain!=='water'&&n.elevation===0).length>=3)
  .sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
 if(anchor){anchor.terrain='rock';const adjacent=neighbors(anchor.x,anchor.y).filter(t=>t.terrain!=='water'&&t.elevation===0);adjacent[0].terrain='rock';adjacent[1].terrain='grass';}
}
