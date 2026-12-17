const SETTINGS_KEY='purkrabi_nastaveni';
const settings={music:false,grid:0,sfx:true,ambient:true,logH:200,logOpen:false,musicSource:'builtin',ytList:'',musicStyle:'barok'};
try{Object.assign(settings,JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}'));}catch{}
if(settings.v!==2){settings.music=false;settings.v=2;}
let recentTools=(Array.isArray(settings.recent)?settings.recent:[]).filter(Boolean).slice(0,9);
function noteRecent(id){if(['house','road','demolish'].includes(id))return;recentTools=[id,...recentTools.filter(x=>x!==id)].slice(0,9);settings.recent=recentTools;saveSettings();}
function saveSettings(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));}catch{}}
const GRID_ALPHA=[0,.07,.14,.24,.36],GRID_NAMES=['Skrytá','Velmi jemná','Jemná','Střední','Výrazná'];
let audio=null,musicTimer=null,noteIndex=0;

let musicState=null,ytPlayer=null,ytReady=false,ytWanted=null;
const KS_CACHE=new Map();
function ksBuffer(midi){
 if(KS_CACHE.has(midi)&&KS_CACHE.get(midi).ctx===audio)return KS_CACHE.get(midi).buf;
 const sr=audio.sampleRate,f=440*2**((midi-69)/12),N=Math.round(sr/f),len=Math.round(sr*2.2),buf=audio.createBuffer(1,len,sr),d=buf.getChannelData(0),ring=new Float32Array(N);
 for(let i=0;i<N;i++)ring[i]=Math.random()*2-1;let p=0,damp=.4975;
 for(let i=0;i<len;i++){const nx=(p+1)%N;d[i]=ring[p];ring[p]=(ring[p]+ring[nx])*damp;p=nx;}
 let m=0;for(let i=0;i<len;i++)m=Math.max(m,Math.abs(d[i]));if(m>0)for(let i=0;i<len;i++)d[i]/=m;
 KS_CACHE.set(midi,{ctx:audio,buf});return buf;
}
function impulseResponse(sec,decay){const sr=audio.sampleRate,n=Math.round(sr*sec),b=audio.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay);}return b;}
function pluck(out,t,midi,gain,len=2){
 const s=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();s.buffer=ksBuffer(midi);f.type='lowpass';f.frequency.value=2600+midi*14;
 g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+len+.05);
}
function flute(out,t,midi,dur,gain){
 const f=440*2**((midi-69)/12),o=audio.createOscillator(),o2=audio.createOscillator(),lfo=audio.createOscillator(),lg=audio.createGain(),g=audio.createGain(),n=audio.createBufferSource(),nf=audio.createBiquadFilter(),ng=audio.createGain();
 o.type='sine';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2;lfo.frequency.value=5+Math.random();lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.006,t+dur*.6);lfo.connect(lg);lg.connect(o.frequency);
 const o2g=audio.createGain();o2g.gain.value=.12;o2.connect(o2g);o2g.connect(g);o.connect(g);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+.09);g.gain.setValueAtTime(gain*.9,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.25);
 n.buffer=noiseBuffer();n.loop=true;nf.type='bandpass';nf.frequency.value=f*2.2;nf.Q.value=1.4;ng.gain.setValueAtTime(gain*.5,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.18);n.connect(nf);nf.connect(ng);ng.connect(out);
 g.connect(out);o.start(t);o2.start(t);lfo.start(t);n.start(t,Math.random());o.stop(t+dur+.3);o2.stop(t+dur+.3);lfo.stop(t+dur+.3);n.stop(t+.25);
}
function fiddleDrone(out,t,midi,dur,gain){
 for(const det of [-7,6]){const o=audio.createOscillator(),g=audio.createGain(),f=audio.createBiquadFilter();o.type='sawtooth';o.frequency.value=440*2**((midi-69)/12);o.detune.value=det;f.type='lowpass';f.frequency.value=520;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+dur*.4);g.gain.linearRampToValueAtTime(.0001,t+dur);o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05);}
}
function frameDrum(out,t,gain){
 const o=audio.createOscillator(),g=audio.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(58,t+.18);g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(out);o.start(t);o.stop(t+.35);
 const s=audio.createBufferSource(),f=audio.createBiquadFilter(),ng=audio.createGain();s.buffer=noiseBuffer();f.type='lowpass';f.frequency.value=500;ng.gain.setValueAtTime(gain*.5,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.08);s.connect(f);f.connect(ng);ng.connect(out);s.start(t,Math.random());s.stop(t+.1);
}
const MODES={dorian:[0,2,3,5,7,9,10],mixolydian:[0,2,4,5,7,9,10],aeolian:[0,2,3,5,7,8,10],ionian:[0,2,4,5,7,9,11]};
function musicBuild(){
 const ctxA=audio,master=ctxA.createGain(),dry=ctxA.createGain(),wet=ctxA.createGain(),conv=ctxA.createConvolver();
 conv.buffer=impulseResponse(2.6,2.4);master.gain.value=0;master.gain.linearRampToValueAtTime(.5,ctxA.currentTime+3);dry.gain.value=.78;wet.gain.value=.34;
 const bus=ctxA.createGain();bus.connect(dry);bus.connect(conv);conv.connect(wet);dry.connect(master);wet.connect(master);master.connect(ctxA.destination);
 const root=[50,52,45,43,47][Math.floor(Math.random()*5)],modeName=['dorian','mixolydian','aeolian','dorian','ionian'][Math.floor(Math.random()*5)],scale=MODES[modeName];
 const deg=d=>root+12*Math.floor(d/7)+scale[((d%7)+7)%7];
 const motif=[];let cur=7+Math.floor(Math.random()*3);for(let i=0;i<5;i++){cur+=[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)];cur=Math.max(5,Math.min(13,cur));motif.push(cur);}
 const style=settings.musicStyle==='klidna'?'folk':'baroque';
 return {style,master,bus,root:style==='baroque'?[50,52,55,57,45][Math.floor(Math.random()*5)]:root,scale,deg,motif,bpm:style==='baroque'?108+Math.floor(Math.random()*17):62+Math.floor(Math.random()*14),bar:0,next:ctxA.currentTime+.5,phrase:0,mood:Math.random(),shift:0};
}
function musicBar(m){
 if(m.style==='baroque')return baroqueBar(m);
 const spb=60/m.bpm,t0=m.next,bar=m.bar,sec=Math.floor(bar/4)%6,inPhrase=bar%4;
 const chordRoots=[[0,0,3,4],[0,5,3,4],[0,3,0,4],[0,4,5,3],[0,0,5,4],[5,3,0,4]][sec][inPhrase];
 const base=m.deg(chordRoots)-12,triad=[0,2,4].map(i=>m.deg(chordRoots+i)-12);
 const pat=[[0,1,2,1,0,1,2,1],[0,2,1,2,0,2,1,2],[0,1,2,0,1,2,1,0]][(sec+inPhrase)%3];
 const lute=sec!==5||inPhrase<2;
 if(lute)for(let i=0;i<8;i++){if(Math.random()<.12)continue;const t=t0+i*spb/2+(Math.random()-.5)*.012;pluck(m.bus,t,triad[pat[i]]+(pat[i]===2?12:0),.2*(i%4===0?1.15:.85)*(.85+Math.random()*.25),2.2);}
 if(inPhrase===0)fiddleDrone(m.bus,t0,m.root-12,spb*4,.012+.01*m.mood);
 if(sec%2===1&&Math.random()<.8)for(const bt of [0,2.5])frameDrum(m.bus,t0+bt*spb,.05+Math.random()*.02);
 if(sec>=1&&sec!==4&&inPhrase!==3||Math.random()<.2){
  let step=0,at=0;const motif=m.motif.map((d,i)=>d+(sec===2&&i>2?-1:0)+(sec===3?(i%2):0));
  const rhythm=[[1.5,.5,1,1],[1,1,2],[.5,.5,1,.5,.5,1],[2,1,1]][(m.phrase+inPhrase)%4];
  for(const dur of rhythm){if(at>=4)break;if(Math.random()<.18){at+=dur;continue;}const d=motif[(step++)%motif.length]+(Math.random()<.2?1:0)-(Math.random()<.15?1:0);flute(m.bus,t0+at*spb+(Math.random()-.5)*.02,m.deg(d)+12,dur*spb*.92,.075);at+=dur;}
 }
 if(inPhrase===3&&Math.random()<.35)pluck(m.bus,t0+3.5*spb,m.deg(chordRoots+4)+12,.1,3);
 m.next+=spb*4;m.bar++;if(inPhrase===3)m.phrase++;
 if(m.bar%24===0){m.motif=m.motif.map(d=>Math.max(4,Math.min(14,d+[-1,0,0,1][Math.floor(Math.random()*4)])));m.bpm=Math.max(58,Math.min(80,m.bpm+Math.floor(Math.random()*7)-3));}
}

