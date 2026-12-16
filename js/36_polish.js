
// Úpravy: celá čísla surovin, tutoriál bez ohně a nemocí, menu na střed, volné mapy ve dvou sloupcích.
(function(){
const tut=()=>!!(state&&state.tutorial);

// --- tutoriál: žádné požáry a nemoci ---
try{const o=ignite;ignite=function(...a){if(tut())return;return o(...a);};}catch(e){}
try{const o=fireSpark;fireSpark=function(...a){if(tut())return;return o(...a);};}catch(e){}
try{const o=diseaseTick;diseaseTick=function(t,...a){if(tut()){t.disease=0;return;}return o(t,...a);};}catch(e){}

// --- celá čísla surovin ---
try{const o=materials;materials=function(){const [a,b]=o();return [Math.floor(a+1e-6),Math.floor(b+1e-6)];};}catch(e){}
const KEYS=['timber','stone','grain','hops','stock','out','beer','wax','candles','clay','pottery','linen','fruit','furniture','tools','dyed','cheese','jewel','wool','cloth','dye','rawFish','weapons','salt','flour'];
const fix=o=>{for(const k of KEYS){const v=o[k];if(typeof v==='number'&&v%1!==0)o[k]=Math.round(v);}};
setInterval(()=>{try{
 if(!state||!state.grid)return;
 for(const row of state.grid)for(const t of row){
  if(!t.building)continue;fix(t);
  const s=t.store;if(s)for(const k in s){const v=s[k];if(typeof v==='number'&&v%1!==0)s[k]=Math.round(v);}
 }
 if(state.starter)fix(state.starter);
}catch(e){}},1000);

// --- menu na střed, volné mapy ve dvou sloupcích ---
const css=document.createElement('style');
css.textContent='#front{place-items:center!important;padding:18px!important;background:radial-gradient(ellipse at 50% 50%,rgba(14,10,7,.72) 0,rgba(14,10,7,.5) 380px,rgba(14,10,7,.12) 860px,rgba(14,10,7,0) 100%)!important}#categories{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important}#categories button{grid-column:auto!important;width:100%!important}#front-content{margin:0 auto}.map-grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,auto);grid-auto-flow:column;gap:6px;margin:6px 0}.map-grid button{margin:0!important;width:100%;text-align:left;white-space:normal}.map-grid small{display:block;color:#d4be98}.map-extra{display:flex;flex-direction:column;gap:4px;max-width:320px;margin:10px auto 0}.map-extra button{margin:0!important;width:100%}';
document.head.appendChild(css);
window.showFreeMaps=function(){
 const c=frontButtons(`<h1>Volná hra</h1><div class="map-grid">${mapModes.map(([n,d],i)=>`<button data-free="${i}">${n}<br><small>${d}</small></button>`).join('')}</div><div class="map-extra"><button id="cg-gen">Generátor map</button><button id="cg-load">Nahrát vlastní mapu</button><button id="front-back">Zpět</button></div>`);
 c.classList.remove('compact');
 for(const b of c.querySelectorAll('[data-free]'))b.onclick=()=>startMission(null,Number(b.dataset.free));
 c.querySelector('#cg-gen').onclick=showCustomGen;c.querySelector('#cg-load').onclick=()=>chooseScenario(false);c.querySelector('#front-back').onclick=showFront;
};
})();
