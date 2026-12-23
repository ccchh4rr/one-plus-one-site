// Each outing stays in one area. Keep an indoor alternative for poor weather.
const cityOutings = {
  南京: { indoor: "南京博物院", stroll: "玄武湖环洲一带", explore: "红山森林动物园", street: "老门东" },
  苏州: { indoor: "苏州博物馆本馆", stroll: "金鸡湖西岸", explore: "上方山国家森林公园", street: "平江路" },
  无锡: { indoor: "无锡博物院", stroll: "蠡湖公园", explore: "无锡动物园", street: "南长街" },
  扬州: { indoor: "中国大运河博物馆", stroll: "瘦西湖南门一带", explore: "茱萸湾风景区", street: "东关街" },
  盐城: { indoor: "中国海盐博物馆", stroll: "串场河畔", explore: "中华麋鹿园", street: "盐镇水街" },
  徐州: { indoor: "徐州博物馆", stroll: "云龙湖小南湖", explore: "潘安湖国家湿地公园", street: "回龙窝" },
  常州: { indoor: "常州博物馆", stroll: "红梅公园", explore: "淹城春秋乐园", street: "青果巷" },
  南通: { indoor: "南通博物苑展馆", stroll: "濠河畔", explore: "啬园", street: "寺街" },
  连云港: { indoor: "连云港市博物馆", stroll: "海州湾海滨步道", explore: "连岛海滨", street: "盐河巷" },
  淮安: { indoor: "淮安市博物馆", stroll: "里运河文化长廊", explore: "淮安西游乐园", street: "河下古镇" },
  镇江: { indoor: "镇江博物馆", stroll: "金山湖畔", explore: "宝华山国家森林公园", street: "西津渡" },
  泰州: { indoor: "泰州市博物馆", stroll: "凤城河桃园", explore: "溱湖国家湿地公园", street: "泰州老街" },
  宿迁: { indoor: "宿迁市博物馆", stroll: "骆马湖畔", explore: "三台山国家森林公园", street: "项王故里" },
};

const travelerProfiles = {
  any: {
    label: "", hint: "按常规节奏游览。选择出行人群后，行程会随之调整。" },
  solo: {
    label: "一个人",
    hint: "留出独自探索的时间，推荐适合一人点餐的吃法。",
    order: ["street", "stroll", "explore", "indoor"],
    morning: "自由逛，选一处喜欢的地方慢慢看",
    afternoon: "留一小时自由活动，按返程时间决定何时结束",
    meal: "优先选单人份，提前问清分量。",
    transfer: "提前查好回住处的末班车，独自换乘时随身带好行李。",
  },
  couple: {
    label: "情侣出游",
    hint: "白天慢游，留出双人拍照和约会用餐的时间。",
    order: ["stroll", "street", "explore", "indoor"],
    morning: "一起慢游，留时间拍合照",
    afternoon: "在附近找一家茶馆小坐，傍晚就近安排双人晚餐",
    meal: "两人可以分尝小份菜，晚餐提前订位。",
    transfer: "尽量选择相邻座位，抵达后先寄存行李，再轻装游览。",
  },
  friends: {
    label: "朋友结伴",
    hint: "安排结伴游览、分组探索和聚餐，提前约好集合点。",
    order: ["street", "explore", "stroll", "indoor"],
    morning: "在入口集合，先一起逛主线",
    afternoon: "在同一片区分组逛，约好集合点再一起聚餐",
    meal: "可按人数合点几道特色菜，先确认忌口。",
    transfer: "出发前约定具体出站口，预留 20 分钟集合和清点行李。",
  },
  kids: {
    label: "亲子游",
    hint: "每天主玩一处，优先探索体验，午间留出用餐和午睡时间。",
    order: ["explore", "stroll", "street", "indoor"],
    morning: "选孩子感兴趣的部分，先玩 1–2 小时",
    afternoon: "12:00–14:00 用餐和午休，睡醒后按体力在附近短玩",
    meal: "先确认过敏原，给孩子选清淡、好嚼的餐食。",
    transfer: "接驳额外留 30 分钟，提前确认儿童票规则及婴儿车通行路线。",
  },
  seniors: {
    label: "陪长辈",
    hint: "优先短距离慢游，避开集中爬坡，午后留出休息时间。",
    order: ["stroll", "street", "explore", "indoor"],
    morning: "先确认平缓路线，每走约 30 分钟找地方坐一坐",
    afternoon: "午餐后回住处休息，体力允许再就近散步",
    meal: "选有座位的餐馆，可询问少盐或软烂做法。",
    transfer: "少换乘，提前查找电梯和就近上下车点，接驳额外留 30 分钟。",
  },
  family: {
    label: "三代同游",
    hint: "全家每天共游一处，午休后可分组活动，方便照顾孩子和长辈。",
    order: ["stroll", "explore", "street", "indoor"],
    morning: "全家选一段短线，提前找好休息区和洗手间",
    afternoon: "12:00–14:00 全家用餐午休，之后可分组活动或回住处",
    meal: "提前订桌，兼顾孩子的过敏原和长辈的口味。",
    transfer: "尽量选直达班次，预留 45 分钟照顾孩子和长辈，先约好集合点。",
  },
};

