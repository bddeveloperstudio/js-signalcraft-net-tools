const jamBarsEl = document.getElementById("jamBars");
const pktCountEl = document.getElementById("pktCount");
const queuePctEl = document.getElementById("queuePct");
const queueFillBar = document.getElementById("queueFillBar");
const jamStatusBannerEl = document.getElementById("jamStatusBanner");
const clearJamBtn = document.getElementById("clearJamBtn");
const triggerJamBtn = document.getElementById("triggerJamBtn");
const pauseBtn = document.getElementById("pauseBtn");
const exportBbBtn = document.getElementById("exportBbBtn");

const dlCapSlider = document.getElementById("dlCapSlider");
const ulCapSlider = document.getElementById("ulCapSlider");
const dlCapLabel = document.getElementById("dlCapLabel");
const ulCapLabel = document.getElementById("ulCapLabel");
const avgDlEl = document.getElementById("avgDl");
const avgUlEl = document.getElementById("avgUl");
const jitterValEl = document.getElementById("jitterVal");
const bbStatusEl = document.getElementById("bbStatus");
const fixPlanBox = document.getElementById("fixPlanBox");
const dlLine = document.getElementById("dlLine");
const ulLine = document.getElementById("ulLine");

let bbState = {
  paused: false,
  jammed: true,
  jammedQueue: "CS0",
  queues: [
    { id: "EF", label: "EF", rate: "18.3 Mb/s", pkts: 42, color: "#2563eb", height: 76 },
    { id: "AF41", label: "AF41", rate: "9.7 Mb/s", pkts: 31, color: "#8b5cf6", height: 58 },
    { id: "CS0", label: "CS0", rate: "14.2 Mb/s", pkts: 53, color: "#ef4444", height: 112 },
    { id: "BE", label: "BE", rate: "1.1 Mb/s", pkts: 16, color: "#10b981", height: 32 }
  ]
};

function renderQueues() {
  const totalPkts = bbState.queues.reduce((sum, q) => sum + q.pkts, 0);
  const pct = Math.min(100, Math.round((totalPkts / 200) * 100));

  jamBarsEl.innerHTML = bbState.queues
    .map((q) => {
      const isJamCol = bbState.jammed && q.id === bbState.jammedQueue;
      return `
        <div class="bar-col">
          <div style="font-size:0.72rem;color:${isJamCol ? "#fca5a5" : "#cbd5e1"};margin-bottom:4px;font-weight:${isJamCol ? "700" : "400"};">
            ${q.pkts} pkts<br/>${q.rate}
          </div>
          <div class="bar-stack" style="height:${q.height}px;background:${isJamCol ? "#ef4444" : q.color};border:${isJamCol ? "1.5px solid #fca5a5" : "none"};"></div>
          <div style="font-size:0.76rem;margin-top:6px;text-align:center;color:${isJamCol ? "#fca5a5" : "#94a3b8"};font-weight:${isJamCol ? "700" : "500"};">
            ${q.label}${isJamCol ? " !" : ""}
          </div>
        </div>
      `;
    })
    .join("");

  pktCountEl.textContent = `${totalPkts} packets`;
  queuePctEl.textContent = `${pct}%`;
  queueFillBar.style.width = `${pct}%`;

  if (bbState.jammed) {
    jamStatusBannerEl.className = "alert-banner";
    jamStatusBannerEl.innerHTML = `&#9888; Threshold: 200 pkts &bull; Status: Congestion Detected (Jam in ${bbState.jammedQueue})`;
    bbStatusEl.textContent = "Congested";
  } else {
    jamStatusBannerEl.className = "alert-banner cleared";
    jamStatusBannerEl.innerHTML = `&#10003; Jam Cleared &bull; ${bbState.jammedQueue} rate-capped, EF/AF41 prioritized, queue smooth`;
    bbStatusEl.textContent = "Low • Optimized";
  }
}

