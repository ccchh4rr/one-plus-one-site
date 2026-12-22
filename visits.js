// A route shares these stops with the single-site outings in travelers.js.
// A visit to any of them rules out the overlapping route, in either order.
const routeStops = {
  南京: [[], ["indoor", "stroll"], ["street"], []],
  苏州: [[], ["indoor", "street"], [], ["stroll"]],
  无锡: [[], ["street"], [], ["indoor", "stroll"]],
  扬州: [["stroll"], ["street"], ["indoor"], ["explore"]],
  盐城: [["explore"], [], ["indoor", "street", "stroll"]],
  徐州: [["indoor", "stroll"], ["explore"], ["street"]],
  常州: [["stroll", "street"], [], ["indoor"]],
  南通: [["indoor", "stroll"], [], []],
  连云港: [[], ["explore"], ["street"]],
  淮安: [["stroll", "street"], [], []],
  镇江: [["stroll", "street"], [], ["indoor"]],
  泰州: [["stroll"], ["explore"], ["street"]],
  宿迁: [["street"], ["stroll"], ["explore"]],
};

// Separate venues from the standard routes. Outdoor sites are never used as
// substitutes on days that require shelter.
const morePlaces = {
  南京: {
    outdoor: ["栖霞山", "莫愁湖公园", "雨花台风景区"],
    indoor: ["六朝博物馆", "南京市博物馆（朝天宫）", "南京科技馆", "江宁织造博物馆", "江苏省美术馆", "南京云锦博物馆"],
  },
  苏州: {
    outdoor: ["网师园", "沧浪亭", "上方山国家森林公园"],
    indoor: ["苏州丝绸博物馆", "苏州御窑金砖博物馆", "苏州湾博物馆", "苏州戏曲博物馆", "苏州碑刻博物馆", "苏州第二图书馆"],
  },
  无锡: {
    outdoor: ["梅园横山风景区", "蠡园", "荡口古镇"],
    indoor: ["中国丝业博物馆", "无锡窑群遗址博物馆", "无锡美术馆", "无锡市图书馆", "宜兴陶瓷博物馆", "江阴市博物馆"],
  },
  扬州: {
    outdoor: ["茱萸湾风景区", "蜀冈西峰生态公园", "高邮盂城驿"],
    indoor: ["中国淮扬菜博物馆", "扬州八怪纪念馆", "扬州工艺美术馆", "扬州市图书馆", "扬州科技馆", "高邮市博物馆"],
  },
  盐城: {
    outdoor: ["大洋湾生态旅游景区", "荷兰花海", "安丰古镇"],
    indoor: ["盐城市博物馆", "中国黄海湿地博物馆", "盐城市科技馆", "盐城市图书馆", "东台市博物馆", "盐城市美术馆"],
  },
  徐州: {
    outdoor: ["潘安湖国家湿地公园", "大龙湖风景区", "窑湾古镇"],
    indoor: ["徐州汉画像石艺术馆", "徐州科技馆", "淮海战役纪念馆", "徐州民俗博物馆", "徐州市图书馆", "徐州美术馆"],
  },
  常州: {
    outdoor: ["淹城春秋乐园", "天目湖山水园", "金坛茅山东方盐湖城"],
    indoor: ["常州美术馆", "常州市图书馆", "常州纺织工业博物馆", "张太雷纪念馆", "溧阳市博物馆", "金坛区博物馆"],
  },
  南通: {
    outdoor: ["啬园", "唐闸古镇", "如皋水绘园"],
    indoor: ["南通蓝印花布博物馆", "中国珠算博物馆", "南通纺织博物馆", "南通美术馆", "南通市图书馆", "海门江海博物馆"],
  },
  连云港: {
    outdoor: ["渔湾风景区", "海上云台山", "桃花涧景区"],
    indoor: ["连云港市科技馆", "连云港市图书馆", "连云港市美术馆", "连云港市革命纪念馆", "东海水晶博物馆", "灌云县博物馆"],
  },
  淮安: {
    outdoor: ["清晏园", "白马湖旅游度假区", "盱眙第一山"],
    indoor: ["中国漕运博物馆", "淮安市科技馆", "淮安市图书馆", "淮安市美术馆", "淮安市文化馆", "盱眙县博物馆"],
  },
  镇江: {
    outdoor: ["宝华山国家森林公园", "句容茅山", "圌山风景区"],
    indoor: ["赛珍珠纪念馆", "镇江市图书馆", "镇江美术馆", "镇江科技馆", "丹阳眼镜博物馆", "句容市博物馆"],
  },
  泰州: {
    outdoor: ["兴化千垛景区", "黄桥古镇", "溱潼古镇"],
    indoor: ["中国人民解放军海军诞生地纪念馆", "泰州科技馆", "泰州市图书馆", "泰州美术馆", "兴化市博物馆", "泰兴市博物馆"],
  },
  宿迁: {
    outdoor: ["龙王庙行宫", "洪泽湖湿地景区", "雪枫公园"],
    indoor: ["宿迁市科技馆", "宿迁市图书馆", "宿迁市城市展览馆", "泗阳中国杨树博物馆", "泗洪县博物馆", "沭阳县博物馆"],
  },
};

