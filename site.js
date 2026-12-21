const filterButtons = [...document.querySelectorAll("[data-filter]")];
const destinationCards = [...document.querySelectorAll(".destination-card")];
const cityButtons = [...document.querySelectorAll("[data-city-choice], [data-add-city]")];
const routeList = document.querySelector("#route-list");
const routeEmpty = document.querySelector("#route-empty");
const originCity = document.querySelector("#origin-city");
const tripStart = document.querySelector("#trip-start");
const tripEnd = document.querySelector("#trip-end");
const foodCityList = document.querySelector(".food-city-list");
const foodPanel = document.querySelector("#food-panel");
const selectedCities = [];
const siteUrl = new URL("./", location.href).href;
const data = window.JIANGSU_DATA;
const cityMap = window.JIANGSU_CITY_MAP;
const travelerOptions = document.querySelector(".traveler-options");
const travelerHint = document.querySelector("#traveler-hint");

function selectedTravelers() {
  const option = travelerOptions.querySelector("input:checked");
  return {
    type: option.value,
    ...travelerProfiles[option.value],
  };
}

function updateRoute() {
  const travelers = selectedTravelers();
  travelerHint.textContent = travelers.hint;
  routeList.replaceChildren(); routeList.hidden = selectedCities.length === 0; routeEmpty.hidden = selectedCities.length > 0;
  selectedCities.forEach((city) => { const stop = document.createElement("li"); stop.textContent = city; routeList.append(stop); });
  cityButtons.forEach((button) => { const city = button.dataset.cityChoice || button.dataset.addCity; const selected = selectedCities.includes(city); button.setAttribute("aria-pressed", String(selected)); if (button.dataset.addCity) button.textContent = selected ? "✓ 已加入" : "＋ 加入行程"; });
  const details = [];
  if (travelers.label) details.push("出行人群：" + travelers.label);
  if (originCity.value.trim()) details.push(`来程城市：${originCity.value.trim()}`);
  if (tripStart.value && tripEnd.value) details.push(`${formatDate(tripStart.value)} 至 ${formatDate(tripEnd.value)}，共${countTripDays(tripStart.value, tripEnd.value)}天`); else if (tripStart.value) details.push(`${formatDate(tripStart.value)}出发，返程日期待定`); else if (tripEnd.value) details.push(`返程日期：${formatDate(tripEnd.value)}（出发日期待定）`);
  const note = document.querySelector("#plan-note"); note.textContent = details.length && selectedCities.length ? details.join(" · ") : selectedCities.length ? "城市顺序已选好。填写来程城市和日期后，也会一并写进分享草稿。" : "选择城市后，可复制行程草稿并分享。";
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
  const sections = [
    ["当地风味", city.food.map(({name, note}) => [name, note, "探店"])],
    ["游玩推荐", city.plans.slice(0, 3).map(({focus, activities}) => [
      focus, activities.map(item => item.split("｜")[1]).join(" → "), "游玩攻略"
    ])]
  ];
  for (const [label, entries] of sections) {
    const heading = document.createElement("h3");
    heading.textContent = city.name + " · " + label;
    const list = document.createElement("div");
    list.className = "food-items";
    for (const [name, detail, topic] of entries) {
      const item = document.createElement("article");
      item.className = "food-item";
      const title = document.createElement("h4");
      title.textContent = name;
      const description = document.createElement("p");
      description.textContent = detail;
      item.append(title, description, redSearch(city.name, name + " " + topic, "小红书搜" + topic));
      list.append(item);
    }
    foodPanel.append(heading, list);
  }
  const note = document.createElement("p");
  note.className = "food-source-note";
  note.textContent = "推荐由本站整理。链接打开小红书关键词搜索，查看笔记可能需要登录。";
  foodPanel.append(note);
}
async function shareCurrentPage() { const shareData = { title: "游江苏 · 下一程，到江苏", text: "看看江苏的古城、园林、湖山和海岸，挑一座心动的城。", url: siteUrl }; if (navigator.share) { try { await navigator.share(shareData); return; } catch (error) { if (error.name === "AbortError") return; } } if (await copyOrPrompt(shareData.url)) announce("网页链接已复制，可以分享给同行的朋友了。"); else openManualCopy(shareData.url); }

