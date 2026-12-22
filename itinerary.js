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

const cityMap = window.JIANGSU_CITY_MAP;
const trip = readTrip();
const weatherByCityDate = new Map();
let days = [];

function makeStops({selectedCities, startDate, endDate}) {
  const dayCount = startDate && endDate ? countTripDays(startDate, endDate) : selectedCities.length;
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
  return days;
}

// Each city lists indoor, stroll, explore and street ideas in that order.
const outingTips = {
  南京: ["先去历史馆找六朝文物，带孩子可以把看展变成寻找动物纹样的小游戏。", "从玄武门进园，沿环洲看湖和城墙，在近岸长椅歇脚后原路返回。", "红山园内有坡道，先看导览图，挑两三个相邻场馆观察动物进食和活动。", "从老门东牌坊走进街巷，沿石板路找砖雕和木窗，天黑后再拍灯笼。"],
  苏州: ["在苏博本馆看水院和片石假山，沿走廊寻找窗框里的园景，注意区分本馆和西馆。", "沿湖滨步道找东方之门的倒影，傍晚从水边拍城市天际线。", "先查西馆儿童探索体验馆的预约规则，在馆内选一个互动主题慢慢玩。", "沿平江路从小桥上看水巷，想听评弹先问清场次和茶位费。"],
  无锡: ["先看无锡地方史展，找一找太湖和运河在老地图上的位置。", "沿蠡湖公园湖岸走一小段，在树荫下看水鸟和远山。", "入园先看当日饲养讲解时间，按动物分区选一段短路线。", "从清名桥看两岸民居和水上倒影，入夜后再拍运河灯影。"],
  扬州: ["先看运河沿线的城市模型，再到船舶展厅比较不同年代的船。", "从南门沿长堤春柳慢行，在湖畔选一处长椅休息，不必走完整圈。", "找找元代蓝釉白龙纹梅瓶，和孩子数一数龙爪，观察釉色。", "从东关街挑一条支巷看老宅，顺路尝小份点心。"],
  盐城: ["顺着展览找制盐工具，看看海水如何变成餐桌上的盐。", "沿串场河挑一座桥做折返点，看沿河街巷和水面倒影。", "用望远镜找鹿群，比较鹿角和蹄子的形状，在规定区域内安静观察。", "沿水街看桥与廊檐，傍晚亮灯后从桥头拍水面。"],
  徐州: ["看汉代玉器和金缕玉衣，留意玉片之间的连接方式。", "沿小南湖找拱桥和亭子，坐在岸边看桥洞和水面的倒影。", "从俑坑上方看队列，再近看陶俑的头饰、服饰和姿势。", "沿回龙窝老街找砖雕、院门和老字号，挑一家小店歇脚。"],
  常州: ["先看自然类展览，比较动物标本和生活环境。", "从红梅公园挑一段平缓步道，看文笔塔和水景。", "提前查互动展项开放时间，给孩子留出动手体验的时间。", "沿青果巷看临河民居，在桥头找粉墙黛瓦的取景角度。"],
  南通: ["先了解张謇与博物苑的故事，再按兴趣选一个展馆。", "沿濠河找白色拱桥，从两岸比较桥和城市的倒影。", "进馆先看演示时刻表，给感兴趣的互动展项留出排队时间。", "在寺街找传统院门和砖墙，拍照时避开私人院落。"],
  连云港: ["看地方历史展，找一找连云港沿海古代遗址出土的器物。", "选有护栏的滨海步道看海湾，先查风力和潮汐。", "在开放的沙滩观察贝壳和潮痕，留意警戒线和风浪公告。", "沿盐河巷看街市和夜景，选明码标价的店尝小吃。"],
  淮安: ["先看淮安历史展，找运河与城市发展的线索。", "沿运河看桥和码头，傍晚从岸边看亮灯后的水面。", "按身高筛选游乐项目，再把想看的西游主题演出插进游玩顺序。", "沿石板路找旧商铺和老宅，在古镇入口记好返程上车点。"],
  镇江: ["从西津渡附近的馆区开始，看看馆舍建筑和馆藏青铜器。", "沿金山湖看远处塔影，在近岸长椅停留，不必绕湖一圈。", "顺着制醋流程认识原料和发酵工具，闻一闻不同阶段的醋香。", "沿古街找昭关石塔和旧渡口遗迹，石阶湿滑时放慢脚步。"],
  泰州: ["从地方历史展了解水城沿革，找一找盐运和日常生活的联系。", "在桃园临水处远看望海楼，沿岸找一段平坦的步道。", "先确认游船班次，沿开放栈道找水鸟和芦苇。", "沿老街找传统糕点和茶馆，早茶时段提前确认排队情况。"],
  宿迁: ["从地方历史展找古城和运河的线索，挑一两件展品细看。", "选一段平缓湖岸看落日，提前确认回程接驳车。", "先看当季花讯和园区地图，挑一片花田或林间步道慢慢逛。", "从项羽故事入手看楚汉文化，先查当日演出和讲解场次。"],
};

