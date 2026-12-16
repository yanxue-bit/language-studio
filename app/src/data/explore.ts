export interface DramaRecommendation {
  id: string
  title: string
  original: string
  rating: number | null
  doubanUrl: string
  checkedAt: string
  director: string
  cast: string[]
  episodes: number
  firstAired: string
  genres: string[]
  network: string
  summary: string
  badge?: string
}

export const dramaRecommendations: DramaRecommendation[] = [
  {
    id: 'my-guilty-person', title: '我的有罪之人', original: '나의 유죄인간', rating: 8.4,
    doubanUrl: 'https://m.douban.com/movie/subject/37806882/', checkedAt: '2026-12-15',
    director: '朴丹熙', cast: ['任时完', '薛仁雅', '金正贤', '李多斌', '金仁权'], episodes: 12,
    firstAired: '2026-10-19', genres: ['剧情', '喜剧', '爱情'], network: 'tvN', badge: '近期热门',
    summary: '特种部队出身的女警姜在熙为调查女秘书命案，女扮男装成为财阀三世尹伊俊的随行秘书兼警卫。嫌疑与守护、查案与心动交织，让这段伪装关系不断产生新的变数。',
  },
  {
    id: 'signal-2', title: '第二个信号', original: '두 번째 시그널', rating: 9.3,
    doubanUrl: 'https://m.douban.com/movie/subject/34607563/', checkedAt: '2026-12-15',
    director: '安泰镇', cast: ['金惠秀', '赵震雄', '李帝勋', '安宰弘'], episodes: 8,
    firstAired: '2026-12-07', genres: ['剧情', '悬疑', '犯罪'], network: 'tvN', badge: '热门续作',
    summary: '无线电信号再次响起，过去与现在重新连接。李材韩、车秀贤与朴海英终于相遇，在一次次被改写的时空里，继续追寻未解案件背后的真相。',
  },
  {
    id: 'reply-1988', title: '请回答 1988', original: '응답하라 1988', rating: 9.7,
    doubanUrl: 'https://m.douban.com/movie/subject/26302614/', checkedAt: '2026-12-15',
    director: '申元浩', cast: ['李惠利', '朴宝剑', '柳俊烈', '高庚杓', '成东日', '罗美兰'], episodes: 20,
    firstAired: '2015-11-06', genres: ['剧情', '喜剧', '爱情'], network: 'tvN',
    summary: '1988 年的首尔双门洞，五户人家比邻而居，五个一起长大的孩子迎来十八岁。故事用日常小事串起亲情、友情、邻里情与青春悸动。',
  },
  {
    id: 'my-mister', title: '我的大叔', original: '나의 아저씨', rating: 9.4,
    doubanUrl: 'https://m.douban.com/movie/subject/27602137/', checkedAt: '2026-12-15',
    director: '金元锡', cast: ['李知恩', '李善均', '高斗心', '宋清晨', '张基龙'], episodes: 16,
    firstAired: '2018-03-21', genres: ['剧情'], network: 'tvN',
    summary: '背负着不同生活重量的李至安与朴东勋，在职场和人生低谷中相遇。两个沉默而疲惫的人逐渐理解彼此，也从对方身上获得继续生活的力量。',
  },
  {
    id: 'signal', title: '信号', original: '시그널', rating: 9.2,
    doubanUrl: 'https://m.douban.com/movie/subject/26310143/', checkedAt: '2026-12-15',
    director: '金元锡', cast: ['李帝勋', '金惠秀', '赵震雄'], episodes: 16,
    firstAired: '2016-01-22', genres: ['剧情', '悬疑', '犯罪'], network: 'tvN',
    summary: '一部旧无线电让现代侧写师朴海英与过去的刑警李材韩跨时空通话。两人与车秀贤共同重查长期未解案件，也必须面对改变过去所带来的代价。',
  },
  {
    id: 'secret-forest', title: '秘密森林', original: '비밀의 숲', rating: 9.2,
    doubanUrl: 'https://m.douban.com/movie/subject/26934346/', checkedAt: '2026-12-15',
    director: '安吉镐', cast: ['曹承佑', '裴斗娜', '李浚赫', '申惠善', '刘宰明'], episodes: 16,
    firstAired: '2017-06-10', genres: ['剧情', '悬疑', '惊悚', '犯罪'], network: 'tvN',
    summary: '情感感知淡薄的检察官黄始木与正义感强烈的刑警韩汝珍合作追查命案。线索逐渐指向检察系统内部，两人必须在权力与利益交织的森林中寻找真相。',
  },
  {
    id: 'hospital-playlist', title: '机智医生生活', original: '슬기로운 의사생활', rating: 9.5,
    doubanUrl: 'https://m.douban.com/movie/subject/33464863/', checkedAt: '2026-12-15',
    director: '申元浩', cast: ['曹政奭', '柳演锡', '郑敬淏', '金大明', '田美都'], episodes: 12,
    firstAired: '2020-03-12', genres: ['剧情'], network: 'tvN',
    summary: '五位从医学院时代便是挚友的医生，在同一家医院面对患者、家属与各自的生活。紧张的医护日常之外，他们仍坚持组乐队，也守护长达二十年的友情。',
  },
  {
    id: 'prison-playbook', title: '机智牢房生活', original: '슬기로운 감빵생활', rating: 9.4,
    doubanUrl: 'https://m.douban.com/movie/subject/27081753/', checkedAt: '2026-12-15',
    director: '申元浩', cast: ['朴海秀', '郑敬淏', '郑秀晶', '林华映', '丁海寅'], episodes: 16,
    firstAired: '2017-11-22', genres: ['剧情', '喜剧'], network: 'tvN',
    summary: '明星棒球选手金济赫突然入狱，在陌生环境里重新认识囚犯、狱警与家属。黑色幽默与细腻人情并存，呈现高墙之内并不单调的生活。',
  },
  {
    id: 'misaeng', title: '未生', original: '미생', rating: 9.2,
    doubanUrl: 'https://m.douban.com/movie/subject/25870057/', checkedAt: '2026-12-15',
    director: '金元锡', cast: ['任时完', '李星民', '姜素拉', '姜河那', '卞约汉'], episodes: 20,
    firstAired: '2014-10-17', genres: ['剧情'], network: 'tvN',
    summary: '曾经以职业围棋为目标的张克莱，只有高中学历，却进入综合商社成为合同工。他从最基础的职场规则学起，在挫败与协作中寻找自己的位置。',
  },
  {
    id: 'my-liberation-notes', title: '我的解放日志', original: '나의 해방일지', rating: 9.0,
    doubanUrl: 'https://m.douban.com/movie/subject/35322421/', checkedAt: '2026-12-15',
    director: '金锡允', cast: ['李民基', '金智媛', '孙锡久', '李艾儿'], episodes: 16,
    firstAired: '2022-04-09', genres: ['剧情'], network: 'JTBC',
    summary: '住在京畿道、每天长途通勤的廉家三姐弟，对重复而沉闷的成年生活感到疲惫。他们与神秘的具氏相遇，各自尝试从困住自己的关系与习惯中解放。',
  },
  {
    id: 'extraordinary-attorney-woo', title: '非常律师禹英禑', original: '이상한 변호사 우영우', rating: 8.8,
    doubanUrl: 'https://m.douban.com/movie/subject/35524446/', checkedAt: '2026-12-15',
    director: '刘仁值', cast: ['朴恩斌', '姜泰伍', '姜其永', '全裴修', '白智媛'], episodes: 16,
    firstAired: '2022-06-29', genres: ['剧情', '喜剧'], network: 'ENA',
    summary: '拥有出色法律才能、同时具有自闭症谱系特征的禹英禑进入律师事务所。她以独特的观察方式处理案件，也在与同事和委托人的相处中不断成长。',
  },
  {
    id: 'the-glory', title: '黑暗荣耀', original: '더 글로리', rating: 8.9,
    doubanUrl: 'https://m.douban.com/movie/subject/35314632/', checkedAt: '2026-12-15',
    director: '安吉镐', cast: ['宋慧乔', '李到晛', '林智妍', '郑成日', '廉惠兰'], episodes: 8,
    firstAired: '2022-12-30', genres: ['剧情'], network: 'Netflix',
    summary: '文东恩在高中时期遭受严重校园霸凌，多年后成为昔日加害者女儿的班主任。她以漫长而周密的准备接近当年每一个人，正式展开复仇计划。',
  },
  {
    id: 'goblin', title: '孤单又灿烂的神：鬼怪', original: '쓸쓸하고 찬란하神 - 도깨비', rating: 8.9,
    doubanUrl: 'https://m.douban.com/movie/subject/26761935/', checkedAt: '2026-12-15',
    director: '李应福', cast: ['孔刘', '金高银', '李栋旭', '刘寅娜', '陆星材'], episodes: 16,
    firstAired: '2016-12-02', genres: ['剧情', '奇幻', '爱情'], network: 'tvN',
    summary: '拥有不死之身的鬼怪金侁寻找能够结束永恒生命的人类新娘，却与失忆的阴间使者开始同居。少女池恩倬出现后，三人的命运被重新连在一起。',
  },
  {
    id: 'crash-landing-on-you', title: '爱的迫降', original: '사랑의 불시착', rating: 8.3,
    doubanUrl: 'https://m.douban.com/movie/subject/33425578/', checkedAt: '2026-12-15',
    director: '李政孝', cast: ['玄彬', '孙艺珍', '徐智慧', '金正贤'], episodes: 16,
    firstAired: '2019-12-14', genres: ['剧情', '喜剧', '爱情'], network: 'tvN',
    summary: '韩国财阀继承人尹世莉因滑翔伞事故意外迫降朝鲜，遇见军官李政赫。为了保护她并帮助她回家，两人在截然不同的生活世界里逐渐建立信任与感情。',
  },
  {
    id: 'hometown-cha-cha-cha', title: '海岸村恰恰恰', original: '갯마을 차차차', rating: 8.6,
    doubanUrl: 'https://m.douban.com/movie/subject/35296153/', checkedAt: '2026-12-15',
    director: '柳济元', cast: ['申敏儿', '金宣虎', '李相二', '金英玉', '赵汉哲'], episodes: 16,
    firstAired: '2021-08-28', genres: ['剧情', '爱情'], network: 'tvN',
    summary: '都市牙医尹惠珍来到海边村庄公辰开设诊所，遇见似乎无所不能的洪班长。生活方式迥异的两人，在邻里往来与海风日常中慢慢靠近。',
  },
  {
    id: 'twenty-five-twenty-one', title: '二十五，二十一', original: '스물다섯 스물하나', rating: 8.2,
    doubanUrl: 'https://m.douban.com/movie/subject/35414572/', checkedAt: '2026-12-15',
    director: '郑志贤', cast: ['金泰梨', '南柱赫', '金知妍', '崔显旭', '李周明'], episodes: 16,
    firstAired: '2022-02-12', genres: ['剧情', '爱情'], network: 'tvN',
    summary: '在金融风暴改变生活轨迹的年代，击剑少女罗希度与努力重建人生的白易辰相遇。两人在梦想、友情和爱情的起伏中，记录属于自己的青春。',
  },
]

