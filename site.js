const filterButtons = [...document.querySelectorAll("[data-filter]")];
const destinationCards = [...document.querySelectorAll(".destination-card")];
const cityButtons = [...document.querySelectorAll("[data-city-choice], [data-add-city]")];
const routeList = document.querySelector("#route-list");
const routeEmpty = document.querySelector("#route-empty");
const originCity = document.querySelector("#origin-city");
const tripStart = document.querySelector("#trip-start");
const tripEnd = document.querySelector("#trip-end");
const ageBand = document.querySelector("#age-band");
const tripPurpose = document.querySelector("#trip-purpose");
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

const planner = document.querySelector("#planner");
const selectionBar = document.querySelector("#selection-bar");
const selectionToggle = document.querySelector("#selection-toggle");
const selectedList = document.querySelector("#selected-list");
const counts = document.querySelectorAll("[data-city-count]");
const menu = document.querySelector("#menu-toggle");
const navLinks = [...document.querySelectorAll("#nav-links a")];
const sections = navLinks.map(link => document.querySelector(link.hash));
const header = document.querySelector(".site-header");
let currentSection = -1;

function expandSelection(expanded) {
  selectionToggle.setAttribute("aria-expanded", String(expanded));
  selectedList.hidden = !expanded;
}

function updatePosition() {
  // Use the sticky header as the reference point, including on short screens.
  const edge = header.offsetHeight + 32;
  const active = sections.findIndex(section => {
    const box = section.getBoundingClientRect();
    return box.top <= edge && box.bottom > edge;
  });
  if (active !== currentSection) {
    navLinks[currentSection]?.removeAttribute("aria-current");
    navLinks[active]?.setAttribute("aria-current", "location");
    currentSection = active;
  }
  const generate = document.querySelector("[data-generate-plan]");
  const hide = !selectedCities.length || (generate && generate.getBoundingClientRect().top < window.innerHeight * 0.65);
  if (selectionBar.hidden !== hide) {
    selectionBar.hidden = hide;
    if (hide) expandSelection(false);
  }
}

function syncCities() {
  const count = selectedCities.length;
  for (const label of counts) label.textContent = count ? "已选 " + count + " 城" : (label.closest("#destination-end") ? "先去挑城市" : "已选 0 城");
  routeList.hidden = !count;
  routeEmpty.hidden = count > 0;
  routeList.replaceChildren();
  selectedList.replaceChildren();
  for (const city of selectedCities) {
    const stop = document.createElement("li");
    stop.textContent = city;
    routeList.append(stop);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = city + " ×";
    remove.setAttribute("aria-label", "移除" + city);
    remove.addEventListener("click", () => {
      const order = selectedCities.indexOf(city);
      toggleCity(city);
      const next = selectedList.children[order] || selectedList.lastElementChild;
      if (next) next.focus();
      else {
        const cardButton = cityButtons.find(button => button.dataset.addCity === city);
        (cardButton.offsetWidth ? cardButton : activeFilter()).focus();
      }
    });
    selectedList.append(remove);
  }
  for (const button of cityButtons) {
    const city = button.dataset.cityChoice || button.dataset.addCity;
    button.setAttribute("aria-pressed", String(selectedCities.includes(city)));
  }
  updatePosition();
}

function updateRoute() {
  const travelers = selectedTravelers();
  if (travelerHint.textContent !== travelers.hint) travelerHint.textContent = travelers.hint;
  const details = [];
  if (travelers.label) details.push("出行人群：" + travelers.label);
  if (ageBand.value) details.push("年龄段：" + ageBand.selectedOptions[0].textContent);
  if (tripPurpose.value) details.push("旅行目的：" + tripPurpose.selectedOptions[0].textContent);
  if (originCity.value.trim()) details.push(`来程城市：${originCity.value.trim()}`);
  if (tripStart.value && tripEnd.value) details.push(`${formatDate(tripStart.value)} 至 ${formatDate(tripEnd.value)}，共${countTripDays(tripStart.value, tripEnd.value)}天`); else if (tripStart.value) details.push(`${formatDate(tripStart.value)}出发，返程日期待定`); else if (tripEnd.value) details.push(`返程日期：${formatDate(tripEnd.value)}（出发日期待定）`);
  const note = document.querySelector("#plan-note"); note.textContent = details.length && selectedCities.length ? details.join(" · ") : selectedCities.length ? "城市顺序已选好。填写来程城市和日期后，也会一并写进分享草稿。" : "选择城市后，可复制行程草稿并分享。";
}
function toggleCity(city) {
  const i = selectedCities.indexOf(city);
  if (i < 0) selectedCities.push(city);
  else selectedCities.splice(i, 1);
  syncCities();
  updateRoute();
  announce((i < 0 ? "已加入" : "已移除") + city + "，当前共 " + selectedCities.length + " 城");
}

