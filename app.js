// TML Trader Intelligence — frontend prototype (sample data only).
const sampleNews = [
  {time:"14:32",market:"GOLD",impact:"HIGH",title:"Gold traders monitor upcoming US inflation data",summary:"A sample headline showing how a macro event can be linked to XAUUSD.",source:"TML DEMO DESK"},
  {time:"14:18",market:"FOREX",impact:"HIGH",title:"Central bank policy outlook remains in focus",summary:"Policy expectations can influence currency volatility and bond yields.",source:"TML DEMO DESK"},
  {time:"13:56",market:"CRYPTO",impact:"MEDIUM",title:"Digital asset market watches regulatory developments",summary:"Regulatory headlines may affect sentiment across major crypto assets.",source:"TML DEMO DESK"},
  {time:"13:20",market:"STOCKS",impact:"MEDIUM",title:"Equity investors prepare for corporate earnings updates",summary:"Company guidance and earnings surprises can move individual shares.",source:"TML DEMO DESK"},
  {time:"12:45",market:"FOREX",impact:"LOW",title:"EUR/USD trades in a narrow illustrative range",summary:"A routine market update with no verified live quote attached.",source:"TML DEMO DESK"},
  {time:"12:10",market:"GOLD",impact:"LOW",title:"Gold watchlist level updated in local demo view",summary:"Use your own verified market feed when connecting a provider.",source:"TML DEMO DESK"}
];
const marketData = [
  ["XAUUSD","Gold / US Dollar","2,348.60","+0.42%","UP"],["BTCUSD","Bitcoin / US Dollar","67,420.00","-0.18%","DOWN"],["EURUSD","Euro / US Dollar","1.08426","+0.11%","UP"],["GBPUSD","British Pound / US Dollar","1.27140","+0.08%","UP"],["AAPL","Apple Inc.","189.84","+0.31%","UP"],["NIFTY 50","India Index","22,450.20","-0.06%","DOWN"]
];
const calendarData = [
  ["15:00","US Consumer Sentiment","United States","HIGH"],["17:30","Central Bank Speaker","Euro Area","MEDIUM"],["19:00","Crude Oil Inventories","United States","MEDIUM"]
];
let activeFilter = "ALL";
let soundEnabled = true;
let alertCount = 0;
let audioContext = null;

const $ = (id) => document.getElementById(id);
function updateClock(){ const now=new Date(); $("clock").textContent=now.toLocaleTimeString("en-GB",{hour12:false}); }
setInterval(updateClock,1000); updateClock();

