// A route shares these stops with the single-site outings in travelers.js.
// A visit to any of them rules out the overlapping route, in either order.
// A literal place name links a route to a venue outside the four outing categories.
const routeStops = {
  南京: [["中山陵"], ["indoor", "stroll"], ["street", "南京总统府"], []],
  苏州: [[], ["indoor", "street"], [], ["stroll"]],
  无锡: [[], ["street"], [], ["indoor", "stroll"]],
  扬州: [["stroll"], ["street"], ["indoor"], ["扬州博物馆"]],
  盐城: [["explore"], [], ["indoor", "street", "stroll", "新四军纪念馆"]],
  徐州: [["indoor", "stroll"], ["徐州汉兵马俑博物馆"], ["street"]],
  常州: [["stroll", "street"], ["恐龙谷温泉"], ["indoor"]],
  南通: [["indoor", "stroll"], [], []],
  连云港: [[], ["explore"], ["street"]],
  淮安: [["stroll", "street"], [], []],
  镇江: [["stroll", "street"], [], ["indoor"]],
  泰州: [["stroll"], ["explore"], ["street"]],
  宿迁: [["street"], ["stroll"], ["explore"]],
};

// Extra outdoor walks and exhibition venues. Flexible indoor activities are listed separately.
const morePlaces = {
  南京: {
    outdoor: ["栖霞山", "莫愁湖公园", "雨花台风景区",
      "琵琶湖步道", "牛首山文化旅游区", "南京眼步行桥", "鱼嘴湿地公园", "幕燕滨江风貌区", "石头城遗址公园", "清凉山公园", "愚园", "绿博园", "高淳老街", "珍珠泉风景区",
      "燕子矶公园", "白鹭洲公园", "老山国家森林公园", "金牛湖风景区", "止马岭森林公园", "银杏湖乐园", "江心洲环岛绿道"],
    indoor: ["六朝博物馆", "南京市博物馆（朝天宫）", "南京科技馆", "江宁织造博物馆", "江苏省美术馆", "南京云锦博物馆"],
  },
  苏州: {
    outdoor: ["网师园", "沧浪亭",
      "艺圃", "可园", "怡园", "耦园", "狮子林", "石湖景区", "木渎古镇", "甪直古镇", "西山岛林屋洞", "东山启园", "沙家浜风景区", "常熟虞山",
      "阳澄湖半岛生态公园", "太仓沙溪古镇", "东山雕花楼", "张家港香山风景区", "常熟尚湖", "昆山亭林园", "苏州白马涧龙池景区"],
    indoor: ["苏州博物馆西馆", "苏州丝绸博物馆", "苏州御窑金砖博物馆", "苏州湾博物馆", "苏州戏曲博物馆", "苏州碑刻博物馆", "苏州第二图书馆"],
  },
  无锡: {
    outdoor: ["梅园横山风景区", "蠡园", "荡口古镇",
      "长广溪国家湿地公园", "渤公岛", "渔父岛", "宜兴竹海", "善卷洞", "惠山国家森林公园", "九里河湿地公园", "阳山桃花源景区", "江阴鹅鼻嘴公园", "巡塘古镇",
      "鹅湖玫瑰文化园", "斗山村", "江阴黄山湖公园", "江阴长泾古镇", "宜兴龙背山森林公园", "宜兴团氿风景区", "宜兴龙池山自行车公园"],
    indoor: ["中国丝业博物馆", "无锡窑群遗址博物馆", "无锡美术馆", "无锡市图书馆", "宜兴陶瓷博物馆", "江阴市博物馆"],
  },
  扬州: {
    outdoor: ["蜀冈西峰生态公园", "高邮盂城驿",
      "汪氏小苑", "荷花池公园", "北湖湿地公园", "明月湖公园", "文昌阁", "四望亭", "瓜洲古渡", "高邮湖芦苇荡湿地公园", "宝应湖国家湿地公园", "仪征捺山地质公园", "江都水利枢纽风景区",
      "扬州润扬森林公园", "仪征枣林湾", "高邮清水潭", "江都邵伯古镇", "曲江公园", "竹西公园", "仪征东园"],
    indoor: ["扬州博物馆", "中国淮扬菜博物馆", "扬州八怪纪念馆", "扬州工艺美术馆", "扬州市图书馆", "扬州科技馆", "高邮市博物馆"],
  },
  盐城: {
    outdoor: ["大洋湾生态旅游景区", "荷兰花海", "安丰古镇",
      "盐城丹顶鹤湿地保护区", "大纵湖旅游度假区", "九龙口风景区", "东台西溪天仙缘", "射阳千鹤湖公园", "阜宁金沙湖", "亭湖公园", "盐渎公园", "盐龙体育公园", "黄尖牡丹园",
      "盐城世纪公园", "盐城植物园", "射阳日月岛", "阜宁马家荡", "滨海月亮湾", "响水云梯关", "建湖双湖公园"],
    indoor: ["盐城市博物馆", "中国黄海湿地博物馆", "盐城市科技馆", "盐城市图书馆", "东台市博物馆", "盐城市美术馆"],
  },
  徐州: {
    outdoor: ["大龙湖风景区", "窑湾古镇",
      "泉山国家森林公园", "九里湖湿地公园", "徐州植物园", "徐州乐园", "睢宁水月禅寺", "邳州银杏时光隧道", "新沂马陵山", "徐州动物园", "吕梁风景区", "督公湖",
      "故黄河公园", "徐州汉城", "徐州快哉亭公园", "贾汪凤鸣海", "徐州金龙湖", "丰县大沙河湿地公园", "邳州艾山风景区"],
    indoor: ["徐州汉兵马俑博物馆", "徐州汉画像石艺术馆", "徐州科技馆", "淮海战役纪念馆", "徐州民俗博物馆", "徐州市图书馆", "徐州美术馆"],
  },
  常州: {
    outdoor: ["天目湖山水园", "金坛茅山东方盐湖城",
      "青枫公园", "圩墩遗址公园", "新龙生态林", "西太湖揽月湾", "滆湖低碳公园", "南山竹海", "金坛长荡湖", "焦溪古镇", "溧阳一号公路", "荆川公园", "薛家中心公园",
      "常州人民公园", "溧阳燕湖公园", "花谷奇缘", "中华孝道园", "金坛钱资湖公园", "常州荷园", "武进新天地公园"],
    indoor: ["常州科技馆", "常州美术馆", "常州市图书馆", "常州纺织工业博物馆", "张太雷纪念馆", "溧阳市博物馆", "金坛区博物馆"],
  },
  南通: {
    outdoor: ["唐闸古镇", "如皋水绘园",
      "开沙岛", "军山风景区", "南通森林野生动物园", "圆陀角风景区", "启东黄金海滩", "如东小洋口", "南通植物园", "余东古镇", "海安七星湖公园", "如皋定慧寺", "南通文峰公园",
      "如皋龙游湖公园", "海安江淮文化园", "海门江海风情园", "南通园博园", "如东浅水湾公园", "南通通吕运河绿廊", "启东蝶湖公园"],
    indoor: ["南通科技馆", "南通蓝印花布博物馆", "中国珠算博物馆", "南通纺织博物馆", "南通美术馆", "南通市图书馆", "海门江海博物馆"],
  },
  连云港: {
    outdoor: ["渔湾风景区", "海上云台山", "桃花涧景区",
      "北固山生态公园", "在海一方公园", "连云老街", "西双湖风景区", "东海青松岭森林公园", "灌云大伊山", "伊甸园景区", "月牙岛湿地公园", "锦屏山", "海州湾旅游度假区",
      "海州公园", "赣榆抗日山风景区", "苍梧绿园", "连云港园博园", "灌南二郎神文化遗迹公园", "东海羽山", "连云港民主路老街"],
    indoor: ["连云港市科技馆", "连云港市图书馆", "连云港市美术馆", "连云港市革命纪念馆", "东海水晶博物馆", "灌云县博物馆"],
  },
  淮安: {
    outdoor: ["清晏园", "白马湖旅游度假区", "盱眙第一山",
      "钵池山公园", "古淮河文化生态景区", "萧湖公园", "吴承恩故居", "勺湖公园", "金湖水上森林", "金湖荷花荡", "涟水五岛湖公园", "铁山寺国家森林公园",
      "淮安樱花园", "楚秀园", "盱眙明祖陵", "淮安森林公园", "金湖三河滩", "淮安桃花坞公园", "洪泽蒋坝古镇", "盱眙天泉湖"],
    indoor: ["中国漕运博物馆", "淮安市科技馆", "淮安市图书馆", "淮安市美术馆", "淮安市文化馆", "盱眙县博物馆"],
  },
  镇江: {
    outdoor: ["句容茅山", "圌山风景区",
      "镇江宝塔山公园", "世业洲开心休博园", "伯先公园", "梦溪园", "丹阳水晶山旅游度假区", "扬中园博园", "句容赤山湖湿地公园", "句容伏热花海庄园", "长江生态湿地公园", "镇江新区中央公园",
      "镇江市民公园", "扬中滨江公园", "丹阳南朝陵墓石刻", "句容岩藤农场", "句容瓦屋山", "丹徒十里长山", "扬中渡江文化园"],
    indoor: ["中国醋文化博物馆", "赛珍珠纪念馆", "镇江市图书馆", "镇江美术馆", "镇江科技馆", "丹阳眼镜博物馆", "句容市博物馆"],
  },
  泰州: {
    outdoor: ["兴化千垛景区", "黄桥古镇", "溱潼古镇",
      "李中水上森林公园", "天德湖公园", "泰州人民公园", "鼓楼大桥", "河横村", "口岸雕花楼", "泰兴古银杏群落森林公园", "靖江牧城公园", "靖江孤山", "兴化八字桥历史文化街区",
      "泰州秋雪湖", "靖江马洲公园", "姜堰古罗塘街区", "泰兴襟江公园", "兴化郑板桥故居", "兴化乌巾荡湿地公园", "泰州周山河绿道"],
    indoor: ["中国人民解放军海军诞生地纪念馆", "泰州科技馆", "泰州市图书馆", "泰州美术馆", "兴化市博物馆", "泰兴市博物馆"],
  },
  宿迁: {
    outdoor: ["龙王庙行宫", "洪泽湖湿地景区", "雪枫公园",
      "泗阳成子湖旅游度假区", "宿迁马陵公园", "沭阳南湖公园", "泗阳妈祖文化园", "泗洪柳山湖旅游风景区", "宿迁动物园", "宿迁市民公园", "真如禅寺", "沭阳韩山风景区", "沭阳扎下花木大世界",
      "宿迁运河文化公园", "泗阳运河风光带", "沭阳虞姬生态园", "泗洪古徐城", "泗洪双沟古镇", "宿迁梨园湾", "泗阳杨树森林公园"],
    indoor: ["宿迁市科技馆", "宿迁市图书馆", "宿迁市城市展览馆", "泗阳中国杨树博物馆", "泗洪县博物馆", "沭阳县博物馆"],
  },
};

