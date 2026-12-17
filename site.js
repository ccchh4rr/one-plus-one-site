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
const selectedCities = [];
const siteUrl = new URL("./", location.href).href;
let lastFocusedElement;
let statusTimer;
let hasGeneratedPlan = false;
let generatedPlan = [];

const cityDayPlans = {
  南京: [
    {
      focus: "钟山风景区与中山陵、老门东、秦淮河畔",
      activities: ["上午｜钟山风景区与中山陵", "下午｜老门东街区", "傍晚｜秦淮河畔散步"],
    },
    {
      focus: "玄武湖与明城墙周边",
      activities: ["上午｜玄武湖", "下午｜明城墙周边漫步", "晚间｜市区自由活动"],
    },
  ],
  苏州: [
    {
      focus: "留园与山塘街",
      activities: ["上午｜留园", "下午｜山塘街", "傍晚｜沿河街巷慢行"],
    },
    {
      focus: "苏州古城街巷与园林",
      activities: ["上午｜平江路街区", "下午｜选择一处园林慢游", "出发前｜核对景点预约与开放信息"],
    },
  ],
  无锡: [
    {
      focus: "鼋头渚与南长街",
      activities: ["上午｜鼋头渚", "下午｜太湖沿岸游览", "晚上｜南长街运河夜景"],
    },
    {
      focus: "惠山古镇与运河片区",
      activities: ["上午｜惠山古镇", "下午｜古镇周边漫步", "晚间｜市区自由活动"],
    },
  ],
  扬州: [
    {
      focus: "瘦西湖与东关街",
      activities: ["上午｜瘦西湖", "下午｜东关街与老城街巷", "早晨可体验扬州早茶"],
    },
    {
      focus: "扬州园林与运河",
      activities: ["上午｜选择一处古典园林游览", "下午｜中国大运河博物馆", "出发前｜查询预约与开放信息"],
    },
  ],
  盐城: [
    {
      focus: "中华麋鹿园与滨海湿地",
      activities: ["白天｜中华麋鹿园", "预留时间｜园区内步行观览", "出发前｜查询景区公告与开放信息"],
    },
    {
      focus: "条子泥与黄海湿地",
      activities: ["白天｜条子泥湿地观景", "按潮汐情况安排观鸟与步行", "出发前｜核对潮汐、天气和开放公告"],
    },
  ],
};

const cityTransitInfo = {
  南京: {
    train: {
      arrival: "南京南站",
      window: "建议 08:00–09:00 到站",
      transfer: "到中山陵约 35–50 分钟，市内换乘请再留 30 分钟。",
    },
    plane: {
      arrival: "南京禄口国际机场",
      window: "建议 08:00 前落地",
      transfer: "机场到市区约 50–80 分钟，含取行李与进城时间建议预留 90 分钟。",
    },
    spots: [
      "中山陵 → 老门东｜约 9 公里｜打车或地铁约 35–50 分钟",
      "老门东 → 秦淮河｜约 1.5 公里｜步行约 10–20 分钟",
      "玄武湖 → 明城墙｜约 3 公里｜步行或短途打车约 20–30 分钟",
    ],
  },
  苏州: {
    train: {
      arrival: "苏州站",
      window: "建议 08:30–09:30 到站",
      transfer: "苏州站到古城景点约 15–35 分钟，早高峰请多留 20 分钟。",
    },
    plane: {
      arrival: "上海虹桥机场或无锡硕放机场",
      window: "建议 08:00 前落地",
      transfer: "机场到苏州约 60–120 分钟，需把跨城接驳时间算进当天安排。",
    },
    spots: [
      "留园 → 山塘街｜约 2.5 公里｜打车或步行约 15–25 分钟",
      "山塘街 → 平江路｜约 4.5 公里｜打车约 25–35 分钟",
      "古城园林之间｜通常 2–6 公里｜建议每段预留 30 分钟",
    ],
  },
  无锡: {
    train: {
      arrival: "无锡站或无锡东站",
      window: "建议 08:30–09:30 到站",
      transfer: "车站到鼋头渚约 35–60 分钟，景区入口步行还需留时间。",
    },
    plane: {
      arrival: "苏南硕放国际机场",
      window: "建议 08:00 前落地",
      transfer: "机场到市区约 25–45 分钟，到鼋头渚约 45–70 分钟。",
    },
    spots: [
      "鼋头渚 → 南长街｜约 14 公里｜打车约 35–50 分钟",
      "鼋头渚景区入口 → 核心游览区｜园内距离较长｜建议预留半天",
      "南长街 → 惠山古镇｜约 6 公里｜打车约 20–30 分钟",
    ],
  },
  扬州: {
    train: {
      arrival: "扬州东站",
      window: "建议 08:30–09:30 到站",
      transfer: "扬州东站到瘦西湖约 30–45 分钟，早茶和入园请错开安排。",
    },
    plane: {
      arrival: "南京禄口国际机场",
      window: "建议 07:30 前落地",
      transfer: "机场到扬州约 90–130 分钟，飞机抵达当天不宜排太早的景点。",
    },
    spots: [
      "瘦西湖 → 东关街｜约 3.5 公里｜打车约 15–25 分钟",
      "东关街 → 中国大运河博物馆｜约 5 公里｜打车约 20–30 分钟",
      "瘦西湖景区内｜步行距离较长｜建议安排半天以上",
    ],
  },
  盐城: {
    train: {
      arrival: "盐城站",
      window: "建议 08:00–09:00 到站",
      transfer: "市区到中华麋鹿园约 70–90 分钟，建议单独安排一天。",
    },
    plane: {
      arrival: "盐城南洋国际机场",
      window: "建议 08:00 前落地",
      transfer: "机场到市区约 20–35 分钟，到湿地景区还需按当天路线计算。",
    },
    spots: [
      "市区 → 中华麋鹿园｜约 60–80 公里｜车程约 70–90 分钟",
      "中华麋鹿园 → 条子泥｜约 70 公里｜车程约 1 小时 20 分–2 小时",
      "湿地景点之间｜距离较远｜不建议同一天连续赶多个景区",
    ],
  },
};

