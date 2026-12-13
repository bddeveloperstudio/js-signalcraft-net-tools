const widths = ["20 MHz", "40 MHz", "80 MHz", "160 MHz"];
const bandChannels = {
  "2.4GHz": [
    { ch: 1, freq: "2412 MHz", aps: 3, overlap: "Low", color: "#f59e0b", pct: 42 },
    { ch: 6, freq: "2437 MHz", aps: 5, overlap: "High", color: "#ef4444", pct: 84 },
    { ch: 11, freq: "2462 MHz", aps: 2, overlap: "Low", color: "#22c55e", pct: 28 }
  ],
  "5/6GHz": [
    { ch: 36, freq: "5180 MHz", aps: 1, overlap: "Clear", color: "#10b981", pct: 18 },
    { ch: 44, freq: "5220 MHz", aps: 2, overlap: "Low", color: "#22d3ee", pct: 32 },
    { ch: 149, freq: "5745 MHz", aps: 1, overlap: "Clear", color: "#10b981", pct: 15 }
  ]
};

let state = {
  band: "2.4GHz",
  selectedCh: 1,
  widthIdx: 2,
  scanCount: 1,
  rssi: -62,
  snr: 34,
  networks: [
    { ssid: "SignalNet_5G", ch: 36, band: "5GHz", rssi: -58, snr: 36, sec: "WPA3" },
    { ssid: "Neighbor_AP_06", ch: 6, band: "2.4GHz", rssi: -72, snr: 22, sec: "WPA2" },
    { ssid: "IoT_Sensors", ch: 1, band: "2.4GHz", rssi: -75, snr: 18, sec: "WPA2" }
  ]
};

const bandGroup = document.getElementById("bandGroup");
const channelGroup = document.getElementById("channelGroup");
const widthSlider = document.getElementById("widthSlider");
const widthLabel = document.getElementById("widthLabel");
const startScanBtn = document.getElementById("startScanBtn");
const exportCsvBtn = document.getElementById("exportWifiCsvBtn");
const overlapBars = document.getElementById("overlapBars");
const nearbyTableBody = document.getElementById("nearbyTableBody");
const scanCountLabel = document.getElementById("scanCountLabel");
const rssiLine = document.getElementById("rssiLine");
const snrLine = document.getElementById("snrLine");
const metricRssi = document.getElementById("metricRssi");
const metricRssiLabel = document.getElementById("metricRssiLabel");
const metricSnr = document.getElementById("metricSnr");
const metricSnrLabel = document.getElementById("metricSnrLabel");
const metricOverlap = document.getElementById("metricOverlap");
const metricOverlapLabel = document.getElementById("metricOverlapLabel");
const recTitle = document.getElementById("recTitle");
const recDesc = document.getElementById("recDesc");

function renderChannels() {
  const list = bandChannels[state.band];
  if (!list.some((item) => item.ch === state.selectedCh)) {
    state.selectedCh = list[0].ch;
  }

  channelGroup.innerHTML = list
    .map(
      (item) => `
      <button type="button" class="choice-btn ${item.ch === state.selectedCh ? "active" : ""}" data-ch="${item.ch}">
        <div>${item.ch}</div>
        <div style="font-size:0.7rem;opacity:0.8;">${item.freq}</div>
      </button>
    `
    )
    .join("");

  channelGroup.querySelectorAll("[data-ch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCh = Number(btn.dataset.ch);
      recalcMetrics();
      renderChannels();
      renderAll();
    });
  });
}

function recalcMetrics() {
  const widthName = widths[state.widthIdx];
  const chList = bandChannels[state.band];
  const currentObj = chList.find((c) => c.ch === state.selectedCh) || chList[0];

  const widthPenalty = state.band === "2.4GHz" && state.widthIdx >= 1 ? (state.widthIdx - 1) * 4 : 0;
  state.rssi = Math.min(-45, Math.max(-85, -56 - currentObj.aps * 2 - widthPenalty));
  state.snr = Math.max(10, Math.min(42, 98 + state.rssi - currentObj.aps * 2));

  const bestBand = state.band === "2.4GHz" ? "5GHz" : "5/6GHz";
  const bestCh = state.band === "2.4GHz" ? 36 : 149;
  const estSpeed =
    widthName === "160 MHz"
      ? "~1400 Mbps"
      : widthName === "80 MHz"
      ? "~900 Mbps"
      : widthName === "40 MHz"
      ? "~320 Mbps"
      : "~110 Mbps";

  recTitle.textContent = `${bestBand} • Channel ${bestCh} • ${widthName.replace(" ", "")}`;
  recDesc.textContent = `Status: ${currentObj.overlap}. Selected Ch ${currentObj.ch} has ${currentObj.aps} APs. Expected throughput: ${estSpeed}`;
}