// Each city lists indoor, stroll, explore and street ideas in that order.
const outingTips = {
  南京: ["先去历史馆找六朝文物，带孩子可以把看展变成寻找动物纹样的小游戏。", "从玄武门进园，沿环洲看湖和城墙，在近岸长椅歇脚后原路返回。", "红山园内有坡道，先看导览图，挑两三个相邻场馆观察动物进食和活动。", "从老门东牌坊走进街巷，沿石板路找砖雕和木窗，天黑后再拍灯笼。"],
  苏州: ["在苏博本馆看水院和片石假山，沿走廊寻找窗框里的园景，注意区分本馆和西馆。", "沿湖滨步道找东方之门的倒影，傍晚从水边拍城市天际线。", "沿山脚的林间步道辨认树叶和鸟鸣，带孩子可在第一个岔口按体力决定是否折返。", "沿平江路从小桥上看水巷，想听评弹先问清场次和茶位费。"],
  无锡: ["先看无锡地方史展，找一找太湖和运河在老地图上的位置。", "沿蠡湖公园湖岸走一小段，在树荫下看水鸟和远山。", "入园先看当日饲养讲解时间，按动物分区选一段短路线。", "从清名桥看两岸民居和水上倒影，入夜后再拍运河灯影。"],
  扬州: ["先看运河沿线的城市模型，再到船舶展厅比较不同年代的船。", "从南门沿长堤春柳慢行，在湖畔选一处长椅休息，不必走完整圈。", "先看动物分区图，沿林荫路找水鸟和食草动物。只在允许区域停留，不自行投喂。", "从东关街挑一条支巷看老宅，顺路尝小份点心。"],
  盐城: ["顺着展览找制盐工具，看看海水如何变成餐桌上的盐。", "沿串场河挑一座桥做折返点，看沿河街巷和水面倒影。", "用望远镜找鹿群，比较鹿角和蹄子的形状，在规定区域内安静观察。", "沿水街看桥与廊檐，傍晚亮灯后从桥头拍水面。"],
  徐州: ["看汉代玉器和金缕玉衣，留意玉片之间的连接方式。", "沿小南湖找拱桥和亭子，坐在岸边看桥洞和水面的倒影。", "从栈道观察浅滩和芦苇里的水鸟，沿途找找采煤塌陷地变成湿地的线索。", "沿回龙窝老街找砖雕、院门和老字号，挑一家小店歇脚。"],
  常州: ["先看自然类展览，比较动物标本和生活环境。", "从红梅公园挑一段平缓步道，看文笔塔和水景。", "先看园内地图和身高限制，沿春秋主题街区找古代车马和建筑，选两个相邻项目体验。", "沿青果巷看临河民居，在桥头找粉墙黛瓦的取景角度。"],
  南通: ["先了解张謇与博物苑的故事，再按兴趣选一个展馆。", "沿濠河找白色拱桥，从两岸比较桥和城市的倒影。", "沿林荫小路找古树和池塘，观察树皮纹理。带孩子约好在前方路口集合。", "在寺街找传统院门和砖墙，拍照时避开私人院落。"],
  连云港: ["看地方历史展，找一找连云港沿海古代遗址出土的器物。", "选有护栏的滨海步道看海湾，先查风力和潮汐。", "在开放的沙滩观察贝壳和潮痕，留意警戒线和风浪公告。", "沿盐河巷看街市和夜景，选明码标价的店尝小吃。"],
  淮安: ["先看淮安历史展，找运河与城市发展的线索。", "沿运河看桥和码头，傍晚从岸边看亮灯后的水面。", "按身高筛选游乐项目，再把想看的西游主题演出插进游玩顺序。", "沿石板路找旧商铺和老宅，在古镇入口记好返程上车点。"],
  镇江: ["从西津渡附近的馆区开始，看看馆舍建筑和馆藏青铜器。", "沿金山湖看远处塔影，在近岸长椅停留，不必绕湖一圈。", "选一段林下缓坡观察树木，先确认景区接驳车和回程时间，带孩子不必登顶。", "沿古街找昭关石塔和旧渡口遗迹，石阶湿滑时放慢脚步。"],
  泰州: ["从地方历史展了解水城沿革，找一找盐运和日常生活的联系。", "在桃园临水处远看望海楼，沿岸找一段平坦的步道。", "先确认游船班次，沿开放栈道找水鸟和芦苇。", "沿老街找传统糕点和茶馆，早茶时段提前确认排队情况。"],
  宿迁: ["从地方历史展找古城和运河的线索，挑一两件展品细看。", "选一段平缓湖岸看落日，提前确认回程接驳车。", "先看当季花讯和园区地图，挑一片花田或林间步道慢慢逛。", "从项羽故事入手看楚汉文化，先查当日演出和讲解场次。"],
};