const MINOR_S=[0,2,3,5,7,8,10];
const BAROQUE_PROGS=[[0,3,6,2,5,1,4,0],[0,4,5,2,3,0,3,4],[0,6,5,4,3,2,4,0],[0,5,3,6,2,5,4,0]];
const BAROQUE_MOTIFS=[[0,1,2,3,4,3,2,1],[0,2,1,3,2,4,3,5],[4,2,0,2,4,2,5,4],[0,4,2,4,0,4,2,4],[0,2,4,2,5,4,2,4],[4,3,2,1,0,1,2,3],[0,1,0,2,1,3,2,4]];
function violin(out,t,midi,dur,gain){
 const f=440*2**((midi-69)/12),o=audio.createOscillator(),o2=audio.createOscillator(),g=audio.createGain(),lp=audio.createBiquadFilter(),lfo=audio.createOscillator(),lg=audio.createGain();
 o.type='sawtooth';o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f;o2.detune.value=9;lp.type='lowpass';lp.frequency.setValueAtTime(900,t);lp.frequency.linearRampToValueAtTime(2900,t+.05);
 lfo.frequency.value=5.3+Math.random()*.4;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.0035,t+Math.min(.25,dur*.7));lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+.022);g.gain.setValueAtTime(gain*.9,t+Math.max(.03,dur-.05));g.gain.linearRampToValueAtTime(.0001,t+dur+.05);
 o.connect(lp);o2.connect(lp);lp.connect(g);g.connect(out);const end=t+dur+.12;o.start(t);o2.start(t);lfo.start(t);o.stop(end);o2.stop(end);lfo.stop(end);
}
function baroqueBar(m){
 const spb=60/m.bpm,t0=m.next,inb=m.bar%8;
 if(inb===0){m.prog=BAROQUE_PROGS[Math.floor(Math.random()*BAROQUE_PROGS.length)];m.mA=BAROQUE_MOTIFS[Math.floor(Math.random()*BAROQUE_MOTIFS.length)];m.mB=BAROQUE_MOTIFS[Math.floor(Math.random()*BAROQUE_MOTIFS.length)];m.shift=[0,0,0,0,5,7,-5][Math.floor(Math.random()*7)];m.lead=Math.random()<.75;}
 const cr=m.prog[inb],root=m.root+m.shift;
 const dg=d=>{const o=Math.floor(d/7),i=((d%7)+7)%7;let n=root+12*o+MINOR_S[i];if(cr===4&&i===6)n+=1;return n;};
 const sixteenth=spb/4,eighth=spb/2,busy=m.bar%2===0;
 // bass: pizzicato on the beat
 [0,4,2,4].forEach((off,i)=>pluck(m.bus,t0+i*spb,dg(cr-7+off),.2*(i===0?1.2:.85),1.2));
 // harpsichord arpeggio
 const steps=busy?8:16,len=busy?eighth:sixteenth,pat=[0,2,4,2];
 for(let i=0;i<steps;i++){if(Math.random()<.04)continue;pluck(m.bus,t0+i*len,dg(cr+pat[i%4]),.075*(i%4===0?1.2:.9),.9);}
 // melody (violin)
 if(m.lead||inb>=6){
  const motif=inb%2?m.mB:m.mA,seq=motif.concat(motif.map(x=>x+1)),mdur=busy?sixteenth:eighth,count=busy?16:8;
  for(let i=0;i<count;i++){
   const idx=busy?i:i*2,off=seq[idx%seq.length];if(Math.random()<.07)continue;
   let n=dg(cr+7+off);const t=t0+i*mdur;
   if(inb===7&&i>=count-4&&busy){n=dg(cr+7+(i%2?1:0));}
   violin(m.bus,t,n,mdur*.95,.035*(i%4===0?1.15:.9));
  }
 }
 if(inb===0||inb===4)frameDrum(m.bus,t0,.07);
 if(inb===0)fiddleDrone(m.bus,t0,root-12,spb*8,.012);
 m.next+=spb*4;m.bar++;
 if(m.bar%32===0){m.bpm=Math.max(104,Math.min(128,m.bpm+Math.floor(Math.random()*9)-4));m.root=[50,52,55,57,45][Math.floor(Math.random()*5)];}
}
function stopMusic(){
 if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
 if(musicState){const m=musicState;musicState=null;try{m.master.gain.cancelScheduledValues(audio.currentTime);m.master.gain.setTargetAtTime(0,audio.currentTime,.5);setTimeout(()=>{try{m.master.disconnect();}catch{}},3500);}catch{}}
 stopYouTube();
}
async function startMusic(){
 if(musicTimer||musicState||!settings.music)return;
 if(settings.musicSource==='youtube'&&settings.ytList){startYouTube();return;}
 if(!ensureAudio()){showToast('Zvuk v tomto prohlížeči není dostupný.');return;}
 try{await audio.resume();}catch{showToast('Zvuk se nepodařilo spustit.');return;}
 if(musicState||!settings.music)return;
 musicState=musicBuild();const m=musicState;
 const pump=()=>{if(musicState!==m)return;if(document.hidden){m.next=Math.max(m.next,audio.currentTime+.3);return;}while(m.next<audio.currentTime+1.4)musicBar(m);};
 pump();musicTimer=setInterval(pump,400);
}
function parseYouTube(v){
 v=(v||'').trim();if(!v)return null;
 let m=v.match(/[?&]list=([\w-]+)/);if(m)return {type:'playlist',id:m[1]};
 m=v.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);if(m)return {type:'video',id:m[1]};
 if(/^(PL|UU|OL|RD|FL)[\w-]{10,}$/.test(v))return {type:'playlist',id:v};
 if(/^[\w-]{11}$/.test(v))return {type:'video',id:v};
 return null;
}
function ytDock(){return document.getElementById('yt-dock');}
function startYouTube(){
 const src=parseYouTube(settings.ytList);if(!src){showToast('Zadej platný odkaz na YouTube playlist nebo video.');settings.musicSource='builtin';return;}
 ytWanted=src;ytDock().hidden=false;
 if(location.protocol==='file:'&&!settings.ytWarned){settings.ytWarned=true;saveSettings();showToast('Hra běží ze souboru: YouTube přehrávač tu často hlásí chybu 153. Pomůže spuštění přes místní server (http).',null,true);}
 const go=()=>{
  if(ytPlayer){playYt();return;}
  ytPlayer=new YT.Player('yt-player',{width:'200',height:'200',host:'https://www.youtube.com',playerVars:{playsinline:1,rel:0,controls:1,origin:location.protocol.startsWith('http')?location.origin:undefined},events:{onReady:()=>{ytReady=true;try{ytPlayer.setVolume(45);}catch{}playYt();},onError:e=>{if([101,150,153,2,5].includes(e.data)||true){showToast(e.data===153?'YouTube odmítl přehrávač (chyba 153: chybí Referer). Přepínám na vestavěnou hudbu.':'YouTube video nejde přehrát (chyba '+e.data+'). Přepínám na vestavěnou hudbu.',null,true);useBuiltinMusic();}}}});
 };
 if(window.YT&&window.YT.Player)go();else{window.onYouTubeIframeAPIReady=go;if(!document.getElementById('yt-api')){const sc=document.createElement('script');sc.id='yt-api';sc.src='https://www.youtube.com/iframe_api';sc.onerror=()=>{showToast('YouTube se nepodařilo načíst. Přepínám na vestavěnou hudbu.',null,true);useBuiltinMusic();};document.head.appendChild(sc);}}
}
function playYt(){if(!ytPlayer||!ytWanted)return;try{if(ytWanted.type==='playlist'){ytPlayer.loadPlaylist({listType:'playlist',list:ytWanted.id,index:0});ytPlayer.setShuffle(true);ytPlayer.setLoop(true);}else ytPlayer.loadVideoById(ytWanted.id);}catch{}}
function stopYouTube(){try{ytPlayer?.stopVideo?.();}catch{}const d=ytDock&&ytDock();if(d)d.hidden=true;}
function useBuiltinMusic(){settings.musicSource='builtin';saveSettings();stopYouTube();if(settings.music)startMusic();}
document.addEventListener('pointerdown',startMusic,{once:true});
document.addEventListener('keydown',startMusic,{once:true});