function placeTip(spot, indoor) {
  if (/图书馆/.test(spot)) return "提前确认入馆方式，找找地方文献区，选一本本地作家的作品读一读。";
  if (/美术馆/.test(spot)) return "先看当日展讯，选一个主题慢慢逛，拍照前留意展厅规定。";
  if (/科技馆/.test(spot)) return "先看互动展项和演示时刻表，给动手体验留些时间。";
  if (/古镇/.test(spot)) return "沿主街挑一条支巷慢走，留意老宅的门窗和街边的传统手艺。";
  if (indoor) return "先查开放日、当期展览和预约要求，再选感兴趣的展区。跨区前往时多留接驳时间。";
  return "先核对入口与返程交通，挑一段适合体力的路线，午后就近休息，不再赶往其他景区。";
}

function cityChoices(city, type) {
  const profile = travelerProfiles[type];
  const places = cityOutings[city];
  const categories = ["indoor", "stroll", "explore", "street"];
  const options = [];
  if (type === "any") {
    cityMap[city].plans.forEach((plan, planIndex) => {
      const keys = routeStops[city][planIndex].map(key => places[key]);
      options.push({spot: plan.focus, keys: [plan.focus, ...keys], planIndex, indoor: false});
    });
  }
  for (const category of profile.order || categories) {
    const spot = places[category];
    const indoor = category === "indoor" || /博物馆|科技馆/.test(spot);
    options.push({spot, keys: [spot], indoor, tip: outingTips[city][categories.indexOf(category)]});
  }
  for (const kind of ["outdoor", "indoor"]) {
    const indoor = kind === "indoor";
    for (const spot of morePlaces[city][kind]) {
      options.push({spot, keys: [spot], indoor, tip: placeTip(spot, indoor)});
    }
  }
  return options;
}

// Rebuild from scratch once the forecast arrives. Reserve indoor places for
// bad weather before assigning the remaining dates in chronological order.
function planVisits(stopsByDay, type, startDate, forecast) {
  const visits = new Map();
  const schedule = stopsByDay.map((stops, index) => {
    const date = startDate ? addDays(startDate, index) : "";
    return stops.map(({city, visitIndex}) => {
      const needsShelter = Boolean(preferIndoors(forecast.get(city + "|" + date)));
      const stop = {city, visitIndex, needsShelter};
      if (!visits.has(city)) visits.set(city, []);
      visits.get(city).push(stop);
      return stop;
    });
  });
  for (const [city, stops] of visits) {
    const options = cityChoices(city, type);
    const used = new Set();
    const priority = [...stops].sort((a, b) => Number(b.needsShelter) - Number(a.needsShelter));
    for (const stop of priority) {
      const choice = options.find(item => (!stop.needsShelter || item.indoor) &&
        item.keys.every(key => !used.has(key)));
      if (choice) {
        choice.keys.forEach(key => used.add(key));
        stop.choice = choice;
      }
    }
  }
  return schedule;
}