function placeTip(spot, indoor, kind = "") {
  const traits = venueTraits(spot, kind);
  if (traits.hotspring) return "选择室内泡池，先确认开放时段、预约和身体状况限制，短时分段体验并及时补水。";
  if (traits.show) return "先确认当天演出场次、入场年龄和余票，按开演时间倒推交通；无合适场次时改选附近室内活动。";
  if (traits.aquarium) return "查看当天开放展区和讲解时间，沿馆内路线参观，记得安排休息。";
  if (traits.indoor_play) return experienceTips.play;
  if (traits.sport) return experienceTips.sport;
  if (traits.mall) return "选室内连通区域，先核对营业时间和公共交通接驳，再安排用餐或休息。";
  if (traits.tea) return "先确认营业时段和茶位费，选有座位的茶楼或书场，留出用餐休息时间。";
  if (traits.bookstore) return "查看营业时间和阅读区安排，挑选本地风物读物并留意入场要求。";
  if (kind === "craft" || kind === "activity") return "提前确认室内体验地点、预约时段、适合年龄和材料费用。";
  if (/文化馆|规划馆|展览馆/.test(spot)) return "先查当天的公共活动和开放展区，确认个人能否入场，再选一场讲解。";
  if (indoor) {
    if (/图书馆/.test(spot)) return "提前确认入馆方式，找找地方文献区，选一本本地作家的作品读一读。";
    if (/美术馆/.test(spot)) return "先看当日展讯，选一个主题慢慢逛，拍照前留意展厅规定。";
    if (/科技馆/.test(spot)) return "先看互动展项和演示时刻表，给动手体验留些时间。";
    return "先查开放日、当期展览和预约要求，再选感兴趣的展区。跨区前往时多留接驳时间。";
  }
  if (/湿地|湖|海滩|滨江|海湾|江边|海岛|渔父岛|海一方|海州湾|圆陀角|小洋口/.test(spot)) return "在有护栏的岸边或开放栈道观察水鸟和水面，遇到大风、涨水或封闭提示就折返。";
  if (/森林|山|竹海|风景区/.test(spot)) return "先在入口看坡度和接驳车路线，按体力选一个观景点折返，提前确认返程班次。";
  if (/公园|园林|花海|庄园|植物园/.test(spot)) return "看园区导览和当季花讯，选一段树荫多、方便休息的小环线，留意沿途的叶色和花期。";
  if (/古镇/.test(spot)) return "沿主街挑一条支巷慢走，留意老宅的门窗和街边的传统手艺。";
  return "先核对入口与返程交通，挑一段适合体力的路线，走累了就近休息。";
}

