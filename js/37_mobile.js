
// Mobilní rozhraní: spodní lišta, výsuvné menu vlevo (ovládání) a vpravo (stavění).
(function(){
const B=document.body,mq=matchMedia('(pointer:coarse)');
const css=document.createElement('style');
css.textContent=[
'#m-bar,#m-back,.m-extra{display:none}',
'body.m-ui #m-bar{display:flex;position:fixed;left:0;right:0;bottom:0;height:54px;z-index:50;align-items:center;gap:6px;padding:6px 8px calc(6px + env(safe-area-inset-bottom));background:rgba(28,22,13,.97);border-top:2px solid #4a3c22;box-sizing:content-box}',
'body.m-ui #m-bar button{min-height:44px;min-width:44px;margin:0;font-size:13px;padding:0 12px;background:#2b2418;color:#f4efdc;border:2px solid #4a3c22;border-radius:6px;width:auto;white-space:nowrap}',
'body.m-ui #m-bar .m-sp{flex:1;min-width:0}',
'body.m-ui #m-tool{display:none!important;max-width:38vw;overflow:hidden;text-overflow:ellipsis;background:#5a3b22!important;border-color:#d1a35c!important}',
'body.m-ui #m-tool.on{display:block!important}',
'body.m-ui #m-build{background:#4d6b2f!important;border-color:#b5cd8c!important}',
'body.m-ui #m-back{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,.5);z-index:55}',
'body.m-ui.drawer-l #m-back,body.m-ui.drawer-r #m-back{display:block}',
'body.m-ui #sidebar{position:fixed!important;right:0;top:0;bottom:0;width:min(88vw,360px)!important;max-width:none!important;z-index:60;transform:translateX(105%);transition:transform .2s;overflow-y:auto;padding:12px 10px 76px!important;box-sizing:border-box;background:#1c160d;box-shadow:-4px 0 14px rgba(0,0,0,.5)}',
'body.m-ui.drawer-r #sidebar{transform:none}',
'body.m-ui #topbar .controls{position:fixed!important;left:0;top:0;bottom:0;width:min(80vw,300px);z-index:60;display:flex!important;flex-direction:column;align-items:stretch;gap:8px;padding:12px 12px 76px;box-sizing:border-box;background:#1c160d;overflow-y:auto;transform:translateX(-105%);transition:transform .2s;box-shadow:4px 0 14px rgba(0,0,0,.5)}',
'body.m-ui.drawer-l #topbar .controls{transform:none}',
'body.m-ui #topbar .controls button{min-height:44px;margin:0;width:100%}',
'body.m-ui #topbar .controls .rot-group{display:flex;gap:6px}',
'body.m-ui #topbar .controls .rot-group button{flex:1}',
'body.m-ui #topbar .controls .dropdown{position:static}',
'body.m-ui #topbar .controls #views{position:static!important;width:100%}',
'body.m-ui .m-extra{display:block}',
'body.m-ui #ui-toggle{display:none!important}',
'body.m-ui.ui-hidden #ui-toggle{display:block!important}',
'body.m-ui.ui-hidden #m-bar{display:none}',
'body.m-ui #log-dock{margin-bottom:60px}',
'body.m-ui #detail{left:0!important;right:0!important;top:auto!important;bottom:60px!important;width:auto!important;max-width:none!important;max-height:52vh;overflow:auto}',
'body.m-ui #detail-grip{display:none}',
'body.m-ui #game-dialog{max-width:94vw!important;max-height:calc(100vh - 90px);overflow:auto}',
'body.m-ui #tutorial-box{left:4vw!important;right:4vw!important;top:auto!important;bottom:66px!important;width:auto!important;max-height:34vh;overflow:auto}',
'body.m-ui .tool-btn{min-height:46px}'
].join('');
document.head.appendChild(css);

const mk=(id,t,fn,cls)=>{const b=document.createElement('button');b.type='button';if(id)b.id=id;if(cls)b.className=cls;b.textContent=t;b.onclick=fn;return b;};
const setDrawer=s=>{B.classList.toggle('drawer-l',s==='l');B.classList.toggle('drawer-r',s==='r');};
const toggleDrawer=s=>setDrawer(B.classList.contains('drawer-'+s)?null:s);
const cancelTool=()=>{try{clearTool();}catch(e){state.tool=null;document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));}};

const bar=document.createElement('div');bar.id='m-bar';
const slot=document.createElement('span');slot.style.cssText='display:flex;gap:6px';
const sp=document.createElement('span');sp.className='m-sp';
const chip=mk('m-tool','',cancelTool);
bar.append(mk('m-menu','\u2630 Menu',()=>toggleDrawer('l')),slot,sp,chip,mk('m-build','Stav\u011bt',()=>toggleDrawer('r')));
const back=document.createElement('div');back.id='m-back';back.onclick=()=>setDrawer(null);
B.append(bar,back);

