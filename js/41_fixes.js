// Opravy po spojení modulů: editor map se spouští přímo, bez výběru obtížnosti; rybáři se po otáčení mapy srovnají.
(function(){
const o=showEditorStart;
showEditorStart=function(){
 o.apply(this,arguments);
 const b=document.getElementById('editor-new');
 if(b)b.onclick=()=>{
  editorReturn=null;freeMode=0;missionId=null;missionWon=false;missionClock=0;editorMode=false;editorBrush=null;clearTool();
  initMap(null);buildToolUI();hideFront();setSpeed(1);
  editorMode=true;setSpeed(0);buildToolUI();
 };
};
const rot=rotateWorld;
rotateWorld=function(){
 const r=rot.apply(this,arguments);
 for(const row of state.grid)for(const t of row)if(t.angler)delete t.angler;
 return r;
};
})();