// Named venues are map destinations. Workshops and performances are suggestions
// to search for locally, not claims of a particular day's inventory or showtimes.
const indoorIdeas = {
  南京: [
    ["aquarium", "南京海底世界"], ["craft", "南京绒花手作"], ["show", "江苏大剧院"],
    ["spring", "汤山温泉", "汤山室内温泉"], ["book", "先锋书店五台山店"], ["mall", "南京德基广场"]
  ],
  苏州: [
    ["story", "苏州评弹书场"], ["craft", "苏绣体验"], ["show", "苏州文化艺术中心"],
    ["spring", "苏州湾温泉", "苏州湾室内温泉"], ["book", "苏州诚品书店"], ["mall", "苏州中心商场"]
  ],
  无锡: [
    ["aquarium", "无锡融创海世界"], ["craft", "惠山泥人彩绘"], ["show", "无锡大剧院"],
    ["spring", "无锡温泉", "无锡室内温泉"], ["story", "锡剧茶楼"], ["mall", "无锡恒隆广场"]
  ],
  扬州: [
    ["craft", "扬州剪纸体验"], ["story", "扬州评话书场"], ["show", "扬州运河大剧院"],
    ["spring", "瘦西湖温泉", "瘦西湖室内温泉"], ["book", "扬州钟书阁"], ["mall", "扬州京华城"]
  ],
  盐城: [
    ["craft", "盐城草编手作"], ["show", "淮剧演出", "淮剧剧场"], ["play", "室内亲子乐园"],
    ["tea", "盐城早茶茶楼"], ["book", "书店咖啡"], ["mall", "盐城金鹰国际购物中心"]
  ],
  徐州: [
    ["aquarium", "徐州欧乐堡海洋极地世界"], ["craft", "徐州香包制作"], ["show", "徐州音乐厅"],
    ["story", "徐州琴书演出"], ["book", "书店咖啡"], ["mall", "徐州苏宁广场"]
  ],
  常州: [
    ["craft", "常州梳篦彩绘"], ["spring", "恐龙谷温泉", "恐龙谷温泉室内泡池"], ["show", "常州大剧院"],
    ["play", "室内亲子乐园"], ["book", "常州半山书局"], ["mall", "常州吾悦国际广场"]
  ],
  南通: [
    ["snow", "南通森迪冰雪海洋乐园"], ["craft", "蓝印花布印染体验"], ["show", "南通大剧院"],
    ["tea", "南通茶楼"], ["book", "书店咖啡"], ["mall", "南通万象城"]
  ],
  连云港: [
    ["craft", "东海水晶串珠体验"], ["spring", "东海温泉", "东海室内温泉"], ["show", "连云港大剧院"],
    ["play", "室内亲子乐园"], ["book", "书店咖啡"], ["mall", "连云港苏宁广场"]
  ],
  淮安: [
    ["craft", "淮安剪纸体验"], ["show", "淮安大剧院"], ["story", "淮海戏演出"],
    ["tea", "淮扬早茶茶楼"], ["play", "室内亲子乐园"], ["mall", "淮安金鹰购物中心"]
  ],
  镇江: [
    ["craft", "镇江剪纸手作"], ["story", "扬剧演出"], ["show", "镇江影剧院"],
    ["tea", "镇江茶楼"], ["book", "书店咖啡"], ["mall", "镇江苏宁广场"]
  ],
  泰州: [
    ["tea", "泰州早茶茶楼"], ["craft", "泰州面塑体验"], ["show", "泰州大剧院"],
    ["story", "淮剧演出", "淮剧剧场"], ["book", "书店咖啡"], ["mall", "泰州万象城"]
  ],
  宿迁: [
    ["craft", "宿迁剪纸体验"], ["show", "宿迁大剧院"], ["play", "室内亲子乐园"],
    ["tea", "宿迁茶楼"], ["book", "书店咖啡"], ["mall", "宿迁宝龙城市广场"]
  ]
};