function weatherMode(weather) {
  if (!weather || weather.error) return "normal";
  const {precip, code} = weather;
  if (precip >= 50 || (code >= 61 && code <= 67) || (code >= 80 && code <= 99) ||
      (code >= 71 && code <= 77) || code === 85 || code === 86) return "rain";
  if (code >= 51 && code <= 57) return "drizzle";
  if (Number.isFinite(weather.max) && weather.max >= 35) return "hot";
  if (Number.isFinite(weather.min) && weather.min <= 3) return "cold";
  return "normal";
}

function preferIndoors(weather) {
  return weatherMode(weather) === "rain";
}

function outdoorTiming(weather) {
  const mode = weatherMode(weather);
  return mode === "cold" || mode === "hot" ? mode : "";
}

const weatherWindows = {
  cold: {
    advice: "低温，户外安排在 10:00–15:00，中午到室内休息",
    first: "10:00–12:00", lunch: "12:00–14:00", last: "14:00–15:00",
    rest: "室内用餐、取暖和午休", end: "15:00 前结束户外活动"
  },
  hot: {
    advice: "高温，户外放在早晨和傍晚，午间在室内避暑",
    first: "08:00–10:00", lunch: "10:00–16:30", last: "16:30–18:00",
    rest: "在附近室内避暑，补水、用餐和午休", end: "确认仍在开放且气温回落后再出门"
  }
};

// On mixed routes keep visits with closing times in the daytime. Limit
// the second outdoor window to one stop, allowing for transfers.
function timedActivities({city, choice, timing}, type) {
  const hours = weatherWindows[timing];
  const route = window.JIANGSU_CITY_MAP[city].plans[choice.planIndex];
  const parts = route ? route.activities
    .filter(line => !/^(提示|早晨|沿水巷步行|晚上|晚间|园内)｜/.test(line))
    .map(line => line.split("｜")[1].replace(/夜景$/, "")) : [choice.spot];
  if (!parts.length) parts.push(choice.spot || "在市区自由休整");
  const first = parts.shift();
  const indoor = [];
  const outdoor = [];
  for (const part of parts) {
    if (/休息|回城|返回|日落/.test(part)) continue;
    for (const place of part.split("或")) {
      if (exhibition.test(place)) indoor.push(place);
      else outdoor.push(place);
    }
  }
  const pace = travelerProfiles[type].morning || "按开放时间入场，优先走核心区域";
  const breakPlan = indoor.length ? "，可按预约时段参观" + indoor.join("或") : "";
  const later = outdoor.length > 1 ? "短游备选有" + outdoor.join("、") + "，按交通和体力选一处" :
    outdoor.length ? "短游可选" + outdoor[0] : "在同一片区短游";
  const lines = [
    "上午｜" + hours.first + " " + first + "，" + pace + "。",
    "午间｜" + hours.lunch + " " + hours.rest + breakPlan + "。",
    (timing === "hot" ? "傍晚" : "午后") + "｜" + hours.last + " " + later + "，" + hours.end + "。"
  ];
  if (route) lines.push(...route.activities.filter(line => line.startsWith("提示｜")));
  return lines;
}

function travelerActivities(stops, type) {
  const profile = travelerProfiles[type];
  const lines = [];
  const crossing = stops.length > 1;
  if (crossing) {
    lines.push("跨城日｜优先安排交通，下面的地点选一处游览，其余作为备选。");
  }
  for (const stop of stops) {
    const {city, choice, needsShelter, timing} = stop;
    const prefix = needsShelter ? "降水预报，安排室内 · " : "";
    const hours = weatherWindows[timing];
    if (crossing) {
      const timeNote = hours ? "，" + hours.first + " 或 " + hours.last + " 短游，午间" + hours.rest : "";
      lines.push(city + "备选｜" + prefix + choice.spot + timeNote);
    } else if (hours) {
      lines.push(...timedActivities(stop, type));
    } else if (choice.planIndex !== undefined) {
      lines.push(...window.JIANGSU_CITY_MAP[city].plans[choice.planIndex].activities);
    } else if (choice.kind === "show" || choice.kind === "story") {
      lines.push("出发前｜" + prefix + choice.spot + "，先确认当天演出和余票，再安排出门时间。",
        "看演出｜按票面时间提前到场，午间在附近室内用餐休息，散场后就近返程。");
    } else {
      const morning = choice.query ? "查找附近的" + choice.query + "，按当天开放情况选择" :
        profile.morning || (choice.indoor && ["show", "spring", "craft", "story"].includes(choice.kind) ? "出发前核对开放时间、场次或体验名额" : choice.indoor ? "按营业时间安排到访" : "先走主要游览路线");
      const afternoon = profile.afternoon || (choice.indoor
        ? "在附近室内用餐休息，按开放时间继续体验或返回住处"
        : "就近用餐，按体力继续慢游，提前确认返程交通");
      lines.push("上午｜" + prefix + choice.spot + "，" + morning + "。", "午后｜" + afternoon + "。");
    }
  }
  if (crossing) {
    const rest = ["kids", "seniors", "family"].includes(type)
      ? "午间预留两小时吃饭和休息，尽量减少换乘。"
      : "先核对各段班次和接驳时间，再决定在哪座城市停留。";
    lines.push("途中安排｜" + rest);
  }
  const meals = stops.map(({city, visitIndex}) => {
    const foods = window.JIANGSU_CITY_MAP[city].food;
    const food = foods[visitIndex % foods.length];
    return crossing ? city + "·" + food.name : food.name + "。" + food.note;
  });
  lines.push("美食｜" + meals.join("、") + (crossing ? "。" : "") + (profile.meal || ""));
  return lines;
}
