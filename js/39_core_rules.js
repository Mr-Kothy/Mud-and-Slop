
// Základní pravidla: palác dává 5 stálých obyvatel, úvodní stavby v pořadí Palác, Sklad, Sýpka.
(function(){
const FREE=5;
const oGE=getEconomyStats;
getEconomyStats=function(){
 const r=oGE.apply(this,arguments);
 try{
  if(typeof palaceRef==='function'&&palaceRef()){
   r.pop+=FREE;
   r.availableWorkers=Math.floor(r.pop*.65);
   r.efficiency=r.workersNeeded===0?1:Math.min(1,r.availableWorkers/r.workersNeeded);
  }
 }catch(e){}
 return r;
};

const ORD=['Palác','Sklad','Sýpka'];
function reorder(){
 const f=document.getElementById('founding');if(!f)return;
 const bs=[...f.children],key=b=>{const t=b.textContent||'',i=ORD.findIndex(n=>t.includes(n));return i<0?9:i;};
 const sorted=bs.slice().sort((a,b)=>key(a)-key(b));
 if(sorted.some((b,i)=>b!==bs[i]))for(const b of sorted)f.appendChild(b);
}
const oBT=buildToolUI;
buildToolUI=function(){
 oBT.apply(this,arguments);
 setTimeout(reorder,0);
};
setInterval(reorder,500);
})();
