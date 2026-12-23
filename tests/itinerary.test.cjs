const {test} = require("node:test");
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Load the same plain scripts as itinerary.html without starting a browser or a weather request.
const inert = {addEventListener() {}};
const context = vm.createContext({
  window: {...inert}, location: {hash: ""}, URLSearchParams,
  document: {...inert, querySelector: () => ({...inert})}
});
for (const name of ["cities-data", "travelers", "trip", "visits", "itinerary"]) {
  const file = path.join(__dirname, "..", name + ".js");
  vm.runInContext(readFileSync(file, "utf8"), context, {filename: file});
}
const app = vm.runInContext('({cityOutings, travelerProfiles, cityChoices, planVisits, cityMap, addDays, makeStops, preferIndoors, weatherMode, venueTraits, weatherAdvice, travelerActivities})', context);
const cities = Object.keys(app.cityMap);
const types = Object.keys(app.travelerProfiles);
const monday = "2032-03-01";
const mild = {code: 0, min: 10, max: 20, precip: 0};
const rain = {...mild, precip: 50};
const cold = {...mild, min: 3};
const hot = {...mild, max: 35};

function build(selectedCities, length, type, startDate, forecasts) {
  const requests = app.makeStops({selectedCities, startDate, endDate: app.addDays(startDate, length - 1)});
  const weather = new Map();
  requests.forEach((stops, day) => {
    for (const {city} of stops) weather.set(city + "|" + app.addDays(startDate, day), forecasts[day % forecasts.length]);
  });
  return app.planVisits(requests, type, startDate, weather);
}

function check(schedule, type, startDate) {
  const used = new Set();
  const lastMuseum = new Map();
  let galleries = 0;
  schedule.forEach((stops, day) => {
    const date = app.addDays(startDate, day);
    const lines = app.travelerActivities(stops, type).join("\n");
    assert.doesNotMatch(lines, /undefined|没有合适|排完|自由活动｜/);
    let galleryDay = false;
    for (const {city, visitIndex, choice, needsShelter, timing} of stops) {
      assert.ok(choice.spot);
      assert.ok(choice.tip || app.cityMap[city].plans[choice.planIndex]?.tip, city + " " + choice.spot);
      for (const key of choice.keys) {
        const id = city + "|" + key;
        assert.ok(!used.has(id), id);
        used.add(id);
      }
      if (needsShelter) {
        assert.ok(choice.indoor);
        assert.equal(timing, "");
      }
      const route = app.cityMap[city].plans[choice.planIndex];
      if (/博物[馆院苑]|科技馆|纪念馆|美术馆|艺术馆|图书馆|文化馆|规划馆|展览馆/.test([choice.spot, ...(route?.activities || [])].join())) {
        assert.ok(choice.museum, choice.spot);
      }
      if (choice.museum) {
        assert.notEqual(new Date(date).getUTCDay(), 1, city + date);
        assert.notEqual(lastMuseum.get(city), day - 1);
        assert.notEqual(visitIndex, 0);
        lastMuseum.set(city, day);
        galleryDay = true;
      }
    }
    if (galleryDay) galleries++;
  });
  assert.ok(galleries * 3 <= schedule.length);
}

test("only precipitation changes outdoor destinations", () => {
  for (let code = 0; code <= 101; code++) {
    const expected = (code >= 61 && code <= 67) || (code >= 80 && code <= 99) ||
      (code >= 71 && code <= 77) || code === 85 || code === 86;
    assert.equal(app.preferIndoors({code, precip: 49}), expected, String(code));
    assert.equal(app.preferIndoors({code, precip: 50}), true);
  }
  for (const entry of [undefined, {error: true, code: 63}, {code: 59}, cold, hot]) {
    assert.equal(app.preferIndoors(entry), false);
  }
  for (const entry of [cold, hot]) {
    const date = app.addDays(monday, 1);
    for (const type of types) {
      const normal = build(cities.slice(0, 3), 14, type, date, [mild]);
      const adjusted = build(cities.slice(0, 3), 14, type, date, [entry]);
      assert.deepEqual(adjusted.flat().map(s => s.choice.spot), normal.flat().map(s => s.choice.spot));
      for (const stops of adjusted) {
        const stop = stops[0];
        const text = app.travelerActivities(stops, type).join(" ");
        assert.doesNotMatch(text, /降水预报/);
        if (stop.choice.indoor) continue;
        assert.match(text, /午间｜.*室内/);
        assert.match(text, entry === cold ? /10:00–12:00.*14:00–15:00/ : /08:00–10:00.*16:30–18:00/);
        assert.match(app.weatherAdvice(entry, stop), entry === cold ? /10:00–15:00/ : /早晨和傍晚/);
      }
    }
  }
});