const experienceTips = {
  tea: "找有室内座位的本地茶楼，先问清早茶供应时段和茶位费。点几样刚出笼的茶点分着尝，留出慢慢喝茶的时间。",
  aquarium: "先查海洋馆当天开放的室内展区和科普讲解时间，沿水族缸观察鱼群，留出休息时间。",
  snow: "选室内海洋区看鱼群，想玩冰雪项目再核对身高要求、保暖衣物和单独收费项目。",
  craft: "先约室内非遗或手作体验课，确认年龄、材料费和成品带走时间。没约到可改逛附近书店。",
  show: "先查剧场排期和入场年龄，按开演时间倒推交通。若当天没有合适场次，可就近改看室内电影。",
  story: "找有室内座位的书场或小剧场，先确认场次、方言字幕和茶位费。没有演出就选附近茶楼。",
  spring: "只选有室内泡池的温泉，先查开放区域和身体状况限制。短时分段泡，及时补水，雷雨天避开露天池。",
  book: "到书店挑一本讲本地风物的书，找有座位的阅读区或咖啡角歇脚，留意儿童读物专区。",
  mall: "在商业街区选室内连通的商场，逛文创店、尝当地小吃。出发前确认入口和公共交通接驳。",
  play: "先确认室内乐园适用年龄、身高和陪同规则，挑一个人少的时段，穿防滑袜并留出休息时间。",
  sport: "选住处附近可按小时预约的室内场地，确认器材租借和鞋服要求，热身后分段活动。"
};

