const filterButtons = [...document.querySelectorAll("[data-filter]")];
const destinationCards = [...document.querySelectorAll(".destination-card")];
const cityButtons = [...document.querySelectorAll("[data-city-choice], [data-add-city]")];
const routeList = document.querySelector("#route-list");
const routeEmpty = document.querySelector("#route-empty");
const originCity = document.querySelector("#origin-city");
const tripStart = document.querySelector("#trip-start");
const tripEnd = document.querySelector("#trip-end");
const siteStatus = document.querySelector("#site-status");
const copyFallback = document.querySelector("#copy-fallback");
const shareText = document.querySelector("#share-text");
const selectedCities = [];
const siteUrl = new URL("./", location.href).href;
let lastFocusedElement;
let statusTimer;

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}

function countTripDays(startDate, endDate) {
  const toUtcDay = (dateString) => {
    const [year, month, day] = dateString.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };

  return Math.round((toUtcDay(endDate) - toUtcDay(startDate)) / 86400000) + 1;
}

const today = localDateString();
tripStart.min = today;
tripEnd.min = today;

function announce(message) {
  siteStatus.textContent = message;
  siteStatus.dataset.visible = "true";
  window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => {
    siteStatus.dataset.visible = "false";
  }, 2800);
}

function updateRoute() {
  routeList.replaceChildren();
  routeList.hidden = selectedCities.length === 0;
  routeEmpty.hidden = selectedCities.length > 0;

  selectedCities.forEach((city) => {
    const stop = document.createElement("li");
    stop.textContent = city;
    routeList.append(stop);
  });

  cityButtons.forEach((button) => {
    const city = button.dataset.cityChoice || button.dataset.addCity;
    const selected = selectedCities.includes(city);
    button.setAttribute("aria-pressed", String(selected));
    if (button.dataset.addCity) {
      button.textContent = selected ? "✓ 已加入" : "＋ 加入行程";
      button.setAttribute("aria-label", selected ? "从行程移除" + city : "将" + city + "加入行程");
    }
  });

  const planDetails = [];
  const origin = originCity.value.trim();
  if (origin) planDetails.push(`来程城市：${origin}`);

  if (tripStart.value && tripEnd.value) {
    planDetails.push(
      `${formatDate(tripStart.value)} 至 ${formatDate(tripEnd.value)}，共${countTripDays(tripStart.value, tripEnd.value)}天`,
    );
  } else if (tripStart.value) {
    planDetails.push(`${formatDate(tripStart.value)}出发，返程日期待定`);
  } else if (tripEnd.value) {
    planDetails.push(`返程日期：${formatDate(tripEnd.value)}（出发日期待定）`);
  }

  const planNote = document.querySelector("#plan-note");
  if (planDetails.length > 0 && selectedCities.length > 0) {
    planNote.textContent = planDetails.join(" · ");
  } else if (planDetails.length > 0) {
    planNote.textContent = `${planDetails.join(" · ")}。选好游玩城市后，可复制行程草稿。`;
  } else if (selectedCities.length > 0) {
    planNote.textContent = "城市顺序已选好。填写来程城市和日期后，也会一并写进分享草稿。";
  } else {
    planNote.textContent = "选择城市后，可复制行程草稿并分享。";
  }
}

function toggleCity(city) {
  const cityIndex = selectedCities.indexOf(city);

  if (cityIndex === -1) {
    selectedCities.push(city);
  } else {
    selectedCities.splice(cityIndex, 1);
  }

  updateRoute();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      filterButton.setAttribute("aria-pressed", String(filterButton === button));
    });

    destinationCards.forEach((card) => {
      card.hidden =
        selectedFilter !== "all" && !card.dataset.categories.split(" ").includes(selectedFilter);
    });
  });
});

cityButtons.forEach((button) => {
  button.addEventListener("click", () =>
    toggleCity(button.dataset.cityChoice || button.dataset.addCity),
  );
});

