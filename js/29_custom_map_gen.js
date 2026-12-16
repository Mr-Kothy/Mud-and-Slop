let customGen=null;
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
{const o=landscapeIdentity;landscapeIdentity=function(i){o(i);if(customGen)applyCustomGen();};}
{const o=remapCampaign;remapCampaign=function(tp){if(!customGen)return o(tp);const s=scenarioShapes[tp],w=s[0],h=s[1];s[0]=Math.max(24,Math.round(w*customGen.size/100));s[1]=Math.max(24,Math.round(h*customGen.size/100));try{return o(tp);}finally{s[0]=w;s[1]=h;}};}
function showCustomGen(){
 const sl=(id,label,min,max,step,val,unit)=>`<div style="margin:8px 0;text-align:left"><label for="cg-${id}">${label}: <b id="cg-v-${id}">${val}${unit}</b></label><input type="range" id="cg-${id}" min="${min}" max="${max}" step="${step}" value="${val}" style="width:100%"></div>`;
 const c=frontButtons(`<h1>Vlastní mapa</h1><div class="front-stack"><div style="text-align:left"><label for="cg-base">Typ krajiny</label><select id="cg-base" style="width:100%">${mapModes.map(([n],i)=>`<option value="${i}">${n}</option>`).join('')}</select></div>${sl('size','Velikost mapy',70,140,5,100,' %')}${sl('river','Rozšíření řeky',0,2,1,0,'')}${sl('forest','Hustota lesa',0,100,5,50,' %')}${sl('rock','Množství skal',0,100,5,50,' %')}${sl('fertile','Šířka úrodné půdy',0,100,5,50,' %')}<button id="cg-go">Vygenerovat a hrát</button><button id="front-back">Zpět</button></div>`);
 const units={size:' %',river:'',forest:' %',rock:' %',fertile:' %'};
 for(const id of Object.keys(units)){const el=c.querySelector('#cg-'+id);el.oninput=()=>{c.querySelector('#cg-v-'+id).textContent=el.value+units[id];};}
 c.querySelector('#front-back').onclick=showFreeMaps;
 c.querySelector('#cg-go').onclick=()=>{const v=id=>Number(c.querySelector('#cg-'+id).value);customGen={size:v('size'),river:v('river'),forest:v('forest'),rock:v('rock'),fertile:v('fertile')};try{startMission(null,v('base'));}finally{customGen=null;}};
}
function showFreeMaps(){const c=frontButtons(`<h1>Volná hra</h1><div class="front-stack">${mapModes.map(([n,d],i)=>`<button data-free="${i}">${n}<br><small>${d}</small></button>`).join('')}<button id="custom-play">Vlastní mapa</button><button id="front-back">Zpět</button></div>`);for(const b of c.querySelectorAll('[data-free]'))b.onclick=()=>startMission(null,Number(b.dataset.free));c.querySelector('#custom-play').onclick=showCustomGen;c.querySelector('#front-back').onclick=showFront;}
document.head.appendChild(Object.assign(document.createElement('script'),{src:'js/30_touch_ui.js'}));