// Extra choices for extended wet spells. These describe activities, not store names.
const rainyActivities = [
  ["室内羽毛球", "sport"], ["陶艺拉坯", "到室内陶艺工作室学拉坯，确认烧制周期和成品邮寄方式。"],
  ["地方点心制作课", "跟老师揉面、包馅，选能当场蒸好或带走的小份点心。"],
  ["独立影院观影", "选一部本地取景的电影，出发前查看片长、语言和散场后的交通。"],
  ["茶艺体验", "先确认茶席人数和价格，比较不同水温泡出的茶香和口感。"],
  ["室内保龄球", "sport"], ["书法篆刻体验", "选一方小印或一张扇面，先练笔画。孩子可选软笔书写或拓印。"],
  ["室内桌游", "挑一款短局、容易上手的合作游戏，出发前确认拼桌和收费方式。"],
  ["鲜花花艺课", "选当季花材做一束便携小花束，提前确认材料费和包装。"],
  ["室内乒乓球", "sport"], ["木作体验", "选拼装榫卯或打磨木片的入门项目，儿童由家长陪同，避开机动工具。"],
  ["咖啡烘焙体验", "预约一场室内烘焙或手冲演示，闻一闻豆子不同烘焙阶段的香气。"],
  ["室内射箭体验", "在教练指导下学习站姿和安全规则，先确认年龄限制和体验时长。"],
  ["江南水墨画体验", "带一张旅途照片，用水墨画下屋檐、桥和河岸。确认有适合初学者的短课。"],
  ["皮具手工体验", "选预先打孔的材料包，缝一个卡套或行李牌，确认工具和材料都包含在内。"],
  ["室内游泳", "选择有救生员的室内泳池，先查开放场次和水深，雷暴期间遵守场地停用通知。"],
  ["苏式糕团体验", "学做时令糕团，先问清馅料和过敏原，确认当天能带走成品。"],
  ["室内摄影棚", "选一组简洁背景拍旅行纪念照，预订前确认底片、服装和交付方式。"],
  ["拼图拼装体验", "选一个城市地标模型或小幅风景拼图，先和店家确认需要的时间和零件数量。"],
  ["室内音乐体验课", "找有短课的琴行，试听或学一段民乐旋律，提前核对乐器借用方式。"],
  ["香囊手作", "按喜好选香料、配色和布料，气味敏感的同行者可做无香布袋。"],
  ["面包烘焙课堂", "找能在半天内完成的烘焙课，选一种面包练习整形，等待出炉时在店内休息。"],
  ["手工装帧体验", "试试线装小册子，把沿途车票和照片整理成旅行手账。"],
  ["室内瑜伽", "选低强度拉伸或呼吸课，先确认入门要求和垫子租借。"],
  ["汉服妆造体验", "选择有室内布景的妆造店，先确认试衣、拍照费用和服装归还时间。"],
  ["玻璃彩绘体验", "选择冷加工的杯面彩绘，在室内设计一组江苏窗格纹样，确认颜料干燥时间。"],
  ["围棋入门课", "预约短时讲解，用小棋盘练习吃子和围地，再和同伴下一局。"],
  ["烹饪体验课", "选一道淮扬家常菜，先确认食材和口味，按店内安排学习切配与火候。"]
];

function indoorOptions(city, type) {
  const family = type === "kids" || type === "family";
  const local = indoorIdeas[city].filter(([kind]) => family || kind !== "play").map(([kind, spot]) => {
    const labels = {aquarium:"室内海洋馆", craft:"室内非遗或手作体验", show:"剧场演出", spring:"室内温泉", book:"书店或咖啡馆", mall:"室内商业街区", story:"评弹或地方戏书场", tea:"本地茶楼"};
    const category = labels[kind] || "室内体验";
    const display = city + "附近的" + category;
    return {spot: display, kind, traits: venueTraits(display, kind), museum: venueTraits(display, kind).museumLike, keys: [display], indoor: true, tip: experienceTips[kind] || placeTip(display, true, kind), query: city + " " + category};
  });
  const favored = family ? ["aquarium", "snow", "craft", "play"] :
    type === "seniors" ? ["story", "show", "tea"] : [];
  local.sort((a,b) => Number(favored.includes(b.kind)) - Number(favored.includes(a.kind)));
  const extra = rainyActivities.map(([spot, tip]) => ({
    spot, keys: [spot], indoor: true, kind: tip === "sport" ? "sport" : "activity",
    traits: venueTraits(spot, tip === "sport" ? "sport" : "activity"), museum: venueTraits(spot, tip === "sport" ? "sport" : "activity").museumLike,
    query: spot, tip: tip === "sport" ? "作为自由休整备选，可按兴趣选择附近场地，不作为当天主要景点。" + experienceTips.sport : tip
  }));
  if (!local.some(item => item.kind === "book")) {
    extra.unshift({spot: "书店咖啡", keys: ["书店咖啡"], indoor: true, kind: "book", query: "书店咖啡", tip: experienceTips.book});
  }
  if (family && !local.some(item => item.kind === "play")) {
    extra.unshift({spot: "室内亲子乐园", keys: ["室内亲子乐园"], indoor: true, kind: "play", query: "室内亲子乐园", tip: experienceTips.play});
  }
  return {local, extra};
}