function makeDay(stops, index) {
  const date = trip.startDate ? addDays(trip.startDate, index) : "";
  const cities = stops.map(stop => stop.city);
  const destinations = [];
  for (const {city, choice} of stops) {
    if (!choice) continue;
    const route = cityMap[city].plans[choice.planIndex];
    const spot = route ? route.activities.find(line => !line.includes("早茶")).split("｜")[1].split(/[与或（]/)[0] : choice.spot;
    destinations.push({city, spot});
  }
  const activities = travelerActivities(stops, trip.type);
  const label = (date ? formatDate(date) + " · " : "") + "第" + (index + 1) + "天";
  return {stops, label, date, cities, destinations, activities};
}

function buildDays() {
  const schedule = planVisits(makeStops(trip), trip.type, trip.startDate, weatherByCityDate);
  const byCity = new Map();
  for (const stop of schedule.flat()) {
    if (!byCity.has(stop.city)) byCity.set(stop.city, []);
    byCity.get(stop.city).push(stop);
  }
  // Give matching photos priority, then fill remaining days without reusing pictures.
  for (const [city, stops] of byCity) {
    // Show the city note once, preferably on the day visiting its neighborhood.
    const {guide, plans} = cityMap[city];
    const nearby = stops.find(({choice}) => {
      if (!choice) return false;
      const route = plans[choice.planIndex];
      const places = route ? route.activities.join("") : choice.spot;
      return guide.near.some(place => places.includes(place));
    });
    const guideStop = nearby || stops[0];
    guideStop.guideLabel = nearby ? "顺路参考" : city + "备选";
    const available = tripPhotos[city].slice();
    for (const stop of stops) {
      const route = cityMap[city].plans[stop.choice?.planIndex];
      const subject = route ? route.activities.join("") : stop.choice?.spot || "";
      const match = available.findIndex(photo => subject.includes(photo.title.slice(0, 2)) ||
        (subject.includes("麋鹿") && photo.title === "滨海湿地"));
      stop.photos = match < 0 ? [] : available.splice(match, 1);
    }
    for (const stop of stops) {
      if (!stop.photos.length && stop.choice && available.length) stop.photos.push(available.shift());
    }
    stops[0].photos.push(...available);
  }
  return schedule.map(makeDay);
}

function element(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text) item.textContent = text;
  return item;
}

function gallery({city, photos}) {
  const box = element("div", "city-gallery");
  box.dataset.city = city;
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", city + "实景图集");
  if (photos.length === 1) box.classList.add("single-photo");
  photos.forEach((photo, index) => {
    const link = element("a");
    link.href = photo.full;
    link.dataset.credit = photo.credit;
    link.dataset.caption = photo.caption;
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-label", "放大查看" + city + " · " + photo.title);
    const image = element("img");
    image.alt = photo.title;
    image.loading = "lazy";
    image.src = index === 0 ? photo.full : photo.thumb;
    link.append(image, element("span", "", (index === 0 ? city + " · " : "") + photo.title));
    box.append(link);
  });
  const figure = element("figure", "city-photos");
  figure.append(box, element("figcaption", "", city + "实景图集 · 点击查看大图，游览地点以当天安排为准"));
  return figure;
}