const today = localDateString(); tripStart.min = today; tripEnd.min = today;
filterButtons.forEach((button) => button.addEventListener("click", () => { filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button))); const filter = button.dataset.filter; destinationCards.forEach((card) => { card.hidden = filter !== "all" && !card.dataset.categories.split(" ").includes(filter); }); }));
cityButtons.forEach((button) => button.addEventListener("click", () => toggleCity(button.dataset.cityChoice || button.dataset.addCity)));
travelerOptions.addEventListener("change", updateRoute);
originCity.addEventListener("input", updateRoute);
tripStart.addEventListener("change", () => { if (tripStart.value < today) { tripStart.value = ""; announce("请选择今天或之后的出发日期。"); } tripEnd.min = tripStart.value || today; if (tripEnd.value && tripEnd.value < tripEnd.min) tripEnd.value = ""; updateRoute(); });
tripEnd.addEventListener("change", () => { tripEnd.min = tripStart.value || today; if (tripEnd.value && tripEnd.value < tripEnd.min) { tripEnd.value = ""; announce("返程日期不能早于出发日期，请重新选择。"); } updateRoute(); });

function openPlan() {
  if (!selectedCities.length) {
    announce("先选想去的江苏城市，再生成逐日行程。");
    document.querySelector("[data-city-choice]").focus();
    return;
  }
  for (const input of [tripStart, tripEnd]) {
    if (!input.reportValidity()) return;
  }
  if (tripStart.value && tripEnd.value && countTripDays(tripStart.value, tripEnd.value) > 31) {
    announce("一次最多生成31天的行程，请缩短日期范围后再试。");
    tripEnd.focus();
    return;
  }
  const hash = tripHash({
    selectedCities, type: selectedTravelers().type, origin: originCity.value.trim(),
    startDate: tripStart.value, endDate: tripEnd.value,
  });
  history.replaceState(null, "", hash);
  location.assign("itinerary.html" + hash);
}
document.querySelectorAll("[data-generate-plan]").forEach(button => button.addEventListener("click", openPlan));
document.querySelectorAll("[data-share-site]").forEach((button) => button.addEventListener("click", shareCurrentPage));
document.querySelector("#share-plan").addEventListener("click", async () => { if (!selectedCities.length) { announce("先选一座想去的城市，再分享行程。"); document.querySelector("[data-city-choice]").focus(); return; } const lines = ["我的江苏旅行草稿"];
  const { label } = selectedTravelers();
  if (label) lines.push("出行人群：" + label);
  if (originCity.value.trim()) lines.push(`来程城市：${originCity.value.trim()}`); if (tripStart.value && tripEnd.value) lines.push(`出游日期：${formatDate(tripStart.value)} 至 ${formatDate(tripEnd.value)}（共${countTripDays(tripStart.value, tripEnd.value)}天）`); else { if (tripStart.value) lines.push(`出发日期：${formatDate(tripStart.value)}`); if (tripEnd.value) lines.push(`返程日期：${formatDate(tripEnd.value)}`); } lines.push(`游玩城市：${selectedCities.join(" → ")}`, `参考网站：${siteUrl}`); const draft = lines.join("\n"); if (await copyOrPrompt(draft)) announce("旅行草稿已复制，可以分享给同行的朋友。"); else openManualCopy(draft); });
function restoreTrip() {
  const trip = readTrip();
  if (!trip) return;
  selectedCities.splice(0, selectedCities.length, ...trip.selectedCities);
  originCity.value = trip.origin;
  tripStart.value = trip.startDate;
  tripEnd.min = trip.startDate || today;
  tripEnd.value = trip.endDate;
  travelerOptions.querySelector('input[value="' + trip.type + '"]').checked = true;
  document.querySelector("#planner").scrollIntoView({behavior: "instant"});
}
initFood();
restoreTrip();
updateRoute();
if (location.hash.startsWith("#credit-")) {
  document.querySelector(".image-credits").open = true;
  document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior: "instant"});
}
