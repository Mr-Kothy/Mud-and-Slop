// Obyvatelé na ulicích mají povolání podle toho, jaké stavby ve městě stojí.
(function(){
const JOBS=[['farm','Rolník'],['wood','Dřevorubec'],['quarry','Kameník'],['potter','Hrnčíř'],['weaver','Tkadlec'],['smithy','Kovář'],['carpenter','Truhlář'],['bakery','Pekař'],['brewery','Sládek'],['fisher','Rybář'],['hunt','Lovec'],['dyer','Barvíř'],['apiary','Včelař'],['scriptorium','Písař'],['school','Učitel'],['stall','Prodavač'],['mill','Mlynář'],['sheepfold','Pastýř'],['dairy','Dojička'],['orchard','Sadař'],['goldsmith','Zlatník'],['tavern','Hospodský'],['bathhouse','Lazebník'],['claypit','Dělník v jámě'],['wharf','Přístavní dělník'],['yard','Skladník'],['granary','Správce sýpky']];
let jobT=0,spawnT=0,present=new Set(),homesCache=[];
function pickJob(){const pool=JOBS.filter(([b])=>present.has(b)),list=pool.length?pool:[['field','Rolník'],['stall','Prodavač'],['wood','Dřevorubec']];return list[Math.floor(Math.random()*list.length)];}
stepHooks.push({after(dt){
 jobT-=dt;if(jobT<=0){jobT=3;present=new Set();homesCache=[];for(const t of state.grid.flat()){if(!t.building||t.owner||t.construction<100||t.burning)continue;present.add(t.building);if(t.building==='house'&&t.pop>=2&&hasRoadAccess(t.x,t.y))homesCache.push(t);}}
 spawnT-=dt;if(spawnT<=0){spawnT=.55;let n=0;for(const w of state.walkers)if(w.type==='resident')n++;if(homesCache.length&&n<Math.min(120,Math.ceil(homesCache.length*3.2))){const t=homesCache[Math.floor(Math.random()*homesCache.length)];if(t.building==='house'&&!t.burning)spawnRandomWalker(t,'resident','#a59876',24);}}
 for(const w of state.walkers)if(w.type==='resident'&&!w.job){const j=pickJob();w.job=j[0];w.jobName=j[1];}
}});
})();
