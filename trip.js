function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function formatDate(dateString) {
  if (!dateString) return "日期待定";
  const [year, month, day] = dateString.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}
function countTripDays(startDate, endDate) {
  const toUtcDay = (value) => { const [y, m, d] = value.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((toUtcDay(endDate) - toUtcDay(startDate)) / 86400000) + 1;
}
function addDays(dateString, dayOffset) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + dayOffset));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function tripHash({selectedCities, type, origin, startDate, endDate, ageBand = "", purpose = ""}) {
  const params = new URLSearchParams();
  params.set("cities", selectedCities.join(","));
  if (origin) params.set("from", origin);
  if (type !== "any") params.set("party", type);
  if (startDate) params.set("start", startDate);
  if (endDate) params.set("end", endDate);
  if (ageBand) params.set("age", ageBand);
  if (purpose) params.set("purpose", purpose);
  return "#" + params;
}

function readTrip() {
  const params = new URLSearchParams(location.hash.slice(1));
  const selectedCities = [...new Set((params.get("cities") || "").split(","))];
  if (!selectedCities.every(city => window.JIANGSU_DATA.cityNames.includes(city))) return null;
  const type = params.get("party") || "any";
  if (!Object.hasOwn(travelerProfiles, type)) return null;
  const startDate = params.get("start") || "";
  const endDate = params.get("end") || "";
  for (const date of [startDate, endDate]) {
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || addDays(date, 0) !== date)) return null;
  }
  if (startDate && endDate && (startDate > endDate || countTripDays(startDate, endDate) > 31)) return null;
  const ageBand = params.get("age") || "";
  const purpose = params.get("purpose") || "";
  if (ageBand && !["child", "teen", "adult", "senior"].includes(ageBand)) return null;
  if (purpose && !["culture", "nature", "food", "family", "relax", "photo"].includes(purpose)) return null;
  return {selectedCities, type, origin: (params.get("from") || "").slice(0, 30), startDate, endDate, ageBand, purpose};
}

function cityGuide({title, text, source}, prefix = "") {
  const note = document.createElement("aside");
  note.className = "guide-note";
  const heading = document.createElement("strong");
  heading.textContent = prefix + title;
  const body = document.createElement("p");
  body.textContent = text;
  const credit = document.createElement("small");
  credit.textContent = source ? "参考 · " + source : "本站整理";
  note.append(heading, body, credit);
  return note;
}

const siteStatus = document.querySelector("#site-status");
const copyFallback = document.querySelector("#copy-fallback");
const shareText = document.querySelector("#share-text");
let lastFocusedElement;
let statusTimer;

function announce(message) {
  siteStatus.textContent = message;
  siteStatus.dataset.visible = "true";
  window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => { siteStatus.dataset.visible = "false"; }, 3200);
}
async function copyText(text) { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; } const input = document.createElement("textarea"); input.value = text; input.readOnly = true; input.style.position = "fixed"; input.style.opacity = "0"; document.body.append(input); input.select(); try { return document.execCommand("copy"); } finally { input.remove(); } }
function openManualCopy(text) { lastFocusedElement = document.activeElement; shareText.value = text; copyFallback.hidden = false; shareText.focus(); shareText.select(); }
function closeManualCopy() { copyFallback.hidden = true; if (lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus(); }
async function copyOrPrompt(text) { try { return await copyText(text); } catch { return false; } }
document.querySelector("#close-copy-fallback").addEventListener("click", closeManualCopy); copyFallback.addEventListener("click", (event) => { if (event.target === copyFallback) closeManualCopy(); }); document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !copyFallback.hidden) closeManualCopy(); });