const ctrl=document.querySelector('#topbar .controls');
const extras=[
 mk('','Nab\u00eddka hry',()=>{setDrawer(null);if(typeof openPauseMenu==='function')openPauseMenu();},'m-extra'),
 mk('','Zpr\u00e1vy',()=>{setDrawer(null);const l=document.getElementById('log-toggle');if(l)l.click();},'m-extra'),
 mk('','Skr\u00fdt rozhran\u00ed',()=>{setDrawer(null);const t=document.getElementById('ui-toggle');if(t)t.click();},'m-extra')
];
if(ctrl)ctrl.append(...extras);

const home=new Map();
const park=(el,to)=>{if(!el||!to)return;if(!home.has(el))home.set(el,[el.parentNode,el.nextSibling]);to.appendChild(el);};
const unpark=el=>{const h=home.get(el);if(!el||!h||!h[0])return;const nx=h[1]&&h[1].parentNode===h[0]?h[1]:null;h[0].insertBefore(el,nx);};
const pause=document.getElementById('pause-btn'),rate=document.getElementById('rate-btn'),mil=document.getElementById('milestones');
const apply=()=>{
 const on=mq.matches&&Math.min(innerWidth,innerHeight)<=820;
 if(on===B.classList.contains('m-ui'))return;
 B.classList.toggle('m-ui',on);setDrawer(null);
 if(on){park(pause,slot);park(rate,slot);park(mil,ctrl);}
 else{unpark(pause);unpark(rate);unpark(mil);}
 setTimeout(()=>{try{resize();}catch(e){}},60);
};
apply();addEventListener('resize',apply);
if(mq.addEventListener)mq.addEventListener('change',apply);

document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('#sidebar .tool-btn');
 if(b&&B.classList.contains('drawer-r'))setTimeout(()=>{if(state.tool)setDrawer(null);},80);
},true);

setInterval(()=>{try{
 const t=state.tool,on=!!t&&t!=='inspect';
 chip.classList.toggle('on',on);
 if(on){const n=((TOOLS.find(d=>d.id===t)||{}).name||t)+' \u2715';if(chip.textContent!==n)chip.textContent=n;}
}catch(e){}},250);
})();

