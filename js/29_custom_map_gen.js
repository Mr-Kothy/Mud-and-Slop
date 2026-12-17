function applyCustomGen(){
 const g=customGen,all=state.grid.flat(),seed=state.seed>>>0,ph=(seed%628)/100;
 const hr=t=>(((t.x*73856093)^(t.y*19349663)^seed)>>>0)%100;
 for(let n=0;n<g.river;n++){const add=all.filter(t=>t.terrain!=='water'&&!t.building&&neighbors(t.x,t.y).some(q=>q.terrain==='water'));for(const t of add){t.terrain='water';t.elevation=0;}}
 const dist=new Map(),q=all.filter(t=>t.terrain==='water');q.forEach(t=>dist.set(t,0));
 for(let i=0;i<q.length;i++){const t=q[i],d=dist.get(t);if(d>=7)continue;for(const n of neighbors(t.x,t.y))if(!dist.has(n)){dist.set(n,d+1);q.push(n);}}
 const k=Math.round(g.fertile/100*6);
 for(const t of all){if(t.terrain==='water'||t.terrain==='rock'||t.elevation>0||t.building)continue;const d=dist.has(t)?dist.get(t):99;if(d<=k)t.terrain=d===1?'bank':'fertile';else if(t.terrain==='fertile'||t.terrain==='bank')t.terrain='grass';}
 for(const t of all){if(t.elevation!==0||t.building||!['grass','heath','scree','forest'].includes(t.terrain))continue;const noise=(Math.sin(t.x*.27+ph)*Math.cos(t.y*.25-ph)+1)/2,score=.6*noise+.4*hr(t)/100;if(score<g.forest/100*.8)t.terrain='forest';else if(t.terrain==='forest')t.terrain='grass';}
 for(const t of all){if(t.terrain==='water'||t.elevation<2||t.building)continue;if(hr(t)<g.rock*.4)t.terrain='rock';else if(t.terrain==='rock')t.terrain='scree';}
}

function showCustomGen(){
 const groups=[['base','Typ krajiny',mapModes.map(m=>m[0]),null],['size','Velikost',['Malá','Střední','Velká'],[75,100,115]],['river','Řeka',['Potok','Říčka','Řeka'],[0,1,2]],['forest','Lesy',['Řídké','Střední','Husté'],[20,50,80]],['rock','Skály',['Málo','Středně','Hodně'],[15,50,85]],['fertile','Úrodná půda',['Úzká','Střední','Široká'],[15,50,90]]];
 const sel={base:0,size:1,river:0,forest:1,rock:1,fertile:1};
 const html=groups.map(([k,l,names])=>`<div class='cg-group'><div class='cg-label'>${l}</div><div class='cg-opts' data-k='${k}'>${names.map((n,i)=>`<button type='button' data-i='${i}' class='${sel[k]===i?'active':''}'>${n}</button>`).join('')}</div></div>`).join('');
 const c=frontButtons(`<h1>Generátor map</h1><div class='front-stack'>${html}<button id='cg-go'>Vygenerovat a hrát</button><button id='front-back'>Zpět</button></div>`);
 for(const row of c.querySelectorAll('.cg-opts'))for(const b of row.querySelectorAll('button'))b.onclick=()=>{sel[row.dataset.k]=Number(b.dataset.i);row.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));};
 c.querySelector('#front-back').onclick=showFreeMaps;
 c.querySelector('#cg-go').onclick=()=>{const val=k=>groups.find(g=>g[0]===k)[3][sel[k]];customGen={size:val('size'),river:val('river'),forest:val('forest'),rock:val('rock'),fertile:val('fertile')};try{startMission(null,sel.base);}finally{customGen=null;}};
}
