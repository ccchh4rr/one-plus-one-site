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

const cityTransitInfo = {
  南京: {
    train: { arrival: "南京南站", window: "建议 08:00–09:00 到站", transfer: "到中山陵约 35–50 分钟，市内换乘请再留 30 分钟。" },
    plane: { arrival: "南京禄口国际机场", window: "建议 08:00 前落地", transfer: "机场到市区约 50–80 分钟，含取行李与进城时间建议预留 90 分钟。" },
    spots: [
      "中山陵 → 老门东｜约 9 公里｜打车或地铁约 35–50 分钟",
      "老门东 → 秦淮河｜约 1.5 公里｜步行约 10–20 分钟",
      "玄武湖 → 明城墙｜约 3 公里｜步行或短途打车约 20–30 分钟",
    ],
  },
  苏州: {
    train: { arrival: "苏州站", window: "建议 08:30–09:30 到站", transfer: "苏州站到古城景点约 15–35 分钟，早高峰请多留 20 分钟。" },
    plane: { arrival: "上海虹桥机场或无锡硕放机场", window: "建议 08:00 前落地", transfer: "机场到苏州约 60–120 分钟，需把跨城接驳时间算进当天安排。" },
    spots: [
      "留园 → 山塘街｜约 2.5 公里｜打车或步行约 15–25 分钟",
      "山塘街 → 平江路｜约 4.5 公里｜打车约 25–35 分钟",
      "古城园林之间｜通常 2–6 公里｜建议每段预留 30 分钟",
    ],
  },
  无锡: {
    train: { arrival: "无锡站或无锡东站", window: "建议 08:30–09:30 到站", transfer: "车站到鼋头渚约 35–60 分钟，景区入口步行还需留时间。" },
    plane: { arrival: "苏南硕放国际机场", window: "建议 08:00 前落地", transfer: "机场到市区约 25–45 分钟，到鼋头渚约 45–70 分钟。" },
    spots: [
      "鼋头渚 → 南长街｜约 14 公里｜打车约 35–50 分钟",
      "鼋头渚景区入口 → 核心游览区｜园内距离较长｜建议预留半天",
      "南长街 → 惠山古镇｜约 6 公里｜打车约 20–30 分钟",
    ],
  },
  扬州: {
    train: { arrival: "扬州东站", window: "建议 08:30–09:30 到站", transfer: "扬州东站到瘦西湖约 30–45 分钟，早茶和入园请错开安排。" },
    plane: { arrival: "南京禄口国际机场", window: "建议 07:30 前落地", transfer: "机场到扬州约 90–130 分钟，飞机抵达当天不宜排太早的景点。" },
    spots: [
      "瘦西湖 → 东关街｜约 3.5 公里｜打车约 15–25 分钟",
      "东关街 → 中国大运河博物馆｜约 5 公里｜打车约 20–30 分钟",
      "瘦西湖景区内｜步行距离较长｜建议安排半天以上",
    ],
  },
  盐城: {
    train: { arrival: "盐城站", window: "建议 08:00–09:00 到站", transfer: "市区到中华麋鹿园约 70–90 分钟，建议单独安排一天。" },
    plane: { arrival: "盐城南洋国际机场", window: "建议 08:00 前落地", transfer: "机场到市区约 20–35 分钟，到湿地景区还需按当天路线计算。" },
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

function readPlan() {
  try {
    return JSON.parse(sessionStorage.getItem(planStorageKey) || "null");
  } catch {
    return null;
  }
}

const plan = readPlan();
const selectedCities = Array.isArray(plan?.selectedCities) ? plan.selectedCities : [];
const firstCity = selectedCities[0] || null;

function formatDate(dateString) {
  if (!dateString) return "日期待定";
  const [year, month, day] = dateString.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}

function renderSummary() {
  if (!plan || selectedCities.length === 0) {
    summaryRoute.textContent = "还没有读取到行程，请返回首页先生成行程。";
    summaryDates.textContent = "";
    return;
  }

  summaryRoute.textContent = `${plan.origin || "出发地未填写"} → ${selectedCities.join(" → ")}`;
  if (plan.startDate && plan.endDate) {
    summaryDates.textContent = `${formatDate(plan.startDate)} 至 ${formatDate(plan.endDate)}`;
  } else if (plan.startDate) {
    summaryDates.textContent = `${formatDate(plan.startDate)} 出发，返程日期待定`;
  } else {
    summaryDates.textContent = "出游日期待定";
  }
}

function renderArrival(mode) {
  if (!firstCity) {
    arrivalIcon.textContent = mode === "train" ? "铁" : "飞";
    arrivalLabel.textContent = mode === "train" ? "火车建议" : "飞机建议";
    arrivalWindow.textContent = "请先生成一份行程";
    arrivalPoint.textContent = "尚未选择江苏目的地";
    arrivalTransfer.textContent = "返回首页选择城市后，这里会显示对应的到达站、机场和进城时间。";
    arrivalNote.textContent = "当前页面没有读取到你的行程数据。";
    officialLink.href = mode === "train" ? "https://www.12306.cn/" : "https://www.caac.gov.cn/";
    officialLink.textContent = mode === "train" ? "查询实时车次 ↗" : "查看民航官方信息 ↗";
    return;
  }

  const city = cityTransitInfo[firstCity] || cityTransitInfo.南京;
  const info = city[mode];
  const firstDayHasMorning = plan?.days?.[0]?.activities?.some((item) => item.startsWith("上午"));
  const firstDayText = firstDayHasMorning
    ? "首日有上午景点，建议按这个到达时间安排，别把抵达时间排得太晚。"
    : "首日安排相对宽松，可以把进城、寄存行李和用餐时间留出来。";

  arrivalIcon.textContent = mode === "train" ? "铁" : "飞";
  arrivalLabel.textContent = mode === "train" ? "火车建议" : "飞机建议";
  arrivalWindow.textContent = info.window;
  arrivalPoint.textContent = info.arrival;
  arrivalTransfer.textContent = info.transfer;
  arrivalNote.textContent = firstDayText;
  officialLink.href = mode === "train" ? "https://www.12306.cn/" : "https://www.caac.gov.cn/";
  officialLink.textContent = mode === "train" ? "查询实时车次 ↗" : "查看民航官方信息 ↗";
}

function addDistanceCard(title, items, className = "") {
  const card = document.createElement("article");
  card.className = `distance-card ${className}`.trim();
  const heading = document.createElement("h3");
  const list = document.createElement("ul");
  heading.textContent = title;
  items.forEach((item) => {
    const listItem = document.createElement("li");
    listItem.textContent = item;
    list.append(listItem);
  });
  card.append(heading, list);
  distanceList.append(card);
}

function renderDistances() {
  distanceList.replaceChildren();
  selectedCities.forEach((city) => {
    const info = cityTransitInfo[city];
    if (info) addDistanceCard(city, info.spots);
  });

  for (let index = 0; index < selectedCities.length - 1; index += 1) {
    const from = selectedCities[index];
    const to = selectedCities[index + 1];
    const transfer = intercityTransfers[`${from}-${to}`] || intercityTransfers[`${to}-${from}`] || "请按地图和实时路况重新估算";
    addDistanceCard(`${from} → ${to}`, [transfer, "跨城当天请至少预留 2–3 小时，并确认车站到景点的接驳。"], "intercity");
  }

  if (distanceList.children.length === 0) {
    addDistanceCard("暂未生成行程", ["返回首页选择城市后，这里会显示景点距离和城市间交通时间。"]);
  }
}

function renderTimingAdvice() {
  timingList.replaceChildren();
  const advice = [
    "火车到站后至少预留 30–60 分钟，再开始第一个景点安排。",
    "飞机要把取行李、机场出站和进城接驳一起计算，建议比火车多留 60–90 分钟。",
    "两个景点之间不要只看地图直线距离，预约、排队、停车和步行都会占用时间。",
  ];

  (plan?.days || []).forEach((day) => {
    if (day.cities?.length > 1) {
      advice.push(`${day.label}包含${day.cities.join("、")}，当天有跨城移动，建议减少景点并预留整段交通时间。`);
    }
  });

  selectedCities.forEach((city) => {
    if (city === "盐城") advice.push("盐城湿地景点相距较远，中华麋鹿园和条子泥建议分开安排，并核对潮汐和开放公告。");
  });

  advice.forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    timingList.append(item);
  });
}

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    modeButtons.forEach((item) => item.setAttribute("aria-selected", String(item === button)));
    renderArrival(button.dataset.mode);
  });
});

renderSummary();
renderArrival("train");
renderDistances();
renderTimingAdvice();
