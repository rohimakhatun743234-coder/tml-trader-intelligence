/* =====================================
   TML TITAN — RADAR ENGINE
   Premium Tactical Interface
===================================== */

document.addEventListener("DOMContentLoaded", () => {

  const radar = document.getElementById("tml-radar");
  const fullscreenBtn = document.getElementById("radar-fullscreen-btn");
  const clock = document.getElementById("radar-clock");
  const signalCount = document.getElementById("radar-signal-count");

  if (!radar) {
    console.warn("TML Radar: Radar panel not found.");
    return;
  }

  // FULLSCREEN CONTROL
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", async () => {
      try {
        if (!document.fullscreenElement) {
          await radar.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      } catch (error) {
        console.error("Fullscreen error:", error);
      }
    });
  }

  // FULLSCREEN BUTTON LABEL
  document.addEventListener("fullscreenchange", () => {
    if (!fullscreenBtn) return;

    fullscreenBtn.textContent = document.fullscreenElement
      ? "EXIT FULL SCREEN"
      : "ENTER FULL SCREEN";
  });

  // LIVE CLOCK
  function updateClock() {
    if (!clock) return;

    clock.textContent = new Date().toLocaleTimeString(
      "en-IN",
      { hour12: false }
    );
  }

  updateClock();
  setInterval(updateClock, 1000);

  // RADAR SIGNAL DISPLAY
  const signals = [
    { x: 28, y: 32 },
    { x: 67, y: 24 },
    { x: 75, y: 65 },
    { x: 36, y: 76 },
    { x: 55, y: 45 }
  ];

  signals.forEach((signal, index) => {
    const point = document.createElement("div");

    point.className = "radar-signal";
    point.style.left = signal.x + "%";
    point.style.top = signal.y + "%";
    point.style.animationDelay = (index * 0.3) + "s";

    radar.querySelector(".radar-stage")?.appendChild(point);
  });

  // SIGNAL COUNTER
  if (signalCount) {
    signalCount.textContent = signals.length;
  }

  console.log("TML TITAN Radar Engine initialized.");

});
