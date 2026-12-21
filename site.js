const filterButtons = [...document.querySelectorAll("[data-filter]")];
const destinationCards = [...document.querySelectorAll(".destination-card")];
const cityButtons = [...document.querySelectorAll("[data-city-choice], [data-add-city]")];
const routeList = document.querySelector("#route-list");
const routeEmpty = document.querySelector("#route-empty");
const generatedItinerary = document.querySelector("#generated-itinerary");
const itineraryAdvice = document.querySelector("#itinerary-advice");
const itineraryDays = document.querySelector("#itinerary-days");
const originCity = document.querySelector("#origin-city");
const tripStart = document.querySelector("#trip-start");
const tripEnd = document.querySelector("#trip-end");
const siteStatus = document.querySelector("#site-status");
const copyFallback = document.querySelector("#copy-fallback");
const shareText = document.querySelector("#share-text");
const transportButton = document.querySelector("[data-open-transport]");
const weatherSummary = document.querySelector("#weather-summary");
const foodCityList = document.querySelector(".food-city-list");
const foodPanel = document.querySelector("#food-panel");
const selectedCities = [];
const siteUrl = new URL("./", location.href).href;
const data = window.JIANGSU_DATA;
const cityMap = window.JIANGSU_CITY_MAP;
let lastFocusedElement;
let statusTimer;
let hasGeneratedPlan = false;
let generatedPlan = [];
let weatherByCityDate = {};
let weatherRequestId = 0;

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
function announce(message) {
  siteStatus.textContent = message;
  siteStatus.dataset.visible = "true";
  window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => { siteStatus.dataset.visible = "false"; }, 3200);
}
function weatherLabel(code) {
  if (code === 0) return "晴";
  if ([1, 2, 3].includes(code)) return "多云";
  if ([45, 48].includes(code)) return "雾";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "有雨";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "雨夹雪或雪";
  if ([95, 96, 99].includes(code)) return "雷雨";
  return "天气待定";
}
function weatherAdvice(entry) {
  if (!entry) return "天气待查询，出发前复核";
  if (entry.outOfRange) return "超出预报范围，临近出发再查";
  if (entry.error) return "天气接口暂时不可用，出发前复核";
  if ([71, 73, 75, 77, 85, 86].includes(entry.code)) return "有雨夹雪或降雪，优先室内景点并注意路面湿滑";
  if (entry.code >= 95) return "有雷雨风险，避免山地、湖岸和空旷地带";
  if (entry.precip >= 60 || entry.code >= 51) return "有降雨，优先博物馆、古建室内空间，户外留雨具";
  if (entry.max >= 35) return "高温，避开正午长距离步行，安排室内与晚间活动";
  if (entry.min <= 3) return "低温，缩短清晨户外停留并增加室内休息";
  if (entry.max >= 30) return "偏热，户外景点尽量安排在上午或傍晚";
  return "温度适中，可按原计划游览，留意临时预警";
}
function weatherText(entry) {
  if (!entry || entry.error) return "天气待出发前复核";
  if (entry.current) return `${weatherLabel(entry.code)} 当前${Math.round(entry.max)}℃`;
  return `${weatherLabel(entry.code)} ${Math.round(entry.min)}–${Math.round(entry.max)}℃，降水概率${entry.precip ?? "—"}%`;
}

const travelerOptions = document.querySelector(".traveler-options");
const travelerHint = document.querySelector("#traveler-hint");

function selectedTravelers() {
  const option = travelerOptions.querySelector("input:checked");
  return {
    type: option.value,
    label: option.value === "any" ? "" : option.nextElementSibling.textContent,
    ...travelerProfiles[option.value],
  };
}

function regularActivities(stops) {
  if (stops.length > 1) {
    return stops.map(({ city }) => `${city}｜${cityMap[city].plans[0].focus}｜美食可选：${cityMap[city].food[0].name}`);
  }
  const { city, visitIndex } = stops[0];
  const { plans, food } = cityMap[city];
  const plan = plans[visitIndex] || plans[plans.length - 1];
  const dish = food[visitIndex % food.length];
  return [...plan.activities, `美食｜${dish.name}：${dish.note}`];
}