const intercityTransfers = {
  "南京-苏州": "约 220 公里｜高铁约 1 小时 10 分–1 小时 40 分",
  "南京-无锡": "约 180 公里｜高铁约 1 小时–1 小时 30 分",
  "南京-扬州": "约 100 公里｜高铁或驾车约 1 小时–1 小时 40 分",
  "南京-盐城": "约 270 公里｜高铁约 2 小时–2 小时 40 分",
  "苏州-无锡": "约 50 公里｜高铁约 20–40 分钟",
  "苏州-扬州": "约 190 公里｜高铁或驾车约 2 小时–2 小时 40 分",
  "苏州-盐城": "约 300 公里｜高铁或驾车约 2 小时 30 分–3 小时 30 分",
  "无锡-扬州": "约 150 公里｜高铁或驾车约 1 小时 40 分–2 小时 20 分",
  "无锡-盐城": "约 230 公里｜高铁或驾车约 2 小时–3 小时",
  "扬州-盐城": "约 170 公里｜高铁或驾车约 2 小时 30 分–3 小时 30 分",
};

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

function addDays(dateString, dayOffset) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + dayOffset));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function buildItinerary() {
  const hasDateRange = Boolean(tripStart.value && tripEnd.value);
  const dayCount = hasDateRange ? countTripDays(tripStart.value, tripEnd.value) : selectedCities.length;

  if (dayCount > 31) {
    return { error: "一次最多生成31天的行程，请缩短日期范围后再试。" };
  }

  const days = Array.from({ length: dayCount }, () => []);

  if (dayCount < selectedCities.length) {
    let cityIndex = 0;
    days.forEach((day, index) => {
      const citiesRemaining = selectedCities.length - cityIndex;
      const daysRemaining = dayCount - index;
      const citiesForThisDay = Math.ceil(citiesRemaining / daysRemaining);
      selectedCities.slice(cityIndex, cityIndex + citiesForThisDay).forEach((city) => {
        day.push({ city, visitIndex: 0 });
      });
      cityIndex += citiesForThisDay;
    });
  } else {
    const daysPerCity = Math.floor(dayCount / selectedCities.length);
    const extraDays = dayCount % selectedCities.length;
    let dayIndex = 0;

    selectedCities.forEach((city, cityIndex) => {
      const cityDays = daysPerCity + (cityIndex < extraDays ? 1 : 0);
      for (let visitIndex = 0; visitIndex < cityDays; visitIndex += 1) {
        days[dayIndex].push({ city, visitIndex });
        dayIndex += 1;
      }
    });
  }

  return {
    days: days.map((stops, index) => {
      const date = tripStart.value ? addDays(tripStart.value, index) : "";
      const cities = stops.map((stop) => stop.city);
      const activities =
        stops.length > 1
          ? stops.map(({ city }) => `${city}｜${cityDayPlans[city][0].focus}`)
          : (() => {
              const { city, visitIndex } = stops[0];
              const plans = cityDayPlans[city];
              const plan = plans[visitIndex] || {
                focus: `${city}慢游与自由活动`,
                activities: ["慢游补充｜回访喜欢的片区，预留休息与交通时间。"],
              };
              return plan.activities;
            })();

      return {
        label: date ? `${formatDate(date)} · 第${index + 1}天` : `第${index + 1}天`,
        cities,
        activities,
      };
    }),
    dayCount,
    hasDateRange,
  };
}