selectionToggle.addEventListener("click", () => expandSelection(selectedList.hidden));
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
});
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) menu.setAttribute("aria-expanded", "false");
  if (!event.composedPath().includes(selectionBar)) {
    expandSelection(false);
  }
  if (event.target.closest('a[href="#planner"]')) {
    expandSelection(false);
    planner.focus({ preventScroll: true });
  }
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (menu.getAttribute("aria-expanded") === "true") {
    menu.setAttribute("aria-expanded", "false");
    menu.focus();
  }
  if (!selectedList.hidden) {
    expandSelection(false);
    selectionToggle.focus();
  }
});
document.addEventListener("focusin", event => {
  if (!event.target.closest(".main-nav")) menu.setAttribute("aria-expanded", "false");
  if (!selectionBar.contains(event.target)) expandSelection(false);
});
window.addEventListener("scroll", updatePosition, { passive: true });
window.addEventListener("resize", updatePosition);

function initFood() {
  if (!foodCityList || !foodPanel) return;
  for (const city of data.cities) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "food-city-button";
    button.textContent = city.name;
    button.setAttribute("aria-controls", foodPanel.id);
    button.addEventListener("click", () => renderFood(city));
    foodCityList.append(button);
  }
  renderFood(data.cities[0]);
}

function renderFood(city) {
  for (const button of foodCityList.children) {
    button.setAttribute("aria-pressed", String(button.textContent === city.name));
  }
  foodPanel.replaceChildren(cityGuide(city.guide));
  const sections = [
    ["当地风味", city.food],
    ["游玩推荐", city.plans.slice(0, 3).map(plan => ({
      name: plan.focus,
      route: plan.activities
        .filter(line => !line.startsWith("提示｜") && !line.includes("预留往返"))
        .map(line => line.split("｜")[1]).join(" → "),
      note: plan.tip
    }))]
  ];
  for (const [label, entries] of sections) {
    const heading = document.createElement("h3");
    heading.textContent = city.name + " · " + label;
    const list = document.createElement("div");
    list.className = "food-items";
    for (const {name, route, note} of entries) {
      const item = document.createElement("article");
      item.className = "food-item";
      const title = document.createElement("h4");
      title.textContent = name;
      item.append(title);
      if (route) {
        const path = document.createElement("p");
        path.className = "food-route";
        path.textContent = route;
        item.append(path);
      }
      const detail = document.createElement("p");
      detail.textContent = note;
      item.append(detail);
      list.append(item);
    }
    foodPanel.append(heading, list);
  }
  const note = document.createElement("p");
  note.className = "food-source-note";
  note.textContent = "菜品和路线由本站整理，参考 TravelChinaGuide 江苏城市指南。到店前请确认营业时间和当日供应。";
  foodPanel.append(note);
}

async function shareCurrentPage() {
  const shareUrl = new URL(siteUrl);
  const view = activeFilter().dataset.filter;
  if (view !== "all") {
    shareUrl.searchParams.set("view", view);
    shareUrl.hash = "destinations";
  }
  if (selectedCities.length) {
    shareUrl.searchParams.delete("view");
    shareUrl.hash = tripHash({selectedCities, type: selectedTravelers().type, origin: originCity.value.trim(), startDate: tripStart.value, endDate: tripEnd.value, ageBand: ageBand.value, purpose: tripPurpose.value});
  }
  const shareData = { title: "游江苏 · 下一程，到江苏", text: "看看江苏的古城、园林、湖山和海岸，挑一座心动的城。", url: shareUrl.href };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  if (await copyOrPrompt(shareData.url)) announce("网页链接已复制，可以分享给同行的朋友了。");
  else openManualCopy(shareData.url);
}

const today = localDateString(); tripStart.min = today; tripEnd.min = today;
const smallScreen = matchMedia("(max-width: 560px)");
const expandCities = document.querySelector("#show-cities");
const clearFilter = document.querySelector("#clear-filter");
const resultStatus = document.querySelector("#filter-result");
const previewSize = 6;
let expanded = false;

// A theme matches the label printed on the card. No separate category list.
const matches = new Map();
for (const button of filterButtons) {
  const label = button.querySelector("span").textContent;
  const cards = destinationCards.filter(card => button.dataset.filter === "all" ||
    [...card.querySelectorAll(".city-tags span")].some(tag => tag.textContent === label));
  matches.set(button, cards);
  const count = document.createElement("span");
  count.textContent = " " + cards.length;
  button.append(count);
}

function activeFilter() {
  const view = new URL(location.href).searchParams.get("view");
  return filterButtons.find(button => button.dataset.filter === view) || filterButtons[0];
}

function renderCities() {
  const active = activeFilter();
  const all = active.dataset.filter === "all";
  const cards = matches.get(active);
  const compact = smallScreen.matches && cards.length > previewSize;
  const visible = compact && !expanded ? cards.slice(0, previewSize) : cards;
  for (const button of filterButtons) button.setAttribute("aria-pressed", String(button === active));
  for (const card of destinationCards) card.hidden = !visible.includes(card);
  const theme = all ? "" : active.firstElementChild.textContent + " · ";
  resultStatus.textContent = theme + "共 " + cards.length + " 座城市" +
    (visible.length < cards.length ? "，已显示 " + visible.length + " 座" : "");
  clearFilter.hidden = all;
  document.querySelector("#city-grid").classList.toggle("expanded", compact && expanded);
  expandCities.hidden = !compact;
  expandCities.setAttribute("aria-expanded", String(expanded));
  expandCities.textContent = expanded ? "收起至前 " + previewSize + " 城 ↑" : "展开全部 " + cards.length + " 城 ↓";
  updatePosition();
}

