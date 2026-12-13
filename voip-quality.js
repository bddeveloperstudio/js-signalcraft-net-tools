const latInput = document.getElementById("latInput");
const lossInput = document.getElementById("lossInput");
const jitInput = document.getElementById("jitInput");
const runVoipBtn = document.getElementById("runVoipBtn");
const resetVoipBtn = document.getElementById("resetVoipBtn");
const exportVoipCsvBtn = document.getElementById("exportVoipCsvBtn");
const refreshVoipBtn = document.getElementById("refreshVoipBtn");

const voipScoreEl = document.getElementById("voipScore");
const voipBadgeEl = document.getElementById("voipBadge");
const voipSubEl = document.getElementById("voipSub");

const videoScoreEl = document.getElementById("videoScore");
const videoBadgeEl = document.getElementById("videoBadge");
const videoSubEl = document.getElementById("videoSub");

const vpnScoreEl = document.getElementById("vpnScore");
const vpnBadgeEl = document.getElementById("vpnBadge");
const vpnSubEl = document.getElementById("vpnSub");

const fixListEl = document.getElementById("fixList");
const overallStatusTag = document.getElementById("overallStatusTag");
const lastMeasuredText = document.getElementById("lastMeasuredText");

let lastReport = {};

function runAnalysis() {
  const lat = Math.max(1, Number(latInput.value) || 42);
  const loss = Math.max(0, Number(lossInput.value) || 0);
  const jit = Math.max(0, Number(jitInput.value) || 0);

  const voipScore = Math.max(5, Math.min(100, Math.round(100 - Math.max(0, lat - 20) * 0.45 - loss * 14 - jit * 1.6)));
  const videoScore = Math.max(5, Math.min(100, Math.round(100 - Math.max(0, lat - 25) * 0.4 - loss * 18 - jit * 1.1)));
  const vpnScore = Math.max(5, Math.min(100, Math.round(100 - Math.max(0, lat - 30) * 0.35 - loss * 12 - jit * 0.9)));

  const mos = Math.max(1.0, Math.min(4.5, Number((4.45 - (lat / 120) - (loss * 0.35) - (jit / 55)).toFixed(1))));
  const fps = Math.max(10, Math.min(60, Math.round(30 - loss * 4 - Math.max(0, jit - 10) * 0.3)));
  const bitrate = loss > 2 || lat > 120 ? "1.2 Mbps" : loss > 0.8 ? "2.4 Mbps" : "4.5 Mbps";
  const vpnUptime = Math.max(95.0, Math.min(99.99, Number((100 - loss * 0.15).toFixed(2))));

  voipScoreEl.textContent = voipScore;
  voipBadgeEl.textContent = voipScore >= 75 ? "• GOOD" : voipScore >= 55 ? "• FAIR" : "• POOR";
  voipSubEl.textContent = `MOS: ${mos} • ${voipScore >= 75 ? "Clear" : "Choppy"}`;

  videoScoreEl.textContent = videoScore;
  videoBadgeEl.textContent = videoScore >= 75 ? "• GOOD" : videoScore >= 55 ? "• FAIR" : "• BUFFERING";
  videoSubEl.textContent = `FPS: ${fps} • Bitrate: ${bitrate}`;

  vpnScoreEl.textContent = vpnScore;
  vpnBadgeEl.textContent = vpnScore >= 80 ? "• EXCELLENT" : vpnScore >= 60 ? "• STABLE" : "• UNSTABLE";
  vpnSubEl.textContent = `Uptime: ${vpnUptime}% • Loss: ${loss}%`;

  const tips = [];
  if (lat <= 50) {
    tips.push(`<li style="color:#6ee7b7;">&#10003; Latency: ${lat}ms &mdash; Within acceptable range. Tip: Enable QoS on router or use wired Ethernet for lowest delay.</li>`);
  } else {
    tips.push(`<li style="color:#fcd34d;">&#9888; Latency: ${lat}ms &mdash; Elevated delay. Tip: Cap heavy uploads/downloads or pick a closer server/VPN node.</li>`);
  }

  if (loss < 1) {
    tips.push(`<li style="color:#6ee7b7;">&#10003; Packet Loss: ${loss}% &mdash; Low loss. Tip: Keep Wi-Fi interference minimal.</li>`);
  } else {
    tips.push(`<li style="color:#fcd34d;">&#9888; Packet Loss: ${loss}% &mdash; Packet loss detected. Tip: Reduce video bitrate, check cable/Wi-Fi signal, or reconnect VPN tunnel.</li>`);
  }

  if (jit < 10) {
    tips.push(`<li style="color:#6ee7b7;">&#10003; Jitter: ${jit}ms &mdash; Smooth timing. Tip: Keep Fair Queueing active for real-time voice.</li>`);
  } else {
    tips.push(`<li style="color:#fcd34d;">&#9888; Jitter: ${jit}ms &mdash; Noticeable jitter. Tip: Set jitter buffer to ~40ms and pause bulk transfers during calls.</li>`);
  }

  fixListEl.innerHTML = tips.join("");

  if (voipScore >= 75 && loss < 1.5) {
    overallStatusTag.className = "tag-green";
    overallStatusTag.textContent = "GOOD — VoIP call is stable for use";
  } else {
    overallStatusTag.className = "tag-cyan";
    overallStatusTag.textContent = "ACTION NEEDED — Optimize queue or connection";
  }

  const nowStr = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";
  lastMeasuredText.textContent = `Last measured: ${nowStr}`;

  lastReport = { lat, loss, jit, voipScore, videoScore, vpnScore, mos, fps, bitrate, vpnUptime, nowStr };
}

function sampleRefresh() {
  const nextLat = Math.max(8, Math.min(250, Math.round((Number(latInput.value) || 42) + (Math.random() * 10 - 5))));
  const nextLoss = Math.max(0, Math.min(10, Number(((Number(lossInput.value) || 1.2) + (Math.random() * 0.6 - 0.3)).toFixed(1))));
  const nextJit = Math.max(1, Math.min(60, Number(((Number(jitInput.value) || 8) + (Math.random() * 3 - 1.5)).toFixed(1))));
  latInput.value = nextLat;
  lossInput.value = nextLoss;
  jitInput.value = nextJit;
  runAnalysis();
}

function exportVoipCsv() {
  const rows = [
    ["Timestamp", "Latency_ms", "PacketLoss_pct", "Jitter_ms", "VoIP_Score", "Video_Score", "VPN_Score"],
    [lastReport.nowStr, lastReport.lat, lastReport.loss, lastReport.jit, lastReport.voipScore, lastReport.videoScore, lastReport.vpnScore]
  ];
  const csv = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "js-signalcraft-quality-report.csv";
  a.click();
  URL.revokeObjectURL(url);
}

runVoipBtn.addEventListener("click", runAnalysis);
refreshVoipBtn.addEventListener("click", sampleRefresh);
exportVoipCsvBtn.addEventListener("click", exportVoipCsv);

resetVoipBtn.addEventListener("click", () => {
  latInput.value = 42;
  lossInput.value = 1.2;
  jitInput.value = 8;
  runAnalysis();
});

runAnalysis();