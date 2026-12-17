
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
