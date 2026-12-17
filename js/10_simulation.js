const stepHooks=[]; // moduly se přihlašují: {before(dt)->memo, after(dt,memo)}
function stepSimulation(dt){
 const memo=stepHooks.map(h=>h.before?h.before(dt):undefined);
 simulateCore(dt);
 stepHooks.forEach((h,i)=>{if(h.after)h.after(dt,memo[i]);});
}
function simulateCore(dt) {
  state.simTime=(state.simTime||0)+dt;
  advanceWildlife(dt);advanceRiver(dt);
  missionClock+=dt;if(missionClock>=2){missionClock=0;checkMission();}
  blessedTick(dt);const weather=seasonBlend();
  const econ = getEconomyStats();computeStaffing(econ,dt);
  const workFields=new Set();let fieldLabor=Math.max(0,econ.availableWorkers-(econ.workersNeeded-state.grid.flat().filter(t=>t.building==='field'&&t.farmRef&&getTile(...t.farmRef)?.building==='farm').length));
  for(const q of state.grid.flat())if(fieldLabor>0&&q.building==='field'&&q.farmRef){const a=getTile(...q.farmRef);if(a?.building==='farm'&&!a.burning){workFields.add(q);fieldLabor--;}}
  workingFields=workFields;

  // Calendar & Taxes
  state.dayTick += dt;
  if (state.dayTick >= MONTH_TIME) {
    state.dayTick -= MONTH_TIME;
    state.month++;
    if (state.month >= 12) {
      state.month = 0;
      state.year++;
    }
    if(state.speed<5&&!frontOpen())sfx(state.month===0?'bell':'month');farmingMonth(state.month);militaryUpkeep();raidCheck();monumentMonthly();state.foodHist=[...(state.foodHist||[]),state.foodUse||0].slice(-4);state.foodUse=0;
    // Monthly tax collection from houses
    let taxIncome = 0;
    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const t = state.grid[y][x];
        if (HOMES.includes(t.building) && t.pop>=1 && !t.burning) {
          const due=Math.floor((isManor(t.building)?Math.floor(t.pop)*MANOR_TAX[t.building]:HOUSE_LEVELS[t.level].tax*(t.estate?t.estate*t.estate:1))*((t.crime||0)>=75?.65:1));t.taxDue=Math.min(due*6,(t.taxDue||0)+due);
        }
      }
    }

    fireSpark(weather);
    for(const t of state.grid.flat())if(t.building==='granary'&&t.stock>0)t.stock=Math.max(0,t.stock-t.stock*.020*weather.loss*(activeBless('nicholas')?.5:1));
  }

  if(state.month===7&&state.dayTick>=MONTH_TIME*.45&&!state.harvestDone&&!frontOpen()&&!editorMode)doHarvest(econ,workFields);
  if(state.month===8&&state.harvestDone&&state.farm)state.harvestDone=state.harvestDone;
  // Update buildings
  for (let y = 0; y < mapH; y++) {
    for (let x = 0; x < mapW; x++) {
      const t = state.grid[y][x];
      if(t.building&&t.construction<100){siteTick(t,dt);continue;}
      if (!t.building || t.building === 'road' || t.building==='wall'||t.building==='field'||t.building==='yard'||t.building==='palace'||t.building==='garden'||t.building==='statue') continue;

      if (t.burning) {
        t.progress += dt;
        if(t.progress>MONTH_TIME*2){
          for(const n of new Set(perimeter(x,y).map(root))){
            if(!n.building||n.burning||['road','wall','well','watch','yard','palace','garden','statue'].includes(n.building))continue;
            n.fireRisk=Math.min(100,n.fireRisk+dt*(n.building==='house'&&n.level>=7?.12:.23));
            if(n.fireRisk>=100){ignite(n,t.fireId);}
          }
        }
        if (t.progress > MONTH_TIME*6) {
          const burnt=area(t.x,t.y,t.building);
          clearPlot(t);
          burnt.forEach(q=>{q.ruin=true;q.clearVisits=0;});
          t.building = null;
          t.burning = false;
          t.pop = 0;
          t.level = 0;
          
        }
        continue;
      }

      // Fire risk accumulation (houses and workshops)
      if (t.building !== 'well' && t.building !== 'watch' && t.building !== 'farm' && !MONUMENTS[t.building]) {
        t.fireRisk = Math.min(100, t.fireRisk + dt * .17*(terrainRules[t.terrain]?.[4]||1));
        if (t.fireRisk >= 100) {
          if((state.simTime||0)-(state.lastSpark||-1e9)>MONTH_TIME*3){state.lastSpark=state.simTime;ignite(t);continue;}
          t.fireRisk=92;
        }
      }

      if(HOMES.includes(t.building)){t.healthCover=Math.max(0,(t.healthCover||0)-dt*.85);t.educationCover=Math.max(0,(t.educationCover||0)-dt*.60);t.tavernCover=Math.max(0,(t.tavernCover||0)-dt*.5);}
      if (t.building === 'house') {
        t.water = Math.max(0, t.water - dt * .72*weather.water*healthUse(t));
        t.food = Math.max(0, t.food - dt * .57*weather.use*healthUse(t)*(activeBless('martin')?.75:1));
        t.faith = Math.max(0, t.faith - dt * .46*(activeBless('elizabeth')?.5:1));
        diseaseTick(t,dt,weather);if(t.building!=='house')continue;
        if(t.food<=0&&t.pop>=1){t.hunger=(t.hunger||0)+dt;t.crime=Math.min(100,(t.crime||0)+dt*.08);}else t.hunger=Math.max(0,(t.hunger||0)-dt*2);
        if(t.hunger>MONTH_TIME*1.5){t.pop=Math.max(0,t.pop-dt*.025);if(!t.hungerAlert){t.hungerAlert=true;showToast(T('hunger'),t,true);}}
        else if(!t.hunger)t.hungerAlert=false;

        const density=neighbors(x,y).map(root).reduce((a,q)=>a+(q&&q!==t&&q.building==='house'?q.pop:0),0)+t.pop;
        t.crime=Math.min(100,Math.max(0,(t.crime||0)+dt*(density>12?Math.min(.22,(density-12)*.006)*(activeBless('george')?.5:1):-.12)));
        if(t.crime>=75&&!t.crimeAlert){t.crimeAlert=true;showToast(T('crime'),t,true);}
        if(t.crime<45)t.crimeAlert=false;
        t.potteryCover=Math.max(0,(t.potteryCover||0)-dt*.46);t.linenCover=Math.max(0,(t.linenCover||0)-dt*.36);t.fruitCover=Math.max(0,(t.fruitCover||0)-dt*.52);t.furnitureCover=Math.max(0,(t.furnitureCover||0)-dt*.30);t.cheeseCover=Math.max(0,(t.cheeseCover||0)-dt*.50);t.dyedCover=Math.max(0,(t.dyedCover||0)-dt*.30);t.toolsCover=Math.max(0,(t.toolsCover||0)-dt*.34);t.bathCover=Math.max(0,(t.bathCover||0)-dt*.5);t.scriptCover=Math.max(0,(t.scriptCover||0)-dt*.45);
        t.watchCover=Math.max(0,(t.watchCover||0)-dt);
        t.appT=(t.appT||0)-dt;if(t.appT<=0){t.app=appeal(t);t.appT=2;}
        const lure=t.app>=15?.65:t.app>=5?.85:t.app<=-5?1.3:1,decay=t.app<=-8?.5:t.app>=10?1.5:1;
        if((t.app||0)<=-12&&t.pop>0)t.pop=Math.max(0,t.pop-dt*.03);
        let targetLv=0;
        if(hasRoadAccess(x,y))while(targetLv<8&&!nextNeeds(t,targetLv).length)targetLv++;
        t.development??=0;
        if(targetLv>t.level){t.development+=dt;const wait=MONTH_TIME*(t.level<2?3:t.level<5?6:9)*lure;if(t.development>=wait){t.level++;t.development=0;}}
        else if(targetLv<t.level){t.development-=dt;if(t.development<=-MONTH_TIME*4*decay){t.level--;t.development=0;}}
        else t.development=0;
        t.peakLevel=Math.max(t.peakLevel||0,t.level);
        {const road=hasRoadAccess(x,y),need0=t.level===0&&t.peakLevel>=1&&(!road||nextNeeds(t,0).length>0),lacking=targetLv<t.level||need0;
         if(lacking){t.neglect=(t.neglect||0)+dt;
          if(!t.neglectAlert&&t.neglect>=MONTH_TIME*3){t.neglectAlert=true;showToast('Dům chátrá, chybí mu: '+(houseLack(t)||'to nejnutnější')+'.',t,true);}
          if(need0){t.pop=Math.max(0,t.pop-dt*.04);if(t.neglect>=MONTH_TIME*8){abandonHouse(t);continue;}}
         }else{t.neglect=Math.max(0,(t.neglect||0)-dt*2);if(!t.neglect)t.neglectAlert=false;}}
        const maxPop = capacity(t);
        if (t.pop > maxPop) {
          t.pop = Math.max(maxPop, t.pop - dt * 1.5);
        }
      }

      if(t.building==='quarry'){
        const linked=hasRoadAccess(x,y);
        if(!linked&&!t.noRoadAlert){t.noRoadAlert=true;showToast('Kamenolom nemá přilehlou cestu.',t,true);}
        if(linked)t.noRoadAlert=false;
      }
      if(isManor(t.building)){
        diseaseTick(t,dt,weather,.55);
        t.water=Math.max(0,(t.water||0)-dt*1.0*weather.water*healthUse(t));t.food=Math.max(0,(t.food||0)-dt*.85*weather.use*healthUse(t));t.faith=Math.max(0,(t.faith||0)-dt*.64);
        t.toolsCover=Math.max(0,(t.toolsCover||0)-dt*.34);t.cheeseCover=Math.max(0,(t.cheeseCover||0)-dt*.50);t.fruitCover=Math.max(0,(t.fruitCover||0)-dt*.52);t.jewelCover=Math.max(0,(t.jewelCover||0)-dt*.3);t.watchCover=Math.max(0,(t.watchCover||0)-dt);t.potteryCover=Math.max(0,(t.potteryCover||0)-dt*.62);t.linenCover=Math.max(0,(t.linenCover||0)-dt*.55);t.furnitureCover=Math.max(0,(t.furnitureCover||0)-dt*.40);t.dyedCover=Math.max(0,(t.dyedCover||0)-dt*.40);t.bathCover=Math.max(0,(t.bathCover||0)-dt*.55);
        t.crime=Math.min(100,(t.crime||0)+dt*.10);
        t.nobleTime=(t.nobleTime||0)+dt;
        if(t.nobleTime>=MONTH_TIME*2){t.nobleTime=0;const good=nobleNeeds(t).every(([,ok])=>ok);const old=t.pop;t.pop=Math.max(0,Math.min(MANOR_CAP[t.building],t.pop+(good?2:-2)));if(!old&&t.pop)showToast(T('noble'),t);}
      }
      // Service & production buildings
      const eff=staffOf(t,econ);
      if (eff > 0.15) {
        if(t.building==='wood'||t.building==='quarry'){
          const material=t.building==='wood'?'timber':'stone', terrain=material==='timber'?'forest':'rock';
          const resource=t.building==='quarry'?hasRoadAccess(x,y):state.grid.slice(Math.max(0,y-3),y+4).some(row=>row.slice(Math.max(0,x-3),x+4).some(q=>q.terrain===terrain&&!q.building&&!q.owner&&Math.abs(q.x-x)+Math.abs(q.y-y)<=3));
          if(resource){t.walkerTimer-=dt*eff;if(t.walkerTimer<=0){
            t.alt=(t.alt||0)+1;const side=t.building==='wood'?['plank','carpenter']:['ore','smithy'];let sent=t.alt%3===0&&industrialCart(t,side[0],side[1],'stock',10);if(!sent)sent=capCart(c=>spawnCartWalker(t,material,'#a8926e','yard',q=>!q.burning&&(q[material]||0)<=YARD_LIMIT-14,10,q=>{q[material]=Math.min(YARD_LIMIT,(q[material]||0)+Math.round(10*c.cap)+(material==='stone'&&activeBless('barbara')?4:0));}));t.walkerTimer=sent?MONTH_TIME*1.1:MONTH_TIME*.55;
          }}
        } else if(t.building==='infirmary'||t.building==='school'||t.building==='medic'){
          t.walkerTimer-=dt*eff;if(t.walkerTimer<=0){const healer=t.building!=='school',cand=!healer&&(t.candles||0)>=1;if(cand)t.candles-=1;spawnRandomWalker(t,healer?'healer':'teacher',healer?'#8eb989':'#dbb17b',Math.round((t.building==='medic'?9:healer?12:10)*(cand?1.35:1)));t.walkerTimer=MONTH_TIME*(t.building==='medic'?.7:healer?.77:.92);}
        } else if (t.building === 'well') {
          t.walkerTimer -= dt;
          if (t.walkerTimer <= 0) {
            t.walkerTimer = 2.4;
            const supply=60+40*eff;
            for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
              if(dx*dx+dy*dy>17)continue;const n=root(getTile(x+dx,y+dy));
              if(n&&HOMES.includes(n.building)&&!n.burning)n.water=Math.max(n.water||0,supply);
            }
          }
        } else if (t.building === 'watch') {
          t.walkerTimer -= dt * eff;
          if (t.walkerTimer <= 0) {
            spawnRandomWalker(t, 'watch', '#ff6b4a', 18);
            t.walkerTimer = MONTH_TIME*.78;
          }
        } else if(MONUMENTS[t.building]){
          monumentStep(t,dt,eff);monumentEffects(t,dt,eff);
        } else if(t.building==='armory'){
          t.walkerTimer-=dt*eff;
          if((t.out||0)<40&&state.gold>=16){t.brewProgress=(t.brewProgress||0)+dt*eff*2.4;if(t.brewProgress>=100){t.brewProgress=0;state.gold-=8;t.out=(t.out||0)+4;}}
          if(t.walkerTimer<=0&&(t.out||0)>=4){const sent=industrialCart(t,'weapon','barracks','weapons',4);if(sent)t.out-=4;t.walkerTimer=sent?MONTH_TIME*.8:MONTH_TIME*.45;}
        } else if(t.building==='barracks'){
          t.walkerTimer-=dt*eff;
          if(t.walkerTimer<=0){
            if((t.weapons||0)>=1&&(t.soldiers||0)<20&&state.gold>=10){t.weapons-=1;t.soldiers=(t.soldiers||0)+1;state.gold-=10;}
            if((t.soldiers||0)>0)spawnRandomWalker(t,'soldier','#8a9098',14);
            t.walkerTimer=MONTH_TIME*.8;
          }
        } else if(t.building==='taxoffice'){t.walkerTimer-=dt*eff;if(t.walkerTimer<=0){spawnRandomWalker(t,'taxman','#c9b46a',20);t.walkerTimer=MONTH_TIME*.7;}
        } else if(t.building==='court'){t.walkerTimer-=dt*eff;if(t.walkerTimer<=0){spawnRandomWalker(t,'reeve','#a26764',15);t.walkerTimer=MONTH_TIME;}} else if (t.building === 'chapel'||t.building==='church') {
          t.walkerTimer -= dt * eff;
          if (t.walkerTimer <= 0) {
            const candle=(t.candles||0)>=1;if(candle)t.candles-=1;spawnRandomWalker(t,'faith','#c68cff',Math.round((t.building==='church'?23:11)*(candle?1.35:1)));
            t.walkerTimer = MONTH_TIME;
          }
        } else if (t.building === 'farm') {
          if(!t.store){t.store={rye:0,wheat:0,flax:0,hops:0,madder:0};for(const q of farmFields(t))t.store[q.crop||'rye']+=35;}
          t.shipTimer=(t.shipTimer??2)-dt*eff;
          if(t.shipTimer<=0){
            const amt={rye:20,wheat:20,flax:12,hops:10,madder:10};
            const ready=Object.keys(amt).filter(c=>(t.store[c]||0)>=amt[c]).sort((p,q)=>(t.store[q]||0)-(t.store[p]||0));
            const sendCrop=c=>c==='madder'?industrialCart(t,'dye','dyer','dye',10):c==='flax'?industrialCart(t,'flax','weaver','stock',12):c==='hops'?industrialCart(t,'hops','yard','hops',10):industrialCart(t,'cart_grain','yard','grain',20);
            t.fodderTick=(t.fodderTick||0)+1;let sent=null;
            if(t.fodderTick%3===0&&((t.store.rye||0)>=10||(t.store.wheat||0)>=10)&&industrialCart(t,'fodder',['sheepfold','dairy','pigpen'],'stock',10)){const fc=(t.store.rye||0)>=(t.store.wheat||0)?'rye':'wheat';t.store[fc]-=10;sent='fodder';}
            if(!sent)for(const c of ready){if(sendCrop(c)){t.store[c]-=amt[c];sent=c;break;}}
            t.shipTimer=sent?MONTH_TIME*.45:MONTH_TIME*.3;
          }
        } else if(t.building==='carpenter'||t.building==='smithy'){
          const key=t.building==='carpenter'?'furniture':'tools';
          t.walkerTimer-=dt*eff;
          if(t.stock>=8&&(t.out||0)<40){t.brewProgress=(t.brewProgress||0)+dt*eff*3;if(t.brewProgress>=100){t.brewProgress=0;t.stock-=8;t.out=(t.out||0)+4;}}
          if(t.walkerTimer<=0&&(t.out||0)>=4){const sent=industrialCart(t,key,['market','stall'],key,4);if(sent)t.out-=4;t.walkerTimer=sent?MONTH_TIME*.8:MONTH_TIME*.45;}
        } else if(t.building==='orchard'){
          t.walkerTimer-=dt*eff*Math.max(.15,weather.growth);
          if(t.walkerTimer<=0){const sent=industrialCart(t,'fruit',['market','stall'],'fruit',6);t.walkerTimer=sent?MONTH_TIME*.9:MONTH_TIME*.5;}
        } else if(t.building==='bathhouse'||t.building==='scriptorium'){
          t.walkerTimer-=dt*eff;
          if(t.walkerTimer<=0){
            const bath=t.building==='bathhouse';
            const ok=bath?state.grid.slice(Math.max(0,y-6),y+7).some(row=>row.slice(Math.max(0,x-6),x+7).some(q=>q.building==='well'&&!q.burning)):state.grid.slice(Math.max(0,y-8),y+9).some(row=>row.slice(Math.max(0,x-8),x+9).some(q=>['church','chapel'].includes(q.building)&&!q.burning));
            t.served=ok;const cand=ok&&!bath&&(t.candles||0)>=1;if(cand)t.candles-=1;if(ok)spawnRandomWalker(t,bath?'bather':'scribe',bath?'#d9d2bd':'#4d4136',Math.round((bath?12:10)*(cand?1.35:1)));
            t.walkerTimer=MONTH_TIME*(ok?.85:.4);
          }
        } else if(t.building==='yard'){
          t.walkerTimer=(t.walkerTimer||0)-dt*eff;
          if(t.walkerTimer<=0){
            const routes=[['grain','grain_mill','mill','stock',20],['grain','grain_brew','brewery','grain',10],['hops','hops_brew','brewery','stock',10]];
            const start=(t.rawRoute||0)%routes.length;let sent=false;
            for(let i=0;i<routes.length;i++){const j=(start+i)%routes.length,[src,kind,dst,field,n]=routes[j];if((t[src]||0)>=n&&industrialCart(t,kind,dst,field,n)){t[src]-=n;t.rawRoute=j+1;sent=true;break;}}
            t.walkerTimer=MONTH_TIME*(sent?.45:.25);
          }
        } else if(t.building==='brewery'){
          t.walkerTimer-=dt*eff;
          if(t.stock>=10&&(t.grain||0)>=5&&(t.beer||0)<=50){t.brewProgress=(t.brewProgress||0)+dt*eff*3.3;if(t.brewProgress>=100){t.brewProgress=0;t.stock-=10;t.grain-=5;t.beer=(t.beer||0)+10;}}
          if(t.walkerTimer<=0&&(t.beer||0)>=8){const sent=industrialCart(t,'beer','tavern','stock',8);if(sent)t.beer-=8;t.walkerTimer=sent?MONTH_TIME*.9:MONTH_TIME*.5;}
        } else if(t.building==='tavern'){
          t.walkerTimer-=dt*eff;
          if(t.walkerTimer<=0){if(t.stock>=2){t.stock-=2;state.gold+=5;spawnRandomWalker(t,'drink','#d5a24f',14);}t.walkerTimer=MONTH_TIME*.7;}
        } else if(t.building==='apiary'){
          t.walkerTimer-=dt*eff*Math.max(.2,weather.growth)*Math.min(2,.25+.22*plotCount(t,'hives'))*Math.min(1,.4+meadowCount(t.x,t.y)/8);
          if(t.walkerTimer<=0){
            t.cycle=(t.cycle||0)+1;let sent=false;
            if(t.cycle%2)sent=industrialCart(t,'honey',['market','stall'],'stock',6);
            else sent=spawnCartWalker(t,'wax','#d9c37a','chandler',q=>!q.burning&&(q.wax||0)<=60,6,q=>{q.wax=Math.min(80,(q.wax||0)+6);});
            t.walkerTimer=sent?MONTH_TIME*1.1:MONTH_TIME*.5;
          }
        } else if(t.building==='chandler'){
          t.walkerTimer-=dt*eff;
          if((t.wax||0)>=4&&(t.out||0)<40){t.brewProgress=(t.brewProgress||0)+dt*eff*3;if(t.brewProgress>=100){t.brewProgress=0;t.wax-=4;t.out=(t.out||0)+6;}}
          if(t.walkerTimer<=0&&(t.out||0)>=6){const sent=spawnCartWalker(t,'candle','#e8dca0',['church','chapel','school','scriptorium'],q=>!q.burning&&(q.candles||0)<=40,6,q=>{q.candles=Math.min(60,(q.candles||0)+6);});if(sent)t.out-=6;t.walkerTimer=sent?MONTH_TIME*.8:MONTH_TIME*.45;}
        } else if(t.building==='goldsmith'){
          t.walkerTimer-=dt*eff;
          if((t.out||0)<40&&state.gold>=12){t.brewProgress=(t.brewProgress||0)+dt*eff*2.2;if(t.brewProgress>=100){t.brewProgress=0;state.gold-=6;t.out=(t.out||0)+4;}}
          if(t.walkerTimer<=0&&(t.out||0)>=4){const sent=industrialCart(t,'jewel',['market','stall'],'jewel',4);if(sent)t.out-=4;t.walkerTimer=sent?MONTH_TIME*.9:MONTH_TIME*.5;}
        } else if(t.building==='fisher'){
          t.walkerTimer-=dt*eff*Math.max(.35,weather.growth);
          if(t.walkerTimer<=0){const sent=industrialCart(t,'fish','smoke','rawFish',6);t.walkerTimer=sent?MONTH_TIME*.9:MONTH_TIME*.5;}
        } else if(t.building==='fowler'){
          t.walkerTimer-=dt*eff*Math.max(.3,weather.growth);
          if(t.walkerTimer<=0){const sent=industrialCart(t,'game','smoke','stock',4);t.walkerTimer=sent?MONTH_TIME*.75:MONTH_TIME*.5;}
        } else if(t.building==='pigpen'){
          t.walkerTimer-=dt*eff;
          if((t.stock||0)>=8&&(t.out||0)<40){t.brewProgress=(t.brewProgress||0)+dt*eff*2.6*plotFactor(t,'pigyard');if(t.brewProgress>=100){t.brewProgress=0;t.stock-=8;t.out=(t.out||0)+(nearResource(x,y,'forest')?8:6);}}
          if(t.walkerTimer<=0&&(t.out||0)>=4){const sent=industrialCart(t,'game','smoke','stock',4);if(sent)t.out-=4;t.walkerTimer=sent?MONTH_TIME*.7:MONTH_TIME*.4;}
        } else if(t.building==='hunt'||t.building==='smoke'){
          t.walkerTimer-=dt*eff;if(t.walkerTimer<=0){
            if(t.building==='hunt'){
              const game=(state.herds||[]).find(a=>Math.abs(a.x-x)+Math.abs(a.y-y)<7);
              const sent=game&&industrialCart(t,'game','smoke','stock',8);if(sent){game.fright=8;game.tx=game.x+1;game.ty=game.y+1;}
              t.walkerTimer=sent?MONTH_TIME*1.35:MONTH_TIME*.6;
            }else{const fish=(t.rawFish||0)>=6&&(t.stock<8||!t.processFishLast),n=fish?6:8,src=fish?'rawFish':'stock',id=fish?'saltfish':'ham';const sent=(t[src]||0)>=n&&spawnCartWalker(t,id,'#b19373','granary',q=>!q.burning&&q.stock<=GRANARY_LIMIT-n,n,q=>addGranaryFood(q,id,n));if(sent){t[src]-=n;t.processFishLast=fish;}t.walkerTimer=sent?MONTH_TIME:MONTH_TIME*.55;}
          }
        } else if(t.building==='weaver'){
          t.walkerTimer-=dt*eff;
          if((t.wool||0)>=8&&(t.cloth||0)<40){t.brewProgress=(t.brewProgress||0)+dt*eff*3;if(t.brewProgress>=100){t.brewProgress=0;t.wool-=8;t.cloth=(t.cloth||0)+4;}}
          if(t.walkerTimer<=0){
            let did=false;
            if((t.cloth||0)>=4&&industrialCart(t,'cloth','dyer','cloth',4)){t.cloth-=4;did=true;}
            if(!did&&t.stock>=8&&industrialCart(t,'linen',['market','stall'],'linen',8)){t.stock-=8;did=true;}
            t.walkerTimer=did?MONTH_TIME*.55:MONTH_TIME*.4;
          }
        } else if(t.building==='sheepfold'||t.building==='dairy'){
          const sheep=t.building==='sheepfold';t.walkerTimer-=dt*eff;
          if((t.stock||0)>=8&&(t.out||0)<40){t.brewProgress=(t.brewProgress||0)+dt*eff*(sheep?2.4*plotFactor(t,'pasture'):2.8);if(t.brewProgress>=100){t.brewProgress=0;t.stock-=8;t.out=(t.out||0)+(sheep?4:5);}}
          if(t.walkerTimer<=0&&(t.out||0)>=4){const sent=sheep?industrialCart(t,'wool','weaver','wool',4):industrialCart(t,'cheese',['market','stall'],'cheese',4);if(sent)t.out-=4;t.walkerTimer=sent?MONTH_TIME*.8:MONTH_TIME*.45;}
        } else if(t.building==='dyer'){
          t.walkerTimer-=dt*eff;
          if((t.cloth||0)>=4&&(t.dye||0)>=4&&(t.out||0)<40){t.brewProgress=(t.brewProgress||0)+dt*eff*3;if(t.brewProgress>=100){t.brewProgress=0;t.cloth-=4;t.dye-=4;t.out=(t.out||0)+4;}}
          if(t.walkerTimer<=0&&(t.out||0)>=4){const sent=industrialCart(t,'dyed',['market','stall'],'dyed',4);if(sent)t.out-=4;t.walkerTimer=sent?MONTH_TIME*.8:MONTH_TIME*.45;}
        } else if(['claypit','potter'].includes(t.building)){
          t.walkerTimer-=dt*eff;
          if(t.walkerTimer<=0){
            if(t.building==='claypit'){const sent=industrialCart(t,'clay','potter','stock',12);t.walkerTimer=sent?MONTH_TIME*1.1:MONTH_TIME*.5;}
            else if(t.stock>=8){const key=t.building==='potter'?'pottery':'linen';const sent=industrialCart(t,key,['market','stall'],key,8);if(sent)t.stock-=8;t.walkerTimer=sent?MONTH_TIME:MONTH_TIME*.5;}
          }
        } else if(t.building==='mill'||t.building==='bakery'){
          const mill=t.building==='mill', next=mill?'bakery':'granary', limit=mill?120:GRANARY_LIMIT;
          t.walkerTimer-=dt*eff;
          if(t.stock>=10&&t.walkerTimer<=0){
            const cc={n:10},sent=spawnCartWalker(t,mill?'flour':'bread','#c4a276',next,q=>!q.burning&&q.stock<=limit-10,10,q=>{if(mill)q.stock=Math.min(limit,q.stock+cc.n);else addGranaryFood(q,'bread',cc.n);});
             if(sent){if(cartCap(state.walkers[state.walkers.length-1])>1&&t.stock>=15)cc.n=15;t.stock-=cc.n;}
            t.walkerTimer=sent?(mill?MONTH_TIME*.75:MONTH_TIME):MONTH_TIME*.45;
          }
        } else if (t.building === 'market'||t.building==='stall') {
          t.walkerTimer -= dt * eff;
          const slots=marketSlots(t);
          if (t.stock < 30 && slots.includes('food') && t.walkerTimer <= 0) {
            const sent = capCart(c=>spawnCartWalker(t,'buyer','#9fe066','granary',g => g.stock >= 20,30,(target, home) => {const take = Math.min(Math.round(30*c.cap), target.stock);takeGranaryFood(target,take);home.stock += take;}));
            t.walkerTimer = sent ? MONTH_TIME : MONTH_TIME*.5;
          } else if (t.walkerTimer <= 0) {
            t.slotIdx=((t.slotIdx||0)+1)%slots.length;const g=slots[t.slotIdx];let served=false;
            if(g==='food'){if(t.stock>=10){t.stock-=10;state.foodUse=(state.foodUse||0)+10;spawnRandomWalker(t,'food','#62d96b',18,{});served=true;}}
            else if((t[g]||0)>=4){t[g]-=4;spawnRandomWalker(t,'food','#62d96b',18,{[g]:true,nofood:true});served=true;}
            t.walkerTimer = MONTH_TIME*(served?.45:.15);
          }
        }
      }
    }
  }

  state.mergeTimer=(state.mergeTimer||0)-dt;if(state.mergeTimer<=0){mergeEstates();state.mergeTimer=2;}
  state.arrival=(state.arrival||0)-dt;
  if(state.arrival<=0){
    const fi=foodIndex(),housesN=state.grid.flat().filter(t=>t.building==='house'&&t.pop>=1).length;
    state.arrival=MONTH_TIME*(fi>=75?.75:fi>=40?1:fi>=15?1.6:2.4);
    if(!(fi<15&&housesN>=3)){
    const plots=state.grid.flat().filter(t=>t.building==='house'&&t.construction<100&&!(t.settlers>0)).length;
    for(const gate of state.grid.flat().filter(t=>t.gate&&t.building==='road')){
      for(let n=0;n<Math.max(1,Math.min(3,plots));n++){
        const want=t=>{const inbound=state.walkers.filter(w=>w.type==='settlers'&&w.target===t).length;return !t.burning&&(t.app||0)>-8&&(t.construction<100?!(t.settlers>0)&&inbound===0:t.pop+inbound*2<capacity(t));};
        want.allowSites=true;
        const res=findPathToBuilding(gate,'house',want);
        if(!res)break;
        state.walkers.push({mode:'path',type:'settlers',color:'#b59a74',path:res.path,pathIdx:-1,target:res.target,x:gate.x===0?-1:gate.x===mapW-1?mapW:gate.x,y:gate.y===0?-1:gate.y===mapH-1?mapH:gate.y,tx:gate.x,ty:gate.y,progress:0});
      }
    }
    }
  }
  for(const w of state.walkers) nameWalker(w);
  state.streetTimer=(state.streetTimer||0)-dt;
  if(state.streetTimer<=0){
    const homes=state.grid.flat().filter(t=>t.building==='house'&&t.pop>=2&&!t.burning&&hasRoadAccess(t.x,t.y));
    const count=state.walkers.filter(w=>w.type==='resident').length;
    if(count<Math.min(40,Math.ceil(homes.length*1.65))&&homes.length){const t=homes[Math.floor(Math.random()*homes.length)];spawnRandomWalker(t,'resident','#a59876',16);}
    state.streetTimer=1.35;
  }
  // Update walkers
  const walkSpeed = 2.6;
  for (let i = state.walkers.length - 1; i >= 0; i--) {
    const w = state.walkers[i];
    {const a0=getTile(w.x,w.y),b0=getTile(w.tx,w.ty);w.progress += dt * walkSpeed*(1+.25*((a0?.paved?1:0)+(b0?.paved?1:0)));}
    if (w.progress >= 1) {
      w.progress -= 1;
      w.x = w.tx;
      w.y = w.ty;
      const currTile = getTile(w.x, w.y);

      if (w.mode === 'random') {
        if (currTile) applyWalkerEffect(w, currTile);
        w.stepsLeft--;
        if (w.stepsLeft <= 0 || !currTile || currTile.building !== 'road') {
          state.walkers.splice(i, 1);
          continue;
        }
        let opts = neighbors(w.x, w.y).filter(n => n.building === 'road'  && roadLink(currTile,n));
        if (opts.length > 1) {
          opts = opts.filter(n => !(n.x === w.prevX && n.y === w.prevY));
        }
        if (opts.length === 0) {
          state.walkers.splice(i, 1);
          continue;
        }
        const next = opts[Math.floor(Math.random() * opts.length)];
        w.prevX = w.x;
        w.prevY = w.y;
        w.tx = next.x;
        w.ty = next.y;
      } else if (w.mode === 'path') {
        w.pathIdx++;
        if (w.pathIdx >= w.path.length) {
          if(w.type==='settlers' && currTile?.building==='road' && w.target.building==='house' && !w.target.burning && w.target.construction<100){w.target.settlers=(w.target.settlers||0)+2;state.arrived=(state.arrived||0)+2;}
          else if(w.type==='settlers' && currTile?.building==='road' && w.target.building==='house' && !w.target.burning){const n=Math.max(0,Math.min(2,Math.floor(capacity(w.target)-w.target.pop+.00001)));w.target.pop+=n;state.arrived=(state.arrived||0)+n;}
          if((w.type==='timber'||w.type==='stone')&&currTile?.building==='road'&&w.target.building==='yard'&&!w.target.burning&&w.home.building===(w.type==='timber'?'wood':'quarry')&&!w.home.burning)w.onArrive(w.target);
          if((w.type==='builder'||w.type==='laborer')&&w.onArrive&&currTile?.building==='road'&&!w.target.burning)w.onArrive(w.target,w.home);
          const MK=['market','stall'],chain={weapon:['armory','barracks'],jewel:['goldsmith',MK],game:[['hunt','pigpen','fowler'],'smoke'],fish:['fisher','smoke'],saltfish:['smoke','granary'],ham:['smoke','granary'],meat:['smoke','granary'],clay:['claypit','potter'],flax:['farm','weaver'],pottery:['potter',MK],linen:['weaver',MK],cart_grain:['farm','yard'],grain_mill:['yard','mill'],grain_brew:['yard','brewery'],hops_brew:['yard','brewery'],flour:['mill','bakery'],bread:['bakery','granary'],buyer:[MK,'granary'],hops:['farm','yard'],beer:['brewery','tavern'],honey:['apiary',MK],wax:['apiary','chandler'],candle:['chandler',['church','chapel','school','scriptorium']],plank:['wood','carpenter'],ore:['quarry','smithy'],furniture:['carpenter',MK],tools:['smithy',MK],fruit:['orchard',MK],wool:['sheepfold','weaver'],cloth:['weaver','dyer'],dye:['farm','dyer'],dyed:['dyer',MK],cheese:['dairy',MK],fodder:['farm',['sheepfold','dairy','pigpen']]};
          const link=chain[w.type];if(link&&w.onArrive&&currTile?.building==='road'&&[].concat(link[0]).includes(w.home.building)&&[].concat(link[1]).includes(w.target.building)&&!w.target.burning&&!w.home.burning)w.onArrive(w.target,w.home);
          state.walkers.splice(i, 1);
          continue;
        }
        const next = w.path[w.pathIdx];
        if (next.building !== 'road' || (w.pathIdx>0 && (currTile?.building!=='road'||!roadLink(currTile,next)))) {
          state.walkers.splice(i, 1);
          continue;
        }
        w.tx = next.x;
        w.ty = next.y;
      }
    }
  }
}