function renderGeneratedItinerary() {
  const itinerary = buildItinerary();
  if (itinerary.error) {
    hasGeneratedPlan = false;
    generatedPlan = [];
    generatedItinerary.hidden = true;
    itineraryDays.replaceChildren();
    announce(itinerary.error);
    return false;
  }

  generatedPlan = itinerary.days;
  itineraryDays.replaceChildren();

  generatedPlan.forEach((day) => {
    const dayItem = document.createElement("li");
    const heading = document.createElement("h5");
    const activities = document.createElement("ul");
    heading.textContent = `${day.label}｜${day.cities.join(" → ")}`;

    day.activities.forEach((activity) => {
      const activityItem = document.createElement("li");
      activityItem.textContent = activity;
      activities.append(activityItem);
    });

    dayItem.append(heading, activities);
    itineraryDays.append(dayItem);
  });

  const advice = [];
  const origin = originCity.value.trim();
  if (origin) advice.push(`来程城市：${origin}`);
  if (itinerary.hasDateRange) {
    advice.push(`已按所选日期安排${itinerary.dayCount}天`);
  } else if (tripStart.value) {
    advice.push(`从${formatDate(tripStart.value)}开始，返程日期待定，暂按每座城市一天安排`);
  } else if (tripEnd.value) {
    advice.push(`尚未填写出发日期，暂按每座城市一天安排，返程日期为${formatDate(tripEnd.value)}`);
  } else {
    advice.push("尚未确定日期，暂按每座城市一天安排");
  }
  if (itinerary.dayCount < selectedCities.length) {
    advice.push(`共${itinerary.dayCount}天安排${selectedCities.length}座城市，行程较紧，建议增加天数或按交通时间调整`);
  }
  if (selectedCities.includes("盐城")) {
    advice.push("盐城湿地景点请另外核对潮汐、天气和景区公告");
  }

  itineraryAdvice.textContent = `${advice.join("；")}。`;
  generatedItinerary.hidden = false;
  return true;
}

function saveTransportPlan() {
  try {
    sessionStorage.setItem(
      "jiangsuTransportPlan",
      JSON.stringify({
        origin: originCity.value.trim(),
        startDate: tripStart.value,
        endDate: tripEnd.value,
        selectedCities: [...selectedCities],
        days: generatedPlan,
      }),
    );
    return true;
  } catch {
    announce("当前浏览器无法保存行程，请先复制行程草稿。");
    return false;
  }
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

  if (selectedCities.length === 0 && hasGeneratedPlan) {
    hasGeneratedPlan = false;
    generatedPlan = [];
    generatedItinerary.hidden = true;
    itineraryDays.replaceChildren();
  } else if (hasGeneratedPlan) {
    renderGeneratedItinerary();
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

document.querySelectorAll("[data-generate-plan]").forEach((button) => {
  button.addEventListener("click", () => {
    if (selectedCities.length === 0) {
      announce("先选想去的江苏城市，再生成逐日行程。");
      document.querySelector("[data-city-choice]").focus();
      return;
    }

    hasGeneratedPlan = true;
    if (!renderGeneratedItinerary()) return;

    generatedItinerary.focus({ preventScroll: true });
    generatedItinerary.scrollIntoView({ behavior: "smooth", block: "center" });
    announce("已按城市顺序生成行程，可以复制分享。");
  });
});

transportButton.addEventListener("click", () => {
  if (!hasGeneratedPlan && selectedCities.length > 0) {
    hasGeneratedPlan = true;
    if (!renderGeneratedItinerary()) return;
  }

  if (selectedCities.length === 0 || generatedPlan.length === 0) {
    announce("先生成一份行程，再查看火车或飞机到达安排。");
    document.querySelector("[data-city-choice]").focus();
    return;
  }

  if (saveTransportPlan()) {
    window.location.href = new URL("transport.html", location.href).href;
  }
});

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
  if (generatedPlan.length > 0) {
    draftLines.push("", "逐日安排");
    generatedPlan.forEach((day) => {
      draftLines.push(`${day.label}｜${day.cities.join(" → ")}`);
      day.activities.forEach((activity) => draftLines.push(`  ${activity}`));
    });
    draftLines.push("景点开放与交通请出发前核对。");
  }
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