export interface TravelPlace {
  city: string
  ko: string
  lon: number
  lat: number
  tip: string
}

export const travelPlaces: TravelPlace[] = [
  { city: '首尔', ko: '서울', lon: 126.978, lat: 37.5665, tip: '景福宫、汉江与多样的街区生活' },
  { city: '仁川', ko: '인천', lon: 126.7052, lat: 37.4563, tip: '国际机场与海岸城市' },
  { city: '大田', ko: '대전', lon: 127.3845, lat: 36.3504, tip: '中部交通枢纽' },
  { city: '大邱', ko: '대구', lon: 128.6014, lat: 35.8714, tip: '美食与传统市场' },
  { city: '光州', ko: '광주', lon: 126.8526, lat: 35.1595, tip: '韩国西南部文化艺术城市' },
  { city: '釜山', ko: '부산', lon: 129.0756, lat: 35.1796, tip: '海港、海岸与电影文化' },
  { city: '济州', ko: '제주', lon: 126.5312, lat: 33.4996, tip: '火山岛与自然景观' },
]

export const travelGuides = {
  地名: [
    ['서울역', '首尔站', '서울역에서 만나요.', '在首尔站见吧。'],
    ['인천국제공항', '仁川国际机场', '인천국제공항에 도착했어요.', '我到仁川国际机场了。'],
    ['제주도', '济州岛', '제주도에 가고 싶어요.', '我想去济州岛。'],
    ['해운대', '海云台', '해운대에서 사진을 찍었어요.', '在海云台拍了照片。'],
    ['경복궁', '景福宫', '경복궁 입장료가 얼마예요?', '景福宫门票多少钱？'],
    ['남산', '南山', '남산에 어떻게 가요?', '怎么去南山？'],
  ],
  交通: [
    ['지하철', '地铁', '지하철역이 어디예요?', '地铁站在哪里？'],
    ['버스 정류장', '公交车站', '버스 정류장에서 내려 주세요.', '请在公交车站让我下车。'],
    ['고속철도', '高速铁路', '부산행 열차 표를 주세요.', '请给我一张去釜山的火车票。'],
    ['교통카드', '交通卡', '교통카드를 충전하고 싶어요.', '我想给交通卡充值。'],
    ['환승', '换乘', '다음 역에서 환승해요.', '在下一站换乘。'],
    ['택시 승강장', '出租车上客点', '택시 승강장으로 가 주세요.', '请去出租车上客点。'],
  ],
  常识: [
    ['원', '韩元', '만 원으로 낼게요.', '我用一万韩元支付。'],
    ['분실물 센터', '失物招领中心', '분실물 센터에 전화해 주세요.', '请给失物招领中心打电话。'],
    ['긴급 전화', '紧急电话', '긴급 전화 번호를 알려 주세요.', '请告诉我紧急电话号码。'],
    ['여권', '护照', '여권을 잃어버렸어요.', '我把护照弄丢了。'],
    ['무료 Wi-Fi', '免费无线网络', '무료 와이파이가 있어요?', '有免费 Wi-Fi 吗？'],
    ['영업 시간', '营业时间', '영업 시간을 확인하고 싶어요.', '我想确认营业时间。'],
  ],
} as const

