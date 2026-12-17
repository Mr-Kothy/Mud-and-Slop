
// Úpravy: celá čísla surovin, tutoriál bez náhodných požárů, menu na střed, volné mapy ve dvou sloupcích.
(function(){
const tut=()=>!!(state&&state.tutorial);
const live=k=>!!(state&&state.tutorial&&state.tutorial.live&&state.tutorial.live[k]);

// --- tutoriál: požár a nemoc jen tehdy, když je zapne krok tutoriálu; náhodné jiskry nikdy ---
try{const o=ignite;ignite=function(...a){if(tut()&&!live('fire'))return;return o(...a);};}catch(e){}
try{const o=fireSpark;fireSpark=function(...a){if(tut())return;return o(...a);};}catch(e){}
try{const o=diseaseTick;diseaseTick=function(t,...a){if(tut()&&!live('sick')){t.disease=0;return;}return o(t,...a);};}catch(e){}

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
// --- název hry, číslo buildu ---
const GAME_NAME='Purkrabí',BUILD='0.113';
document.title=GAME_NAME;
const brand=c=>{
 for(const h of c.querySelectorAll('h1'))if(/Mud and Slop/.test(h.textContent))h.textContent=GAME_NAME;
 const l=c.querySelector('.front-logo');if(l)l.setAttribute('aria-label','Logo hry '+GAME_NAME);
 const v=c.querySelector('.game-ver');if(v)v.textContent='build '+BUILD;
 return c;
};
{const o=frontButtons;frontButtons=function(h){return brand(o(h));};}
{const c=document.getElementById('front-content');if(c)brand(c);}

// --- otáčení mapy: zvěř, lovci, vozíky a hasiči se po otočení srovnají ---
try{const o=rotateWorld;rotateWorld=function(dir){
 const W=mapW,H=mapH,mp=(x,y)=>dir>0?[H-1-y,x]:[y,W-1-x];
 o(dir);
 for(const a of state.herds||[]){if(a.hx!==undefined)[a.hx,a.hy]=mp(a.hx,a.hy);a.claim=null;}
 for(const r of state.respawns||[])[r.x,r.y]=mp(r.x,r.y);
 state.carriers=[];
 state.walkers=state.walkers.filter(w=>w.mode!=='free');
 for(const row of state.grid)for(const t of row)if(t.hunter)delete t.hunter;
};}catch(e){}

// --- jednotné písmo a velikosti: 10 / 11 / 12 / 13 ---
const fs=document.createElement('style');
fs.textContent='#tutorial-box{font-family:inherit;font-size:12px;line-height:1.5}#tutorial-box h4{font-size:13px;font-variant:small-caps;letter-spacing:.045em}#tutorial-box .tut-n,#tutorial-box .tut-wait{font-size:11px}#hud-labels div{font-family:inherit!important}#game-dialog{font-size:13px}';
document.head.appendChild(fs);

// --- tutoriál: průběžně ukazuje, co je vybráno a proč se tady (ne)dá stavět ---
fs.textContent+='#tutorial-box .tut-hover{font-size:11px;color:#c9b88f;margin-bottom:8px;min-height:1.5em}';
setInterval(()=>{try{
 const b=document.getElementById('tutorial-box');if(!b||!state.tutorial||b.style.display==='none')return;
 let h=b.querySelector('.tut-hover');
 if(!h){h=document.createElement('div');h.className='tut-hover';b.insertBefore(h,b.querySelector('.tut-actions'));}
 const tool=state.tool;let txt;
 if(!tool||tool==='inspect')txt='Nástroj není vybraný. Vyber stavbu v panelu.';
 else if(tool==='demolish')txt='Vybráno: Zbourat.';
 else{
  const name=(TOOLS.find(d=>d.id===tool)||{}).name||tool;
  if(!hoverTile)txt='Vybráno: '+name+'.';
  else{const why=whyNot(hoverTile.x,hoverTile.y,tool);txt='Vybráno: '+name+(why?' · tady nejde: '+why:' · tady jde stavět ✓');}
 }
 if(h.textContent!==txt)h.textContent=txt;
}catch(e){}},250);

// --- texty kampaně: souhlasí s novými stavbami (lov, sůl, chléb, hasiči) a s tutoriálem ---
try{
 missions[2][1]='Z mýtin vzniká druhá osada. Dřevo, zvěřina a sůl na zimu.';
 missionLetters[2]+=' V lese se loví i bez cest: lovecká chata může stát na libovolné volné rovině a lovec dojde ke zvěři sám. Maso nosí do solírny, kde se osolí a v sudu dozraje; sůl vaří solná huť. Hotové jídlo patří do sýpky.';
}catch(e){}
const CAMPAIGN_INTRO='<p>Pán Barnabáš dostal od krále listinu k osídlení pohraničí. Dvanáct kapitol můžeš hrát postupně nebo samostatně. Pokud hru ještě neznáš, v hlavním menu najdeš Tutoriál.</p><h3>Tipy do hry</h3><ul>'
 +'<li>Začni palácem a skladem. Jsou zdarma a sklad převezme startovní dřevo a kámen. Sýpku můžeš postavit později; převezme startovní jídlo.</li>'
 +'<li>Stavby vyrůstají postupně, staví je stavitelé z paláce. Dej jim k cíli napojenou cestu.</li>'
 +'<li>Domy musí stát nejvýš dva kroky od cesty. Dřevorubec potřebuje les do tří kroků a cestu vedle, lom skálu a cestu vedle.</li>'
 +'<li>Sklizené obilí je rovnou jídlo a vozí se do sýpky. Část jde do mlýna a pekárna z mouky peče chléb.</li>'
 +'<li>Dům z úrovně 1 na 2 potřebuje vodu ze studny a chléb z tržiště, takže brzy postav mlýn a pekárnu.</li>'
 +'<li>Strážnice s pracovníky pošle hlídku k ohni v okruhu 10 polí. Hlídka doběhne i mimo cestu a požár uhasí.</li>'
 +'<li>Lovecká chata cestu nepotřebuje: stojí na volné rovině a lovec chodí s lukem na jeleny a kance do pěti polí. Zvěř se drží u svého domova a po čase se tam obnoví.</li>'
 +'<li>Solná huť vaří sůl, Solírna z masa a soli dělá solené maso, které zraje v sudu a pak jde do sýpky. Obě stavby potřebují cestu a odemknou se ve třetí kapitole.</li>'
 +'<li>Pole stavíš do dvou políček od hospodářství (je to 1 × 1) a nemají žádný limit. Podobně fungují pastviny u ovčína, výběhy u vepřína a úly u včelína.</li>'
 +'<li>Skály a kopce odstraní pracovní tábor, když je označíš nástrojem Zbourat.</li>'
 +'<li>V zimě rostou nároky na jídlo, proto plň sýpky včas. Kalendář nahoře ukazuje roční období.</li>'
 +'<li>Milníky odemykají další stavby. Panský dvorec přijde s první osadou (100 obyvatel).</li>'
 +'<li>Mapu otáčíš tlačítky nahoře a kliknutím na zprávu v logu skočíš na místo události.</li></ul>';
try{const o=showCampaign;showCampaign=function(){o();const i=document.querySelector('#front-content .campaign-intro');if(i)i.innerHTML=CAMPAIGN_INTRO;};}catch(e){}

// --- mobilní rozhraní a hasiči/jídlo ---
for(const f of ['js/37_mobile.js','js/38_fire_food.js']){const s=document.createElement('script');s.src=f;s.async=false;document.head.appendChild(s);}
})();