function ensureAudio(){
 if(audio&&audio.state&&audio.state!=='closed'){if(audio.state==='suspended')try{audio.resume();}catch{}return audio;}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
 try{audio=new AC();}catch{return null;}
 return audio;
}
document.addEventListener('pointerdown',ensureAudio);document.addEventListener('keydown',ensureAudio);
let noiseBuf=null;
function noiseBuffer(){if(noiseBuf&&noiseBuf.context===audio)return noiseBuf;const n=audio.sampleRate*2,b=audio.createBuffer(1,n,audio.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=w*.6+last*3;}noiseBuf=b;noiseBuf.context=audio;return b;}
function sTone(t,f,dur,{type='sine',gain=.08,to=null,attack=.004,lp=0}={}){
 const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 let out=g;o.connect(g);if(lp){const fl=audio.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;g.connect(fl);out=fl;}
 out.connect(audio.destination);o.start(t);o.stop(t+dur+.03);
}
function sNoise(t,dur,{gain=.1,type='lowpass',f=1000,to=null,q=.8,attack=.003}={}){
 const s=audio.createBufferSource();s.buffer=noiseBuffer();s.loop=true;const fl=audio.createBiquadFilter(),g=audio.createGain();fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(to)fl.frequency.exponentialRampToValueAtTime(Math.max(40,to),t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(fl);fl.connect(g);g.connect(audio.destination);s.start(t,Math.random()*1.5);s.stop(t+dur+.03);
}
function sBell(t,f,len,gain=.06){for(const [m,a,d] of [[1,1,1],[2.01,.55,.7],[2.76,.5,.5],[5.4,.28,.3],[8.9,.12,.18]])sTone(t,f*m,len*d,{gain:gain*a,attack:.002});}
const SFX={
 toll:t=>{sBell(t,174,4.2,.085);sBell(t+.01,349,2.6,.03);sBell(t+.02,523,1.4,.012);},
 tollFar:t=>{sBell(t,174,3.6,.03);},
 chime:t=>{sBell(t,523,2.4,.05);sBell(t+.14,659,2,.035);},
 chimeFar:t=>{sBell(t,523,2,.016);},
 saw:t=>{for(let i=0;i<5;i++)sNoise(t+i*.15,.13,{gain:.05,type:'bandpass',f:1700-i*60,to:900,q:2.2});},
 chip:t=>{for(let i=0;i<3;i++){sNoise(t+i*.2,.05,{gain:.09,type:'bandpass',f:3200,to:1900,q:2});sTone(t+i*.2,1500,.05,{type:'triangle',gain:.035,to:900});}},
 mill:t=>{sTone(t,88,.7,{type:'sawtooth',gain:.022,to:112,lp:260});sNoise(t,.8,{gain:.035,f:260,to:140});sTone(t+.35,230,.2,{type:'square',gain:.012,to:180,lp:500});},
 bucket:t=>{sTone(t,300,.08,{type:'triangle',gain:.03,to:200});sNoise(t+.25,.28,{gain:.06,f:1600,to:450});sTone(t+.55,950,.07,{gain:.03,to:520});},
 bubble:t=>{for(let i=0;i<4;i++)sTone(t+i*.13+Math.random()*.05,380+Math.random()*320,.09,{gain:.028,to:900});},
 loom:t=>{for(let i=0;i<4;i++){sNoise(t+i*.22,.04,{gain:.06,type:'bandpass',f:2600,q:2});sTone(t+i*.22+.11,150,.07,{type:'square',gain:.018,to:110,lp:600});}},
 sheep:t=>{sTone(t,430,.42,{type:'sawtooth',gain:.03,to:330,lp:1100});sTone(t+.02,440,.4,{type:'sawtooth',gain:.015,to:350,lp:900});},
 pig:t=>{sTone(t,170,.16,{type:'sawtooth',gain:.045,to:115,lp:520});sTone(t+.2,150,.2,{type:'sawtooth',gain:.04,to:105,lp:480});},
 cow:t=>{sTone(t,118,.85,{type:'sawtooth',gain:.05,to:88,lp:380});sTone(t+.03,236,.7,{type:'triangle',gain:.012,to:170,lp:600});},
 rooster:t=>{[[520,.16],[700,.14],[620,.14],[880,.5]].reduce((a,[f,d])=>{sTone(t+a,f,d,{type:'sawtooth',gain:.03,to:f*.82,lp:1800});return a+d+.03;},0);},
 hen:t=>{for(let i=0;i<3;i++)sTone(t+i*.09,500+i*40,.06,{type:'triangle',gain:.03,to:420});},
 dog:t=>{for(let i=0;i<2;i++){sNoise(t+i*.26,.09,{gain:.05,type:'bandpass',f:900,q:1.5});sTone(t+i*.26,340,.12,{type:'sawtooth',gain:.04,to:190,lp:900});}},
 child:t=>{[0,1,2,3].forEach(i=>sTone(t+i*.09,880+i*140+Math.random()*60,.08,{type:'triangle',gain:.03,to:1100+i*120}));},
 cough:t=>{for(let i=0;i<2;i++)sNoise(t+i*.17,.1,{gain:.07,type:'lowpass',f:900,to:300});sTone(t,150,.12,{type:'sawtooth',gain:.02,to:100,lp:400});},
 bees:t=>{sTone(t,220,.9,{type:'sawtooth',gain:.012,to:240,lp:700});sTone(t,231,.9,{type:'sawtooth',gain:.01,to:250,lp:700});},
 splash:t=>{sNoise(t,.22,{gain:.05,f:1800,to:500});sTone(t+.1,820,.06,{gain:.025,to:480});},
 oven:t=>{sNoise(t,.5,{gain:.03,type:'bandpass',f:2500,q:.8});for(let i=0;i<4;i++)sNoise(t+.08+i*.11,.02,{gain:.05,type:'highpass',f:3500});},
 click:t=>sTone(t,900,.05,{type:'triangle',gain:.05,to:620}),
 menu:t=>{sTone(t,520,.08,{type:'triangle',gain:.04});sTone(t+.07,700,.1,{type:'triangle',gain:.04});},
 place:t=>{sNoise(t,.1,{gain:.13,f:1100,to:300});sTone(t,120,.16,{gain:.17,to:70});sTone(t+.07,260,.06,{type:'triangle',gain:.04});},
 road:t=>sNoise(t,.08,{gain:.09,type:'bandpass',f:1900,to:900,q:1.2}),
 stone:t=>{sNoise(t,.09,{gain:.1,type:'bandpass',f:2400,to:1200,q:1.4});sTone(t,190,.07,{type:'square',gain:.025,to:120});},
 dirt:t=>sNoise(t,.11,{gain:.11,f:700,to:250}),
 demolish:t=>{sNoise(t,.38,{gain:.2,f:2400,to:180});sTone(t,95,.32,{gain:.2,to:38});sNoise(t+.13,.22,{gain:.09,f:900,to:200});},
 complete:t=>{[523,659,784].forEach((f,i)=>sTone(t+i*.11,f,.35,{type:'triangle',gain:.07}));},
 fanfare:t=>{[392,523,659,784,1047].forEach((f,i)=>sTone(t+i*.13,f,i===4?.7:.22,{type:'sawtooth',gain:.045,lp:1400}));},
 coin:t=>{sTone(t,1320,.14,{gain:.05});sTone(t+.07,1760,.24,{gain:.05});},
 month:t=>sTone(t,660,.22,{gain:.025,to:640}),
 bell:t=>{sBell(t,392,1.8,.05);sBell(t+.18,523,1.5,.035);},
 warn:t=>{sTone(t,330,.2,{type:'square',gain:.035,to:280,lp:900});sTone(t+.22,262,.3,{type:'square',gain:.035,to:230,lp:900});},
 error:t=>sTone(t,170,.16,{type:'sawtooth',gain:.05,to:110,lp:500}),
 fire:t=>{for(let i=0;i<4;i++)sBell(t+i*.5,330,1.2,.045);sNoise(t,1.6,{gain:.05,type:'highpass',f:2500,q:.5});},
 horn:t=>{sTone(t,98,.9,{type:'sawtooth',gain:.07,to:130,attack:.12,lp:420});sTone(t+.05,147,.85,{type:'sawtooth',gain:.04,to:196,attack:.12,lp:420});},
 raid:t=>{SFX.horn(t);for(let i=0;i<4;i++)sTone(t+.5+i*.28,70,.24,{gain:.2,to:42});},
 harvest:t=>{sNoise(t,.5,{gain:.07,type:'highpass',f:3200,q:.4});[392,494,587].forEach((f,i)=>sTone(t+.15+i*.12,f,.5,{type:'triangle',gain:.05}));},
 anvil:t=>{sNoise(t,.03,{gain:.09,type:'highpass',f:3000});sTone(t,1800,.45,{gain:.035,attack:.001});sTone(t,2750,.35,{gain:.02,attack:.001});sTone(t+.38,1800,.35,{gain:.025,attack:.001});},
 hammer:t=>{for(let i=0;i<3;i++){sNoise(t+i*.22,.05,{gain:.07,type:'bandpass',f:900,q:2});sTone(t+i*.22,190,.07,{type:'triangle',gain:.06,to:120});}},
 chirp:t=>{const f=2400+Math.random()*1600;for(let i=0;i<2+Math.floor(Math.random()*3);i++){sTone(t+i*.11,f*(1+i*.04),.08,{gain:.012,to:f*1.35});}},
 step:t=>sNoise(t,.045,{gain:.013+Math.random()*.01,type:'lowpass',f:1400+Math.random()*600,to:500,q:.6}),
 cart:t=>{sNoise(t,.5,{gain:.035,type:'lowpass',f:260,to:180,q:.7,attack:.12});sNoise(t+.18,.05,{gain:.02,type:'bandpass',f:900,q:1.5});},
 voice:t=>{const f=95+Math.random()*90;sTone(t,f,.28,{type:'sawtooth',gain:.01,to:f*(.85+Math.random()*.4),attack:.05,lp:620+Math.random()*300});sTone(t+.05,f*1.5,.2,{type:'sawtooth',gain:.005,to:f*1.3,attack:.04,lp:800});},
 call:t=>{const f=170+Math.random()*60;sTone(t,f,.18,{type:'sawtooth',gain:.012,to:f*1.25,attack:.03,lp:900});sTone(t+.2,f*1.2,.3,{type:'sawtooth',gain:.012,to:f*.9,attack:.03,lp:900});},
 laugh:t=>{const f=190+Math.random()*50;for(let i=0;i<4;i++)sTone(t+i*.12,f*(1.1-i*.05),.09,{type:'sawtooth',gain:.01,attack:.02,lp:900});},
 crow:t=>{sTone(t,420,.22,{type:'sawtooth',gain:.02,to:300,lp:900});sTone(t+.28,400,.22,{type:'sawtooth',gain:.02,to:280,lp:900});}
};
const SFX_GAP={step:.02,cart:.6,voice:.3,call:.8,laugh:2.5,click:.05,place:.07,road:.06,stone:.06,dirt:.08,month:.5,warn:1,error:.35,fire:3,bell:2,anvil:.4,hammer:.5,chirp:.15,crow:2,toll:1.2,tollFar:1.2,chime:.8,chimeFar:.8,saw:1.5,chip:1,mill:2,bucket:2,bubble:2,loom:1.5,sheep:3,pig:3,cow:4,rooster:8,hen:1.5,dog:6,child:1.5,cough:4,bees:3,splash:2,oven:3};
const sfxLast={};
function sfx(name){
 if(settings.sfx===false||!audio||audio.state!=='running'||!SFX[name])return;
 const now=audio.currentTime;if(sfxLast[name]!==undefined&&now-sfxLast[name]<(SFX_GAP[name]||.1))return;sfxLast[name]=now;
 try{SFX[name](now+.005);}catch{}
}
function toastSound(msg,urgent){
 if(typeof msg!=='string')return;
 if(TOAST_V.fire.includes(msg)){sfx('fire');return;}
 if(TOAST_V.scouts.includes(msg)){sfx('horn');return;}
 if(/^Nájezd/.test(msg)){sfx('raid');return;}
 if(/^Dokončeno:/.test(msg)){sfx('complete');return;}
 if(/dokončena fáze|stavba je dokončen|^Milník/.test(msg)){sfx('fanfare');return;}
 if(/získáno|zlato|Obchod/i.test(msg)&&!/Nedostatek|chybí/.test(msg)){sfx('coin');return;}
 if([...TOAST_V.broke,...TOAST_V.nomat].includes(msg)||/nelze|jen most|chybí|nemá/.test(msg)){sfx('error');return;}
 if(urgent)sfx('warn');
}
function dialogSound(title){
 if(/Žně/.test(title))sfx('harvest');else if(/Nájezd/.test(title))sfx('raid');else if(/dokončen|Mise|splněn|Milník/i.test(title))sfx('fanfare');else sfx('menu');
}
let ambNodes=null;
function ambientTick(){
 if(!audio||audio.state!=='running'||document.hidden||frontOpen()||settings.ambient===false){if(ambNodes){ambNodes.wind.gain.setTargetAtTime(0,audio.currentTime,.3);ambNodes.river.gain.setTargetAtTime(0,audio.currentTime,.3);ambNodes.crowd?.gain.setTargetAtTime(0,audio.currentTime,.3);}return;}
 const TM=performance.now()/1000,sea=renderWeather?.name||'Léto',z=cam.zoom;
 if(!ambNodes){
  const mk=(f,q)=>{const s=audio.createBufferSource();s.buffer=noiseBuffer();s.loop=true;const fl=audio.createBiquadFilter(),g=audio.createGain();fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(audio.destination);s.start();return {gain:g.gain,filter:fl.frequency};};
  ambNodes={wind:mk(380,.35),river:mk(1000,.3)};
  {const src=audio.createBufferSource();src.buffer=noiseBuffer();src.loop=true;const cg=audio.createGain();cg.gain.value=0;
   for(const [fq,q,lf,dep] of [[520,1.6,3.7,.45],[1500,2.4,5.3,.4],[900,1.2,2.3,.3]]){const bp=audio.createBiquadFilter(),g=audio.createGain(),l=audio.createOscillator(),lg=audio.createGain();bp.type='bandpass';bp.frequency.value=fq;bp.Q.value=q;g.gain.value=.5;l.frequency.value=lf*(.9+Math.random()*.2);lg.gain.value=dep;l.connect(lg);lg.connect(g.gain);src.connect(bp);bp.connect(g);g.connect(cg);l.start();}
   cg.connect(audio.destination);src.start();ambNodes.crowd={gain:cg.gain};}
 }
 const gust=windGust(mapW/2,mapH/2,TM),seasonWind=sea==='Zima'?1.6:sea==='Podzim'?1.25:1;
 ambNodes.wind.gain.setTargetAtTime((.0012+.0075*gust)*seasonWind*Math.min(1.4,.6+z*.4),audio.currentTime,1.6);
 ambNodes.wind.filter.setTargetAtTime(260+gust*260,audio.currentTime,1.6);
 let water=0,forest=0,n=0,smith=0,carp=0,popView=0,markets=0,taverns=0,churches=0,walkView=0,cartView=0;
 for(const w of state.walkers){const p=gridToScreen(w.x,w.y);if(p.x<0||p.x>canvas.width||p.y<0||p.y>canvas.height)continue;if(w.type==='resident'||w.type==='settlers'||w.type==='food'||w.type==='water')walkView++;else cartView++;}
 for(let y=0;y<mapH;y+=2)for(let x=0;x<mapW;x+=2){const p=gridToScreen(x,y);if(p.x<0||p.x>canvas.width||p.y<0||p.y>canvas.height)continue;n++;const t=state.grid[y][x];if(t.terrain==='water')water++;else if(t.terrain==='forest'&&!t.building)forest++;else if(t.building==='house'&&t.pop>=1)popView+=t.pop*4;else if(t.building==='market'||t.building==='stall')markets++;else if(t.building==='tavern')taverns++;else if(t.building==='church'||t.building==='chapel')churches++;else if(['smithy','armory'].includes(t.building))smith++;else if(['carpenter','guild'].includes(t.building)||t.construction<100)carp++;}
 const wf=n?water/n:0;ambNodes.river.gain.setTargetAtTime(Math.min(.011,wf*.045+.0003),audio.currentTime,2);ambNodes.river.filter.setTargetAtTime(900+wf*500,audio.currentTime,2);
 const ff=n?forest/n:0;
 const crowd=Math.min(1,walkView*.035+popView*.0028+markets*.16+taverns*.2);
 ambNodes.crowd.gain.setTargetAtTime(crowd<.02?0:.002+.0135*crowd,audio.currentTime,2.2);
 const later=nm=>setTimeout(()=>sfx(nm),Math.random()*1000);
 if(walkView+cartView>0)for(let i=0;i<Math.min(4,1+Math.floor(walkView/3));i++)if(Math.random()<.55)later('step');
 if(cartView>0&&Math.random()<.25+cartView*.06)later('cart');
 if(crowd>.15&&Math.random()<.25+crowd*.35)later(markets&&Math.random()<.5?'call':'voice');
 if(taverns&&Math.random()<.12)later('laugh');
 if(churches&&Math.random()<.015)later('bell');
 if(['Jaro','Léto'].includes(sea)&&Math.random()<.18+ff*.9)sfx('chirp');
 else if(sea==='Podzim'&&Math.random()<.04+ff*.2)sfx('crow');
 if(smith&&Math.random()<.35)sfx('anvil');
 if(carp&&Math.random()<.3)sfx('hammer');
 cityNoises(sea,z);bellTick();
}

function ringBells(){
 const cs=state.grid.flat().filter(t=>['church','chapel','cathedral'].includes(t.building)&&!t.owner&&!(t.construction<100)&&!t.burning);
 if(!cs.length)return;const big=cs.some(t=>t.building!=='chapel'),near=cs.some(t=>{const p=gridToScreen(t.x,t.y);return p.x>0&&p.x<canvas.width&&p.y>0&&p.y<canvas.height;});
 const n=big?3:2;for(let i=0;i<n;i++)setTimeout(()=>sfx(big?(near?'toll':'tollFar'):(near?'chime':'chimeFar')),i*1700);
}
function bellTick(){
 const slot=state.month*4+Math.floor(Math.max(0,Math.min(.999,state.dayTick/MONTH_TIME))*4);
 if(bellTick.last===undefined||Math.abs(slot-bellTick.last)>8){bellTick.last=slot;return;}
 if(slot!==bellTick.last){bellTick.last=slot;if(slot%4===0||slot%4===2)ringBells();}
}
function cityNoises(sea,z){
 if(z<.5||frontOpen())return;
 const v={};
 for(const t of state.grid.flat()){
  if(!t.building||t.owner||t.construction<100||t.burning)continue;
  const p=gridToScreen(t.x,t.y);if(p.x<-20||p.x>canvas.width+20||p.y<-40||p.y>canvas.height+40)continue;
  v[t.building]=(v[t.building]||0)+1;
  if(HOMES.includes(t.building)&&t.pop>=1&&(t.disease||0)>=45)v.sick=(v.sick||0)+1;
 }
 const later=nm=>setTimeout(()=>sfx(nm),Math.random()*1000),roll=(n,p,nm)=>{if(n&&Math.random()<Math.min(.7,p*(.55+Math.min(n,4)*.2)))later(nm);};
 const morning=state.dayTick<MONTH_TIME*.3,warm=['Jaro','Léto'].includes(sea);
 roll(v.wood,.22,'saw');roll(v.quarry,.25,'chip');roll(v.mill,.3,'mill');roll(v.well,.18,'bucket');roll(v.brewery,.2,'bubble');
 roll(v.weaver,.22,'loom');roll(v.bakery,.14,'oven');roll((v.pasture||0)+(v.sheepfold||0),.12,'sheep');roll((v.pigyard||0)+(v.pigpen||0),.12,'pig');
 roll(v.dairy,.1,'cow');roll(v.farm,.14,'hen');if(morning)roll(v.farm,.08,'rooster');roll(v.school,.3,'child');roll(v.house,.04,'dog');
 roll((v.infirmary||0)+(v.medic||0)+(v.sick||0),.2,'cough');if(warm){roll((v.hives||0)+(v.apiary||0),.22,'bees');}
 roll((v.fisher||0)+(v.wharf||0),.16,'splash');roll(v.goldsmith,.15,'hammer');
}
setInterval(()=>{try{ambientTick();}catch{}},1100);