test("T1 rain threshold is exact and temperature has a separate mode", () => {
  for (let code = 0; code <= 101; code++) {
    const expected = (code >= 61 && code <= 67) || (code >= 80 && code <= 99) ||
      (code >= 71 && code <= 77) || code === 85 || code === 86;
    assert.equal(app.weatherMode({code, precip: 49}), expected ? "rain" : code >= 51 && code <= 57 ? "drizzle" : "normal");
  }
  assert.equal(app.weatherMode({code: 0, precip: 50}), "rain");
  assert.equal(app.weatherMode({code: 0, min: 3, max: 20}), "cold");
  assert.equal(app.weatherMode({code: 0, min: 4, max: 34}), "normal");
  assert.equal(app.weatherMode({code: 0, min: 4, max: 35}), "hot");
  assert.equal(app.weatherMode({code: 51, precip: 13}), "drizzle");
  assert.equal(app.weatherMode({code: 57, precip: 49}), "drizzle");
  for (const code of [61, 67, 71, 77, 85, 86, 95, 99]) {
    assert.equal(app.weatherMode({code, precip: 13}), "rain", String(code));
  }
  assert.equal(app.weatherMode({error: true, code: 65, precip: 99}), "normal");
});

test("T2 high and low temperature preserve the selected destinations", () => {
  for (const type of types) {
    const normal = build(["南京", "苏州"], 10, type, "2032-03-02", [mild]);
    for (const weather of [cold, hot]) {
      const changed = build(["南京", "苏州"], 10, type, "2032-03-02", [weather]);
      assert.deepEqual(changed.flat().map(stop => stop.choice.spot), normal.flat().map(stop => stop.choice.spot));
    }
  }
});

test("T3 every traveler order places indoor last, including the default", () => {
  for (const type of types) {
    const order = app.travelerProfiles[type].order || ["stroll", "explore", "street", "indoor"];
    assert.equal(order.at(-1), "indoor", type);
  }
});

test("T4 exploration choices are outdoors and all six moved venues remain indoor", () => {
  for (const city of cities) assert.ok(!app.venueTraits(app.cityOutings[city].explore).museumLike);
  for (const item of ["苏州博物馆西馆", "扬州博物馆", "徐州汉兵马俑博物馆", "常州科技馆", "南通科技馆", "中国醋文化博物馆"]) {
    assert.equal(app.venueTraits(item).museumLike, true, item);
  }
});

test("T10 former residences and gardens are not museum-like", () => {
  for (const spot of ["吴承恩故居", "郑板桥故居", "梦溪园"]) {
    assert.equal(app.venueTraits(spot).museumLike, false, spot);
  }
});

test("T11 rain ideas retain specific tips and sports use sports guidance", () => {
  const {wet} = app.cityChoices("南京", "any");
  assert.match(wet.find(item => item.spot === "地方点心制作课").tip, /揉面|包馅/);
  assert.match(wet.find(item => item.spot === "室内羽毛球").tip, /器材租借和鞋服/);
  assert.doesNotMatch(wet.find(item => item.spot === "室内羽毛球").tip, /身高/);
});

test("T12 drizzle preserves outdoor and snow uses shelter", () => {
  const drizzle = {code: 51, precip: 13, min: 4, max: 12};
  const snow = {code: 71, precip: 30, min: -1, max: 3};
  const dryChoice = build(["南京"], 4, "any", "2032-03-02", [mild])[0][0].choice;
  const wetChoice = build(["南京"], 4, "any", "2032-03-02", [snow])[0][0].choice;
  assert.equal(app.weatherMode(drizzle), "drizzle");
  assert.equal(app.preferIndoors(drizzle), false);
  assert.equal(wetChoice.indoor, true);
  assert.match(app.weatherAdvice(drizzle, {choice: dryChoice}), /带伞/);
  assert.match(app.weatherAdvice(snow, {choice: wetChoice}), /降雪/);
});

test("undated itineraries ignore today's weather and do not apply weekday closures", () => {
  const forecast = new Map([["南京|", {code: 65, precip: 90, max: 38}]]);
  const result = app.planVisits([[{city: "南京", visitIndex: 1}]], "any", "", forecast);
  assert.equal(result[0][0].needsShelter, false);
  assert.equal(result[0][0].timing, "");
});

test("an exhausted candidate pool returns a usable rest day instead of throwing", () => {
  const stops = Array.from({length: 80}, (_, visitIndex) => [{city: "南京", visitIndex}]);
  const result = app.planVisits(stops, "any", "", new Map());
  assert.ok(result.every(day => day[0].choice.spot));
  assert.ok(result.some(day => day[0].choice.spot === "自由休整与街区慢游"));
});

