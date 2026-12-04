/* TML PROFESSIONAL MULTI-CHART TERMINAL */

const $ = (id) => document.getElementById(id);

const sampleNews = [
  {time:"14:32",market:"GOLD",impact:"HIGH",title:"Gold traders monitor upcoming US inflation data",summary:"Sample headline. Not verified live news.",source:"TML SAMPLE"},
  {time:"14:18",market:"FOREX",impact:"HIGH",title:"Central bank policy outlook remains in focus",summary:"Sample macroeconomic headline.",source:"TML SAMPLE"},
  {time:"13:56",market:"CRYPTO",impact:"MEDIUM",title:"Digital asset market watches regulatory developments",summary:"Sample crypto headline.",source:"TML SAMPLE"},
  {time:"13:20",market:"STOCKS",impact:"MEDIUM",title:"Equity investors prepare for corporate earnings updates",summary:"Sample equity headline.",source:"TML SAMPLE"}
];

const calendarData = [
  ["15:00","US Consumer Sentiment","United States","HIGH"],
  ["17:30","Central Bank Speaker","Euro Area","MEDIUM"],
  ["19:00","Crude Oil Inventories","United States","MEDIUM"]
];

let soundEnabled = true;
let alertCount = 0;
let audioContext = null;

function addTerminalStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .metric-grid { display:none!important; }

    .tml-terminal {
      display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:12px;
      margin:18px 0;
    }

    .tml-chart-card {
      background:#0d151f;
      border:1px solid #26394b;
      border-radius:5px;
      overflow:hidden;
      min-width:0;
    }

    .tml-chart-head {
      height:43px;
      display:flex;
      justify-content:space-between;
      align-items:center;
      padding:0 13px;
      background:#111d29;
      border-bottom:1px solid #26394b;
    }

    .tml-chart-head strong {
      color:#dce8f1;
      font:12px monospace;
    }

    .tml-chart-head span {
      color:#48d5e5;
      font:9px monospace;
    }

    .tml-chart-body {
      height:340px;
      width:100%;
    }

    tv-advanced-chart {
      display:block;
      height:100%;
      width:100%;
    }

    .tml-feed-note {
      color:#91a5b8;
      font-size:10px;
      padding:10px;
      border:1px solid #26394b;
      margin-bottom:12px;
      background:#101a27;
    }

    @media(max-width:700px) {
      .tml-terminal { grid-template-columns:1fr; }
      .tml-chart-body { height:310px; }
    }
  `;
  document.head.appendChild(style);
}

const chartList = [
  {name:"GOLD / US DOLLAR",symbol:"OANDA:XAUUSD",interval:"15"},
  {name:"BITCOIN / US DOLLAR",symbol:"COINBASE:BTCUSD",interval:"15"},
  {name:"EURO / US DOLLAR",symbol:"FX:EURUSD",interval:"15"},
  {name:"APPLE INC.",symbol:"NASDAQ:AAPL",interval:"60"}
];

function createChartWorkspace() {
  const old = document.getElementById("tmlTerminal");
  if (old) old.remove();

  const terminal = document.createElement("section");
  terminal.id = "tmlTerminal";

  const note = document.createElement("div");
  note.className = "tml-feed-note";
  note.textContent =
    "EXTERNAL MARKET CHARTS · TradingView data · Exchange delays may apply.";

  const grid = document.createElement("div");
  grid.className = "tml-terminal";

  chartList.forEach((item,index) => {
    const card = document.createElement("article");
    card.className = "tml-chart-card";

    const head = document.createElement("div");
    head.className = "tml-chart-head";
    head.innerHTML =
      `<strong>${item.name}</strong><span>${item.interval} MIN</span>`;

    const body = document.createElement("div");
    body.className = "tml-chart-body";

    const chart = document.createElement("tv-advanced-chart");
    chart.setAttribute("symbol",item.symbol);
    chart.setAttribute("interval",item.interval);
    chart.setAttribute("theme","dark");
    chart.setAttribute("timezone","Asia/Kolkata");
    chart.setAttribute("locale","en");

    body.appendChild(chart);
    card.append(head,body);
    grid.appendChild(card);
  });

  terminal.append(note,grid);

  const dashboard = document.querySelector(".dashboard-grid");
  if (dashboard) dashboard.before(terminal);
  else document.querySelector(".content").appendChild(terminal);
}

function loadTradingView() {
  const script = document.createElement("script");
  script.type = "module";
  script.src =
    "https://widgets.tradingview-widget.com/w/en/tv-advanced-chart.js";

  script.onload = () => {
    console.log("TML TradingView chart component loaded.");
  };

  script.onerror = () => {
    const note = document.querySelector(".tml-feed-note");
    if(note) note.textContent =
      "TradingView could not load. Check your internet connection and reload.";
  };

  document.head.appendChild(script);
}

function updateClock() {
  const clock = $("clock");
  if(clock) {
    clock.textContent = new Date().toLocaleTimeString("en-GB",{
      hour12:false,
      timeZone:"Asia/Kolkata"
    });
  }
}

function renderNews(filter="ALL") {
  const list = sampleNews.filter(
    n => filter==="ALL" || n.market===filter
  );

  if($("newsList")) {
    $("newsList").innerHTML = list.map(n => `
      <article class="news-item">
        <div class="news-time">${n.time}<br>TODAY</div>
        <div class="news-copy">
          <h3>${n.title}</h3>
          <p>${n.summary}</p>
          <div class="news-meta">
            <span class="tag">${n.market}</span>
            <span class="tag">${n.source}</span>
          </div>
        </div>
        <div class="impact ${n.impact.toLowerCase()}">${n.impact}</div>
      </article>
    `).join("");
  }
}

function renderMarkets() {
  if(!$("marketRows")) return;

  $("marketRows").innerHTML = chartList.map(m => `
    <tr>
      <td>
        <span class="asset-name">${m.symbol}</span>
        <span class="asset-sub">${m.name}</span>
      </td>
      <td colspan="2">See live chart</td>
      <td><span class="status-pill">CHART</span></td>
    </tr>
  `).join("");
}

function renderCalendar() {
  if(!$("calendarPreview")) return;

  $("calendarPreview").innerHTML = calendarData.map(e => `
    <div class="calendar-event">
      <div class="event-time">${e[0]}</div>
      <div>
        <div class="event-name">${e[1]}</div>
        <div class="event-country">${e[2]} · SAMPLE SCHEDULE</div>
      </div>
      <span class="impact-dot ${e[3]==="HIGH"?"high":""}"></span>
    </div>
  `).join("");
}

function toast(message) {
  if(!$("toastStack")) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  $("toastStack").appendChild(el);
  setTimeout(() => el.remove(),3800);
}

function playSiren() {
  if(!soundEnabled) return;

  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if(!Ctx) return;

    audioContext = audioContext || new Ctx();
    if(audioContext.state==="suspended") audioContext.resume();

    const start = audioContext.currentTime;

    [0,.42,.84,1.26].forEach((offset,i) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(i%2===0?760:980,start+offset);
      gain.gain.setValueAtTime(.0001,start+offset);
      gain.gain.exponentialRampToValueAtTime(.08,start+offset+.03);
      gain.gain.exponentialRampToValueAtTime(.0001,start+offset+.34);

      osc.connect(gain);
      gain.connect(audioContext.destination);
      osc.start(start+offset);
      osc.stop(start+offset+.36);
    });
  } catch(e) {
    console.log("Audio unavailable.");
  }
}

function triggerDemoAlert() {
  alertCount++;

  if($("alertCount"))
    $("alertCount").textContent = String(alertCount).padStart(2,"0");

  if($("alertEmpty")) $("alertEmpty").classList.add("hidden");

  if($("recentAlerts")) {
    const item = document.createElement("div");
    item.className = "recent-alert";
    item.innerHTML =
      "<b>TEST ALERT</b><small>Local demonstration only</small>";
    $("recentAlerts").prepend(item);
  }

  if($("alertModalText"))
    $("alertModalText").textContent =
      "This is a local test alert, not a verified market event.";

  if($("alertOverlay")) $("alertOverlay").classList.add("show");

  playSiren();
}

function closeAlert() {
  if($("alertOverlay")) $("alertOverlay").classList.remove("show");
}

function setView(view) {
  const titles = {
    overview:"OVERVIEW",
    news:"GLOBAL NEWS",
    markets:"MARKETS",
    calendar:"ECONOMIC CALENDAR",
    alerts:"ALERT CENTER",
    journal:"TRADER JOURNAL",
    settings:"SETTINGS"
  };

  if($("pageTitle")) $("pageTitle").textContent = titles[view] || "OVERVIEW";

  if($("headingTitle"))
    $("headingTitle").textContent = view==="overview"
      ? "Multi-Chart Terminal"
      : (titles[view] || "OVERVIEW");

  if($("headingSubtitle"))
    $("headingSubtitle").textContent =
      "Multi-market chart workspace and intelligence monitor.";

  document.querySelectorAll(".nav-item").forEach(b =>
    b.classList.toggle("active",b.dataset.view===view)
  );

  if($("sidebar")) $("sidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
}

function bindControls() {
  document.querySelectorAll(".nav-item").forEach(b =>
    b.addEventListener("click",() => setView(b.dataset.view))
  );

  document.querySelectorAll("[data-goto]").forEach(b =>
    b.addEventListener("click",() => setView(b.dataset.goto))
  );

  if($("newsFilters")) {
    $("newsFilters").addEventListener("click",e => {
      const b = e.target.closest("[data-filter]");
      if(!b) return;

      document.querySelectorAll(".pill").forEach(p =>
        p.classList.toggle("active",p===b)
      );

      renderNews(b.dataset.filter);
    });
  }

  ["testAlertBtn","alertTestInline"].forEach(id => {
    if($(id)) $(id).addEventListener("click",triggerDemoAlert);
  });

  ["closeAlert","ackAlert"].forEach(id => {
    if($(id)) $(id).addEventListener("click",closeAlert);
  });

  if($("muteAlert")) {
    $("muteAlert").addEventListener("click",() => {
      soundEnabled = false;
      closeAlert();
      toast("Alert sound muted.");
    });
  }

  if($("soundToggle")) {
    $("soundToggle").addEventListener("click",() => {
      soundEnabled = !soundEnabled;
      $("soundToggle").textContent = soundEnabled ? "🔔" : "🔕";
      toast(soundEnabled ? "Sound enabled." : "Sound muted.");
    });
  }

  if($("menuBtn")) {
    $("menuBtn").addEventListener("click",() =>
      $("sidebar").classList.toggle("open")
    );
  }

  if($("dismissBanner")) {
    $("dismissBanner").addEventListener("click",() =>
      document.querySelector(".demo-banner")?.remove()
    );
  }

  document.addEventListener("keydown",e => {
    if(e.key==="Escape") closeAlert();
  });
}

function initTML() {
  addTerminalStyles();
  createChartWorkspace();
  loadTradingView();

  renderNews();
  renderMarkets();
  renderCalendar();
  bindControls();

  updateClock();
  setInterval(updateClock,1000);
}

initTML();
                                