// Vzhled „pergamen a dřevo“: ornamentální rámy s rohovými ozdobami, vyřezávané dřevěné pláty tlačítek, gotické nadpisy a jemná vinětace mapy.
// Mění jen barvy, rámečky, stínyy a písmo nadpisů (rozložení zůstává). Vypnutí: localStorage.setItem('theme','off') a obnovit stránku.
{
 let off=false;try{off=localStorage.getItem('theme')==='off';}catch(_){}
 if(!off){
  const corner=(tf)=>"url(\"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g transform="'+tf+'" fill="none" stroke="#c9a566" stroke-width="1.6" stroke-linecap="round"><path d="M1.5 23V7Q1.5 1.5 7 1.5H23"/><path d="M5 23V10Q5 5 10 5H23" stroke="#c9a566" stroke-opacity=".38" stroke-width="1"/><path d="M7 2.8 10.2 6 7 9.2 3.8 6z" fill="#e6c98b" stroke="#6b5232" stroke-width=".8"/></g></svg>')+"\")";
  const TL=corner(''),TR=corner('translate(24,0) scale(-1,1)'),BL=corner('translate(0,24) scale(1,-1)'),BR=corner('translate(24,24) scale(-1,-1)');
  const grain="url(\"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .78  0 0 0 0 .62  0 0 0 0 .4  0 0 0 .09 0"/></filter><rect width="140" height="140" filter="url(#n)"/></svg>')+"\")";
  const frame=(sz)=>`background-image:${TL},${TR},${BL},${BR},${grain},linear-gradient(#3b2f23,#2c231a)!important;background-position:5px 5px,calc(100% - 5px) 5px,5px calc(100% - 5px),calc(100% - 5px) calc(100% - 5px),0 0,0 0!important;background-repeat:no-repeat,no-repeat,no-repeat,no-repeat,repeat,no-repeat!important;background-size:${sz}px ${sz}px,${sz}px ${sz}px,${sz}px ${sz}px,${sz}px ${sz}px,140px 140px,auto!important;`;
  const dbl='box-shadow:0 10px 30px #000c,inset 0 0 0 1px #5b4528,inset 0 0 0 4px #2a2016,inset 0 0 0 5px rgba(176,142,88,.5)!important;';
  const css=`
#detail,#game-dialog,#res-panel{${frame(20)}${dbl}border:2px solid #b8955c!important;border-radius:6px!important}
#detail #inspector{background:transparent!important}
#front-content{background-image:${TL},${TR},${BL},${BR},${grain}!important;background-position:7px 7px,calc(100% - 7px) 7px,7px calc(100% - 7px),calc(100% - 7px) calc(100% - 7px),0 0!important;background-repeat:no-repeat,no-repeat,no-repeat,no-repeat,repeat!important;background-size:26px 26px,26px 26px,26px 26px,26px 26px,140px 140px!important;border:2px solid #b8955c!important;border-radius:6px;box-shadow:0 12px 45px #120e0a,inset 0 0 0 1px #5b4528,inset 0 0 0 5px #231a12,inset 0 0 0 6px rgba(176,142,88,.5)!important}
#front-content button{font-variant:small-caps;letter-spacing:.05em}
#stall-menu,#crop-menu,#field-menu,#views,#editor-palette,#editor-heights,#editor-sizes,#editor-houses{border:1px solid #b8955c!important;box-shadow:0 8px 20px #000a,inset 0 0 0 1px #5b4528,inset 0 0 0 3px #2a2016!important}
#toast,#ui-tip{background:linear-gradient(#3d3125,#2a2017)!important;border:1px solid #b8955c!important;border-radius:6px!important;box-shadow:0 4px 14px #000a,inset 0 0 0 1px #5b4528;color:#f1e3c4}
#topbar{box-shadow:inset 0 0 0 2px #1e1713,inset 0 0 0 3px #59432c,0 4px 12px rgba(0,0,0,.5)!important}
#sidebar{box-shadow:inset 0 0 0 2px #1e1713,inset 0 0 0 3px #59432c,-4px 0 12px rgba(0,0,0,.45)!important}
button:not(.jump):not(.remove):not(#log-toggle):not(#clear-log):not(#detail-close){box-shadow:inset 0 1px 0 rgba(255,225,170,.18),inset 0 -2px 0 rgba(0,0,0,.28),0 1px 0 rgba(0,0,0,.45);text-shadow:0 1px 0 rgba(0,0,0,.5)}
button:not(.jump):not(.remove):not(#log-toggle):not(#clear-log):not(#detail-close):hover{box-shadow:inset 0 1px 0 rgba(255,235,190,.3),inset 0 -2px 0 rgba(0,0,0,.25),0 0 0 1px rgba(224,184,100,.4),0 1px 0 rgba(0,0,0,.45)}
button:not(.jump):not(.remove):not(#log-toggle):not(#clear-log):not(#detail-close):active{box-shadow:inset 0 2px 4px rgba(0,0,0,.55)}
button.active,#founding .tool-btn.active,#categories .ed-tool.active{text-shadow:0 1px 0 rgba(255,240,200,.35)}
.tool-btn{border-radius:4px;border-color:#8f6e46}
#sidebar .tool-btn:not(.active):not(.locked){background:linear-gradient(#5a4632,#3a2b1d)}
#sidebar .tool-btn:not(.active):not(.locked):hover{background:linear-gradient(#6b5339,#46352a);border-color:#d0aa68}
#game-dialog h3{font-family:'Grenze Gotisch',Literata,Georgia,serif;font-size:19px;font-variant:normal;letter-spacing:.02em;text-align:center;position:relative;border-bottom:0!important;padding-bottom:9px;background:linear-gradient(90deg,transparent,#b8955c 20%,#b8955c 80%,transparent) bottom/100% 1px no-repeat}
#game-dialog h3::after{content:'';position:absolute;left:50%;bottom:-3px;width:7px;height:7px;margin-left:-3px;background:#e6c98b;border:1px solid #6b5232;transform:rotate(45deg)}
.ui-head h4{font-family:'Grenze Gotisch',Literata,Georgia,serif;font-size:16px;font-variant:normal;letter-spacing:.01em}
.ui-head{border-bottom:0;background:linear-gradient(90deg,#b8955c,transparent) bottom/100% 1px no-repeat}
.ui-ico{border-radius:6px;border-color:#c9a566;box-shadow:inset 0 0 6px #0008,0 0 0 1px #3a2b1c}
.section-title{border-bottom:0;background:linear-gradient(90deg,#b8955c,rgba(184,149,92,.1)) bottom/100% 1px no-repeat}
.ui-sec{border-color:#7d6240;box-shadow:inset 0 1px 0 rgba(255,220,150,.07)}
.stat{box-shadow:inset 0 1px 3px rgba(0,0,0,.45)}
#mini{border-color:#a8864f!important;box-shadow:0 2px 8px #000a,inset 0 0 0 1px #2a2016!important}
#canvas-wrap::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:2;box-shadow:inset 0 0 70px rgba(12,8,4,.5),inset 0 0 0 1px rgba(176,142,88,.3)}
#sidebar::-webkit-scrollbar,#res-panel::-webkit-scrollbar{width:9px}
#sidebar::-webkit-scrollbar-thumb,#res-panel::-webkit-scrollbar-thumb{background:#8b6a44;border-radius:5px;border:1px solid #2a2016}
#sidebar::-webkit-scrollbar-track,#res-panel::-webkit-scrollbar-track{background:#241b13}
`;
  const st=document.createElement('style');st.id='theme-pergamen';st.textContent=css;document.head.appendChild(st);
 }
}
