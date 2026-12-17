// Isometric conversion
function gridToScreen(gx, gy) {
  const sx = (gx - gy) * (TILE_W / 2) * cam.zoom + cam.x;
  const sy = ((gx + gy) * (TILE_H / 2) - heightAt(gx+.5,gy+.5)) * cam.zoom + cam.y;
  return { x: sx, y: sy };
}

const RISE=16;
function heightAt(x,y){
  const t=getTile(Math.floor(x),Math.floor(y));if(!t)return 0;
  const u=x-t.x,v=y-t.y,[dx,dy]=t.slope||[0,0];
  return RISE*(t.elevation+(dx===1?u:dx===-1?1-u:dy===1?v:dy===-1?1-v:0));
}
function corners(t){
  const [dx,dy]=t.slope||[0,0];
  return [[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>{
    const x=t.x+u,y=t.y+v, h=RISE*(t.elevation+(dx===1?u:dx===-1?1-u:dy===1?v:dy===-1?1-v:0));
    return [cam.x+(x-y)*32*cam.zoom,cam.y+((x+y)*16-h)*cam.zoom];
  });
}
function screenToGrid(sx,sy){
  const u=(sx-cam.x)/cam.zoom/32,v=(sy-cam.y)/cam.zoom/16;
  let hit=null;
  for(let off=-2;off<=5;off++)for(let j=-1;j<=2;j++){
    const t=getTile(Math.floor((u+v)/2)+off,Math.floor((v-u)/2)+off+j);if(!t)continue;
    const p=corners(t);let lo=false,hi=false;
    for(let i=0;i<4;i++){const [a,b]=p[i],[c,d]=p[(i+1)%4],q=(c-a)*(sy-b)-(d-b)*(sx-a);lo||=q<-.01;hi||=q>.01;}
    if(!(lo&&hi)&&(!hit||t.x+t.y>=hit.x+hit.y))hit=t;
  }
  return hit?{x:hit.x,y:hit.y}:null;
}
function roadLink(a,b){
 if(a.elevation===b.elevation){return !(a.slope?.[0]===b.x-a.x&&a.slope?.[1]===b.y-a.y)&&!(b.slope?.[0]===a.x-b.x&&b.slope?.[1]===a.y-b.y);}
 const low=a.elevation<b.elevation?a:b, high=low===a?b:a;
 return high.elevation-low.elevation===1 && low.slope?.[0]===high.x-low.x && low.slope?.[1]===high.y-low.y;
}
function getTile(x, y) {
  if (x < 0 || y < 0 || x >= mapW || y >= mapH) return null;
  return state.grid[y][x];
}

function neighbors(x, y) {
  return [
    getTile(x + 1, y),
    getTile(x - 1, y),
    getTile(x, y + 1),
    getTile(x, y - 1)
  ].filter(Boolean);
}

let rotation=0;
const footprints={castle:[3,3],cathedral:[4,3],royalpalace:[4,4],barracks:[2,2],manor:[2,2],manorK:[2,2],manorM:[2,2],palace:[2,2],yard:[2,2],granary:[2,1],market:[2,2],church:[2,2],guild:[2,2],workcamp:[2,2],brewery:[2,2],mill:[2,2],infirmary:[2,2],bathhouse:[2,2],scriptorium:[2,2],tavern:[2,2],dairy:[2,2],dyer:[2,2]};
function root(t){return t?.owner ? getTile(t.owner[0],t.owner[1]) : t;}
function dims(type,rot){const d=footprints[type]||[1,1];return (rot%2&&!MONUMENTS[type])?[d[1],d[0]]:d;}
function area(x,y,type,rot=getTile(x,y)?.building===type?getTile(x,y).rotation||0:rotation){const a=getTile(x,y);const [w,h]=a?.building===type&&a.estate?[a.estate,a.estate]:dims(type,rot);return Array.from({length:w*h},(_,i)=>getTile(x+i%w,y+Math.floor(i/w)));}
function perimeter(x,y){const t=getTile(x,y), tiles=area(x,y,t.building); return [...new Set(tiles.flatMap(q=>neighbors(q.x,q.y)))].filter(q=>!tiles.includes(q));}
const cropNames={rye:'Ječmen / žito',wheat:'Pšenice',hops:'Chmel',flax:'Len',madder:'Mořena (barvivo)'};
const GOODS_KEYS=['pottery','linen','fruit','furniture','tools','cheese','dyed','jewel'];
const GOOD_NAMES={food:'Chléb',pottery:'Keramika',linen:'Plátno',fruit:'Ovoce',furniture:'Nábytek',tools:'Nářadí',cheese:'Sýr',dyed:'Barvené sukno',jewel:'Šperky'};
const GOOD_ORDER=['food','pottery','linen','fruit','furniture','tools','cheese','dyed','jewel'];
const GOOD_COLORS={food:'#d6a35c',pottery:'#c27a52',linen:'#d9d2b6',fruit:'#c0493a',furniture:'#8a5a38',tools:'#7b7f86',cheese:'#e8cf72',dyed:'#7b4fa0',jewel:'#e0c14f'};
function marketSlots(t){if(!t.slots)t.slots=t.building==='stall'?['food']:['food','food','pottery','linen'];return t.slots;}

let fieldMenuAll=false;
function openFieldMenu(x,y,ev){
 const t=root(getTile(x,y));if(!t||t.building!=='field')return;ev?.stopPropagation?.();
 let m=document.getElementById('field-menu');if(!m){m=document.createElement('div');m.id='field-menu';document.body.appendChild(m);document.addEventListener('pointerdown',e=>{const mm=document.getElementById('field-menu');if(mm&&!mm.hidden&&!mm.contains(e.target))mm.hidden=true;});}
 m.replaceChildren();
 const head=document.createElement('div');head.className='crop-title';head.textContent='Co zasadit po příští sklizni';m.append(head);
 const cur=t.nextCrop||t.crop;
 for(const [id,name] of Object.entries(cropNames)){const b=document.createElement('button');b.type='button';b.className=id===cur?'active':'';b.innerHTML=`<i style="background:${cropColors[id]}"></i><span>${name}<small>${cropNotes[id]}</small></span>${id===cur?'<b>✓</b>':''}`;
  b.onclick=e=>{e.stopPropagation();const targets=fieldMenuAll&&t.farmRef?farmFields(getTile(...t.farmRef)):[t];for(const q of targets)q.nextCrop=id===q.crop?null:id;m.hidden=true;showToast(id===t.crop&&!fieldMenuAll?'Pole zůstane u plodiny '+cropNames[id]+'.':`Po příští sklizni se ${fieldMenuAll?'na všech polích hospodářství':'na tomto poli'} zasadí: ${cropNames[id]}.`);updateInspector();};m.append(b);}
 const all=document.createElement('button');all.type='button';all.className='all'+(fieldMenuAll?' active':'');all.innerHTML=`<span>${fieldMenuAll?'✓ ':''}Použít na všechna pole hospodářství</span>`;all.onclick=e=>{e.stopPropagation();fieldMenuAll=!fieldMenuAll;openFieldMenu(x,y);};m.append(all);
 const r=ev?.target?.getBoundingClientRect?.();m.style.left=Math.max(8,Math.min(innerWidth-226,(r?r.left:ev?.clientX??300)))+'px';m.style.top=Math.max(8,Math.min(innerHeight-330,(r?r.bottom+4:ev?.clientY??200)))+'px';m.hidden=false;
}
function cityGoods(g){
 let n=0;const prod={pottery:'potter',linen:'weaver',fruit:'orchard',furniture:'carpenter',tools:'smithy',cheese:'dairy',dyed:'dyer',jewel:'goldsmith'};
 for(const t of state.grid.flat()){
  if(!t.building||t.owner||t.burning||t.construction<100)continue;
  if(g==='food'){if(t.building==='granary'||t.building==='market'||t.building==='stall')n+=t.stock||0;}
  else{if(t.building==='market'||t.building==='stall')n+=t[g]||0;else if(t.building===prod[g])n+=t.out||0;}
 }
 return Math.floor(n);
}
function openStallMenu(x,y,i,ev){
 const t=root(getTile(x,y));if(!t||!['market','stall'].includes(t.building))return;ev?.stopPropagation?.();
 const m=document.getElementById('stall-menu');m.replaceChildren();
 const head=document.createElement('div');head.className='crop-title';head.textContent=`Stánek ${i+1} prodává`;m.append(head);
 for(const g of GOOD_ORDER){const b=document.createElement('button');b.className=marketSlots(t)[i]===g?'active':'';b.innerHTML=`<i style="background:${GOOD_COLORS[g]}"></i><span>${GOOD_NAMES[g]}</span><em class="cnt">(${cityGoods(g)})</em>`;b.onclick=e=>{e.stopPropagation();marketSlots(t)[i]=g;m.hidden=true;updateInspector();};m.append(b);}
 m.style.left=Math.max(8,Math.min(innerWidth-208,(ev?.clientX??300)-190))+'px';m.style.top=Math.max(8,Math.min(innerHeight-340,(ev?.clientY??200)-20))+'px';m.hidden=false;
}
let selectedCrop='rye', category='Město',cropPopup=null,cropAnchor=null;const cropColors={rye:'#b6a35a',wheat:'#d6b45f',hops:'#78914a',flax:'#8aa2c9',madder:'#a8465a'},cropNotes={rye:'Základní obilí do mlýna',wheat:'Pomalejší sklizeň, bílá mouka',hops:'Míří do pivovaru',flax:'Míří do tkalcovny',madder:'Míří do barvírny'};
function chosenCrop(){return selectedCrop;}