function buildItinerary() {
  const { type } = selectedTravelers();
  const hasDateRange = Boolean(tripStart.value && tripEnd.value);
  const dayCount = hasDateRange ? countTripDays(tripStart.value, tripEnd.value) : selectedCities.length;
  if (dayCount > 31) return { error: "一次最多生成31天的行程，请缩短日期范围后再试。" };
  const days = Array.from({ length: Math.max(dayCount, 1) }, () => []);
  if (dayCount < selectedCities.length) {
    let cityIndex = 0;
    days.forEach((day, index) => {
      const citiesRemaining = selectedCities.length - cityIndex;
      const daysRemaining = dayCount - index;
      const count = Math.ceil(citiesRemaining / daysRemaining);
      selectedCities.slice(cityIndex, cityIndex + count).forEach((city) => day.push({ city, visitIndex: 0 }));
      cityIndex += count;
    });
  } else {
    const daysPerCity = Math.floor(dayCount / selectedCities.length);
    const extraDays = dayCount % selectedCities.length;
    let dayIndex = 0;
    selectedCities.forEach((city, cityIndex) => {
      const cityDays = daysPerCity + (cityIndex < extraDays ? 1 : 0);
      for (let visitIndex = 0; visitIndex < cityDays; visitIndex += 1) days[dayIndex++].push({ city, visitIndex });
    });
  }
  return {
    days: days.map((stops, index) => {
      const date = tripStart.value ? addDays(tripStart.value, index) : "";
      const cities = stops.map((stop) => stop.city);
      const weatherForCity = city => weatherByCityDate[`${city}|${date}`];
      const destinations = [];
      const activities = type === "any"
        ? regularActivities(stops)
        : travelerActivities(stops, type, weatherForCity, destinations);
      const weather = cities.map(city => {
        const entry = weatherForCity(city);
        return entry && { city, ...entry };
      }).filter(Boolean);
      return { label: date ? `${formatDate(date)} · 第${index + 1}天` : `第${index + 1}天`, date, cities, destinations, activities, weather };
    }), dayCount, hasDateRange,
  };
}
function renderWeatherSummary() {
  if (!weatherSummary) return;
  const entries = Object.entries(weatherByCityDate);
  if (!entries.length) { weatherSummary.textContent = "生成行程后，会按所选日期查询各城市天气。"; return; }
  const seen = new Set();
  const lines = [];
  entries.forEach(([key, entry]) => {
    const [city, date] = key.split("|");
    const label = date ? `${city} ${formatDate(date)}` : city;
    const unique = `${label}|${weatherText(entry)}|${weatherAdvice(entry)}`;
    if (!seen.has(unique)) { seen.add(unique); lines.push(`${label}：${weatherText(entry)}。${weatherAdvice(entry)}。`); }
  });
  weatherSummary.textContent = `天气来源：Open-Meteo（北京时间）。${lines.slice(0, 8).join(" ")}${lines.length > 8 ? " 其余日期请以出发前查询为准。" : ""}`;
}
function renderGeneratedItinerary() {
  const itinerary = buildItinerary();
  if (itinerary.error) { hasGeneratedPlan = false; generatedPlan = []; generatedItinerary.hidden = true; itineraryDays.replaceChildren(); announce(itinerary.error); return false; }
  generatedPlan = itinerary.days;
  itineraryDays.replaceChildren();
  generatedPlan.forEach((day) => {
    const dayItem = document.createElement("li");
    const heading = document.createElement("h5");
    const activities = document.createElement("ul");
    heading.textContent = `${day.label}｜${day.cities.join(" → ")}`;
    day.activities.forEach((activity) => { const item = document.createElement("li"); item.textContent = activity; activities.append(item); });
    day.weather.forEach((entry) => { const item = document.createElement("li"); item.className = "weather-itinerary-note"; item.textContent = `天气｜${entry.city + " "}${weatherText(entry)}。${weatherAdvice(entry)}`; activities.append(item); });
    dayItem.append(heading, activities);
    if (window.HTMLDialogElement?.prototype.showModal) {
      day.cities.forEach(city => {
        const galleryButton = document.createElement("button");
        galleryButton.type = "button";
        galleryButton.dataset.viewCity = city;
        galleryButton.setAttribute("aria-haspopup", "dialog");
        galleryButton.textContent = "查看" + city + "实景图集 ↗";
        dayItem.append(galleryButton);
      });
    }
    itineraryDays.append(dayItem);
  });
  const advice = [];
  const { label } = selectedTravelers();
  if (label) advice.push("出行人群：" + label);
  const origin = originCity.value.trim();
  if (origin) advice.push(`来程城市：${origin}`);
  if (itinerary.hasDateRange) advice.push(`已按所选日期安排${itinerary.dayCount}天`); else advice.push("尚未确定完整日期，暂按每座城市一天安排");
  if (itinerary.dayCount < selectedCities.length) advice.push(`共${itinerary.dayCount}天安排${selectedCities.length}座城市，跨城较紧，建议减少城市或增加天数`);
  if (selectedCities.includes("盐城") || selectedCities.includes("连云港")) advice.push("滨海和湿地景点请另外核对潮汐、天气与开放公告");
  itineraryAdvice.textContent = `${advice.join("；")}。`;
  generatedItinerary.hidden = false;
  renderWeatherSummary();
  return true;
}
async function fetchWeather() {
  if (!tripStart.value) {
    const requestId = ++weatherRequestId;
    weatherByCityDate = {};
    await Promise.all(selectedCities.map(async (cityName) => {
      const city = cityMap[cityName];
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.coords[0]}&longitude=${city.coords[1]}&current=temperature_2m,weather_code&timezone=Asia%2FShanghai`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("weather request failed");
        const payload = await response.json();
        const temperature = payload.current?.temperature_2m;
        weatherByCityDate[`${cityName}|`] = { max: temperature, min: temperature, code: payload.current?.weather_code, precip: 0, current: true };
      } catch { weatherByCityDate[`${cityName}|`] = { error: true, current: true }; }
    }));
    if (requestId === weatherRequestId && hasGeneratedPlan) { renderGeneratedItinerary(); renderWeatherSummary(); }
    return;
  }
  const requestId = ++weatherRequestId;
  const start = tripStart.value;
  const days = Math.min(tripEnd.value ? countTripDays(start, tripEnd.value) : selectedCities.length, 31);
  weatherByCityDate = {};
  const today = localDateString();
  const maxForecastDate = addDays(today, 15);
  const dates = Array.from({ length: days }, (_, i) => addDays(start, i));
  await Promise.all(selectedCities.map(async (cityName) => {
    const city = cityMap[cityName];
    const available = dates.filter((date) => date >= today && date <= maxForecastDate);
    if (!available.length) { dates.forEach((date) => { weatherByCityDate[`${cityName}|${date}`] = { error: true, outOfRange: true }; }); return; }
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.coords[0]}&longitude=${city.coords[1]}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max&timezone=Asia%2FShanghai&forecast_days=16`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("weather request failed");
      const payload = await response.json();
      dates.forEach((date) => {
        const index = payload.daily?.time?.indexOf(date) ?? -1;
        weatherByCityDate[`${cityName}|${date}`] = index >= 0 ? { max: payload.daily.temperature_2m_max[index], min: payload.daily.temperature_2m_min[index], code: payload.daily.weather_code[index], precip: payload.daily.precipitation_probability_max?.[index] ?? 0 } : { error: true, outOfRange: date > maxForecastDate };
      });
    } catch { dates.forEach((date) => { weatherByCityDate[`${cityName}|${date}`] = { error: true }; }); }
  }));
  if (requestId !== weatherRequestId || !hasGeneratedPlan) return;
  renderGeneratedItinerary();
}
function updateRoute() {
  const travelers = selectedTravelers();
  travelerHint.textContent = travelers.hint;
  routeList.replaceChildren(); routeList.hidden = selectedCities.length === 0; routeEmpty.hidden = selectedCities.length > 0;
  selectedCities.forEach((city) => { const stop = document.createElement("li"); stop.textContent = city; routeList.append(stop); });
  cityButtons.forEach((button) => { const city = button.dataset.cityChoice || button.dataset.addCity; const selected = selectedCities.includes(city); button.setAttribute("aria-pressed", String(selected)); if (button.dataset.addCity) button.textContent = selected ? "✓ 已加入" : "＋ 加入行程"; });
  const details = [];
  if (travelers.label && !hasGeneratedPlan) details.push("出行人群：" + travelers.label);
  if (originCity.value.trim()) details.push(`来程城市：${originCity.value.trim()}`);
  if (tripStart.value && tripEnd.value) details.push(`${formatDate(tripStart.value)} 至 ${formatDate(tripEnd.value)}，共${countTripDays(tripStart.value, tripEnd.value)}天`); else if (tripStart.value) details.push(`${formatDate(tripStart.value)}出发，返程日期待定`); else if (tripEnd.value) details.push(`返程日期：${formatDate(tripEnd.value)}（出发日期待定）`);
  const note = document.querySelector("#plan-note"); note.textContent = details.length && selectedCities.length ? details.join(" · ") : selectedCities.length ? "城市顺序已选好。填写来程城市和日期后，也会一并写进分享草稿。" : "选择城市后，可复制行程草稿并分享。";
  if (selectedCities.length === 0) { hasGeneratedPlan = false; generatedPlan = []; generatedItinerary.hidden = true; itineraryDays.replaceChildren(); weatherByCityDate = {}; renderWeatherSummary(); } else if (hasGeneratedPlan) renderGeneratedItinerary();
}
function toggleCity(city) { const i = selectedCities.indexOf(city); if (i < 0) selectedCities.push(city); else selectedCities.splice(i, 1); updateRoute(); }
function initFood() {
  if (!foodCityList || !foodPanel) return;
  data.cities.forEach((city, index) => { const button = document.createElement("button"); button.type = "button"; button.className = "food-city-button"; button.textContent = city.name; button.setAttribute("aria-selected", String(index === 0)); button.addEventListener("click", () => renderFood(city.name)); foodCityList.append(button); });
  renderFood(data.cities[0].name);
}
function renderFood(cityName) {
  const city = cityMap[cityName]; if (!city || !foodPanel) return;
  foodCityList.querySelectorAll("button").forEach((button) => button.setAttribute("aria-selected", String(button.textContent === cityName)));
  foodPanel.replaceChildren();
  const heading = document.createElement("h3"); heading.textContent = `${city.name}｜本地风味清单`;
  const list = document.createElement("div"); list.className = "food-items";
  city.food.forEach((food) => { const article = document.createElement("article"); article.className = "food-item"; const h4 = document.createElement("h4"); h4.textContent = food.name; const p = document.createElement("p"); p.textContent = food.note; const link = document.createElement("a"); link.href = data.xhsSearchBase + encodeURIComponent(`${city.name} ${food.name}`); link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "打开小红书公开检索 ↗"; article.append(h4, p, link); list.append(article); });
  const note = document.createElement("p"); note.className = "food-source-note"; note.textContent = "以上是本站按地方饮食资料整理的关键词。小红书链接打开公开检索结果，笔记、店铺营业和排队情况会变化，请自行核验。";
  foodPanel.append(heading, list, note);
}
function saveTransportPlan() { try { sessionStorage.setItem("jiangsuTransportPlan", JSON.stringify({ travelers: selectedTravelers().label, transferTip: selectedTravelers().transfer, origin: originCity.value.trim(), startDate: tripStart.value, endDate: tripEnd.value, selectedCities: [...selectedCities], days: generatedPlan })); return true; } catch { announce("当前浏览器无法保存行程，请先复制行程草稿。"); return false; } }
async function copyText(text) { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; } const input = document.createElement("textarea"); input.value = text; input.readOnly = true; input.style.position = "fixed"; input.style.opacity = "0"; document.body.append(input); input.select(); try { return document.execCommand("copy"); } finally { input.remove(); } }
function openManualCopy(text) { lastFocusedElement = document.activeElement; shareText.value = text; copyFallback.hidden = false; shareText.focus(); shareText.select(); }
function closeManualCopy() { copyFallback.hidden = true; if (lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus(); }
async function copyOrPrompt(text) { try { return await copyText(text); } catch { return false; } }
async function shareCurrentPage() { const shareData = { title: "游江苏 · 下一程，到江苏", text: "看看江苏的古城、园林、湖山和海岸，挑一座心动的城。", url: siteUrl }; if (navigator.share) { try { await navigator.share(shareData); return; } catch (error) { if (error.name === "AbortError") return; } } if (await copyOrPrompt(shareData.url)) announce("网页链接已复制，可以分享给同行的朋友了。"); else openManualCopy(shareData.url); }

const today = localDateString(); tripStart.min = today; tripEnd.min = today;
filterButtons.forEach((button) => button.addEventListener("click", () => { filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button))); const filter = button.dataset.filter; destinationCards.forEach((card) => { card.hidden = filter !== "all" && !card.dataset.categories.split(" ").includes(filter); }); }));
cityButtons.forEach((button) => button.addEventListener("click", () => toggleCity(button.dataset.cityChoice || button.dataset.addCity)));
travelerOptions.addEventListener("change", updateRoute);
originCity.addEventListener("input", updateRoute);
tripStart.addEventListener("change", () => { if (tripStart.value < today) { tripStart.value = ""; announce("请选择今天或之后的出发日期。"); } tripEnd.min = tripStart.value || today; if (tripEnd.value && tripEnd.value < tripEnd.min) tripEnd.value = ""; updateRoute(); });
tripEnd.addEventListener("change", () => { tripEnd.min = tripStart.value || today; if (tripEnd.value && tripEnd.value < tripEnd.min) { tripEnd.value = ""; announce("返程日期不能早于出发日期，请重新选择。"); } updateRoute(); });

