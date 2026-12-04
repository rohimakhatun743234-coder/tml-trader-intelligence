/* ==========================================
   TML GOLD ORBIT
   HOLOGRAPHIC GLOBAL GOLD INTELLIGENCE
========================================== */

(() => {
  "use strict";

  const API = "https://api.gold-api.com/price/XAU";

  const MARKETS = [
    { city: "New York", country: "USA", currency: "USD", lat: 40.7128, lng: -74.0060 },
    { city: "London", country: "UK", currency: "GBP", lat: 51.5072, lng: -0.1276 },
    { city: "Mumbai", country: "India", currency: "INR", lat: 19.0760, lng: 72.8777 },
    { city: "Dubai", country: "UAE", currency: "USD", lat: 25.2048, lng: 55.2708 },
    { city: "Tokyo", country: "Japan", currency: "JPY", lat: 35.6762, lng: 139.6503 },
    { city: "Shanghai", country: "China", currency: "CNY", lat: 31.2304, lng: 121.4737 },
    { city: "Singapore", country: "Singapore", currency: "SGD", lat: 1.3521, lng: 103.8198 },
    { city: "Zurich", country: "Switzerland", currency: "CHF", lat: 47.3769, lng: 8.5417 },
    { city: "Sydney", country: "Australia", currency: "AUD", lat: -33.8688, lng: 151.2093 }
  ];

  const state = {
    globe: null,
    prices: {},
    sessionStart: {},
    previous: {},
    updatedAt: null,
    loading: false
  };

  const $ = id => document.getElementById(id);

  function money(value, currency) {
    if (!Number.isFinite(value)) return "--";

    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "JPY" ? 0 : 2
    }).format(value);
  }

  function percent(value) {
    if (!Number.isFinite(value)) return "--";

    return `${value >= 0 ? "+" : ""}${value.toFixed(3)}%`;
  }

  function sessionChange(currency, price) {
    if (!state.sessionStart[currency]) {
      state.sessionStart[currency] = price;
    }

    const start = state.sessionStart[currency];

    return ((price - start) / start) * 100;
  }

  function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
  }

  function setClass(element, value) {
    if (!element) return;

    element.classList.remove(
      "orbit-up",
      "orbit-down",
      "orbit-neutral"
    );

    element.classList.add(
      value > 0.0001 ? "orbit-up" :
      value < -0.0001 ? "orbit-down" :
      "orbit-neutral"
    );
  }

  // GLOBAL SPOT PRICE

  async function fetchGoldPrice() {
    const response = await fetch(API, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Gold API unavailable: " + response.status);
    }

    const data = await response.json();

    if (!Number.isFinite(Number(data.price))) {
      throw new Error("Invalid gold price response");
    }

    return data;
  }

  // LOCAL CURRENCY PRICE

  async function fetchCurrencyPrice(currency) {
    const response = await fetch(
      `${API}/${encodeURIComponent(currency)}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error(`${currency} feed unavailable`);
    }

    const data = await response.json();

    if (!Number.isFinite(Number(data.price))) {
      throw new Error(`Invalid ${currency} price`);
    }

    return data;
  }

  // MAIN PRICE DISPLAY

  function updateMainPrice(data) {
    const price = Number(data.price);
    const change = sessionChange("USD", price);

    setText("orbitGoldPrice", money(price, "USD") + " / oz");
    setText(
      "orbitGoldChange",
      `Session move: ${percent(change)}`
    );

    const changeElement = $("orbitGoldChange");
    setClass(changeElement, change);

    setText(
      "orbitUpdated",
      data.updatedAt
        ? new Date(data.updatedAt).toLocaleTimeString()
        : "Timestamp unavailable"
    );

    // These are benchmarks, not highest/lowest country prices.
    setText("orbitHighest", "USD / Troy Ounce");
    setText("orbitLowest", `${MARKETS.length} Currency Quotes`);
  }

  // MARKET TABLE

  function updateTable() {
    const table = $("orbitMarketRows");
    if (!table) return;

    table.innerHTML = "";

    MARKETS.forEach(market => {
      const priceData = state.prices[market.currency];

      const tr = document.createElement("tr");

      if (!priceData) {
        tr.innerHTML = `
          <td>${market.city}</td>
          <td>${market.currency}</td>
          <td>Unavailable</td>
          <td>--</td>
          <td class="orbit-neutral">WAITING</td>
        `;

        table.appendChild(tr);
        return;
      }

      const price = Number(priceData.price);
      const change = sessionChange(market.currency, price);

      const status =
        change > 0.0001 ? "UP" :
        change < -0.0001 ? "DOWN" : "STABLE";

      const changeClass =
        change > 0.0001 ? "orbit-up" :
        change < -0.0001 ? "orbit-down" :
        "orbit-neutral";

      const values = [
        market.city,
        market.currency,
        money(price, market.currency),
        percent(change),
        status
      ];

      values.forEach((value, index) => {
        const td = document.createElement("td");
        td.textContent = value;

        if (index >= 3) {
          td.className = changeClass;
        }

        tr.appendChild(td);
      });

      table.appendChild(tr);
    });
  }

  // HOLOGRAPHIC GLOBE

  function initializeGlobe() {
    const container = $("goldGlobe");

    if (!container || typeof window.Globe !== "function") {
      setText("orbitUpdated", "Globe library unavailable");
      return;
    }

    if (state.globe) return;

    state.globe = window.Globe()(container)
      .width(container.clientWidth)
      .height(container.clientHeight || 440)
      .backgroundColor("rgba(0,0,0,0)")
      .globeImageUrl(
        "https://unpkg.com/three-globe/example/img/earth-night.jpg"
      )
      .bumpImageUrl(
        "https://unpkg.com/three-globe/example/img/earth-topology.png"
      )
      .showAtmosphere(true)
      .atmosphereColor("#d7a94e")
      .atmosphereAltitude(0.18)
      .pointsData(MARKETS)
      .pointLat("lat")
      .pointLng("lng")
      .pointAltitude(0.035)
      .pointRadius(0.38)
      .pointResolution(12)
      .pointColor(() => "#f1c66c")
      .pointLabel(m => `
        <div style="
          background:#080e1a;
          color:#edc66d;
          padding:10px;
          border:1px solid #b18a42;
          border-radius:8px;
        ">
          <b>${m.city}</b><br>
          ${m.country}<br>
          Currency: ${m.currency}
        </div>
      `)
      .labelsData(MARKETS)
      .labelLat("lat")
      .labelLng("lng")
      .labelText("city")
      .labelSize(0.65)
      .labelDotRadius(0.25)
      .labelColor(() => "#f1c66c")
      .labelResolution(3)
      .onPointClick(market => {
        const price = state.prices[market.currency];

        if (price) {
          setText(
            "orbitUpdated",
            `${market.city}: ${money(
              Number(price.price),
              market.currency
            )} / oz`
          );
        }
      });

    state.globe.controls().autoRotate = true;
    state.globe.controls().autoRotateSpeed = 0.35;
    state.globe.controls().enableZoom = true;

    state.globe.pointOfView({
      lat: 20,
      lng: 30,
      altitude: 2.2
    });

    window.addEventListener("resize", () => {
      if (!state.globe || !container.clientWidth) return;

      state.globe
        .width(container.clientWidth)
        .height(container.clientHeight || 440);
    });
  }

  // FETCH ALL MARKET QUOTES

  async function refreshOrbit() {
    if (state.loading) return;

    state.loading = true;

    try {
      const results = await Promise.allSettled([
        fetchGoldPrice(),
        ...[...new Set(MARKETS.map(m => m.currency))]
          .map(fetchCurrencyPrice)
      ]);

      const goldResult = results[0];

      if (goldResult.status === "fulfilled") {
        state.previous.USD = state.prices.USD?.price;
        state.prices.USD = goldResult.value;
        updateMainPrice(goldResult.value);
      }

      const currencies = [
        ...new Set(MARKETS.map(m => m.currency))
      ];

      currencies.forEach((currency, index) => {
        const result = results[index + 1];

        if (result.status === "fulfilled") {
          state.previous[currency] =
            state.prices[currency]?.price;

          state.prices[currency] = result.value;
        }
      });

      updateTable();

      if (goldResult.status === "fulfilled") {
        setText("orbitUpdated",
          new Date(goldResult.value.updatedAt)
            .toLocaleTimeString()
        );
      } else {
        setText("orbitUpdated", "Gold feed unavailable");
      }

      const successful = results.filter(
        result => result.status === "fulfilled"
      ).length;

      setText(
        "dataStatus",
        `${successful}/${results.length} Gold feeds connected`
      );

      state.updatedAt = new Date();

    } catch (error) {
      console.error("TML Gold Orbit:", error);

      setText("dataStatus", "Market data connection error");

    } finally {
      state.loading = false;
    }
  }

  // START MODULE

  function startGoldOrbit() {
    initializeGlobe();
    refreshOrbit();

    // Provider refreshes prices approximately every 30 seconds.
    setInterval(refreshOrbit, 30000);
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      startGoldOrbit,
      { once: true }
    );
  } else {
    startGoldOrbit();
  }

})();
              
