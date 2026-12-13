const refreshBtn = document.getElementById("refreshOverviewBtn");
const metaEl = document.getElementById("liveSignalMeta");
const badgeEl = document.getElementById("liveSignalBadge");
const sampleEl = document.getElementById("liveSampleTime");
const sparkLine = document.getElementById("homeSparkLine");

let sampleNo = 1;

function updateSignalOverview() {
  sampleNo += 1;
  const rssi = -Math.floor(52 + Math.random() * 18);
  const snr = Math.floor(24 + Math.random() * 14);
  const pts = [];
  const xCoords = [10, 65, 115, 175, 230, 305];
  xCoords.forEach((x) => {
    const y = Math.floor(16 + Math.random() * 56);
    pts.push(`${x},${y}`);
  });
  sparkLine.setAttribute("points", pts.join(" "));
  metaEl.textContent = `RSSI: ${rssi} dBm • SNR: ${snr} dB`;
  sampleEl.textContent = `Sample #${sampleNo}`;

  if (snr >= 25 && rssi >= -67) {
    badgeEl.textContent = "✓ Healthy • Stable";
  } else {
    badgeEl.textContent = "⚠ Moderate • Monitor";
  }
}

refreshBtn.addEventListener("click", updateSignalOverview);