export interface TravelCommonSense {
  title: string
  detail: string
}

export const travelCommonSense: TravelCommonSense[] = [
  { title: '公交招手、下车按铃', detail: '上车前向司机招手示意，下车前提前按下车铃；上车和下车时各刷一次交通卡。' },
  { title: '先确认外带规定', detail: '部分餐厅谢绝外带食物或饮料。进门先留意店内提示，不确定时先询问店员。' },
  { title: '随身备一个小垃圾袋', detail: '街头垃圾桶不一定好找，可以先把垃圾随身收好，再按分类要求处理。' },
  { title: '把优先席留给需要的人', detail: '地铁和公交车内的彩色座椅多为老弱病残孕等优先席，非需要者请勿占用。' },
  { title: '饮品要密封收好', detail: '不要携带无盖、易洒的饮料乘坐公共交通；密封饮品也应妥善收好，避免影响他人。' },
  { title: '餐厅可能默认提供冰水', detail: '不少餐厅习惯提供冰水；想喝常温水或热水，可以先询问店员是否提供。' },
  { title: '自备牙刷牙膏', detail: '不少酒店不主动提供一次性牙刷牙膏，建议自备，并在入住前确认房内用品。' },
  { title: '走斑马线、看信号灯', detail: '过马路请走斑马线并遵守信号灯，不要横穿马路或翻越护栏。' },
  { title: '提前找好洗手间', detail: '部分餐厅和咖啡厅的洗手间仅供顾客使用；可留意写字楼、车站等公共设施，或用 NAVER 地图搜索。' },
  { title: '打车前看清车型', detail: '黑色模范出租车通常价格更高，白色、橙色等多为普通出租车；上车前确认车型和计费方式。' },
]