// Mixed sightseeing routes count as one museum day even if a museum is only
// one of the stops. Aquariums and live shows are experiences, not exhibitions.
const exhibition = /博物[馆院苑]|科技馆|美术馆|纪念馆|艺术馆|图书馆|文化馆|规划馆|展览馆/;
const reserveOnly = /图书馆|文化馆|规划馆|城市展览馆/;

function venueTraits(venue = "", kind = "") {
  const text = String(venue);
  const museumLike = kind === "museum" || exhibition.test(text);
  const traits = {
    museumLike,
    hotspring: kind === "spring" || /温泉/.test(text),
    show: kind === "show" || kind === "story" || /剧场|剧院|评弹|淮剧|淮海戏|扬剧|琴书|演出/.test(text),
    aquarium: kind === "aquarium" || /海洋馆|海世界|冰雪海洋/.test(text),
    indoor_play: kind === "play" || /室内乐园/.test(text),
    sport: kind === "sport" || /保龄球|羽毛球|乒乓|游泳|瑜伽|射箭|室内运动/.test(text),
    mall: kind === "mall" || /商场|广场|商业街/.test(text),
    tea: kind === "tea" || /茶楼|书场|早茶/.test(text),
    bookstore: kind === "book" || /书店|咖啡/.test(text),
    covered: kind === "craft" || kind === "activity" || /手作|体验|温泉|剧场|书店|商场|茶楼/.test(text),
    closedWeekdays: museumLike ? [1] : []
  };
  return traits;
}

function cityChoices(city, type, purpose = "", ageBand = "") {
  const places = cityOutings[city];
  const categories = ["stroll", "explore", "street", "indoor"];
  const main = [];
  if (type === "any") {
    cityMap[city].plans.forEach((plan, planIndex) => {
      const keys = routeStops[city][planIndex].map(key => places[key] || key);
      const museum = exhibition.test([plan.focus, ...plan.activities, ...keys].join(" "));
    main.push({spot: plan.focus, keys: [plan.focus, ...keys], planIndex, indoor: false, museum, traits: venueTraits(plan.focus + " " + plan.activities.join(" "))});
    });
  }
  for (const category of travelerProfiles[type].order || categories) {
    const spot = places[category];
    const indoor = category === "indoor";
    main.push({spot, keys: [spot], indoor, museum: venueTraits(spot, indoor ? "museum" : "").museumLike, traits: venueTraits(spot, indoor ? "museum" : ""), tip: outingTips[city][categories.indexOf(category)]});
  }

  const {local, extra} = indoorOptions(city, type);
  const walks = morePlaces[city].outdoor.map(spot => ({
    spot, keys: [spot], indoor: false, museum: venueTraits(spot).museumLike, traits: venueTraits(spot), tip: placeTip(spot, false), extended: true
  }));
  const exhibits = morePlaces[city].indoor.map(spot => ({
    spot, keys: [spot], indoor: true, museum: venueTraits(spot, "museum").museumLike, traits: venueTraits(spot, "museum"), tip: placeTip(spot, true)
  }));
  const reserve = exhibits.filter(item => reserveOnly.test(item.spot));
  const museums = exhibits.filter(item => !reserveOnly.test(item.spot));
  // Spread local experiences among longer day trips. Keep civic venues out of dry plans.
  const dry = main.slice();
  for (let i = 0; i < walks.length; i++) {
    dry.push(walks[i]);
    if (i % 2 === 0 && local[i / 2]) dry.push(local[i / 2]);
    if (i % 2 === 1 && museums[(i - 1) / 2]) dry.push(museums[(i - 1) / 2]);
  }
  dry.push(...museums.slice(Math.floor(walks.length / 2)));
  // Keep hands-on indoor activities before the limited museum fallback.
  const wet = [];
  const venues = [...main.filter(item => item.indoor), ...museums];
  wet.push(...local, ...extra);
  wet.push(...venues, ...reserve);
  const matches = {
    culture: /古|寺|园林|街|故居|文化|博物|遗址|历史|书场|评弹|戏/,
    nature: /湖|山|湿地|海|森林|岛|园|步道|湾|动物园/,
    food: /街|早茶|茶楼|美食|夜市|老街/,
    family: /动物园|乐园|海洋|亲子|手作|体验|湖|公园/,
    relax: /湖|园|茶楼|书店|街|温泉|公园|慢游/,
    photo: /古镇|园林|湖|海|山|夜景|街|花|桥|湿地/
  }[purpose];
  if (matches) {
    const score = item => matches.test(item.spot + " " + item.keys.join(" ")) ? 1 : 0;
    dry.sort((a, b) => score(b) - score(a));
    wet.sort((a, b) => score(b) - score(a));
  }
  if (ageBand === "child" || ageBand === "teen") {
    const activity = /动物园|乐园|体验|手作|海洋|湖|森林/;
    dry.sort((a, b) => Number(activity.test(b.spot)) - Number(activity.test(a.spot)));
    wet.sort((a, b) => Number(activity.test(b.spot)) - Number(activity.test(a.spot)));
  } else if (ageBand === "senior") {
    const gentle = /街|园|湖|茶楼|书店|书场|评弹|慢游/;
    dry.sort((a, b) => Number(gentle.test(b.spot)) - Number(gentle.test(a.spot)));
    wet.sort((a, b) => Number(gentle.test(b.spot)) - Number(gentle.test(a.spot)));
  }
  return {dry, wet};
}