function filterBy(button) {
  if (button === activeFilter()) return;
  const url = new URL(location.href);
  if (button.dataset.filter === "all") url.searchParams.delete("view");
  else url.searchParams.set("view", button.dataset.filter);
  url.hash = "destinations";
  history.pushState(null, "", url);
  expanded = false;
  renderCities();
}
for (const button of filterButtons) button.addEventListener("click", () => filterBy(button));
clearFilter.addEventListener("click", () => {
  filterBy(filterButtons[0]);
  filterButtons[0].focus({preventScroll: true});
});
expandCities.addEventListener("click", () => {
  expanded = !expanded;
  renderCities();
  if (expanded) {
    const shown = destinationCards.filter(card => !card.hidden);
    shown[previewSize].querySelector("a").focus({ preventScroll: true });
    shown[previewSize].scrollIntoView({block: "nearest"});
  } else {
    expandCities.scrollIntoView({block: "center"});
  }
});
window.addEventListener("popstate", renderCities);
smallScreen.addEventListener("change", renderCities);
renderCities();

function loadGallery(gallery) {
  for (const image of gallery.querySelectorAll("img[data-src]")) {
    if (image.dataset.srcset) image.srcset = image.dataset.srcset;
    image.src = image.dataset.src;
  }
}
const galleries = document.querySelectorAll(".destination-gallery");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      loadGallery(entry.target);
      observer.unobserve(entry.target);
    }
  }, { rootMargin: Math.round(innerHeight * 0.4) + "px 0px" });
  galleries.forEach(gallery => observer.observe(gallery));
} else {
  galleries.forEach(loadGallery);
}
cityButtons.forEach((button) => button.addEventListener("click", () => toggleCity(button.dataset.cityChoice || button.dataset.addCity)));
travelerOptions.addEventListener("change", updateRoute);
ageBand.addEventListener("change", updateRoute);
tripPurpose.addEventListener("change", updateRoute);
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
    startDate: tripStart.value, endDate: tripEnd.value, ageBand: ageBand.value, purpose: tripPurpose.value,
  });
  history.replaceState(null, "", hash);
  location.assign("itinerary.html" + hash);
}
document.querySelectorAll("[data-generate-plan]").forEach(button => button.addEventListener("click", openPlan));
document.querySelectorAll("[data-share-site]").forEach((button) => button.addEventListener("click", shareCurrentPage));
document.querySelector("#share-plan").addEventListener("click", async () => { if (!selectedCities.length) { announce("先选一座想去的城市，再分享行程。"); document.querySelector("[data-city-choice]").focus(); return; } const lines = ["我的江苏旅行草稿"];
  const { label } = selectedTravelers();
  if (label) lines.push("出行人群：" + label);
  if (ageBand.value) lines.push("主要同行年龄段：" + ageBand.selectedOptions[0].textContent);
  if (tripPurpose.value) lines.push("旅行目的：" + tripPurpose.selectedOptions[0].textContent);
  if (originCity.value.trim()) lines.push(`来程城市：${originCity.value.trim()}`); if (tripStart.value && tripEnd.value) lines.push(`出游日期：${formatDate(tripStart.value)} 至 ${formatDate(tripEnd.value)}（共${countTripDays(tripStart.value, tripEnd.value)}天）`); else { if (tripStart.value) lines.push(`出发日期：${formatDate(tripStart.value)}`); if (tripEnd.value) lines.push(`返程日期：${formatDate(tripEnd.value)}`); } lines.push(`游玩城市：${selectedCities.join(" → ")}`, `参考网站：${siteUrl}`); const draft = lines.join("\n"); if (await copyOrPrompt(draft)) announce("旅行草稿已复制，可以分享给同行的朋友。"); else openManualCopy(draft); });
function restoreTrip() {
  const trip = readTrip();
  if (!trip) return;
  selectedCities.splice(0, selectedCities.length, ...trip.selectedCities);
  originCity.value = trip.origin;
  tripStart.value = trip.startDate;
  tripEnd.min = trip.startDate || today;
  tripEnd.value = trip.endDate;
  ageBand.value = trip.ageBand || "";
  tripPurpose.value = trip.purpose || "";
  travelerOptions.querySelector('input[value="' + trip.type + '"]').checked = true;
  announce("已恢复你选择的 " + trip.selectedCities.length + " 城，可继续规划或生成行程。");
}
initFood();
restoreTrip();
syncCities();
updateRoute();
if (location.hash.startsWith("#credit-")) {
  document.querySelector(".image-credits").open = true;
  document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior: "instant"});
}