export interface TravelGuideSection {
  title: string
  items: string[]
}

export interface TravelGuideDay {
  day: number
  title: string
  route: string
  sections: TravelGuideSection[]
}

export const travelGuideOne = {
  title: '攻略一',
  subtitle: '上海出发 · 首尔／大田／釜山 7 日',
  summary: '从仁川入境，以首尔为主要停留地，安排大田当日往返，再前往釜山，最后经仁川机场返回上海。',
  note: '这是按原文整理的个人行程底稿。店铺营业、票价、班次和取消规则可能变化，出发前请再次确认。',
  preparations: [
    { title: '入境与网络', items: ['提前填写电子入境单。', '准备韩国可用的流量卡。'] },
    { title: '行李与现金', items: ['携带转换插头和合适冬装。', '现金参考 20–30 万韩元；原文折算约 ¥1,000–1,500，实际以出行时汇率为准。'] },
    { title: '交通卡', items: ['T-money：充值使用，全国通用，可用于公共交通和便利店。', '气候卡：原文记录为首尔市内单日不限次套餐，购买前确认适用线路、价格和有效期。'] },
    { title: '常用 App', items: ['Korail、NAVER Map、NAVER、Subway，以及顺手的翻译软件。'] },
  ] satisfies TravelGuideSection[],
  stays: [
    { title: '首尔住哪里', items: ['优先看首尔站附近，或乙支路地铁站周边 U 形区域：钟路 3／4／5 街、东大门、乙支路 3／4 街、东大门历史文化公园。'] },
    { title: '酒店备选', items: ['明洞 PJ 酒店：近乙支路 4 街站，原文标注价格略高。', '天空花园酒店明洞中心店：近乙支路入口站。', '釜山住宿备选：Oiso Stay。'] },
  ] satisfies TravelGuideSection[],
  days: [
    {
      day: 1, title: '抵达首尔，明洞开场', route: '上海 → 仁川机场 → 首尔 → 明洞',
      sections: [
        { title: '交通与节奏', items: ['上午准备起飞，下午抵达仁川机场。', '乘机场大巴进入首尔市区，安顿后直接吃晚饭，晚上逛明洞。'] },
        { title: '明洞打卡与购物', items: ['漫画街、Hello Kitty 咖啡店。', 'Adidas、乐天免税店、Olive Young 总店、NYU NYU、Juneedu、大创。'] },
        { title: '明洞饮食备选', items: ['Isaac 三明治、Bricksand 饼干、tongangab 布丁刨冰、Compose 红豆麻薯奶昔冰沙、Myth 猪蹄、江南面屋。'] },
        { title: '体力充足再去东大门', items: ['DDP、APM Place、APM Luxe；原文标注 APM Luxe 为 20:00–05:00、周五及周六休息。', 'Hello APM：原文标注 11:00–22:00、周二休息；现代免税店：原文标注 11:00–22:00。'] },
      ],
    },
    {
      day: 2, title: '延南洞、弘大与圣水洞', route: '延南洞 → 弘大 → 圣水洞',
      sections: [
        { title: '延南洞', items: ['地铁前往，原文备注从 4 号口出。', 'Made by、Sentora、The Second Surrap、Depound、Badblood、大创、Aeae、Hugyourskin、MARITHE、Fallet、Ason、Coyseio、Waikei、M Playground。'] },
        { title: '弘大购物', items: ['Carlyn、Musinsa、Aland、Depound、New Era、Grandhand。'] },
        { title: '弘大饮食', items: ['炒年糕店、天使肥肠、新村辣炖排骨、弘大烤五花肉、1987 鸡爪、弘大烤猪蹄、Mapo Gopchang Town。'] },
        { title: '圣水洞购物', items: ['Luvistrue、The Barnet、Musinsa、Nyunyu、Gentle Monster、Sculptor、Mintmute、Fogsy、Khiho、Three to Eight、The Ties、Mono Mansion、Blue Elephant、Rockfish、Furee、Emis。'] },
        { title: '圣水洞饮食', items: ['Dalim Bread、Rafter Fruit、VETIVER、Floor、Standard Bread、ONION；另有地铁 2 号口炒年糕备选。'] },
      ],
    },
    {
      day: 3, title: '江南商圈与汉南洞', route: '狎鸥亭／新沙洞 → 清潭洞 → 汉南洞',
      sections: [
        { title: '江南商圈', items: ['地铁前往狎鸥亭、新沙洞与清潭洞。', 'Kindame、Martin Kim、8 Seconds、Worksout。', 'GODIVA 面包店：面包与可丽饼。'] },
        { title: '汉南洞购物', items: ['Glowny、Rest & Recreation、Blue Elephant、Grave、Marithe、Margesherwood、Rockfish、EPT、Mardi、Alavague、Tamburins。'] },
        { title: '汉南洞饮食', items: ['Solsot 釜饭：原文提示人多、需要提前预约。', 'Ojunie Gamjatang。'] },
      ],
    },
    {
      day: 4, title: '大田面包巡礼', route: '首尔 → 大田 → 首尔',
      sections: [
        { title: '当日往返', items: ['乘 KTX 往返首尔与大田，原文估计单程约 1 小时。'] },
        { title: '面包巡礼', items: ['原文安排 09:00 或 13:00 场，起始点均为大田站。', '直接在网站预订；原文备注有事可提前三天免费取消，预订时核对最新规则。'] },
        { title: '晚间留白', items: ['回首尔后可把汉江公园作为备选，也可自由休息。'] },
      ],
    },
    {
      day: 5, title: '乘 KTX 前往釜山', route: '首尔 → 釜山',
      sections: [
        { title: '城际移动', items: ['下午前往釜山，乘 KTX 京釜线直达；原文估计单程约 2.5–3 小时。'] },
        { title: '咖啡店备选', items: ['Momos 咖啡店：原文记为《有罪》同款，并提醒选择 Domoheon 分店。', '原文标注周一休息、营业至 20:00，前往前复核。'] },
      ],
    },
    {
      day: 6, title: '釜山海岸一日', route: '尾浦 → 青沙浦 → 釜山海岸',
      sections: [
        { title: '海岸路线', items: ['从 Blue Line Park 尾浦站乘胶囊小火车前往青沙浦。', '青沙浦站拍照，之后可安排海边咖啡厅、文创店、蜂蜜法棍与海上列车。'] },
        { title: '咖啡与晚间备选', items: ['海边咖啡厅：Broni、Liberta。', 'Yholic 游艇：原文标注 23:00，预约时核对日期、班次和票价。'] },
      ],
    },
    {
      day: 7, title: '返程，把机场时间留足', route: '釜山 → 首尔站 → 仁川机场 → 上海浦东',
      sections: [
        { title: '返程路线', items: ['釜山乘 KTX 至首尔站，原文估计约 2.5 小时；再转 AREX 前往仁川机场。', '整体至少预留约 4 小时，优先选择下午航班，午饭后前往机场。'] },
        { title: '机场安排', items: ['原文建议提前约 4 小时到机场，为提货、退税和进站留时间。', '晚上抵达上海浦东。'] },
      ],
    },
  ] satisfies TravelGuideDay[],
  extras: [
    { title: '人生四格', items: ['Photoism、Photogray、Harufilm、Mono Mansion。'] },
    { title: '色彩测试', items: ['Colorize（明洞）、3o1（圣水洞 2 号口）、Light Me Color（弘大）。'] },
    { title: '明洞体验', items: ['实弹射击场：原文标注 11:00–19:30、体验约 1 小时，携带护照，可用手机或银行卡支付。', '地址：首尔忠武路 2 街 Sunshine Building 3 层；预约前复核项目要求与营业信息。'] },
    { title: '以后再排', items: ['首尔塔、当期演出、K-drama 取景地、体验式化妆品店。'] },
    { title: '其他饮食备选', items: ['Super Coffee、Ramura 鸡腿面、一只鸡、小鸡紫菜包饭、Mint Coco World。', 'GODIVA 面包店：原文地址为首尔瑞草区盘浦洞 29-3，新世界百货江南店 B1。'] },
  ] satisfies TravelGuideSection[],
}
