const filterButtons = [...document.querySelectorAll("[data-filter]")];
const destinationCards = [...document.querySelectorAll(".destination-card")];
const cityButtons = [...document.querySelectorAll("[data-city-choice], [data-add-city]")];
const routeList = document.querySelector("#route-list");
const routeEmpty = document.querySelector("#route-empty");
const tripDuration = document.querySelector("#trip-duration");
const siteStatus = document.querySelector("#site-status");
const copyFallback = document.querySelector("#copy-fallback");
const shareText = document.querySelector("#share-text");
const selectedCities = [];
const siteUrl = new URL("./", location.href).href;
let lastFocusedElement;
let statusTimer;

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

  document.querySelector("#plan-note").textContent =
    selectedCities.length === 0
      ? "选择城市后，可复制行程草稿并分享。"
      : `大约安排：${tripDuration.value}。游玩顺序可按你的出发地调整。`;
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

tripDuration.addEventListener("change", updateRoute);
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

  const duration = tripDuration.value === "暂未确定" ? "时长未定" : tripDuration.value;
  const draft = `我的江苏旅行草稿（${duration}）\n${selectedCities.join(" → ")}\n参考网站：${siteUrl}`;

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
