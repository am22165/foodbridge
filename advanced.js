/* FoodBridge Advanced Campaign — route planning and resource-management mode. */
(() => {
  const $ = id => document.getElementById(id);
  const stages = [
    {title:'Rush-hour bakery run', subtitle:'Three pickups, one short delivery window.', time:95, fuel:34, capacity:8, cold:false, goal:13, portions:26,
      stops:[
        {id:'bakery',name:'Old Town Bakery',icon:'🥖',kg:4,portions:8,x:18,y:35,fresh:65,kind:'Bakery boxes'},
        {id:'market',name:'Central Market',icon:'🥕',kg:5,portions:10,x:52,y:22,fresh:70,kind:'Fresh vegetables'},
        {id:'cafe',name:'River Café',icon:'🥡',kg:4,portions:8,x:82,y:56,fresh:60,kind:'Prepared meals'}]},
    {title:'Keep it cool',subtitle:'A cold-chain delivery protects prepared meals.',time:115,fuel:39,capacity:9,cold:true,goal:14,portions:28,
      stops:[
        {id:'deli',name:'Green Deli',icon:'🥗',kg:5,portions:10,x:22,y:62,fresh:55,kind:'Chilled meals'},
        {id:'market2',name:'North Market',icon:'🥬',kg:4,portions:8,x:65,y:20,fresh:70,kind:'Leafy vegetables'},
        {id:'cafe2',name:'Canal Café',icon:'🥡',kg:5,portions:10,x:83,y:70,fresh:55,kind:'Prepared meals'}]},
    {title:'The capacity puzzle',subtitle:'The van cannot carry everything at once. Plan two trips.',time:145,fuel:48,capacity:7,cold:false,goal:15,portions:30,
      stops:[
        {id:'bakery3',name:'Sunrise Bakery',icon:'🥐',kg:6,portions:12,x:15,y:25,fresh:90,kind:'Bread crates'},
        {id:'farm',name:'Community Farm',icon:'🥕',kg:5,portions:10,x:58,y:18,fresh:85,kind:'Vegetable boxes'},
        {id:'canteen',name:'School Canteen',icon:'🍱',kg:4,portions:8,x:84,y:58,fresh:75,kind:'Sealed meals'}]},
    {title:'Long-distance rescue',subtitle:'Fuel is limited. Avoid unnecessary detours.',time:155,fuel:35,capacity:9,cold:false,goal:16,portions:32,
      stops:[
        {id:'west',name:'Westside Grocer',icon:'🍎',kg:5,portions:10,x:12,y:52,fresh:100,kind:'Fruit crates'},
        {id:'east',name:'East Kitchen',icon:'🍲',kg:6,portions:12,x:88,y:26,fresh:90,kind:'Hot-meal packs'},
        {id:'south',name:'South Bakery',icon:'🥖',kg:5,portions:10,x:50,y:78,fresh:100,kind:'Bread boxes'}]},
    {title:'City-wide coordination',subtitle:'Use the cold box and manage every resource carefully.',time:180,fuel:45,capacity:10,cold:true,goal:18,portions:36,
      stops:[
        {id:'clinic',name:'Health Centre',icon:'🥣',kg:6,portions:12,x:18,y:20,fresh:60,kind:'Special diet meals'},
        {id:'market5',name:'Riverside Market',icon:'🥦',kg:6,portions:12,x:78,y:18,fresh:75,kind:'Fresh produce'},
        {id:'hotel',name:'Harbour Hotel',icon:'🍱',kg:6,portions:12,x:78,y:72,fresh:65,kind:'Sealed meal trays'}]}
  ];
  const hub={x:50,y:85};
  let stage=0, time=0, fuel=0, cargo=0, cargoPortions=0, position={...hub}, picked=new Map(), delivered=new Set(), cargoItems=[], coldOn=false, failed=false, score=0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)*0.105;
  const fmt=n=>Number(n).toFixed(1);
  function stageData(){return stages[stage];}
  function resetStage(){const s=stageData();time=0;fuel=s.fuel;cargo=0;cargoPortions=0;position={...hub};picked=new Map();delivered=new Set();cargoItems=[];coldOn=s.cold;failed=false;render();}
  function spendTravel(to){const km=dist(position,to), mins=Math.ceil(km*2.2), litres=km*.62;time+=mins;fuel-=litres;position={x:to.x,y:to.y};return {km,mins,litres};}
  function setStatus(msg,kind=''){const el=$('advStatus');el.textContent=msg;el.className='adv-status '+kind;}
  function render(){const s=stageData();$('advStageTitle').textContent=`Operation ${stage+1}: ${s.title}`;$('advStageSub').textContent=s.subtitle;$('advTime').textContent=`${Math.max(0,s.time-time)} min`;$('advFuel').textContent=`${Math.max(0,fuel).toFixed(1)} L`;$('advCargo').textContent=`${cargo.toFixed(1)} / ${s.capacity} kg`;$('advScore').textContent=score;$('advProgress').textContent=`${delivered.size} / ${s.stops.length} delivered`;$('advCold').checked=coldOn;$('advCold').disabled=!s.cold||time>0||cargo>0;
    $('advMapStops').innerHTML=s.stops.map((m,i)=>`<div class="adv-map-stop" style="left:${m.x}%;top:${m.y}%" title="${m.name}">${i+1}</div>`).join('');
    $('advStops').innerHTML=s.stops.map(m=>{const done=delivered.has(m.id), onboard=picked.has(m.id), blocked=done||onboard||failed;return `<article class="adv-stop ${done?'is-done':''} ${onboard?'is-onboard':''}"><div class="adv-stop-icon">${m.icon}</div><div class="adv-stop-main"><b>${m.name}</b><small>${m.kind} · ${m.fresh+(coldOn?30:0)} min freshness</small><span>${m.kg} kg · ${m.portions} portions</span></div><button class="adv-pick" data-pick="${m.id}" ${blocked?'disabled':''}>${done?'Delivered':onboard?'In van':'Pick up'}</button></article>`}).join('');
    $('advCargoList').innerHTML=cargoItems.length?cargoItems.map(m=>`<li>${m.icon} ${m.name} <span>${m.kg} kg · ${Math.max(0,m.freshness-(time-m.pickedAt))} min freshness left</span></li>`).join(''):'<li class="adv-empty">The van is empty.</li>';
    $('advDeliver').disabled=cargo===0||failed;$('advReset').disabled=false;$('advNext').hidden=delivered.size!==s.stops.length||failed;$('advColdNote').textContent=s.cold?'Cold box available: costs 2.0 L at activation and adds 30 minutes of freshness.':'Cold box is not available in this operation.';
    const pct=Math.min(100,(delivered.size/s.stops.length)*100);$('advProgressBar').style.width=pct+'%';$('advVanMarker').style.left=`${position.x}%`;$('advVanMarker').style.top=`${position.y}%`;
    [...document.querySelectorAll('.adv-level')].forEach((el,i)=>{el.classList.toggle('active',i===stage);el.classList.toggle('locked',i>Math.min(4,unlocked-1));el.disabled=i>=unlocked;});
  }
  let unlocked=1;

  const resultKey='foodbridge_advanced_results_v1';
  let savedResults={};
  try{savedResults=JSON.parse(localStorage.getItem(resultKey)||'{}')||{};}catch(e){savedResults={};}
  function saveResults(){try{localStorage.setItem(resultKey,JSON.stringify(savedResults));}catch(e){}}
  function gradeFor(points){return points>=1500?'S':points>=1150?'A':points>=850?'B':points>=550?'C':'D';}
  function renderHomeResults(){
    const names=['Rush hour','Cold chain','Capacity','Fuel saver','City master'];
    const entries=names.map((name,i)=>savedResults[i]||null);
    const completed=entries.filter(Boolean);
    const total=completed.reduce((sum,r)=>sum+(r.score||0),0);
    const kg=completed.reduce((sum,r)=>sum+(r.kg||0),0);
    const grades=completed.map(r=>r.grade);
    const order=['S','A','B','C','D'];
    const best=grades.length?grades.sort((a,b)=>order.indexOf(a)-order.indexOf(b))[0]:'—';
    const set=(id,value)=>{const el=$(id);if(el)el.textContent=value;};
    set('homeCampaignScore',String(total));
    set('homeOpsCleared',`${completed.length} / 5`);
    set('homeBestGrade',best);
    set('homeFoodKg',`${kg.toFixed(1)} kg`);
    const rows=$('homeResultsRows');
    if(rows)rows.innerHTML=entries.map((r,i)=>r
      ? `<tr><td>${names[i]}</td><td><span class="result-complete">Completed</span></td><td>${r.score}</td><td><b>${r.grade}</b></td></tr>`
      : `<tr><td>${names[i]}</td><td><span class="result-pending">Not completed</span></td><td>—</td><td>—</td></tr>`
    ).join('');
  }
  renderHomeResults();
  function pickup(id){if(failed)return;const m=stageData().stops.find(x=>x.id===id);if(!m||delivered.has(id)||picked.has(id))return; if(cargo+m.kg>stageData().capacity){setStatus(`Capacity exceeded. Deliver the current load before collecting ${m.name}.` ,'warning');return;}const trip=spendTravel(m);if(fuel<0||time>stageData().time){fail('The van ran out of resources on the way. Restart this operation and plan a shorter route.');return;}picked.set(id,m);const item={...m,pickedAt:time,freshness:m.fresh+(coldOn?30:0)};cargoItems.push(item);cargo+=m.kg;cargoPortions+=m.portions;setStatus(`Picked up ${m.kg} kg from ${m.name}. Travelled ${fmt(trip.km)} km in ${trip.mins} min.`);render();}
  function deliver(){if(!cargo||failed)return;const trip=spendTravel(hub);if(fuel<0||time>stageData().time){fail('The delivery hub was reached too late or the van ran out of fuel. Restart and change your route.');return;}const spoiled=cargoItems.filter(m=>time-m.pickedAt>m.freshness);if(spoiled.length){fail(`${spoiled.map(m=>m.name).join(', ')} exceeded its freshness window. The load was rejected. Restart and deliver sooner.`);return;}cargoItems.forEach(m=>{delivered.add(m.id);picked.delete(m.id);});score+=cargoPortions*10+Math.round(fuel*2);setStatus(`Successful hub delivery: ${cargo.toFixed(1)} kg and ${cargoPortions} portions. Return distance ${fmt(trip.km)} km.`,'success');cargo=0;cargoPortions=0;cargoItems=[];render();if(delivered.size===stageData().stops.length){unlocked=Math.max(unlocked,Math.min(5,stage+2));score+=250;const opKg=stageData().stops.reduce((sum,m)=>sum+m.kg,0);savedResults[stage]={score:score,grade:gradeFor(score),kg:opKg,completedAt:new Date().toISOString()};saveResults();renderHomeResults();setStatus(`Operation complete! All ${delivered.size} pickups delivered. Bonus: 250 points. Grade ${gradeFor(score)}. Next operation unlocked.`,'success');render();}}
  function fail(msg){failed=true;setStatus(msg,'warning');render();}
  function selectStage(i){if(i>=unlocked)return;stage=i;resetStage();setStatus(`Operation ${i+1} ready. Plan your pickups and return to the hub before the limits run out.`);}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(b)pickup(b.dataset.pick);});
  $('advDeliver').addEventListener('click',deliver);$('advReset').addEventListener('click',()=>{resetStage();setStatus('Operation restarted. Try a different pickup order.');});$('advNext').addEventListener('click',()=>{if(stage<4&&stage+1<unlocked)selectStage(stage+1);else if(stage<4){selectStage(stage+1);}});
  document.querySelectorAll('.adv-level').forEach(b=>b.addEventListener('click',()=>selectStage(Number(b.dataset.level))));
  $('advCold').addEventListener('change',e=>{if(!stageData().cold||time>0||cargo>0)return;coldOn=e.target.checked;if(coldOn)fuel-=2;else fuel+=2;render();setStatus(coldOn?'Cold box activated: +30 min freshness, -2.0 L fuel.':'Cold box switched off. Fuel restored.');});
  resetStage();setStatus('Choose a pickup. Watch capacity, fuel, time and freshness.');
})();