function simulateJam() {
  if (bbState.paused) return;
  bbState.jammed = true;
  bbState.jammedQueue = "CS0";
  bbState.queues = [
    { id: "EF", label: "EF", rate: "18.3 Mb/s", pkts: 44, color: "#2563eb", height: 78 },
    { id: "AF41", label: "AF41", rate: "10.4 Mb/s", pkts: 34, color: "#8b5cf6", height: 62 },
    { id: "CS0", label: "CS0", rate: "16.8 Mb/s", pkts: 66, color: "#ef4444", height: 120 },
    { id: "BE", label: "BE", rate: "1.4 Mb/s", pkts: 18, color: "#10b981", height: 34 }
  ];
  avgDlEl.textContent = "18.4ms";
  avgUlEl.textContent = "12.1ms";
  jitterValEl.textContent = "6.2ms";
  dlLine.setAttribute("points", "10,115 65,112 115,115 155,24 190,108 250,104 345,102");
  ulLine.setAttribute("points", "10,132 65,130 115,128 155,66 190,126 250,122 345,120");
  fixPlanBox.innerHTML = `Jam detected in <strong>CS0</strong> queue. Click <strong>Clear Jam Now</strong> to remove queue congestion and stabilize latency.`;
  renderQueues();
}

function clearJam() {
  bbState.jammed = false;
  document.getElementById("cakeToggle").checked = true;
  document.getElementById("fqToggle").checked = true;
  document.getElementById("ecnToggle").checked = true;

  const optDl = Math.max(10, Math.round(Number(dlCapSlider.value) * 0.9));
  const optUl = Math.max(5, Math.round(Number(ulCapSlider.value) * 0.85));
  dlCapSlider.value = optDl;
  ulCapSlider.value = optUl;
  dlCapLabel.textContent = `${optDl} Mbps`;
  ulCapLabel.textContent = `${optUl} Mbps`;

  bbState.queues = [
    { id: "EF", label: "EF", rate: "16.0 Mb/s", pkts: 16, color: "#10b981", height: 42 },
    { id: "AF41", label: "AF41", rate: "11.2 Mb/s", pkts: 15, color: "#22d3ee", height: 38 },
    { id: "CS0", label: "CS0", rate: "6.5 Mb/s", pkts: 12, color: "#64748b", height: 26 },
    { id: "BE", label: "BE", rate: "4.0 Mb/s", pkts: 9, color: "#3b82f6", height: 22 }
  ];

  avgDlEl.textContent = "10.8ms";
  avgUlEl.textContent = "6.9ms";
  jitterValEl.textContent = "1.9ms";

  dlLine.setAttribute("points", "10,114 65,112 115,110 155,108 190,107 250,105 345,104");
  ulLine.setAttribute("points", "10,128 65,126 115,125 155,124 190,123 250,122 345,121");

  fixPlanBox.innerHTML = `Jam cleared from <strong>CS0</strong>. Applied DL Cap <strong>${optDl} Mbps</strong>, UL Cap <strong>${optUl} Mbps</strong>, with <code>cake</code> + <code>fq_cake</code> active.`;
  renderQueues();
}

function exportLogs() {
  const rows = [
    ["Queue", "Packets", "Rate", "Jammed", "DL_Cap_Mbps", "UL_Cap_Mbps"],
    ...bbState.queues.map((q) => [
      q.id,
      q.pkts,
      `"${q.rate}"`,
      bbState.jammed && q.id === bbState.jammedQueue ? "YES" : "NO",
      dlCapSlider.value,
      ulCapSlider.value
    ])
  ];
  const csv = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "js-signalcraft-bufferbloat-logs.csv";
  a.click();
  URL.revokeObjectURL(url);
}

pauseBtn.addEventListener("click", () => {
  bbState.paused = !bbState.paused;
  pauseBtn.textContent = bbState.paused ? "▶ Resume" : "⏸ Pause";
});

dlCapSlider.addEventListener("input", () => {
  dlCapLabel.textContent = `${dlCapSlider.value} Mbps`;
});

ulCapSlider.addEventListener("input", () => {
  ulCapLabel.textContent = `${ulCapSlider.value} Mbps`;
});

clearJamBtn.addEventListener("click", clearJam);
triggerJamBtn.addEventListener("click", simulateJam);
exportBbBtn.addEventListener("click", exportLogs);

renderQueues();