test("T5 total museum days stay within floor(total days / 3)", () => {
  for (const n of [1, 2, 3, 4, 7, 14, 31]) {
    const schedule = build(["南京", "无锡"], n, "any", "2032-03-02", [mild]);
    const count = schedule.filter(stops => stops.some(stop => stop.choice.museum)).length;
    assert.ok(count <= Math.floor(n / 3), n + " days");
  }
});

test("T6 each city's first day is nonmuseum for every traveler profile", () => {
  for (const city of cities) for (const type of types) {
    const schedule = build([city], 8, type, "2032-03-02", [mild]);
    assert.equal(schedule[0][0].choice.museum, false, city + " " + type);
  }
});

test("T7 museums and similar venues are filtered on Mondays", () => {
  const mondayDate = "2032-03-01";
  for (const city of cities) {
    const schedule = build([city], 14, "any", mondayDate, [mild]);
    assert.equal(schedule[0][0].choice.museum, false, city);
  }
});

test("T8 rainy pools prefer nonmuseum indoor choices", () => {
  for (const city of cities) for (const type of types) {
    const {wet} = app.cityChoices(city, type);
    assert.ok(wet.length);
    const first = wet[0];
    assert.equal(first.indoor, true, city);
    assert.equal(first.museum, false, city + " " + first.spot);
    assert.equal(app.venueTraits(first.spot, first.kind).museumLike, false);
  }
});

test("T9 long rainy and dry stays keep a unique nonempty choice every day", () => {
  for (const city of cities) for (const weather of [mild, rain]) {
    const schedule = build([city], 31, "any", "2032-03-02", [weather]);
    assert.equal(schedule.length, 31);
    assert.ok(schedule.every(stops => stops.length === 1 && stops[0].choice.spot));
    assert.equal(new Set(schedule.map(stops => stops[0].choice.spot)).size, 31, city);
  }
});

test("temperature changes keep mixed routes consistent with daylight and museum opening hours", () => {
  for (const entry of [cold, hot]) {
    const schedule = build(["无锡"], 14, "any", monday, [entry]);
    const mixed = schedule.find(([stop]) => stop.choice.spot === "城市运河生活");
    assert.ok(mixed);
    const lines = app.travelerActivities(mixed, "any");
    assert.match(lines[1], /午间｜.*室内.*无锡博物院/);
    assert.match(lines[2], /蠡湖公园/);
    assert.doesNotMatch(lines[2], /博物院/);
    for (const city of cities) {
      for (const stops of build([city], 14, "any", monday, [entry])) {
        assert.doesNotMatch(app.travelerActivities(stops, "any").join(" "), /夜景|日落|晚上｜|晚间｜/);
      }
    }
  }
});

test("exploration is outdoors, civic venues only at the end of the wet pool", () => {
  const old = ["苏州博物馆西馆", "扬州博物馆", "徐州汉兵马俑博物馆", "常州科技馆", "南通科技馆", "中国醋文化博物馆"];
  const moved = new Set();
  for (const city of cities) {
    const {dry, wet} = app.cityChoices(city, "kids");
    const reserve = /图书馆|文化馆|规划馆|城市展览馆/;
    assert.doesNotMatch(app.cityOutings[city].explore, /馆|博物/);
    assert.equal(dry[0].spot, app.cityOutings[city].explore);
    assert.ok(dry.every(c => !reserve.test(c.spot)));
    assert.ok(wet.every(c => c.indoor));
    const index = wet.findIndex(c => reserve.test(c.spot));
    if (index !== -1) assert.ok(wet.slice(index).every(c => reserve.test(c.spot)));
    for (const item of wet) if (old.includes(item.spot)) moved.add(item.spot);
  }
  assert.equal(moved.size, old.length);
});

test("no empty or repeated days for all 13 cities and seven traveler profiles", () => {
  for (const city of cities) {
    for (const type of types) {
      for (const entries of [[rain], [mild], [cold], [hot], [mild, rain, cold, rain, hot]]) {
        const schedule = build([city], 31, type, monday, entries);
        check(schedule, type, monday);
        if (entries[0] === mild && entries.length === 1) {
          assert.ok(schedule.slice(-7).some(([stop]) => !stop.choice.indoor && stop.choice.extended));
        }
      }
    }
  }
});

test("whole-trip museum limits include mixed routes and multi-city days", () => {
  for (const type of types) {
    for (let n = 1; n <= 31; n++) {
      const date = app.addDays(monday, n % 7);
      for (const route of [cities, ["南通", "淮安", "徐州"], ["南京"]]) {
        check(build(route, n, type, date, [mild, rain, mild, cold, hot]), type, date);
      }
    }
  }
});
