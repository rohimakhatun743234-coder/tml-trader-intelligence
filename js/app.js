const $ = (id) => document.getElementById(id);

// CLOCK
function updateClock() {
  const now = new Date();

  $("clock").textContent = now.toLocaleTimeString("en-GB");

  $("dateLabel").textContent = now.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

setInterval(updateClock, 1000);
updateClock();

// STATUS
function setStatus(message) {
  $("dataStatus").textContent = message;
}

// TRADINGVIEW CHARTS
function loadChart(container, symbol) {
  const element = $(container);

  if (!window.TradingView) {
    element.textContent = "TradingView library unavailable.";
    return;
  }

  new TradingView.widget({
    autosize: true,
    symbol: symbol,
    interval: "60",
    timezone: "Asia/Kolkata",
    theme: "dark",
    style: "1",
    locale: "en",
    enable_publishing: false,
    allow_symbol_change: true,
    hide_side_toolbar: false,
    withdateranges: true,
    details: true,
    container_id: container
  });
}

function initCharts() {
  loadChart("goldChart", "OANDA:XAUUSD");
  loadChart("btcChart", "COINBASE:BTCUSD");
  loadChart("fxChart", "FX:EURUSD");
  loadChart("stockChart", "NASDAQ:AAPL");
}

// CRYPTO DATA - COINGECKO
async function loadCrypto() {
  try {
    const url =
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true";

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Crypto API error: " + response.status);
    }

    const data = await response.json();

    const btc = data.bitcoin;
    const eth = data.ethereum;

    $("btcPrice").textContent =
      money(btc.usd);

    $("ethPrice").textContent =
      money(eth.usd);

    showChange("btcChange", btc.usd_24h_change);
    showChange("ethChange", eth.usd_24h_change);

  } catch (error) {
    $("btcPrice").textContent = "Unavailable";
    $("ethPrice").textContent = "Unavailable";

    $("btcChange").textContent = "Data unavailable";
    $("ethChange").textContent = "Data unavailable";

    console.error(error);
  }
}

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(value);
}

function showChange(id, value) {
  const element = $(id);

  if (typeof value !== "number") {
    element.textContent = "Change unavailable";
    return;
  }

  element.textContent =
    `${value >= 0 ? "▲ +" : "▼ "}${value.toFixed(2)}% · 24h`;

  element.className =
    "metric-change " + (value < 0 ? "down" : "");
}

// FOREX REFERENCE RATE - FRANKFURTER
async function loadFX() {
  try {
    const url =
      "https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD";

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("FX API error: " + response.status);
    }

    const data = await response.json();

    $("eurusdPrice").textContent =
      Number(data.rates.USD).toFixed(5);

  } catch (error) {
    $("eurusdPrice").textContent = "Unavailable";
    console.error(error);
  }
}

// GLOBAL NEWS - GDELT
async function loadNews() {
  const feed = $("newsFeed");

  feed.innerHTML =
    '<div class="loading">Loading global headlines...</div>';

  try {
    const query = encodeURIComponent(
      "(gold OR forex OR bitcoin OR stock market OR Federal Reserve OR inflation)"
    );

    const url =
      `https://api.gdeltproject.org/api/v2/doc/doc?query=${query}&mode=ArtList&format=json&maxrecords=15&sort=DateDesc`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("News API error: " + response.status);
    }

    const data = await response.json();
    const articles = data.articles || [];

    if (articles.length === 0) {
      feed.innerHTML =
        '<div class="empty">No headlines available.</div>';
      return;
    }

    feed.innerHTML = "";

    articles.forEach(article => {
      const item = document.createElement("article");
      item.className = "news-item";

      const link = document.createElement("a");

      link.href = article.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent =
        article.title || "Untitled headline";

      const meta = document.createElement("div");
      meta.className = "news-meta";

      const source = document.createElement("span");
      source.className = "news-source";
      source.textContent =
        article.domain || "News source";

      const date = document.createElement("span");
      date.textContent =
        formatNewsDate(article.seendate);

      meta.append(source, date);
      item.append(link, meta);

      feed.append(item);
    });

  } catch (error) {
    feed.innerHTML =
      '<div class="empty">News feed unavailable. Try again later.</div>';

    console.error(error);
  }
}

function formatNewsDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-GB");
}

// ALERT HISTORY
function addAlert(message) {
  const log = $("alertLog");

  const empty = log.querySelector(".empty");

  if (empty) {
    empty.remove();
  }

  const entry = document.createElement("div");
  entry.className = "alert-entry";

  const text = document.createElement("span");
  text.textContent = message;

  const time = document.createElement("time");
  time.textContent =
    new Date().toLocaleString("en-GB");

  entry.append(text, time);
  log.prepend(entry);
}

// BROWSER NOTIFICATIONS
$("notifyBtn").addEventListener("click", async () => {
  if (!("Notification" in window)) {
    addAlert("Browser notifications are not supported.");
    return;
  }

  const permission =
    await Notification.requestPermission();

  if (permission === "granted") {
    new Notification("TML Trader Intelligence", {
      body: "Browser notifications enabled."
    });

    addAlert("Browser notifications enabled.");
    $("notifyBtn").textContent = "Enabled";

  } else {
    addAlert("Notification permission not granted.");
  }
});

