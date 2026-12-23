const planStorageKey = "jiangsuTransportPlan";
const summaryRoute = document.querySelector("#summary-route");
const summaryDates = document.querySelector("#summary-dates");
const arrivalIcon = document.querySelector("#arrival-icon");
const arrivalLabel = document.querySelector("#arrival-label");
const arrivalWindow = document.querySelector("#arrival-window");
const arrivalPoint = document.querySelector("#arrival-point");
const arrivalTransfer = document.querySelector("#arrival-transfer");
const arrivalNote = document.querySelector("#arrival-note");
const officialLink = document.querySelector("#official-link");
const distanceList = document.querySelector("#distance-list");
const timingList = document.querySelector("#timing-list");
const modeButtons = [...document.querySelectorAll("[data-mode]")];
const cityMap = window.JIANGSU_CITY_MAP;
function readPlan() { try { return JSON.parse(sessionStorage.getItem(planStorageKey) || "null"); } catch { return null; } }
const storedPlan = readPlan();
const sharedTrip = typeof readTrip === "function" ? readTrip() : null;
const plan = sharedTrip ? {...sharedTrip, days: storedPlan?.days || [], travelers: storedPlan?.travelers || travelerProfiles[sharedTrip.type]?.label, transferTip: storedPlan?.transferTip || travelerProfiles[sharedTrip.type]?.transfer} : storedPlan;
const selectedCities = Array.isArray(plan?.selectedCities) ? plan.selectedCities : [];
const firstCity = selectedCities[0] || null;
function formatDate(value) { if (!value) return "日期待定"; const [y, m, d] = value.split("-").map(Number); return `${y}年${m}月${d}日`; }
function renderSummary() {
  if (!plan || !selectedCities.length) { summaryRoute.textContent = "还没有读取到行程，请返回首页先生成行程。"; summaryDates.textContent = ""; return; }
  summaryRoute.textContent = `${plan.origin || "出发地未填写"} → ${selectedCities.join(" → ")}`;
  summaryDates.textContent = plan.startDate && plan.endDate ? `${formatDate(plan.startDate)} 至 ${formatDate(plan.endDate)}` : plan.startDate ? `${formatDate(plan.startDate)} 出发，返程日期待定` : "出游日期待定";
  if (plan.travelers) summaryDates.textContent += " · 出行人群：" + plan.travelers;
}
function renderArrival(mode) {
  if (!firstCity || !cityMap[firstCity]) { arrivalIcon.textContent = mode === "train" ? "铁" : "飞"; arrivalLabel.textContent = mode === "train" ? "火车建议" : "飞机建议"; arrivalWindow.textContent = "请先生成一份行程"; arrivalPoint.textContent = "尚未选择江苏目的地"; arrivalTransfer.textContent = "返回首页选择城市后，这里会显示对应的到达站、机场和进城时间。"; arrivalNote.textContent = "当前页面没有读取到你的行程数据。"; officialLink.href = mode === "train" ? "https://www.12306.cn/" : "https://www.caac.gov.cn/"; officialLink.textContent = mode === "train" ? "查询实时车次 ↗" : "查看民航官方信息 ↗"; return; }
  const info = cityMap[firstCity].transit[mode];
  const firstDay = plan.days?.[0];
  const hasMorning = firstDay?.activities?.some(item => item.includes("上午") || item.includes("白天"));
  const timing = firstDay?.destinations?.[0]?.timing;
  arrivalIcon.textContent = mode === "train" ? "铁" : "飞";
  arrivalLabel.textContent = mode === "train" ? "火车建议" : "飞机建议";
  arrivalWindow.textContent = info.window;
  arrivalPoint.textContent = info.arrival;
  arrivalTransfer.textContent = info.transfer + " 请按首日地点核对实际接驳用时。";
  if (timing === "hot") {
    arrivalNote.textContent = "首日高温。若进城后赶不上 10:00 前的短游，先到室内休息，16:30 后确认气温回落、景点仍开放再出门。";
  } else if (timing === "cold") {
    arrivalNote.textContent = "首日低温。抵达后先寄存行李，户外游览放在 10:00–15:00，中午到室内用餐取暖。";
  } else {
    arrivalNote.textContent = hasMorning ? "首日有上午或白天的安排，请为出站和接驳留出时间。" : "先核对首日的交通或预约时间，再安排进城和寄存行李。";
  }
  officialLink.href = mode === "train" ? "https://www.12306.cn/" : "https://www.caac.gov.cn/";
  officialLink.textContent = mode === "train" ? "查询实时车次 ↗" : "查看民航官方信息 ↗";
}
function addDistanceCard(title, items, className = "") { const card = document.createElement("article"); card.className = `distance-card ${className}`.trim(); const heading = document.createElement("h3"); heading.textContent = title; const list = document.createElement("ul"); items.forEach((text) => { const item = document.createElement("li"); item.textContent = text; list.append(item); }); card.append(heading, list); distanceList.append(card); }
function renderDistances() {
  distanceList.replaceChildren();
  selectedCities.forEach(city => {
    const info = cityMap[city]?.transit;
    if (!info) return;
    const destinations = (plan.days || []).flatMap(day =>
      (day.destinations || []).filter(stop => stop.city === city).map(stop => ({
        spot: stop.spot, query: stop.query,
        label: day.label + (day.cities.length > 1 ? " · 备选" : ""),
      }))
    );
    if (!destinations.length) {
      addDistanceCard(city, info.spots);
      return;
    }
    addDistanceCard(city + " · 行程地点", []);
    const list = distanceList.lastElementChild.querySelector("ul");
    for (const { spot, query, label } of destinations) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = "https://map.baidu.com/search/" + encodeURIComponent(city + " " + (query || spot)) + "/";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = query ? "查找" + spot + "地点 ↗" : spot + "地图 ↗";
      item.append(label + "｜", link);
      list.append(item);
    }
    addDistanceCard(city + " · 其他路线参考", info.spots);
  });
  for (let i = 0; i < selectedCities.length - 1; i += 1) {
    const from = cityMap[selectedCities[i]]; const to = cityMap[selectedCities[i + 1]];
    if (!from || !to) continue;
    const latKm = (to.coords[0] - from.coords[0]) * 111; const lonKm = (to.coords[1] - from.coords[1]) * 93; const km = Math.round(Math.sqrt(latKm * latKm + lonKm * lonKm));
    addDistanceCard(`${from.name} → ${to.name}`, [`城市间直线距离约 ${km} 公里，实际铁路或公路距离更长。`, "跨城当天请至少预留 2–3 小时，并确认车站到景点的接驳。"], "intercity");
  }
  if (!distanceList.children.length) addDistanceCard("暂未生成行程", ["返回首页选择城市后，这里会显示景点距离和城市间交通时间。"]);
}
function renderTimingAdvice() {
  timingList.replaceChildren();
  const advice = ["火车到站后至少预留 30–60 分钟，再开始第一个景点安排。", "飞机要把取行李、机场出站和进城接驳一起计算，建议比火车多留 60–90 分钟。", "两个景点之间不要只看地图直线距离，预约、排队、停车和步行都会占用时间。", "页面中的到达时段和距离是规划建议，实时车次、航班、路况和景区预约请以官方信息为准。"];
  if (plan?.transferTip) advice.unshift(plan.travelers + "｜" + plan.transferTip);
  (plan?.days || []).forEach((day) => { if (day.cities?.length > 1) advice.push(`${day.label}包含${day.cities.join("、")}，当天有跨城移动，建议减少景点并预留整段交通时间。`); });
  selectedCities.forEach((city) => { if (["盐城", "连云港", "淮安", "泰州"].includes(city)) advice.push(`${city}有湿地、滨海或郊区景点，建议把远距离景点单独安排一天，并核对天气和开放公告。`); });
  advice.forEach((text) => { const item = document.createElement("li"); item.textContent = text; timingList.append(item); });
}
modeButtons.forEach((button) => button.addEventListener("click", () => { modeButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button))); renderArrival(button.dataset.mode); }));
renderSummary(); renderArrival("train"); renderDistances(); renderTimingAdvice();

if (plan?.tripHash?.startsWith("#cities=")) {
  document.querySelector(".transport-back").href = "itinerary.html" + plan.tripHash;
  document.querySelector(".transport-secondary-link[href*=planner]").href = "index.html" + plan.tripHash;
}