function renderNews(filter="ALL"){
  const list=sampleNews.filter(n=>filter==="ALL"||n.market===filter);
  $("newsList").innerHTML=list.map(n=>`<article class="news-item"><div class="news-time">${n.time}<br><span style="color:#526579">TODAY</span></div><div class="news-copy"><h3>${n.title}</h3><p>${n.summary}</p><div class="news-meta"><span class="tag">${n.market}</span><span class="tag">${n.source}</span></div></div><div class="impact ${n.impact.toLowerCase()}">${n.impact}</div></article>`).join("");
}
function renderMarkets(){
  $("marketRows").innerHTML=marketData.slice(0,5).map(m=>`<tr><td><span class="asset-name">${m[0]}</span><span class="asset-sub">${m[1]}</span></td><td>${m[2]}</td><td class="${m[4]==="UP"?"positive":"negative"}">${m[3]}</td><td><span class="status-pill">${m[4]}</span></td></tr>`).join("");
}
function renderCalendar(){
  $("calendarPreview").innerHTML=calendarData.map(e=>`<div class="calendar-event"><div class="event-time">${e[0]}</div><div><div class="event-name">${e[1]}</div><div class="event-country">${e[2]} · DEMO SCHEDULE</div></div><span class="impact-dot ${e[3]==="HIGH"?"high":""}" title="${e[3]} impact"></span></div>`).join("");
}
function toast(message){const el=document.createElement("div");el.className="toast";el.textContent=message;$("toastStack").appendChild(el);setTimeout(()=>el.remove(),3800);}
function playSiren(){
  if(!soundEnabled){toast("Sound is muted. Visual alert is still active.");return;}
  try{
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx){toast("Audio is not supported by this browser.");return;}
    audioContext=audioContext||new Ctx();
    if(audioContext.state==="suspended") audioContext.resume();
    const start=audioContext.currentTime;
    [0,0.42,0.84,1.26].forEach((offset,i)=>{
      const osc=audioContext.createOscillator(), gain=audioContext.createGain();
      osc.type="sawtooth";osc.frequency.setValueAtTime(i%2===0?760:980,start+offset);
      gain.gain.setValueAtTime(0.0001,start+offset);gain.gain.exponentialRampToValueAtTime(0.11,start+offset+0.03);gain.gain.exponentialRampToValueAtTime(0.0001,start+offset+0.34);
      osc.connect(gain);gain.connect(audioContext.destination);osc.start(start+offset);osc.stop(start+offset+0.36);
    });
  }catch(e){toast("Could not play alert audio in this browser.");}
}
function speakAlert(){
  if(!soundEnabled||!("speechSynthesis" in window))return;
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance("High priority market event detected. Please review the source and details.");
  utterance.rate=0.92;utterance.pitch=0.9;window.speechSynthesis.speak(utterance);
}
function triggerDemoAlert(){
  alertCount++;$("alertCount").textContent=String(alertCount).padStart(2,"0");
  $("alertEmpty").classList.add("hidden");
  const item=document.createElement("div");item.className="recent-alert";
  item.innerHTML=`<b>HIGH PRIORITY · DEMO EVENT</b><small>${new Date().toLocaleTimeString()} · Sample alert generated locally</small>`;
  $("recentAlerts").prepend(item);
  $("alertModalText").textContent="This is a locally generated test alert. It does not represent a verified live market event.";
  $("alertOverlay").classList.add("show");
  playSiren();setTimeout(speakAlert,1550);
}
function closeAlert(){ $("alertOverlay").classList.remove("show"); }
function setView(view){
  const titles={overview:"OVERVIEW",news:"GLOBAL NEWS",markets:"MARKETS",calendar:"ECONOMIC CALENDAR",alerts:"ALERT CENTER",journal:"TRADER JOURNAL",settings:"SETTINGS"};
  $("pageTitle").textContent=titles[view]||"OVERVIEW";
  $("headingTitle").textContent=view==="overview"?"Market Overview":(titles[view]||"Overview").replace("GLOBAL NEWS","Global News").replace("ECONOMIC CALENDAR","Economic Calendar").replace("ALERT CENTER","Alert Center").replace("TRADER JOURNAL","Trader Journal").replace("MARKETS","Markets").replace("SETTINGS","Settings");
  $("headingSubtitle").textContent=view==="overview"?"A unified view of market activity, news flow and risk events.":`The ${view.replace("-"," ")} workspace is part of the TML prototype.`;
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  $("sidebar").classList.remove("open");
  if(view!=="overview")toast(`${titles[view]} selected — module layout will be expanded in the next build.`);
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.goto)));
$("newsFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".pill").forEach(p=>p.classList.toggle("active",p===b));renderNews(activeFilter);});
$("testAlertBtn").addEventListener("click",triggerDemoAlert);
$("alertTestInline").addEventListener("click",triggerDemoAlert);
$("closeAlert").addEventListener("click",closeAlert);
$("ackAlert").addEventListener("click",closeAlert);
$("muteAlert").addEventListener("click",()=>{soundEnabled=false;$("soundToggle").textContent="🔕";if("speechSynthesis"in window)window.speechSynthesis.cancel();closeAlert();toast("Alert sound muted.");});
$("soundToggle").addEventListener("click",()=>{soundEnabled=!soundEnabled;$("soundToggle").textContent=soundEnabled?"🔔":"🔕";if(!soundEnabled&&"speechSynthesis"in window)window.speechSynthesis.cancel();toast(soundEnabled?"Sound alerts enabled.":"Sound alerts muted.");});
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("dismissBanner").addEventListener("click",()=>document.querySelector(".demo-banner").remove());
$("alertOverlay").addEventListener("click",e=>{if(e.target===$("alertOverlay"))closeAlert();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeAlert();});
renderNews();renderMarkets();renderCalendar();