// SOUND ALERT
$("soundBtn").addEventListener("click", async () => {
  try {
    const AudioClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioClass) {
      throw new Error("Audio not supported");
    }

    const audio = new AudioClass();

    if (audio.state === "suspended") {
      await audio.resume();
    }

    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 880;
    gain.gain.value = 0.08;

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start();

    setTimeout(() => {
      oscillator.stop();
      audio.close();
    }, 450);

    addAlert("Test sound played.");

  } catch (error) {
    addAlert("Sound unavailable in this browser.");
    console.error(error);
  }
});

// TRADER JOURNAL
$("saveNote").addEventListener("click", () => {
  const note = $("journalNote").value.trim();

  if (!note) {
    $("savedNote").textContent =
      "Write a note before saving.";
    return;
  }

  try {
    localStorage.setItem("tml-trader-note", note);

    $("savedNote").textContent =
      "Note saved in this browser.";

  } catch (error) {
    $("savedNote").textContent =
      "Could not save note.";
  }
});

try {
  $("journalNote").value =
    localStorage.getItem("tml-trader-note") || "";
} catch (error) {
  console.error(error);
}

async function refreshData() {
  setStatus("Updating market intelligence...");
  $("lastUpdated").textContent = "Updating...";

  await Promise.allSettled([
    loadCrypto(),
    loadFX(),
    loadNews(),
    titanLoadMarketData()
  ]);

  $("lastUpdated").textContent =
    "Updated " + new Date().toLocaleTimeString("en-GB");
}{
  setStatus("Updating data from providers...");

  $("lastUpdated").textContent = "Updating...";

  await Promise.allSettled([
    loadCrypto(),
    loadFX(),
    loadNews()
  ]);

  $("lastUpdated").textContent =
    "Updated " + new Date().toLocaleTimeString("en-GB");

  setStatus(
    "Refresh completed · Provider delays and limits may apply."
  );
}

// REFRESH BUTTON
$("refreshBtn").addEventListener(
  "click",
  refreshData
);

// TML TITAN MARKET DATA CONFIG
const TITAN_CONFIG = {
  apiUrl: "https://mndbtzexkwgjxtxwgocu.supabase.co/functions/v1/market-feed",
  symbol: "XAUUSD",
  interval: "5min",
  anonKey: "sb_publishable_RZ2wRS758ZXlGXZ2rrcU9Q__CP_DM1c"
};

// LOAD MARKET DATA
async function titanLoadMarketData() {
  try {
    const params = new URLSearchParams({
      symbol: TITAN_CONFIG.symbol,
      interval: TITAN_CONFIG.interval
    });

    const response = await fetch(
      `${TITAN_CONFIG.apiUrl}?${params.toString()}`,
      {
        headers: {
          apikey: TITAN_CONFIG.anonKey,
          Authorization: `Bearer ${TITAN_CONFIG.anonKey}`
        }
      }
    );

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const result = await response.json();

    if (!Array.isArray(result.candles)) {
      throw new Error("Invalid market data");
    }

    window.TML_MARKET_DATA = result;

    const fresh =
      result.verification?.freshness_status ===
      "FRESH_BY_TIMESTAMP";

    setStatus(
      fresh
        ? "XAUUSD DATA RECEIVED · LIVE UNVERIFIED"
        : "XAUUSD DATA STALE · CHECK CONNECTION"
    );

    document.dispatchEvent(
      new CustomEvent("tml-market-data-updated", {
        detail: result
      })
    );

    console.log("TML TITAN MARKET DATA:", result);

  } catch (error) {
    setStatus("SUPABASE CONNECTION ERROR");
    console.error("TML MARKET DATA ERROR:", error);
  }
}

// START TML TITAN
initCharts();
refreshData();
setInterval(refreshData, 120000);

// Refresh every 2 minutes
setInterval(refreshData, 120000);
const TITAN_CONFIG = {
  apiUrl: "https://mndbtzexkwgjxtxwgocu.supabase.co/functions/v1/market-feed",
  symbol: "XAUUSD",
  interval: "5min",
  anonKey: "sb_publishable_RZ2wRS758ZXlGXZ2rrcU9Q__CP_DM1c"
};
async function titanLoadMarketData() {
  const status = document.getElementById("market-status");

  try {
    if (status) status.textContent = "CONNECTING...";

    const response = await fetch(
      `${TITAN_CONFIG.apiUrl}?symbol=${TITAN_CONFIG.symbol}&interval=${TITAN_CONFIG.interval}`
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();

    if (!result.candles || !Array.isArray(result.candles)) {
      throw new Error("Invalid market data");
    }

    window.TML_MARKET_DATA = result;

    if (status) {
      status.textContent = result.verification?.freshness_status ===
        "FRESH_BY_TIMESTAMP"
        ? "DATA RECEIVED · LIVE UNVERIFIED"
        : "STALE DATA WARNING";
    }

    document.dispatchEvent(
      new CustomEvent("tml-market-data-updated", {
        detail: result
      })
    );

    console.log("TML MARKET DATA:", result);

  } catch (error) {
    if (status) status.textContent = "CONNECTION ERROR";
    console.error("TML DATA ERROR:", error);
  }
}

titanLoadMarketData();