function suggestions(day, {city, visitIndex, choice, guideLabel}) {
  const {food, plans, guide} = cityMap[city];
  const box = element("div", "suggestions");
  const name = day.cities.length > 1 ? city + " · " : "";
  const play = element("div", "tip");
  if (choice) {
    const tip = choice.tip || plans[choice.planIndex].tip;
    play.append(element("strong", "play-title", name + "怎么玩 · " + choice.spot), element("p", "", tip));
  } else {
    play.append(element("strong", "", "自由安排"), element("p", "", "想继续游览，可以返回修改行程，增加一座顺路的城市。"));
  }
  const eat = element("div", "tip");
  eat.append(element("strong", "", name + "吃什么"));
  for (const index of [visitIndex, visitIndex + 1]) {
    const dish = food[index % food.length];
    const detail = element("p", "dish");
    detail.append(element("b", "", dish.name), " · " + dish.note);
    eat.append(detail);
  }
  box.append(play, eat);
  if (guideLabel) box.append(cityGuide(guide, guideLabel + " · "));
  return box;
}

function showDay(day, index) {
  const article = element("article", "day");
  article.id = "day-" + index;
  const body = element("div", "day-body");
  const images = element("div", "views");
  const schedule = element("div", "schedule");
  const header = element("div", "day-header");
  header.append(element("span", "day-no", "第 " + (index + 1) + " 天"),
    element("h2", "", day.cities.join(" → ")), element("span", "date", day.date && formatDate(day.date)));
  const timeline = element("ol", "timeline");
  for (const line of day.activities) {
    const [time, ...description] = line.split("｜");
    if (time === "美食") continue;
    const item = element("li");
    item.append(element("strong", "", time), element("span", "", description.join("｜")));
    timeline.append(item);
  }
  schedule.append(header, element("div", "weather", "正在查询天气…"), timeline);
  const meal = travelerProfiles[trip.type].meal;
  if (meal) schedule.append(element("p", "meal", "用餐提醒 · " + meal));
  if (day.cities.length === 1) {
    const stop = day.stops[0];
    if (stop.photos.length) {
      images.append(gallery(stop));
      body.append(images, schedule);
      article.append(body);
    } else {
      article.append(schedule);
    }
    article.append(suggestions(day, stop));
  } else {
    article.append(schedule);
    for (const stop of day.stops) {
      const option = element("div", "option");
      option.append(gallery(stop), suggestions(day, stop));
      article.append(option);
    }
  }
  return article;
}

async function getWeather(city) {
  const dates = days.filter(day => day.cities.includes(city)).map(day => day.date);
  const today = localDateString();
  const last = addDays(today, 15);
  const active = dates.filter(date => !date || (date >= today && date <= last));
  for (const date of dates) {
    if (!active.includes(date)) weatherByCityDate.set(city + "|" + date, {error: true, outOfRange: true});
  }
  if (!active.length) return;
  const [latitude, longitude] = cityMap[city].coords;
  const params = new URLSearchParams({latitude, longitude, timezone: "Asia/Shanghai"});
  if (trip.startDate) {
    params.set("daily", "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max");
    params.set("forecast_days", "16");
  } else {
    params.set("current", "temperature_2m,weather_code");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch("https://api.open-meteo.com/v1/forecast?" + params, {signal: controller.signal});
    if (!response.ok) throw Error("Weather unavailable");
    const {daily, current} = await response.json();
    for (const date of active) {
      const n = daily?.time?.indexOf(date);
      const entry = date ? {
        max: daily?.temperature_2m_max?.[n], min: daily?.temperature_2m_min?.[n],
        code: daily?.weather_code?.[n], precip: daily?.precipitation_probability_max?.[n]
      } : {current: true, max: current?.temperature_2m, min: current?.temperature_2m, code: current?.weather_code};
      const valid = [entry.max, entry.min, entry.code].every(Number.isFinite);
      weatherByCityDate.set(city + "|" + date, valid ? entry : {error: true});
    }
  } catch {
    for (const date of active) weatherByCityDate.set(city + "|" + date, {error: true});
  } finally {
    clearTimeout(timer);
  }
}

function showWeather() {
  const previous = days;
  days = buildDays();
  days.forEach((day, i) => {
    const old = previous[i];
    let article = document.getElementById("day-" + i);
    const detailsChanged = day.stops.some((stop, n) =>
      stop.guideLabel !== old.stops[n].guideLabel ||
      stop.photos.map(photo => photo.full).join() !== old.stops[n].photos.map(photo => photo.full).join());
    if (detailsChanged || day.activities.join() !== old.activities.join()) {
      const updated = showDay(day, i);
      article.replaceWith(updated);
      article = updated;
    }
    const weather = article.querySelector(".weather");
    weather.replaceChildren();
    for (const city of day.cities) {
      const entry = weatherByCityDate.get(city + "|" + day.date);
      const label = day.cities.length > 1 ? city + " " : "";
      weather.append(element("div", "", label + (entry.error ? "" : weatherText(entry) + " · ") + weatherAdvice(entry)));
    }
  });
  updateWarning();
}