function renderAll() {
  const widthName = widths[state.widthIdx];
  widthLabel.textContent = widthName;
  scanCountLabel.textContent = `Scan #${state.scanCount}`;

  const chList = bandChannels[state.band];
  const currentObj = chList.find((c) => c.ch === state.selectedCh) || chList[0];

  metricRssi.textContent = `${state.rssi} dBm`;
  metricRssiLabel.textContent = state.rssi >= -65 ? "Good" : state.rssi >= -74 ? "Fair" : "Weak";

  metricSnr.textContent = `${state.snr} dB`;
  metricSnrLabel.textContent = state.snr >= 28 ? "Excellent" : state.snr >= 18 ? "Good" : "Low";

  metricOverlap.textContent = `${currentObj.aps} APs`;
  metricOverlapLabel.textContent = currentObj.overlap;

  overlapBars.innerHTML = bandChannels[state.band]
    .map(
      (c) => `
      <div>
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:3px;">
          <span>Ch ${c.ch} &mdash; ${c.aps} APs</span>
          <span style="color:${c.color};font-weight:600;">${c.overlap}</span>
        </div>
        <div style="height:8px;background:#13233b;border-radius:999px;overflow:hidden;">
          <div style="height:100%;width:${c.pct}%;background:${c.color};border-radius:999px;"></div>
        </div>
      </div>
    `
    )
    .join("");

  const rssiY = Math.min(130, Math.max(25, Math.round((Math.abs(state.rssi) - 40) * 2.1)));
  const snrY = Math.min(125, Math.max(20, Math.round(135 - state.snr * 2.5)));
  rssiLine.setAttribute("points", `15,${rssiY + 12} 85,${rssiY + 6} 155,${rssiY} 225,${rssiY - 5} 295,${rssiY - 8} 360,${rssiY - 10}`);
  snrLine.setAttribute("points", `15,${snrY + 14} 85,${snrY + 8} 155,${snrY + 3} 225,${snrY - 2} 295,${snrY - 6} 360,${snrY - 9}`);

  nearbyTableBody.innerHTML = state.networks
    .map((n, idx) => {
      const rowBg = idx === 0 ? "rgba(16,185,129,0.14)" : idx === 1 ? "rgba(239,68,68,0.14)" : "rgba(245,158,11,0.12)";
      const snrColor = n.snr >= 28 ? "#6ee7b7" : n.snr >= 20 ? "#fcd34d" : "#fca5a5";
      return `
        <tr style="background:${rowBg};border-bottom:1px solid rgba(30,52,86,0.5);">
          <td style="padding:8px;font-weight:600;">${n.ssid}</td>
          <td style="padding:8px;">${n.ch}</td>
          <td style="padding:8px;">${n.band}</td>
          <td style="padding:8px;">${n.rssi} dBm</td>
          <td style="padding:8px;color:${snrColor};font-weight:600;">${n.snr} dB</td>
          <td style="padding:8px;">${n.sec}</td>
        </tr>
      `;
    })
    .join("");
}

function runScan() {
  state.scanCount += 1;
  state.networks = state.networks.map((net) => {
    const deltaRssi = Math.floor(Math.random() * 7) - 3;
    const nextRssi = Math.min(-45, Math.max(-85, net.rssi + deltaRssi));
    const nextSnr = Math.max(10, Math.min(42, 98 + nextRssi));
    return { ...net, rssi: nextRssi, snr: nextSnr };
  });
  recalcMetrics();
  renderAll();
}

function exportCsv() {
  const rows = [
    ["SSID", "Channel", "Band", "RSSI_dBm", "SNR_dB", "Security"],
    ...state.networks.map((n) => [n.ssid, n.ch, n.band, n.rssi, n.snr, n.sec])
  ];
  const csv = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `js-signalcraft-wifi-scan-${state.scanCount}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

bandGroup.querySelectorAll("[data-band]").forEach((btn) => {
  btn.addEventListener("click", () => {
    bandGroup.querySelectorAll("[data-band]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.band = btn.dataset.band;
    renderChannels();
    recalcMetrics();
    renderAll();
  });
});

widthSlider.addEventListener("input", () => {
  state.widthIdx = Number(widthSlider.value);
  recalcMetrics();
  renderAll();
});

startScanBtn.addEventListener("click", runScan);
exportCsvBtn.addEventListener("click", exportCsv);

renderChannels();
recalcMetrics();
renderAll();