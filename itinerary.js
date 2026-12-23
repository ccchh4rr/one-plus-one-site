function weatherLabel(code) {
  if (code === 0) return "晴";
  if ([1, 2, 3].includes(code)) return "多云";
  if ([45, 48].includes(code)) return "雾";
  if (code >= 51 && code <= 57) return "毛毛雨";
  if (code >= 61 && code <= 67) return "有雨";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "有雨";
  if ((code >= 71 && code <= 77) || [85, 86].includes(code)) return "有雪";
  if (code >= 95 && code <= 99) return "雷雨";
  if (code >= 80 && code < 95) return "有降水";
  return "天气待定";
}

function weatherAdvice(entry, stop) {
  if (!entry) return "天气待查询，出发前复核";
  if (entry.outOfRange) return "超出预报范围，临近出发再查";
  if (entry.error) return "天气接口暂时不可用，出发前复核";
  if (trip && !trip.startDate) return "日期待定，天气仅供参考，确定日期后再调整场馆和时段";
  const mode = weatherMode(entry);
  if (mode === "drizzle") return "有毛毛雨，保留户外安排，带伞并优先走街巷或檐廊";
  if (mode === "rain") {
    const traits = stop?.choice?.traits || {};
    const kind = traits.show ? "演出" : traits.hotspring ? "温泉" : traits.aquarium ? "海洋馆" :
      traits.indoor_play ? "室内体验" : traits.mall ? "商业街区" : traits.tea ? "茶楼" :
      traits.bookstore ? "书店" : traits.museumLike ? "馆类" : "室内活动";
    if (entry.code >= 95 && entry.code <= 99) return "有雷雨风险，已安排" + kind + "，避开空旷地带";
    if ((entry.code >= 71 && entry.code <= 77) || entry.code === 85 || entry.code === 86) return "有降雪，已安排" + kind + "，避山湖并留意路面结冰";
    return "有降水风险，已安排" + kind + "，接驳时备好雨具";
  }
  const timing = mode === "cold" || mode === "hot" ? mode : "";
  const snow = entry.code >= 71 && entry.code <= 77;
  if (timing && !stop?.choice?.indoor) {
    return weatherWindows[timing].advice + (snow ? "，留意积雪和路面结冰" : "");
  }
  if (timing) return (timing === "hot" ? "高温" : "低温") + "，保留原定室内活动，注意接驳时的体感温度";
  if (snow) return "留意积雪和路面结冰，避开山地和湖岸并核对预警";
  if (entry.code >= 51 && entry.code <= 57) return "有毛毛雨，保留户外安排，带伞并优先走街巷或檐廊";
  if (entry.max >= 30) return "偏热，外出注意防晒补水";
  return "出发前留意临时天气预警";
}

function weatherText(entry) {
  if (!entry || entry.error) return "天气待出发前复核";
  const label = weatherLabel(entry.code);
  if (entry.current) return Number.isFinite(entry.max) ? label + " 当前" + entry.max + "℃" : label;
  const temps = Number.isFinite(entry.min) && Number.isFinite(entry.max) ? Math.round(entry.min) + "–" + Math.round(entry.max) + "℃" : "";
  const rain = Number.isFinite(entry.precip) ? "降水概率" + entry.precip + "%" : "";
  return [label, temps, rain].filter(Boolean).join("，");
}

const cityMap = window.JIANGSU_CITY_MAP;
const trip = readTrip();
const weatherByCityDate = new Map();
let days = [];
const visitOverrides = new Map();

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

function makeDay(stops, index) {
  const date = trip.startDate ? addDays(trip.startDate, index) : "";
  const cities = stops.map(stop => stop.city);
  const destinations = [];
  for (const {city, choice, timing} of stops) {
    const route = cityMap[city].plans[choice.planIndex];
    const spot = route ? route.activities.find(line => !line.includes("早茶")).split("｜")[1].split(/[与或（]/)[0] : choice.spot;
    destinations.push({city, spot, query: choice.query, timing});
  }
  const activities = travelerActivities(stops, trip.type);
  const label = (date ? formatDate(date) + " · " : "") + "第" + (index + 1) + "天";
  return {stops, label, date, cities, destinations, activities};
}

function buildDays() {
  const schedule = planVisits(makeStops(trip), trip.type, trip.startDate, weatherByCityDate, visitOverrides, trip);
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
      const route = plans[choice.planIndex];
      const places = route ? route.activities.join("") : choice.spot;
      return guide.near.some(place => places.includes(place));
    });
    const guideStop = nearby || stops[0];
    guideStop.guideLabel = nearby ? "顺路参考" : city + "备选";
    const available = tripPhotos[city].slice();
    for (const stop of stops) {
      const route = cityMap[city].plans[stop.choice.planIndex];
      const subject = route ? route.activities.join("") : stop.choice.spot;
      const match = available.findIndex(photo => subject.includes(photo.title.slice(0, 2)) ||
        (subject.includes("麋鹿") && photo.title === "滨海湿地"));
      stop.photos = match < 0 ? [] : available.splice(match, 1);
    }
    for (const stop of stops) {
      if (!stop.photos.length && available.length) stop.photos.push(available.shift());
    }
    stops[0].photos.push(...available);
  }
  return schedule.map(makeDay);
}