function updateWarning() {
  const warning = document.querySelector("#warning");
  const messages = [];
  if (trip.selectedCities.length > days.length) {
    messages.push("跨城时间紧，建议增加天数或减少城市。跨城日的景点只选一处，其余作为备选。");
  }
  if (days.some(day => day.stops.some(stop => !stop.choice))) {
    messages.push("部分日期没有合适的新景点，已留作自由活动。可增加其他目的地。");
  }
  warning.textContent = messages.join(" ");
  warning.hidden = !messages.length;
}

async function copyTrip() {
  const text = [document.title, Array.from(document.querySelectorAll("#details span"), el => el.textContent).join(" · "), location.href];
  for (const [index, day] of days.entries()) {
    const article = document.getElementById("day-" + index);
    text.push("", day.label + "｜" + day.cities.join(" → "),
      ...day.activities.filter(line => !line.startsWith("美食｜")),
      article.querySelector(".weather").innerText);
    for (const section of article.querySelectorAll(".meal, .tip, .guide-note")) {
      text.push(section.innerText.replace(/\n+/g, "\n"));
    }
  }
  const draft = text.join("\n");
  if (await copyOrPrompt(draft)) announce("已复制逐日安排和行程链接");
  else openManualCopy(draft);
}

function openTransport(event) {
  const profile = travelerProfiles[trip.type];
  try {
    sessionStorage.setItem("jiangsuTransportPlan", JSON.stringify({
      ...trip, days: days.map(({label, cities, destinations, activities}) => ({label, cities, destinations, activities})),
      travelers: profile.label, transferTip: profile.transfer, tripHash: tripHash(trip)
    }));
  } catch {
    event.preventDefault();
    announce("无法暂存行程，请允许本网站使用浏览器存储后重试。");
  }
}

function renderTrip() {
  const {selectedCities, origin, type, startDate, endDate} = trip;
  const profile = travelerProfiles[type];
  days = buildDays();
  const route = selectedCities.join(" → ");
  document.title = route + " · " + days.length + "天江苏行程";
  document.querySelector("#kicker").textContent = "我的江苏行程　/　" + days.length + " 天";
  document.querySelector("#route").textContent = route;
  const finish = endDate && startDate.slice(0, 4) === endDate.slice(0, 4)
    ? formatDate(endDate).split("年")[1] : formatDate(endDate);
  const dates = startDate && endDate ? formatDate(startDate) + (startDate === endDate ? "" : " 至 " + finish) :
    startDate ? formatDate(startDate) + " 出发" : endDate ? formatDate(endDate) + " 返程" : "日期待定";
  const details = [origin && origin + "出发", profile.label, dates,
    (!startDate || !endDate) && "暂按每城一天安排"].filter(Boolean);
  document.querySelector("#details").append(...details.map(detail => element("span", "", detail)));
  document.querySelector("#edit").href = "index.html" + tripHash(trip);
  document.querySelector("#copy").addEventListener("click", copyTrip);
  document.querySelector("#transport").addEventListener("click", openTransport);
  updateWarning();
  const select = document.querySelector("#day-select");
  days.forEach((day, index) => {
    document.querySelector("#itinerary-days").append(showDay(day, index));
    select.add(new Option("第" + (index + 1) + "天 · " + day.cities.join("、"), index));
  });
  select.addEventListener("change", () => {
    document.getElementById("day-" + select.value).scrollIntoView({block: "start", behavior: "instant"});
  });
  document.querySelector("#jump").hidden = days.length < 2;
  document.querySelector("#actions").hidden = false;
  document.querySelector("#result").hidden = false;
  Promise.all(selectedCities.map(getWeather)).then(showWeather);
}

if (trip) renderTrip();
else document.querySelector("#empty").hidden = false;
window.addEventListener("hashchange", () => location.reload());