function seasonalTip(date) {
  const month = Number(date.slice(5, 7));
  if (month >= 3 && month <= 5) return "春游可沿途找花木新芽，赏花前先查花讯。";
  if (month >= 6 && month <= 8) return "夏日优先林荫路，随身带水，避开暴晒。";
  if (month >= 9 && month <= 11) return "秋游可找一段彩叶步道，观察沿途树色。";
  return "冬日挑向阳背风的路段，遇到结冰路面及时折返。";
}

function planVisits(stopsByDay, type, startDate, forecast, overrides = new Map(), preferences = {}) {
  const schedule = stopsByDay.map(() => []);
  const byCity = new Map();
  const quota = Math.floor(schedule.length / 3);
  const museumDays = new Set();
  const base = startDate || localDateString();

  stopsByDay.forEach((stops, index) => {
    const date = addDays(base, index);
    const monday = new Date(date + "T00:00:00Z").getUTCDay() === 1;
    for (const {city, visitIndex} of stops) {
      if (!byCity.has(city)) {
        byCity.set(city, {options: cityChoices(city, type, preferences.purpose, preferences.ageBand), used: new Set(), lastMuseum: -Infinity});
      }
      const state = byCity.get(city);
      const weather = startDate ? forecast.get(city + "|" + date) : undefined;
      const needsShelter = preferIndoors(weather);
      const pool = needsShelter ? state.options.wet : state.options.dry;
      const allowMuseum = !monday && visitIndex !== 0 &&
        index > state.lastMuseum + 1 && (museumDays.has(index) || museumDays.size < quota);
      const eligible = item => {
      const closed = item.traits?.closedWeekdays || (item.museum ? [1] : []);
      if (item.museum && !allowMuseum) return false;
        if (startDate && closed.includes(new Date(date + "T00:00:00Z").getUTCDay())) return false;
        if (startDate && monday && (item.keys.includes("中山陵") || item.keys.includes("南京总统府"))) return false;
        return item.keys.every(key => !state.used.has(key));
      };
      // Wet choices also cover the full 31-day limit if every walk has been used.
      const preferred = overrides.get(index + "|" + city);
      const pick = pool.find(item => item.spot === preferred && eligible(item)) ||
        pool.find(eligible) || state.options.wet.find(item => !item.museum && eligible(item));
      const choice = pick ? {...pick} : {
        spot: "自由休整与街区慢游", keys: ["自由休整与街区慢游"], indoor: false,
        museum: false, traits: venueTraits("街区慢游"), tip: "今天按体力休息，选住处附近开放的街区短走，或在室内用餐休息。"
      };
      choice.keys.forEach(key => state.used.add(key));
      if (choice.museum) {
        museumDays.add(index);
        state.lastMuseum = index;
      }
      if (choice.extended && startDate) choice.tip += seasonalTip(date);
      const timing = choice.indoor ? "" : outdoorTiming(weather);
      schedule[index].push({city, visitIndex, choice, needsShelter, timing});
    }
  });
  return schedule;
}