originCity.addEventListener("input", updateRoute);
tripStart.addEventListener("change", () => {
  const earliestStartDate = localDateString();
  tripStart.min = earliestStartDate;
  if (tripStart.value && tripStart.value < earliestStartDate) {
    tripStart.value = "";
    announce("请选择今天或之后的出发日期。");
  }

  const earliestReturnDate = tripStart.value || earliestStartDate;
  tripEnd.min = earliestReturnDate;
  if (tripEnd.value && tripEnd.value < earliestReturnDate) {
    tripEnd.value = "";
    announce("返程日期早于新的出发日期，已清空返程日期，请重新选择。");
  }
  updateRoute();
});
tripEnd.addEventListener("change", () => {
  const earliestReturnDate = tripStart.value || localDateString();
  tripEnd.min = earliestReturnDate;
  if (tripEnd.value && tripEnd.value < earliestReturnDate) {
    tripEnd.value = "";
    announce("返程日期不能早于出发日期，请重新选择。");
  }
  updateRoute();
});
updateRoute();

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const temporaryInput = document.createElement("textarea");
  temporaryInput.value = text;
  temporaryInput.setAttribute("readonly", "");
  temporaryInput.style.position = "fixed";
  temporaryInput.style.opacity = "0";
  document.body.append(temporaryInput);
  temporaryInput.select();
  try {
    return document.execCommand("copy");
  } finally {
    temporaryInput.remove();
  }
}

function openManualCopy(text) {
  lastFocusedElement = document.activeElement;
  shareText.value = text;
  copyFallback.hidden = false;
  shareText.focus();
  shareText.select();
}

function closeManualCopy() {
  copyFallback.hidden = true;

  if (lastFocusedElement instanceof HTMLElement) {
    lastFocusedElement.focus();
  }
}

async function copyOrPrompt(text) {
  try {
    if (await copyText(text)) {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

async function shareCurrentPage() {
  const shareData = {
    title: "游江苏 · 下一程，到江苏",
    text: "看看江苏的古城、园林、湖山和海岸，挑一座心动的城。",
    url: siteUrl,
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }
    }
  }

  if (await copyOrPrompt(shareData.url)) {
    announce("网页链接已复制，可以分享给同行的朋友了。");
    return;
  }

  openManualCopy(shareData.url);
}

document.querySelectorAll("[data-share-site]").forEach((button) => {
  button.addEventListener("click", shareCurrentPage);
});

document.querySelector("#share-plan").addEventListener("click", async () => {
  if (selectedCities.length === 0) {
    announce("先选一座想去的城市，再分享行程。");
    document.querySelector("[data-city-choice]").focus();
    return;
  }

  const draftLines = ["我的江苏旅行草稿"];
  const origin = originCity.value.trim();
  if (origin) draftLines.push(`来程城市：${origin}`);
  if (tripStart.value && tripEnd.value) {
    draftLines.push(
      `出游日期：${formatDate(tripStart.value)} 至 ${formatDate(tripEnd.value)}（共${countTripDays(tripStart.value, tripEnd.value)}天）`,
    );
  } else {
    if (tripStart.value) draftLines.push(`出发日期：${formatDate(tripStart.value)}`);
    if (tripEnd.value) draftLines.push(`返程日期：${formatDate(tripEnd.value)}`);
  }
  draftLines.push(`游玩城市：${selectedCities.join(" → ")}`, `参考网站：${siteUrl}`);
  const draft = draftLines.join("\n");

  if (await copyOrPrompt(draft)) {
    announce("旅行草稿已复制，可以分享给同行的朋友。");
    return;
  }

  openManualCopy(draft);
});

document.querySelector("#close-copy-fallback").addEventListener("click", closeManualCopy);

copyFallback.addEventListener("click", (event) => {
  if (event.target === copyFallback) {
    closeManualCopy();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !copyFallback.hidden) {
    closeManualCopy();
  }
});