function refreshDays() {
  days = buildDays();
  const list = document.querySelector("#itinerary-days");
  list.replaceChildren(...days.map(showDay));
  updatePace();
  showWeather();
}

function updatePace() {
  const count = days.reduce((sum, day) => sum + Number(day.stops.some(stop => stop.choice.museum)), 0);
  const placeCount = days.length - count;
  const summary = document.querySelector("#pace-summary");
  summary.textContent = "行程节奏 · 馆类 " + count + " 天 · 其他体验 " + placeCount + " 天";
  summary.hidden = days.length < 5;
}

function swapDay(index) {
  const day = days[index];
  if (!day || day.cities.length !== 1) return;
  const stop = day.stops[0];
  const city = stop.city;
  const weather = weatherByCityDate.get(city + "|" + day.date);
  const pool = preferIndoors(weather) ? cityChoices(city, trip.type).wet : cityChoices(city, trip.type).dry;
  const current = stop.choice.spot;
  const currentIndex = pool.findIndex(item => item.spot === current);
  const candidates = [...pool.slice(currentIndex + 1), ...pool.slice(0, currentIndex)]
    .filter(item => !item.museum);
  for (const candidate of candidates) {
    visitOverrides.set(index + "|" + city, candidate.spot);
    const changed = buildDays();
    if (changed[index].stops[0].choice.spot === candidate.spot) {
      refreshDays();
      return;
    }
  }
  visitOverrides.delete(index + "|" + city);
  document.querySelector("#site-status").textContent = "暂时没有符合行程限制的替换地点。";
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

function suggestions(day, {city, visitIndex, choice, guideLabel, timing}) {
  const {food, plans, guide} = cityMap[city];
  const box = element("div", "suggestions");
  const name = day.cities.length > 1 ? city + " · " : "";
  const play = element("div", "tip");
  const tip = choice.tip || plans[choice.planIndex].tip;
  const advice = timing && /清早|清晨|傍晚|落日|日落|天黑|入夜|夜景|夜游|亮灯|下午|午后/.test(tip)
    ? "按上面的时段游览，先核对开放时间和末班接驳。时间不够时只走第一段，避免为了赶路延长户外停留。"
    : tip;
  play.append(element("strong", "play-title", name + "怎么玩 · " + choice.spot), element("p", "", advice));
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
  if (day.cities.length === 1) {
    const swap = element("button", "swap-day", "换一个地点");
    swap.type = "button";
    swap.setAttribute("aria-label", "替换第 " + (index + 1) + " 天的地点");
    swap.addEventListener("click", () => swapDay(index));
    header.append(swap);
  }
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
      const valid = [entry.max, entry.min, entry.code, entry.precip].some(Number.isFinite);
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
    for (const stop of day.stops) {
      const {city} = stop;
      const entry = weatherByCityDate.get(city + "|" + day.date);
      const label = day.cities.length > 1 ? city + " " : "";
      weather.append(element("div", "", label + (entry.error ? "" : weatherText(entry) + " · ") + weatherAdvice(entry, stop)));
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
  updatePace();
  const route = selectedCities.join(" → ");
  document.title = route + " · " + days.length + "天江苏行程";
  document.querySelector("#kicker").textContent = "我的江苏行程　/　" + days.length + " 天";
  document.querySelector("#route").textContent = route;
  const finish = endDate && startDate.slice(0, 4) === endDate.slice(0, 4)
    ? formatDate(endDate).split("年")[1] : formatDate(endDate);
  const dates = startDate && endDate ? formatDate(startDate) + (startDate === endDate ? "" : " 至 " + finish) :
    startDate ? formatDate(startDate) + " 出发" : endDate ? formatDate(endDate) + " 返程" : "日期待定";
  const details = [origin && origin + "出发", profile.label, dates,
    trip.ageBand && "主要同行年龄段：" + ({child:"儿童", teen:"青少年", adult:"成年人", senior:"长者"}[trip.ageBand]),
    trip.purpose && "旅行目的：" + ({culture:"历史文化", nature:"自然山水", food:"美食探索", family:"亲子互动", relax:"休闲放松", photo:"拍照打卡"}[trip.purpose]),
    (!startDate || !endDate) && "日期未定，暂按每城一天安排，周一闭馆规则与天气时段待日期确定后计算"].filter(Boolean);
  document.querySelector("#details").append(...details.map(detail => element("span", "", detail)));
  document.querySelector("#edit").href = "index.html" + tripHash(trip);
  document.querySelector("#copy").addEventListener("click", copyTrip);
  const transportLink = document.querySelector("#transport");
  transportLink.href = "transport.html" + tripHash(trip);
  transportLink.addEventListener("click", openTransport);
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
