export interface IdolMember {
  zh: string
  ko: string
  note?: string
}

export interface IdolGroup {
  id: string
  name: string
  ko: string
  zh: string
  generation: 1 | 2 | 3 | 4 | 5 | 6
  gender: '男团' | '女团'
  debut: number
  members: IdolMember[]
  membersNote?: string
}

const members = (...rows: string[]): IdolMember[] => rows.map((row) => {
  const [zh, ko, note] = row.split('|')
  return { zh, ko, ...(note ? { note } : {}) }
})

export const idolGenerations = [
  { id: 1, period: '1996—2002', note: '开创 K-pop 偶像团体时代，奠定粉丝与应援文化' },
  { id: 2, period: '2003—2013', note: '音乐风格更加多元，韩流向亚洲及海外市场扩展；与三代存在常见划分交叉' },
  { id: 3, period: '2010—2013', note: '音乐理念与舞台表现升级，全球粉丝社群扩大' },
  { id: 4, period: '2014—2017', note: '市场定位更加细分，团体风格与概念更加多样' },
  { id: 5, period: '2018—2021', note: '新生力量涌现，加速拓展全球市场' },
  { id: 6, period: '2022—2025', note: '数字平台与欧美市场的影响持续扩大' },
] as const

// 本目录采用用户指定的六代年份框架。活跃团体优先列现成员，并保留主要前成员；
// 已解散团体列主要活动阵容。艺名、身份变化与单次活动缺席分开记录。
export const idolGroups: IdolGroup[] = [
  // 一代 · 1996—2002
  { id: 'hot', name: 'H.O.T.', ko: '에이치오티', zh: 'H.O.T.', generation: 1, gender: '男团', debut: 1996, membersNote: '2001 年解散，2018 年起举行重聚活动；五人代表阵容。', members: members('文熙俊|문희준', '张佑赫|장우혁', '安胜浩（Tony An）|안승호', '安七炫（Kangta）|안칠현', '李在元|이재원') },
  { id: 'god', name: 'g.o.d', ko: '지오디', zh: 'g.o.d', generation: 1, gender: '男团', debut: 1999, members: members('朴俊炯|박준형', '尹启相|윤계상', 'Danny Ahn|데니안', '孙昊永|손호영', '金泰宇|김태우') },
  { id: 'sechskies', name: 'SECHSKIES', ko: '젝스키스', zh: '水晶男孩', generation: 1, gender: '男团', debut: 1997, membersNote: '现以殷志源、李宰镇、金在德、张水院四人活动；主要前成员另列。', members: members('殷志源|은지원', '李宰镇|이재진', '金在德|김재덕', '张水院|장수원', '高志溶|고지용|前成员', '姜成勋|강성훈|前成员') },
  { id: 'shinhwa', name: 'SHINHWA', ko: '신화', zh: '神话', generation: 1, gender: '男团', debut: 1998, members: members('文晸赫（Eric）|문정혁', '李玟雨|이민우', '金烔完|김동완', '郑弼教（申彗星）|신혜성', '朴忠栽（Jun Jin）|박충재', '李先镐（Andy）|이선호') },
  { id: 'ses', name: 'S.E.S.', ko: '에스이에스', zh: 'S.E.S.', generation: 1, gender: '女团', debut: 1997, membersNote: '2002 年解散；三人主要活动阵容。', members: members('崔盛希（Bada）|최성희', '柳真（Eugene）|김유진', '刘秀英（Shoo）|유수영') },
  { id: 'finkl', name: 'Fin.K.L', ko: '핑클', zh: 'Fin.K.L', generation: 1, gender: '女团', debut: 1998, membersNote: '长期未以团体发行新作，曾举行重聚活动；四人代表阵容。', members: members('李孝利|이효리', '玉珠铉|옥주현', '李真|이진', '成宥利|성유리') },
  { id: 'babyvox', name: 'Baby V.O.X', ko: '베이비 복스', zh: 'Baby V.O.X', generation: 1, gender: '女团', debut: 1997, membersNote: '2006 年解散，2024 年以五人代表阵容重聚；此处收录最广为人知的五人阵容。', members: members('金 EZ|김이지', '李姬珍|이희진', '沈恩珍|심은진', '简美妍|간미연', '尹恩惠|윤은혜') },

  // 二代 · 2003—2013（部分团体与三代存在常见划分交叉）
  { id: 'zea', name: 'ZE:A', ko: '제국의 아이들', zh: '帝国之子', generation: 2, gender: '男团', debut: 2010, membersNote: '2010 年出道；九人主要活动阵容，按常见粉丝二代口径收录。', members: members('文俊英（Lee Hoo）|문준영', '金智烨（Kevin）|김지엽', '黄光熙|황광희', '任时完|임시완', '金泰宪|김태헌', '郑熹哲|정희철', '河旼佑|하민우', '朴炯植|박형식', '金桐俊|김동준') },
  { id: 'bestie', name: 'BESTie', ko: '베스티', zh: 'BESTie', generation: 2, gender: '女团', debut: 2013, membersNote: '2013 年出道，2026 年四人重聚；四人代表阵容，按常见粉丝二代口径收录。', members: members('姜蕙妍（Hyeyeon）|강혜연', '郑有智（U.Ji，又译郑宥智）|정유지', '宋多惠（Dahye，又译宋多寭）|송다혜', '罗海岭（Haeryung，活动译名罗海灵）|나해령') },
  { id: 'tvxq', name: 'TVXQ!', ko: '동방신기', zh: '东方神起', generation: 2, gender: '男团', debut: 2003, membersNote: '现以郑允浩、沈昌珉两人活动；原五名成员均保留，便于对照旧作品。', members: members('郑允浩|정윤호', '沈昌珉|심창민', '金在中|김재중|前成员', '朴有天|박유천|前成员', '金俊秀|김준수|前成员') },
  { id: 'superjunior', name: 'SUPER JUNIOR', ko: '슈퍼주니어', zh: 'Super Junior', generation: 2, gender: '男团', debut: 2005, membersNote: '当前十名成员，其中晟敏暂停团体活动；Henry、周觅属于分队 Super Junior-M，不混入本团名录。', members: members('朴正洙（利特）|박정수', '金希澈|김희철', '金钟云（艺声）|김종운', '申东熙（神童）|신동희', '李赫宰（银赫）|이혁재', '崔始源|최시원', '李东海|이동해', '金厉旭|김려욱', '曺圭贤|조규현', '李晟敏|이성민|暂停团体活动', '韩庚|한경|前成员', '金起范|김기범|前成员', '金永云（强仁）|김영운|前成员') },
  { id: 'bigbang', name: 'BIGBANG', ko: '빅뱅', zh: 'BIGBANG', generation: 2, gender: '男团', debut: 2006, membersNote: '现以 G-Dragon、太阳、大声三人活动；前成员另列。', members: members('权志龙（G-Dragon）|권지용', '董永培（太阳）|동영배', '姜大声（Daesung）|강대성', '崔胜铉（T.O.P）|최승현|前成员', '李昇炫（Seungri）|이승현|前成员') },
  { id: '2pm', name: '2PM', ko: '투피엠', zh: '2PM', generation: 2, gender: '男团', debut: 2008, membersNote: '现六名成员；部分成员虽离开原公司，仍保留团体成员身份。', members: members('金旼俊（Jun. K）|김민준', '尼坤（Nichkhun）|닉쿤', '玉泽演|옥택연', '张祐荣|장우영', '李俊昊|이준호', '黄灿盛|황찬성', '朴宰范（Jay Park）|박재범|前成员') },
  { id: '2am', name: '2AM', ko: '투에이엠', zh: '2AM', generation: 2, gender: '男团', debut: 2008, members: members('赵权|조권', '林瑟雍|임슬옹', '郑镇云|정진운', '李昶旻|이창민') },
  { id: 'shinee', name: 'SHINee', ko: '샤이니', zh: 'SHINee', generation: 2, gender: '男团', debut: 2008, membersNote: '现以温流、Key、珉豪、泰民四人活动；钟铉作为已故成员保留在名录中。', members: members('李珍基（温流）|이진기', '金起范（Key）|김기범', '崔珉豪|최민호', '李泰民|이태민', '金钟铉|김종현|已故成员') },
  { id: 'highlight', name: 'HIGHLIGHT', ko: '하이라이트', zh: 'BEAST / HIGHLIGHT', generation: 2, gender: '男团', debut: 2009, membersNote: '2009 年以 BEAST（비스트）出道，2017 年改名 HIGHLIGHT；现四名成员。', members: members('尹斗俊|윤두준', '梁耀燮|양요섭', '李起光|이기광', '孙东云|손동운', '张贤胜|장현승|前成员', '龙俊亨|용준형|前成员') },
  { id: 'snsd', name: "GIRLS' GENERATION", ko: '소녀시대', zh: '少女时代', generation: 2, gender: '女团', debut: 2007, membersNote: '现八名成员；部分成员虽离开原公司，仍保留团体成员身份。', members: members('金泰妍|김태연', '李顺圭（Sunny）|이순규', '黄美英（Tiffany）|티파니 영', '金孝渊|김효연', '权俞利|권유리', '崔秀英|최수영', '林允儿|임윤아', '徐珠贤|서주현', '郑秀妍（Jessica）|제시카|前成员') },
  { id: 'wondergirls', name: 'Wonder Girls', ko: '원더걸스', zh: 'Wonder Girls', generation: 2, gender: '女团', debut: 2007, membersNote: '2017 年解散；列出七名主要活动成员，并非同一时期的同台阵容。', members: members('闵先艺|민선예', '朴誉恩|박예은', '李宣美|이선미', '安昭熙|안소희', '金宥斌|김유빈', '禹惠林|우혜림', '金泫雅|김현아|早期前成员') },
  { id: 'kara', name: 'KARA', ko: '카라', zh: 'KARA', generation: 2, gender: '女团', debut: 2007, membersNote: '现以朴奎利、韩胜妍、Nicole、姜知英、许龄智五人活动。', members: members('朴奎利|박규리', '韩胜妍|한승연', '郑妮可（Nicole）|니콜', '姜知英|강지영', '许龄智|허영지', '具荷拉|구하라|已故前成员', '金成熙|김성희|前成员') },
  { id: 'fx', name: 'f(x)', ko: '에프엑스', zh: 'f(x)', generation: 2, gender: '女团', debut: 2009, membersNote: '列出五人主要活动阵容；Sulli 于 2015 年退出，其他成员此后陆续离开原公司。', members: members('宋茜（Victoria）|빅토리아', '刘逸云（Amber）|엠버', '朴善怜（Luna）|박선영', '郑秀晶（Krystal）|정수정', '崔真理（Sulli）|최진리|已故前成员') },
  { id: '2ne1', name: '2NE1', ko: '투애니원', zh: '2NE1', generation: 2, gender: '女团', debut: 2009, membersNote: '2016 年解散，2024 年以四人阵容重聚。', members: members('李彩麟（CL）|이채린', '朴春|박봄', '朴山多拉（Dara）|박산다라', '孔敏智（Minzy）|공민지') },
  { id: 'tara', name: 'T-ara', ko: '티아라', zh: 'T-ara', generation: 2, gender: '女团', debut: 2009, membersNote: '现以居丽、恩静、孝敏、智妍四人活动；主要前成员另列。', members: members('李居丽（Qri）|큐리', '咸恩静|함은정', '朴孝敏|박효민', '朴智妍|박지연', '全宝蓝|전보람|前成员', '朴素妍|박소연|前成员', '柳和荣|류화영|前成员', '李雅琳|이아름|前成员') },
  { id: '4minute', name: '4Minute', ko: '포미닛', zh: '4Minute', generation: 2, gender: '女团', debut: 2009, membersNote: '2016 年解散；五人主要活动阵容。', members: members('南智贤|남지현', '许嘉允|허가윤', '田祉润|전지윤', '金泫雅|김현아', '权昭贤|권소현') },

  // 三代 · 2010—2013
  { id: 'exo', name: 'EXO', ko: '엑소', zh: 'EXO', generation: 3, gender: '男团', debut: 2012, membersNote: '现成员保留九人，包括 Lay；成员身份与单次专辑或宣传活动参与分开记录。', members: members('金珉锡（Xiumin）|김민석', '金俊勉（Suho）|김준면', '张艺兴（Lay）|레이', '边伯贤|변백현', '金钟大（Chen）|김종대', '朴灿烈|박찬열', '都暻秀（D.O.）|도경수', '金钟仁（Kai）|김종인', '吴世勋|오세훈', '吴亦凡（Kris）|크리스|前成员', '鹿晗（Luhan）|루한|前成员', '黄子韬（Tao）|타오|前成员') },
  { id: 'bts', name: 'BTS', ko: '방탄소년단', zh: '防弹少年团', generation: 3, gender: '男团', debut: 2013, membersNote: 'BTS 与“防弹少年团”是同一团体的英文名和中文名，不重复收录。', members: members('金南俊（RM）|김남준', '金硕珍（Jin）|김석진', '闵玧其（SUGA）|민윤기', '郑号锡（j-hope）|정호석', '朴智旻（Jimin）|박지민', '金泰亨（V）|김태형', '田柾国（Jung Kook）|전정국') },
  { id: 'nuest', name: "NU'EST", ko: '뉴이스트', zh: "NU'EST", generation: 3, gender: '男团', debut: 2012, membersNote: '2022 年解散；五人主要活动阵容。', members: members('金钟炫（JR）|김종현', '郭英敏（Aron）|곽아론', '姜东昊（Baekho）|강동호', '黄旼炫|황민현', '崔珉起（Ren）|최민기') },
  { id: 'btob', name: 'BTOB', ko: '비투비', zh: 'BTOB', generation: 3, gender: '男团', debut: 2012, membersNote: '现六名成员；郑镒勋于 2020 年退团。', members: members('徐恩光|서은광', '李旼赫|이민혁', '李昌燮|이창섭', '任炫植|임현식', 'Peniel|프니엘', '陆星材|육성재', '郑镒勋|정일훈|前成员') },
  { id: 'missa', name: 'miss A', ko: '미쓰에이', zh: 'miss A', generation: 3, gender: '女团', debut: 2010, membersNote: '2017 年解散；四名主要活动成员。', members: members('王霏霏（Fei）|페이', '孟佳（Jia）|지아', '李玟暎（Min）|이민영', '裴秀智（Suzy）|배수지') },
  { id: 'aoa', name: 'AOA', ko: '에이오에이', zh: 'AOA', generation: 3, gender: '女团', debut: 2012, membersNote: '自 2020 年停止团体活动；以下为历史八人阵容，并非现活动八人组合。', members: members('申智珉（Jimin）|신지민', '朴草娥（Choa）|박초아', '徐酉奈（Yuna）|서유나', '徐有庆（Youkyung）|서유경', '申惠晶|신혜정', '权珉娥|권민아', '金雪炫|김설현', '金澯美（现名林到婲）|임도화|活动期曾用 Chanmi／찬미') },
  { id: 'apink', name: 'Apink', ko: '에이핑크', zh: 'Apink', generation: 3, gender: '女团', debut: 2011, membersNote: '现五名成员；洪瑜暻、孙娜恩为前成员。', members: members('朴初珑|박초롱', '尹普美|윤보미', '郑恩地|정은지', '金南珠|김남주', '吴夏荣|오하영', '洪瑜暻|홍유경|前成员', '孙娜恩|손나은|前成员') },
  { id: 'girlsday', name: "Girl's Day", ko: '걸스데이', zh: "Girl's Day", generation: 3, gender: '女团', debut: 2010, membersNote: '2017 年后未以团体回归；此处列最广为人知的四人代表阵容。', members: members('朴素珍|박소진', '金亚莹（Yura）|김아영', '方敏雅|방민아', '李惠利|이혜리') },
  { id: 'exid', name: 'EXID', ko: '이엑스아이디', zh: 'EXID', generation: 3, gender: '女团', debut: 2012, membersNote: '五名成员虽分属不同公司，仍曾以完整阵容举行重聚活动。', members: members('许率智|허솔지', '安孝珍（LE）|안효진', '安喜延（Hani）|안희연', '徐慧潾|서혜린', '朴正花|박정화') },
  { id: 'sistar', name: 'SISTAR', ko: '씨스타', zh: 'SISTAR', generation: 3, gender: '女团', debut: 2010, membersNote: '2017 年解散；四人主要活动阵容。', members: members('尹宝拉|윤보라', '金孝静（孝琳）|김효정', '姜智贤（昭宥）|강지현', '金多顺|김다솜') },

  // 四代 · 2014—2017
  { id: 'got7', name: 'GOT7', ko: '갓세븐', zh: 'GOT7', generation: 4, gender: '男团', debut: 2014, membersNote: '七名成员虽分属不同公司，仍以 GOT7 名义重聚活动。', members: members('林在范（Jay B）|임재범', '段宜恩（Mark）|마크', '王嘉尔（Jackson）|잭슨', '朴珍荣|박진영', '崔荣宰|최영재', 'BamBam|뱀뱀', '金有谦|김유겸') },
  { id: 'winner', name: 'WINNER', ko: '위너', zh: 'WINNER', generation: 4, gender: '男团', debut: 2014, membersNote: '现四名成员；南太铉为前成员。', members: members('金秦禹|김진우', '李昇勋|이승훈', '宋旻浩|송민호', '姜昇润|강승윤', '南太铉|남태현|前成员') },
  { id: 'ikon', name: 'iKON', ko: '아이콘', zh: 'iKON', generation: 4, gender: '男团', debut: 2015, membersNote: '现六名成员；B.I 为前成员。', members: members('金振焕|김진환', '宋尹亨|송윤형', '金知元（Bobby）|김지원', '金东爀|김동혁', '具晙会|구준회', '郑粲右|정찬우', '金韩彬（B.I）|김한빈|前成员') },
  { id: 'seventeen', name: 'SEVENTEEN', ko: '세븐틴', zh: 'SEVENTEEN', generation: 4, gender: '男团', debut: 2015, members: members('崔胜哲（S.Coups）|최승철', '尹净汉|윤정한', '洪知秀（Joshua）|조슈아', '文俊辉（Jun）|준', '权顺荣（Hoshi）|권순영', '全圆佑|전원우', '李知勋（Woozi）|이지훈', '徐明浩（The8）|디에잇', '金珉奎|김민규', '李硕珉（DK）|이석민', '夫胜宽|부승관', '崔瀚率（Vernon）|버논', '李灿（Dino）|이찬') },
  { id: 'monstax', name: 'MONSTA X', ko: '몬스타엑스', zh: 'MONSTA X', generation: 4, gender: '男团', debut: 2015, membersNote: '现六名成员；Wonho 为前成员。', members: members('孙贤祐（Shownu）|손현우', '李玟赫|이민혁', '刘基贤|유기현', '蔡亨源|채형원', '李周宪|이주헌', '任昌均（I.M）|임창균', '申元虎（Wonho）|원호|前成员') },
  { id: 'wannaone', name: 'Wanna One', ko: '워너원', zh: 'Wanna One', generation: 4, gender: '男团', debut: 2017, membersNote: '2019 年结束限定团体活动；十一名主要活动成员。', members: members('姜丹尼尔|강다니엘', '朴志训|박지훈', '李大辉|이대휘', '金在奂|김재환', '邕圣祐|옹성우', '朴佑镇|박우진', '赖冠霖|라이관린', '尹智圣|윤지성', '黄旼炫|황민현', '裴珍映|배진영', '河成云|하성운') },
  { id: 'twice', name: 'TWICE', ko: '트와이스', zh: 'TWICE', generation: 4, gender: '女团', debut: 2015, members: members('林娜琏|임나연', '俞定延|유정연', '平井桃（Momo）|모모', '凑崎纱夏（Sana）|사나', '朴志效|박지효', '名井南（Mina）|미나', '金多贤|김다현', '孙彩瑛|손채영', '周子瑜|쯔위') },
  { id: 'blackpink', name: 'BLACKPINK', ko: '블랙핑크', zh: 'BLACKPINK', generation: 4, gender: '女团', debut: 2016, members: members('金智秀（Jisoo）|김지수', '金珍妮（Jennie）|김제니', '朴彩英（Rosé）|로제', 'Lalisa（Lisa）|리사') },
  { id: 'redvelvet', name: 'Red Velvet', ko: '레드벨벳', zh: 'Red Velvet', generation: 4, gender: '女团', debut: 2014, membersNote: 'Yeri 于 2015 年加入；此处列五人代表阵容。', members: members('裴珠泫（Irene）|배주현', '姜涩琪|강슬기', '孙承完（Wendy）|손승완', '朴秀荣（Joy）|박수영', '金艺琳（Yeri）|김예림') },
  { id: 'mamamoo', name: 'MAMAMOO', ko: '마마무', zh: 'MAMAMOO', generation: 4, gender: '女团', debut: 2014, members: members('金容仙（Solar）|김용선', '文星伊（Moonbyul）|문별이', '丁辉人（Wheein）|정휘인', '安惠真（Hwasa）|안혜진') },
  { id: 'gfriend', name: 'GFRIEND', ko: '여자친구', zh: 'GFRIEND', generation: 4, gender: '女团', debut: 2015, membersNote: '2021 年终止原公司专属合约，2025 年以六人阵容重聚。', members: members('金韶情（Sowon）|김소정', '郑艺琳|정예린', '丁恩妃（Eunha）|정은비', '崔俞娜（Yuju）|최유나', '黄恩妃（SinB）|황은비', '金艺源（Umji）|김예원') },
  { id: 'ioi', name: 'I.O.I', ko: '아이오아이', zh: 'I.O.I', generation: 4, gender: '女团', debut: 2016, membersNote: '原十一人出道，2017 年解散，2026 年以九人重聚。未参加本次重聚的两人仍保留在原团历史名录中。', members: members('全昭弥|전소미', '金世正|김세정', '磪有情|최유정', '金请夏|김청하', '金素慧|김소혜', '周洁琼|주결경|未参加 2026 年重聚', '郑采妍|정채연', '金度延|김도연', '康美娜|강미나|未参加 2026 年重聚', '林娜荣|임나영', '俞延静|유연정') },
  { id: 'wjsn', name: 'WJSN', ko: '우주소녀', zh: '宇宙少女', generation: 4, gender: '女团', debut: 2016, membersNote: '现十名成员；Luda、多愿虽离开原公司但仍为成员，三名中国成员列为前成员。', members: members('金炫廷（雪娥）|설아', '金知妍（苞娜）|보나', '秋昭贞（EXY）|엑시', '朴秀斌|수빈', '李露朵（Luda）|루다|仍为成员（已离开原公司）', '孙周延（恩熙）|은서', '李夏天|여름', '任多荣|다영', '俞延静|유연정', '南多愿|다원|仍为成员（已离开原公司）', '吴宣仪|선의|前成员', '程潇|성소|前成员', '孟美岐|미기|前成员') },
  { id: 'lovelyz', name: 'Lovelyz', ko: '러블리즈', zh: 'Lovelyz', generation: 4, gender: '女团', debut: 2014, membersNote: '2021 年成员陆续离开原公司，未正式宣布解散；2024 年举行十周年演唱会。', members: members('李洙姃（Baby Soul）|이수정', '刘智爱|유지애', '徐智秀|서지수', '李美珠|이미주', '金志妍（Kei）|김지연', '朴明恩（Jin）|박명은', '柳洙正|류수정', '郑叡仁|정예인') },
  { id: 'ohmygirl', name: 'OH MY GIRL', ko: '오마이걸', zh: 'OH MY GIRL', generation: 4, gender: '女团', debut: 2015, membersNote: '现六名成员；JinE 于 2017 年退出，Jiho 于 2022 年退出。', members: members('崔效定|최효정', '金美贤（Mimi）|김미현', '柳諟我（YooA）|유시아', '玄胜熙|현승희', '裴洧彬（Yubin）|배유빈', '崔乂园（Arin）|최예원', '申惠真（JinE）|신혜진|前成员', '金祉呼（Jiho）|김지호|前成员') },

  // 五代 · 2018—2021
  { id: 'straykids', name: 'Stray Kids', ko: '스트레이 키즈', zh: 'Stray Kids', generation: 5, gender: '男团', debut: 2018, membersNote: '现八名成员；金宇珍为前成员。', members: members('方灿|방찬', '李旻浩（Lee Know）|이민호', '徐彰彬|서창빈', '黄铉辰|황현진', '韩知城（HAN）|한지성', '李龙馥（Felix）|이용복', '金昇玟|김승민', '梁精寅（I.N）|양정인', '金宇珍|김우진|前成员') },
  { id: 'ateez', name: 'ATEEZ', ko: '에이티즈', zh: 'ATEEZ', generation: 5, gender: '男团', debut: 2018, members: members('金弘中|김홍중', '朴星化|박성화', '丁润浩|정윤호', '姜吕尚|강여상', '崔伞|최산', '宋旼琦|송민기', '郑友荣|정우영', '崔钟浩|최종호') },
  { id: 'txt', name: 'TOMORROW X TOGETHER', ko: '투모로우바이투게더', zh: 'TXT', generation: 5, gender: '男团', debut: 2019, membersNote: 'TXT 是 TOMORROW X TOGETHER 的正式简称；“BTS 师弟团”不是团体名称。', members: members('崔秀彬|최수빈', '崔然竣|최연준', '崔杋圭|최범규', '姜太显|강태현', '休宁凯|휴닝카이') },
  { id: 'enhypen', name: 'ENHYPEN', ko: '엔하이픈', zh: 'ENHYPEN', generation: 5, gender: '男团', debut: 2020, membersNote: '2026 年 3 月起以六人活动；Heeseung 退团后以 EVAN 为艺名展开个人活动。', members: members('梁祯元|양정원', '朴综星（Jay）|박종성', '沈载伦（Jake）|제이크', '朴成训|박성훈', '金善禹|김선우', '西村力（Ni-Ki）|니키', '李羲承（Heeseung）|이희승|前成员（现艺名 EVAN）') },
  { id: 'treasure', name: 'TREASURE', ko: '트레저', zh: 'TREASURE', generation: 5, gender: '男团', debut: 2020, membersNote: '现十名成员；Mashiho、方艺潭为前成员。', members: members('崔玹硕|최현석', '朴志焄|박지훈', '金本芳典（Yoshi）|요시', '金俊奎|김준규', '尹材赫|윤재혁', '滨田朝光（Asahi）|아사히', '金道荣|김도영', '渡边温斗（Haruto）|하루토', '朴炡禹|박정우', '苏庭焕|소정환', '高田真史帆（Mashiho）|마시호|前成员', '方艺潭|방예담|前成员') },
  { id: 'idle', name: 'i-dle', ko: '아이들', zh: '(G)I-DLE / i-dle', generation: 5, gender: '女团', debut: 2018, membersNote: '2025 年将官方团名从 (G)I-DLE（여자아이들）改为 i-dle（아이들）；现五名成员。', members: members('曺薇娟（Miyeon）|조미연', '米妮（Minnie）|민니', '田小娟（Soyeon）|전소연', '宋雨琦|우기', '叶舒华|슈화', '徐穗珍|서수진|前成员') },
  { id: 'itzy', name: 'ITZY', ko: '있지', zh: 'ITZY', generation: 5, gender: '女团', debut: 2019, members: members('黄礼志|황예지', '崔智秀（Lia）|최지수', '申留真|신류진', '李彩领|이채령', '申有娜|신유나') },
  { id: 'aespa', name: 'aespa', ko: '에스파', zh: 'aespa', generation: 5, gender: '女团', debut: 2020, members: members('刘知珉（Karina）|유지민', '内永枝利（Giselle）|지젤', '金旼炡（Winter）|김민정', '宁艺卓（Ningning）|닝닝') },
  { id: 'ive', name: 'IVE', ko: '아이브', zh: 'IVE', generation: 5, gender: '女团', debut: 2021, members: members('安宥真|안유진', '金秋天|김가을', '直井怜（Rei）|레이', '张元英|장원영', '金志垣（Liz）|김지원', '李贤瑞（Leeseo）|이현서') },

  // 六代 · 2022—2025
  { id: 'zb1', name: 'ZEROBASEONE', ko: '제로베이스원', zh: 'ZB1', generation: 6, gender: '男团', debut: 2023, membersNote: '2026 年 3 月由九人重组为五人；章昊、Ricky、金奎彬、韩维辰离团后加入 AND2BLE。', members: members('金地雄|김지웅', '成韩彬|성한빈', '石马修|석매튜', '金太来|김태래', '朴乾煜|박건욱', '章昊|장하오|前成员（现属 AND2BLE）', '沈泉锐（Ricky）|리키|前成员（现属 AND2BLE）', '金奎彬|김규빈|前成员（现属 AND2BLE）', '韩维辰|한유진|前成员（现属 AND2BLE）') },
  { id: 'riize', name: 'RIIZE', ko: '라이즈', zh: 'RIIZE', generation: 6, gender: '男团', debut: 2023, membersNote: '现六名成员；洪承汉于 2024 年退团，后以 XngHan 为艺名活动。', members: members('将太郎（Shotaro）|쇼타로', '宋银硕|송은석', '郑成灿|정성찬', '朴元彬|박원빈', '李炤熙（Sohee）|이소희', '李灿荣（Anton）|이찬영', '洪承汉（Seunghan）|홍승한|前成员（现以 XngHan 活动）') },
  { id: 'boynextdoor', name: 'BOYNEXTDOOR', ko: '보이넥스트도어', zh: 'BOYNEXTDOOR', generation: 6, gender: '男团', debut: 2023, members: members('朴成淏（Sungho）|박성호', '李常赫（Riwoo）|이상혁', '明宰铉|명재현', '汉东旼（Taesan）|한동민', '金桐儇（Leehan）|김동현', '金云鹤|김운학') },
  { id: 'tws', name: 'TWS', ko: '투어스', zh: 'TWS', generation: 6, gender: '男团', debut: 2024, members: members('申惟（Shinyu）|신유', '金道勋|김도훈', '崔英宰|최영재', '韩振|한진', '韩志薰|한지훈', '李炅潣|이경민') },
  { id: 'cortis', name: 'CORTIS', ko: '코르티스', zh: 'CORTIS', generation: 6, gender: '男团', debut: 2025, members: members('Martin|마틴', '赵雨凡（James）|제임스', '金主训（Juhoon）|김주훈', '严成玹（Seonghyeon）|엄성현', '安乾镐（Keonho）|안건호') },
  { id: 'idid', name: 'IDID', ko: '아이딧', zh: 'IDID', generation: 6, gender: '男团', debut: 2025, membersNote: '正式出道为七人；朴俊焕（박준환）在正式出道前离开，不混入现成员表。', members: members('张容熏|장용훈', '金民财|김민재', '朴元彬|박원빈', '秋喩纂|추유찬', '朴省炫|박성현', '白峻赫|백준혁', '郑势潣|정세민') },
  { id: 'lesserafim', name: 'LE SSERAFIM', ko: '르세라핌', zh: 'LE SSERAFIM', generation: 6, gender: '女团', debut: 2022, membersNote: '现五名成员；金佳览为前成员。', members: members('宫胁咲良（Sakura）|사쿠라', '金采源|김채원', '许允真|허윤진', '中村一叶（Kazuha）|카즈하', '洪恩採|홍은채', '金佳览|김가람|前成员') },
  { id: 'newjeans', name: 'NewJeans', ko: '뉴진스', zh: 'NewJeans', generation: 6, gender: '女团', debut: 2022, membersNote: '2026 年 12 月公布的 2027 年回归阵容为 Haerin、Hyein 两人；Minji、Hanni 分别转向演员和个人音乐活动，ADOR 保留未来共同活动的可能，因此不将二人标为退团。', members: members('姜谐潾（Haerin）|강해린', '李惠仁（Hyein）|이혜인', '金玟池（Minji）|김민지|转向演员活动（未标为退团）', '范玉欣（Hanni）|하니|转向个人音乐活动（未标为退团）', '牟智慧（Danielle）|다니엘르|前成员（2025 年离开）') },
  { id: 'nmixx', name: 'NMIXX', ko: '엔믹스', zh: 'NMIXX', generation: 6, gender: '女团', debut: 2022, membersNote: '现六名成员；Jinni 为前成员。', members: members('朴珍（Lily）|릴리', '吴海嫄|오해원', '薛仑娥（Sullyoon）|설윤아', '裴真率（Bae）|배진솔', '金智佑（Jiwoo）|김지우', '张圭珍（Kyujin）|장규진', '崔允珍（Jinni）|최윤진|前成员') },
  { id: 'babymonster', name: 'BABYMONSTER', ko: '베이비몬스터', zh: 'BABYMONSTER', generation: 6, gender: '女团', debut: 2024, membersNote: '2023 年发布先行单曲，2024 年以七人正式出道。Rami 因健康原因暂停活动，但仍是成员；暂停活动不等于退团。', members: members('河井瑠花（Ruka）|루카', '帕丽塔（Pharita）|파리타', '榎并杏纱（Asa）|아사', '郑雅譞（Ahyeon）|정아현', '申厦蓝（Rami）|신하람|健康原因暂停活动', '李茶仁（Rora）|이다인', '奇奎塔（Chiquita）|치키타') },
  { id: 'illit', name: 'ILLIT', ko: '아일릿', zh: 'ILLIT', generation: 6, gender: '女团', debut: 2024, membersNote: '现五名成员；Youngseo 在正式出道前离开，为便于对照选秀资料单独标注。', members: members('卢玧我（Yunah）|노윤아', '朴慜柱（Minju）|박민주', '境萌花（Moka）|모카', '李沅禧（Wonhee）|이원희', '外园彩羽（Iroha）|이로하', '李荣书（Youngseo）|이영서|出道前离开（非正式出道阵容）') },
  { id: 'h2h', name: 'Hearts2Hearts', ko: '하츠투하츠', zh: 'Hearts2Hearts', generation: 6, gender: '女团', debut: 2025, membersNote: '中文列采用常见译名或艺名，韩文列采用官方韩文艺名。', members: members('卡门（Carmen）|카르멘', '崔知优（Jiwoo）|지우', '柳夏蓝（Yuha）|유하', '金多泫（Stella）|스텔라', '金周恩（Juun）|주은', '卢有娜（A-na）|에이나', '郑理晏（Ian）|이안', '金娜娟（Ye-on）|예온') },
  { id: 'kiiikiii', name: 'KiiiKiii', ko: '키키', zh: 'KiiiKiii', generation: 6, gender: '女团', debut: 2025, members: members('徐知裕（Jiyu）|지유', '李修旻（Leesol）|이솔', '李守彬（Sui）|수이', '郭河音（Haum）|하음', '朴祉禹（Kya）|키야') },
]