document.querySelectorAll("[data-generate-plan]").forEach((button) => button.addEventListener("click", async () => { if (!selectedCities.length) { announce("先选想去的江苏城市，再生成逐日行程。"); document.querySelector("[data-city-choice]").focus(); return; } hasGeneratedPlan = true; weatherSummary.textContent = "正在查询所选日期的城市天气……"; if (!renderGeneratedItinerary()) return; await fetchWeather(); if (!hasGeneratedPlan) return; generatedItinerary.focus({ preventScroll: true }); generatedItinerary.scrollIntoView({ behavior: "smooth", block: "center" }); announce("已生成行程，可随时切换出行人群。"); }));
transportButton.addEventListener("click", () => { if (!hasGeneratedPlan && selectedCities.length) { hasGeneratedPlan = true; renderGeneratedItinerary(); } if (!selectedCities.length || !generatedPlan.length) { announce("先生成一份行程，再查看火车或飞机到达安排。"); document.querySelector("[data-city-choice]").focus(); return; } if (saveTransportPlan()) window.location.href = new URL("transport.html", location.href).href; });
document.querySelectorAll("[data-share-site]").forEach((button) => button.addEventListener("click", shareCurrentPage));
document.querySelector("#share-plan").addEventListener("click", async () => { if (!selectedCities.length) { announce("先选一座想去的城市，再分享行程。"); document.querySelector("[data-city-choice]").focus(); return; } const lines = ["我的江苏旅行草稿"];
  const { label } = selectedTravelers();
  if (label) lines.push("出行人群：" + label);
  if (originCity.value.trim()) lines.push(`来程城市：${originCity.value.trim()}`); if (tripStart.value && tripEnd.value) lines.push(`出游日期：${formatDate(tripStart.value)} 至 ${formatDate(tripEnd.value)}（共${countTripDays(tripStart.value, tripEnd.value)}天）`); else { if (tripStart.value) lines.push(`出发日期：${formatDate(tripStart.value)}`); if (tripEnd.value) lines.push(`返程日期：${formatDate(tripEnd.value)}`); } lines.push(`游玩城市：${selectedCities.join(" → ")}`, `参考网站：${siteUrl}`); if (generatedPlan.length) { lines.push("", "逐日安排"); generatedPlan.forEach((day) => { lines.push(`${day.label}｜${day.cities.join(" → ")}`); day.activities.forEach((activity) => lines.push(`  ${activity}`)); }); lines.push("景点开放、交通和天气请出发前核对。", "美食关键词可在页面的小红书公开检索入口查看。"); } const draft = lines.join("\n"); if (await copyOrPrompt(draft)) announce("旅行草稿已复制，可以分享给同行的朋友。"); else openManualCopy(draft); });
document.querySelector("#close-copy-fallback").addEventListener("click", closeManualCopy); copyFallback.addEventListener("click", (event) => { if (event.target === copyFallback) closeManualCopy(); }); document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !copyFallback.hidden) closeManualCopy(); });
initFood(); updateRoute();
