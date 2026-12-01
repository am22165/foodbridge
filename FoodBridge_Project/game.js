const missions = {
  bakery: {name:"Bakery surplus", kg:6, portions:12, x:"16%", y:"62%"},
  market: {name:"Market vegetables", kg:4, portions:8, x:"48%", y:"32%"},
  cafe: {name:"Café surplus", kg:3, portions:6, x:"78%", y:"55%"}
};
const completed = new Set();
const $ = id => document.getElementById(id);
const buttons = [...document.querySelectorAll("[data-mission]")];

function totals(){
  let kg=0, portions=0;
  completed.forEach(id=>{kg+=missions[id].kg; portions+=missions[id].portions;});
  $("weight").textContent=kg.toFixed(1);
  $("portions").textContent=portions;
  $("missionCount").textContent=`${completed.size} / 3`;
}
function addLog(m){
  const list=$("activityLog");
  const empty=list.querySelector(".empty-log");
  if(empty) empty.remove();
  const li=document.createElement("li");
  li.innerHTML=`<b>${m.name}</b> — ${m.kg} kg rescued, ${m.portions} portions delivered`;
  list.prepend(li);
}
function deliver(id){
  if(completed.has(id)) return;
  const m=missions[id];
  completed.add(id);
  const card=$(`card-${id}`);
  card.classList.add("done");
  const button=card.querySelector("button");
  button.disabled=true;
  button.textContent="✓ Delivered";
  $("van").style.left=m.x;
  $("van").style.bottom=m.y;
  totals();
  addLog(m);
  $("status").textContent=`${m.name} completed. ${m.kg} kg of food and ${m.portions} portions delivered to the community hub.`;
  if(completed.size===3){
    $("completion").hidden=false;
    $("status").textContent="All rescue missions completed. Great work!";
    $("completion").scrollIntoView({behavior:"smooth",block:"nearest"});
  }
}
function resetDay(){
  completed.clear();
  buttons.forEach(b=>{b.disabled=false;b.innerHTML='Collect food <span>→</span>';});
  Object.keys(missions).forEach(id=>$(`card-${id}`).classList.remove("done"));
  $("van").style.left="7%";
  $("van").style.bottom="20px";
  $("activityLog").innerHTML='<li class="empty-log">No pickups yet. Choose a mission to begin.</li>';
  $("completion").hidden=true;
  $("status").textContent="A new rescue day has started. Select a pickup mission to begin.";
  totals();
}
buttons.forEach(b=>b.addEventListener("click",()=>deliver(b.dataset.mission)));
$("resetTop").addEventListener("click",resetDay);
$("resetComplete").addEventListener("click",resetDay);
totals();
