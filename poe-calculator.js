const camCountInput = document.getElementById("camCount");
const apCountInput = document.getElementById("apCount");
const voipCountInput = document.getElementById("voipCount");
const cableLenSlider = document.getElementById("cableLenSlider");
const cableLenLabel = document.getElementById("cableLenLabel");
const cableLenMid = document.getElementById("cableLenMid");
const poeStdGroup = document.getElementById("poeStdGroup");
const cableTypeGroup = document.getElementById("cableTypeGroup");
const recalcBtn = document.getElementById("recalcPoeBtn");
const resetBtn = document.getElementById("resetPoeBtn");

const budgetPctEl = document.getElementById("budgetPct");
const budgetSummaryEl = document.getElementById("budgetSummary");
const totalBudgetVal = document.getElementById("totalBudgetVal");
const allocatedVal = document.getElementById("allocatedVal");
const availableVal = document.getElementById("availableVal");
const voltDropVal = document.getElementById("voltDropVal");
const pwrDropVal = document.getElementById("pwrDropVal");
const effPwrVal = document.getElementById("effPwrVal");
const speedLimVal = document.getElementById("speedLimVal");
const speedBadge = document.getElementById("speedBadge");
const poeStatusBanner = document.getElementById("poeStatusBanner");
const poeFooterLeft = document.getElementById("poeFooterLeft");

const stdSpecs = {
  "802.3af": { budget: 195, portMax: 15.4, voltage: 48 },
  "802.3at": { budget: 370, portMax: 30.0, voltage: 50 },
  "802.3bt": { budget: 600, portMax: 60.0, voltage: 54 }
};

let poeState = {
  std: "802.3bt",
  cable: "Cat6"
};

function calculatePoe() {
  const cams = Math.max(0, Number(camCountInput.value) || 0);
  const aps = Math.max(0, Number(apCountInput.value) || 0);
  const voips = Math.max(0, Number(voipCountInput.value) || 0);
  const len = Number(cableLenSlider.value) || 0;

  cableLenLabel.textContent = `${len} m`;
  cableLenMid.textContent = `${len} m`;

  const spec = stdSpecs[poeState.std];
  const rawLoad = cams * 5.5 + aps * 9.0 + voips * 4.2;
  const overhead = Math.round(rawLoad * 0.15);
  const allocated = Math.round(rawLoad + overhead);
  const totalBudget = spec.budget;
  const available = totalBudget - allocated;
  const pct = totalBudget > 0 ? Math.min(100, Math.round((allocated / totalBudget) * 100)) : 0;

  const ohmPer100m = poeState.cable === "Cat6" ? 0.34 : 0.42;
  const currentAmp = Math.max(0.15, (rawLoad / Math.max(1, cams + aps + voips)) / spec.voltage);
  const voltDrop = Number(((len / 100) * ohmPer100m * 2 * currentAmp * 4.5).toFixed(1));
  const voltDropPct = Number(((voltDrop / spec.voltage) * 100).toFixed(1));
  const pwrDrop = Number((voltDrop * currentAmp * 5.2).toFixed(1));
  const effPower = Math.max(0, Number((spec.portMax - pwrDrop).toFixed(1)));

  const speedLimit = poeState.cable === "Cat6" && len <= 100 ? "1 Gbps" : "100 Mbps";

  budgetPctEl.textContent = `${pct}%`;
  budgetSummaryEl.textContent = `Used ${allocated}W / ${totalBudget}W`;
  totalBudgetVal.textContent = `${totalBudget}W`;
  allocatedVal.textContent = `${allocated}W`;
  availableVal.textContent = `${available}W`;
  availableVal.style.color = available >= 0 ? "#6ee7b7" : "#fca5a5";

  voltDropVal.textContent = `${voltDrop}V (${voltDropPct}%)`;
  pwrDropVal.textContent = `${pwrDrop}W`;
  effPwrVal.textContent = `${effPower}W`;
  speedLimVal.textContent = speedLimit;

  if (available < 0 || voltDropPct > 5) {
    speedBadge.className = "tag-cyan";
    speedBadge.textContent = "Check Load";
    poeStatusBanner.className = "alert-banner";
    poeStatusBanner.innerHTML =
      available < 0
        ? `&#9888; Power Budget Exceeded by ${Math.abs(available)}W &bull; Upgrade switch or reduce PoE devices`
        : `&#9888; Voltage drop ${voltDropPct}% exceeds 5% &bull; Shorten ${poeState.cable} run or use higher gauge`;
  } else {
    speedBadge.className = "tag-green";
    speedBadge.textContent = "Stable";
    poeStatusBanner.className = "alert-banner cleared";
    poeStatusBanner.innerHTML = `&#10003; Within IEEE ${poeState.std} Spec &bull; Voltage drop &lt; 5% &bull; Safe for ${len}m ${poeState.cable} run`;
  }

  poeFooterLeft.textContent = `Assumptions: ${ohmPer100m} Ω/100m for ${poeState.cable} • Ambient 25°C • Owner: Zakir (Bangladesh)`;
}

poeStdGroup.querySelectorAll("[data-std]").forEach((btn) => {
  btn.addEventListener("click", () => {
    poeStdGroup.querySelectorAll("[data-std]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    poeState.std = btn.dataset.std;
    calculatePoe();
  });
});

cableTypeGroup.querySelectorAll("[data-cable]").forEach((btn) => {
  btn.addEventListener("click", () => {
    cableTypeGroup.querySelectorAll("[data-cable]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    poeState.cable = btn.dataset.cable;
    calculatePoe();
  });
});

[camCountInput, apCountInput, voipCountInput, cableLenSlider].forEach((el) => {
  el.addEventListener("input", calculatePoe);
});

recalcBtn.addEventListener("click", calculatePoe);

resetBtn.addEventListener("click", () => {
  camCountInput.value = 4;
  apCountInput.value = 2;
  voipCountInput.value = 6;
  cableLenSlider.value = 75;
  poeState.std = "802.3bt";
  poeState.cable = "Cat6";
  poeStdGroup.querySelectorAll("[data-std]").forEach((b) => b.classList.toggle("active", b.dataset.std === "802.3bt"));
  cableTypeGroup.querySelectorAll("[data-cable]").forEach((b) => b.classList.toggle("active", b.dataset.cable === "Cat6"));
  calculatePoe();
});

calculatePoe();