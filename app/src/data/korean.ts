export interface Jamo {
  char: string
  name: string
  roman: string
  group: '基本辅音' | '基本元音' | '紧音' | '复合元音'
  example: string
  meaning: string
  tip: string
}

export const jamoData: Jamo[] = [
  { char: 'ㄱ', name: '기역', roman: 'g / k', group: '基本辅音', example: '가방', meaning: '包', tip: '词首偏轻的 k，词中常更接近 g。' },
  { char: 'ㄴ', name: '니은', roman: 'n', group: '基本辅音', example: '나라', meaning: '国家', tip: '舌尖抵住上齿龈，和中文“呢”的声母接近。' },
  { char: 'ㄷ', name: '디귿', roman: 'd / t', group: '基本辅音', example: '다리', meaning: '腿；桥', tip: '词首偏轻的 t，词中常更接近 d。' },
  { char: 'ㄹ', name: '리을', roman: 'r / l', group: '基本辅音', example: '라디오', meaning: '收音机', tip: '词首常像闪音 r，收音位置更接近 l。' },
  { char: 'ㅁ', name: '미음', roman: 'm', group: '基本辅音', example: '머리', meaning: '头', tip: '双唇闭合发声，和中文“妈”的声母接近。' },
  { char: 'ㅂ', name: '비읍', roman: 'b / p', group: '基本辅音', example: '바다', meaning: '海', tip: '词首偏轻的 p，词中常更接近 b。' },
  { char: 'ㅅ', name: '시옷', roman: 's', group: '基本辅音', example: '사과', meaning: '苹果', tip: '轻擦音；遇到 ㅣ 等元音时常更接近 x／sh 的听感。' },
  { char: 'ㅇ', name: '이응', roman: '∅ / ng', group: '基本辅音', example: '아이', meaning: '孩子', tip: '音节开头不发音；作收音时读作 ng。' },
  { char: 'ㅈ', name: '지읒', roman: 'j', group: '基本辅音', example: '자전거', meaning: '自行车', tip: '不要完全读成中文 z，注意舌面前部接触。' },
  { char: 'ㅊ', name: '치읓', roman: 'ch', group: '基本辅音', example: '차', meaning: '车；茶', tip: '比 ㅈ 送气更强，像加强版 ch。' },
  { char: 'ㅋ', name: '키읔', roman: 'k', group: '基本辅音', example: '코', meaning: '鼻子', tip: '明显送气，可与 ㄱ 对比练习。' },
  { char: 'ㅌ', name: '티읕', roman: 't', group: '基本辅音', example: '토마토', meaning: '番茄', tip: '明显送气，可与 ㄷ 对比练习。' },
  { char: 'ㅍ', name: '피읖', roman: 'p', group: '基本辅音', example: '피아노', meaning: '钢琴', tip: '明显送气，可与 ㅂ 对比练习。' },
  { char: 'ㅎ', name: '히읗', roman: 'h', group: '基本辅音', example: '하늘', meaning: '天空', tip: '轻送气；在部分词语连读中会弱化。' },
  { char: 'ㅏ', name: '아', roman: 'a', group: '基本元音', example: '아이', meaning: '孩子', tip: '开口自然，接近“啊”，不要拖成双元音。' },
  { char: 'ㅑ', name: '야', roman: 'ya', group: '基本元音', example: '야구', meaning: '棒球', tip: '先快速带 i 的滑音，再接 ㅏ。' },
  { char: 'ㅓ', name: '어', roman: 'eo', group: '基本元音', example: '어머니', meaning: '母亲', tip: '不等于中文“哦”，嘴形放松、舌位稍后。' },
  { char: 'ㅕ', name: '여', roman: 'yeo', group: '基本元音', example: '여기', meaning: '这里', tip: '先带短暂 i 滑音，再接 ㅓ。' },
  { char: 'ㅗ', name: '오', roman: 'o', group: '基本元音', example: '오리', meaning: '鸭子', tip: '双唇收圆，发音短而集中。' },
  { char: 'ㅛ', name: '요', roman: 'yo', group: '基本元音', example: '요리', meaning: '料理', tip: '先带短暂 i 滑音，再接 ㅗ。' },
  { char: 'ㅜ', name: '우', roman: 'u', group: '基本元音', example: '우유', meaning: '牛奶', tip: '双唇前突收圆，接近“乌”。' },
  { char: 'ㅠ', name: '유', roman: 'yu', group: '基本元音', example: '유리', meaning: '玻璃', tip: '先带短暂 i 滑音，再接 ㅜ。' },
  { char: 'ㅡ', name: '으', roman: 'eu', group: '基本元音', example: '음악', meaning: '音乐', tip: '双唇向两侧展开，不要读成“乌”。' },
  { char: 'ㅣ', name: '이', roman: 'i', group: '基本元音', example: '이', meaning: '牙齿', tip: '接近“衣”，嘴角自然展开。' },
  { char: 'ㄲ', name: '쌍기역', roman: 'kk', group: '紧音', example: '꼬리', meaning: '尾巴', tip: '喉部紧张、短促，不以明显送气为主。' },
  { char: 'ㄸ', name: '쌍디귿', roman: 'tt', group: '紧音', example: '따뜻하다', meaning: '温暖', tip: '保持紧张短促，与 ㄷ、ㅌ 对比。' },
  { char: 'ㅃ', name: '쌍비읍', roman: 'pp', group: '紧音', example: '뽀뽀', meaning: '亲亲', tip: '双唇紧张后迅速放开，不要刻意送气。' },
  { char: 'ㅆ', name: '쌍시옷', roman: 'ss', group: '紧音', example: '쓰다', meaning: '写；使用', tip: '比 ㅅ 更紧、更集中。' },
  { char: 'ㅉ', name: '쌍지읒', roman: 'jj', group: '紧音', example: '찌개', meaning: '炖汤', tip: '短促紧张，与 ㅈ、ㅊ 对比。' },
  { char: 'ㅐ', name: '애', roman: 'ae', group: '复合元音', example: '개', meaning: '狗', tip: '现代首尔口音中与 ㅔ 常接近，但拼写要区分。' },
  { char: 'ㅒ', name: '얘', roman: 'yae', group: '复合元音', example: '얘기', meaning: '故事；谈话', tip: '由 i 滑向 ㅐ，常见于 얘기、얘들。' },
  { char: 'ㅔ', name: '에', roman: 'e', group: '复合元音', example: '세계', meaning: '世界', tip: '开口略小于 ㅐ，实际口语中二者常接近。' },
  { char: 'ㅖ', name: '예', roman: 'ye', group: '复合元音', example: '예산', meaning: '预算', tip: '由 i 滑向 ㅔ。' },
  { char: 'ㅘ', name: '와', roman: 'wa', group: '复合元音', example: '사과', meaning: '苹果', tip: '由 ㅗ 快速滑向 ㅏ。' },
  { char: 'ㅙ', name: '왜', roman: 'wae', group: '复合元音', example: '왜', meaning: '为什么', tip: '由 ㅗ 快速滑向 ㅐ。' },
  { char: 'ㅚ', name: '외', roman: 'oe', group: '复合元音', example: '회사', meaning: '公司', tip: '现代口语常发作类似 we 的音。' },
  { char: 'ㅝ', name: '워', roman: 'wo', group: '复合元音', example: '월요일', meaning: '星期一', tip: '由 ㅜ 快速滑向 ㅓ。' },
  { char: 'ㅞ', name: '웨', roman: 'we', group: '复合元音', example: '웨딩', meaning: '婚礼', tip: '由 ㅜ 快速滑向 ㅔ。' },
  { char: 'ㅟ', name: '위', roman: 'wi', group: '复合元音', example: '위', meaning: '上面', tip: '由 ㅜ 快速滑向 ㅣ。' },
  { char: 'ㅢ', name: '의', roman: 'ui', group: '复合元音', example: '의사', meaning: '医生', tip: '词首可读 ui；助词“的”常读得像 에。' },
]

export interface Vocabulary {
  ko: string
  zh: string
  roman: string
  category: string
  example: string
  exampleZh: string
}

export const vocabularyData: Vocabulary[] = [
  { ko: '안녕하세요', zh: '你好', roman: 'annyeonghaseyo', category: '问候与人物', example: '안녕하세요. 저는 왕입니다.', exampleZh: '你好，我是王。' },
  { ko: '감사합니다', zh: '谢谢', roman: 'gamsahamnida', category: '问候与人物', example: '도와주셔서 감사합니다.', exampleZh: '谢谢你的帮助。' },
  { ko: '죄송합니다', zh: '对不起', roman: 'joesonghamnida', category: '问候与人物', example: '늦어서 죄송합니다.', exampleZh: '对不起，我迟到了。' },
  { ko: '괜찮아요', zh: '没关系；还可以', roman: 'gwaenchanayo', category: '问候与人物', example: '괜찮아요. 걱정하지 마세요.', exampleZh: '没关系，别担心。' },
  { ko: '네', zh: '是；好的', roman: 'ne', category: '问候与人物', example: '네, 맞아요.', exampleZh: '是的，没错。' },
  { ko: '아니요', zh: '不是；不', roman: 'aniyo', category: '问候与人物', example: '아니요, 괜찮아요.', exampleZh: '不，没关系。' },
  { ko: '이름', zh: '名字', roman: 'ireum', category: '问候与人物', example: '이름이 뭐예요?', exampleZh: '你叫什么名字？' },
  { ko: '저', zh: '我（谦称）', roman: 'jeo', category: '问候与人物', example: '저는 중국 사람이에요.', exampleZh: '我是中国人。' },
  { ko: '친구', zh: '朋友', roman: 'chingu', category: '问候与人物', example: '친구를 만나요.', exampleZh: '见朋友。' },
  { ko: '사람', zh: '人', roman: 'saram', category: '问候与人物', example: '사람이 많아요.', exampleZh: '人很多。' },
  { ko: '집', zh: '家', roman: 'jip', category: '日常生活', example: '집에 가요.', exampleZh: '回家。' },
  { ko: '학교', zh: '学校', roman: 'hakgyo', category: '日常生活', example: '학교에서 한국어를 배워요.', exampleZh: '在学校学韩语。' },
  { ko: '회사', zh: '公司', roman: 'hoesa', category: '日常生活', example: '회사에 다녀요.', exampleZh: '在公司上班。' },
  { ko: '오늘', zh: '今天', roman: 'oneul', category: '日常生活', example: '오늘 날씨가 좋아요.', exampleZh: '今天天气很好。' },
  { ko: '내일', zh: '明天', roman: 'naeil', category: '日常生活', example: '내일 만나요.', exampleZh: '明天见。' },
  { ko: '지금', zh: '现在', roman: 'jigeum', category: '日常生活', example: '지금 뭐 해요?', exampleZh: '现在做什么？' },
  { ko: '시간', zh: '时间', roman: 'sigan', category: '日常生活', example: '시간이 있어요?', exampleZh: '有时间吗？' },
  { ko: '날씨', zh: '天气', roman: 'nalssi', category: '日常生活', example: '날씨가 추워요.', exampleZh: '天气冷。' },
  { ko: '돈', zh: '钱', roman: 'don', category: '日常生活', example: '돈이 얼마예요?', exampleZh: '多少钱？' },
  { ko: '물건', zh: '物品', roman: 'mulgeon', category: '日常生活', example: '이 물건은 제 거예요.', exampleZh: '这个东西是我的。' },
  { ko: '물', zh: '水', roman: 'mul', category: '饮食', example: '물 한 잔 주세요.', exampleZh: '请给我一杯水。' },
  { ko: '커피', zh: '咖啡', roman: 'keopi', category: '饮食', example: '커피를 좋아해요.', exampleZh: '喜欢咖啡。' },
  { ko: '밥', zh: '饭', roman: 'bap', category: '饮食', example: '밥을 먹어요.', exampleZh: '吃饭。' },
  { ko: '빵', zh: '面包', roman: 'ppang', category: '饮食', example: '빵을 사고 싶어요.', exampleZh: '想买面包。' },
  { ko: '김치', zh: '泡菜', roman: 'gimchi', category: '饮食', example: '김치는 매워요.', exampleZh: '泡菜辣。' },
  { ko: '불고기', zh: '烤肉', roman: 'bulgogi', category: '饮食', example: '불고기를 먹고 싶어요.', exampleZh: '想吃烤肉。' },
  { ko: '맛있다', zh: '好吃', roman: 'masitda', category: '饮食', example: '이 음식은 정말 맛있어요.', exampleZh: '这个食物真的好吃。' },
  { ko: '배고프다', zh: '肚子饿', roman: 'baegopeuda', category: '饮食', example: '배고파요. 밥 먹어요.', exampleZh: '饿了，吃饭吧。' },
  { ko: '지하철', zh: '地铁', roman: 'jihacheol', category: '出行与购物', example: '지하철로 가요.', exampleZh: '坐地铁去。' },
  { ko: '버스', zh: '公交车', roman: 'beoseu', category: '出行与购物', example: '버스를 타요.', exampleZh: '坐公交车。' },
  { ko: '역', zh: '车站', roman: 'yeok', category: '出行与购物', example: '역이 어디예요?', exampleZh: '车站在哪里？' },
  { ko: '길', zh: '路', roman: 'gil', category: '出行与购物', example: '길을 건너요.', exampleZh: '过马路。' },
  { ko: '여기', zh: '这里', roman: 'yeogi', category: '出行与购物', example: '여기로 오세요.', exampleZh: '请到这里来。' },
  { ko: '어디', zh: '哪里', roman: 'eodi', category: '出行与购物', example: '어디에 가요?', exampleZh: '去哪里？' },
  { ko: '얼마', zh: '多少（价格）', roman: 'eolma', category: '出行与购物', example: '이거 얼마예요?', exampleZh: '这个多少钱？' },
  { ko: '주세요', zh: '请给我', roman: 'juseyo', category: '出行与购物', example: '이거 하나 주세요.', exampleZh: '请给我一个这个。' },
  { ko: '좋아하다', zh: '喜欢', roman: 'joahada', category: '动作与娱乐', example: '음악을 좋아해요.', exampleZh: '喜欢音乐。' },
  { ko: '보다', zh: '看', roman: 'boda', category: '动作与娱乐', example: '드라마를 봐요.', exampleZh: '看电视剧。' },
  { ko: '듣다', zh: '听', roman: 'deutda', category: '动作与娱乐', example: '노래를 들어요.', exampleZh: '听歌。' },
  { ko: '읽다', zh: '读', roman: 'ikda', category: '动作与娱乐', example: '책을 읽어요.', exampleZh: '读书。' },
  { ko: '말하다', zh: '说', roman: 'malhada', category: '动作与娱乐', example: '한국어로 말해요.', exampleZh: '用韩语说。' },
  { ko: '가다', zh: '去', roman: 'gada', category: '动作与娱乐', example: '학교에 가요.', exampleZh: '去学校。' },
  { ko: '오다', zh: '来', roman: 'oda', category: '动作与娱乐', example: '내일 와요.', exampleZh: '明天来。' },
  { ko: '하다', zh: '做', roman: 'hada', category: '动作与娱乐', example: '운동을 해요.', exampleZh: '做运动。' },
  { ko: '음악', zh: '音乐', roman: 'eumak', category: '动作与娱乐', example: '음악을 들어요.', exampleZh: '听音乐。' },
  { ko: '노래', zh: '歌曲', roman: 'norae', category: '动作与娱乐', example: '이 노래가 좋아요.', exampleZh: '喜欢这首歌。' },
  { ko: '드라마', zh: '电视剧', roman: 'deurama', category: '动作与娱乐', example: '한국 드라마를 봐요.', exampleZh: '看韩剧。' },
  { ko: '영화', zh: '电影', roman: 'yeonghwa', category: '动作与娱乐', example: '주말에 영화를 봐요.', exampleZh: '周末看电影。' },
]

export interface GrammarPoint {
  id: string
  title: string
  korean: string
  level: 1 | 2 | 3
  branch: '句子骨架' | '助词系统' | '时态与敬语' | '否定与能力' | '句子连接'
  summary: string
  form: string
  example: string
  exampleZh: string
  pitfall: string
}

export const grammarData: GrammarPoint[] = [
  { id: 'g01', title: '基本语序', korean: '主语 + 宾语 + 谓语', level: 1, branch: '句子骨架', summary: '韩语谓语通常放在句末。先建立“谁—什么—做什么”的框架。', form: '저는(主语) + 한국어를(宾语) + 배워요(谓语).', example: '저는 한국어를 배워요.', exampleZh: '我学习韩语。', pitfall: '不要按中文语序说成“저는 배워요 한국어를”。' },
  { id: 'g02', title: '名词判断句', korean: 'N이에요 / 예요', level: 1, branch: '句子骨架', summary: '表示“是……”。名词有收音用 이에요，无收音用 예요。', form: '학생이에요 / 의사예요', example: '저는 학생이에요.', exampleZh: '我是学生。', pitfall: '이에요／예요 本身已经表达“是”，不再额外加 하다。' },
  { id: 'g03', title: '现在时敬语', korean: 'V-아/어요', level: 1, branch: '时态与敬语', summary: '日常礼貌对话最常用的谓语形式。', form: '가다 → 가요；먹다 → 먹어요；하다 → 해요', example: '오늘 한국어를 공부해요.', exampleZh: '今天学习韩语。', pitfall: '先记常用词整体形式，再逐步整理词干变化规则。' },
  { id: 'g04', title: '话题／对比助词', korean: '은 / 는', level: 1, branch: '助词系统', summary: '标记句子话题，也常用于对比。名词有收音用 은，无收音用 는。', form: '저는 / 이름은 / 책은', example: '저는 중국 사람이에요.', exampleZh: '我是中国人。', pitfall: '은／는 不等于中文“是”，它附着在名词后标记话题。' },
  { id: 'g05', title: '主格助词', korean: '이 / 가', level: 1, branch: '助词系统', summary: '标记动作或状态的主体，也常引出新信息。', form: '날씨가 / 이름이', example: '날씨가 좋아요.', exampleZh: '天气好。', pitfall: '初学者不要机械地把所有“主语”都换成 은／는。' },
  { id: 'g06', title: '宾格助词', korean: '을 / 를', level: 1, branch: '助词系统', summary: '标记动作直接涉及的对象。', form: '밥을 / 커피를', example: '커피를 마셔요.', exampleZh: '喝咖啡。', pitfall: '名词有收音用 을，无收音用 를。' },
  { id: 'g07', title: '时间与目的地', korean: 'N에', level: 1, branch: '助词系统', summary: '标记到达地点、目的地或发生时间。', form: '학교에 / 월요일에', example: '월요일에 학교에 가요.', exampleZh: '星期一去学校。', pitfall: '表示在某处做动作时通常用 에서，不是 에。' },
  { id: 'g08', title: '动作发生地点', korean: 'N에서', level: 1, branch: '助词系统', summary: '表示动作发生的场所，也可表示出发地。', form: '집에서 / 한국에서', example: '집에서 공부해요.', exampleZh: '在家学习。', pitfall: '比较：집에 가요（去家／回家）与 집에서 공부해요（在家学习）。' },
  { id: 'g09', title: '也', korean: 'N도', level: 1, branch: '助词系统', summary: '表示“也”，可替代 은／는、이／가、을／를 等助词。', form: '저도 / 커피도', example: '저도 음악을 좋아해요.', exampleZh: '我也喜欢音乐。', pitfall: '通常说“저도”，不是“저는도”。' },
  { id: 'g10', title: '过去时', korean: 'V-았/었어요', level: 2, branch: '时态与敬语', summary: '表示动作或状态发生在过去。', form: '가다 → 갔어요；먹다 → 먹었어요；하다 → 했어요', example: '어제 드라마를 봤어요.', exampleZh: '昨天看了电视剧。', pitfall: '时间词“昨天”不能代替过去式，谓语仍需变化。' },
  { id: 'g11', title: '将来／推测', korean: 'V-(으)ㄹ 거예요', level: 2, branch: '时态与敬语', summary: '表示计划、将来或说话人的推测。', form: '가다 → 갈 거예요；먹다 → 먹을 거예요', example: '내일 친구를 만날 거예요.', exampleZh: '明天要见朋友。', pitfall: '거예요 是固定整体，不写成 거의에요。' },
  { id: 'g12', title: '敬语与礼貌请求', korean: 'V-(으)세요', level: 2, branch: '时态与敬语', summary: '可表示对动作主体的尊敬，也常用于礼貌请求或指示。', form: '가다 → 가세요；읽다 → 읽으세요', example: '여기에 앉으세요.', exampleZh: '请坐这里。', pitfall: '对自己一般不直接使用敬语主体形式。' },
  { id: 'g13', title: '一般否定', korean: '안 V / V-지 않다', level: 1, branch: '否定与能力', summary: '表示“不做／不是某种状态”，常带主观选择或一般否定。', form: '안 가요 / 가지 않아요', example: '오늘은 커피를 안 마셔요.', exampleZh: '今天不喝咖啡。', pitfall: '안 放在动词或形容词前；하다 类词常拆开，如 공부 안 해요。' },
  { id: 'g14', title: '不能／无法', korean: '못 V / V-지 못하다', level: 2, branch: '否定与能力', summary: '表示能力不足或客观条件不允许。', form: '못 가요 / 가지 못해요', example: '매운 음식을 못 먹어요.', exampleZh: '不能吃辣的食物。', pitfall: '안 먹어요 是“不吃”，못 먹어요 是“吃不了”。' },
  { id: 'g15', title: '可能／能力', korean: 'V-(으)ㄹ 수 있다 / 없다', level: 2, branch: '否定与能力', summary: '表示“会／能”或“不会／不能”。', form: '읽을 수 있어요 / 갈 수 없어요', example: '한글을 읽을 수 있어요.', exampleZh: '会读韩文。', pitfall: '수 与 있다／없다 要分写。' },
  { id: 'g16', title: '并列与先后', korean: 'V-고', level: 2, branch: '句子连接', summary: '连接并列动作，也可按语境表示先后顺序。', form: '먹다 → 먹고；가다 → 가고', example: '밥을 먹고 커피를 마셔요.', exampleZh: '吃饭后喝咖啡／吃饭并喝咖啡。', pitfall: '前后句时态通常在最后的谓语上统一体现。' },
  { id: 'g17', title: '原因与顺接', korean: 'V-아/어서', level: 2, branch: '句子连接', summary: '常表示原因、理由，也可表示自然的先后衔接。', form: '가다 → 가서；먹다 → 먹어서', example: '배가 고파서 밥을 먹어요.', exampleZh: '因为饿，所以吃饭。', pitfall: '不要与 单纯并列的 -고 完全等同；注意语境中的因果关系。' },
  { id: 'g18', title: '转折', korean: 'V-지만', level: 3, branch: '句子连接', summary: '连接两个相对或相反的内容，相当于“但是”。', form: '좋다 → 좋지만；가다 → 가지만', example: '한국어는 어렵지만 재미있어요.', exampleZh: '韩语虽然难，但是有趣。', pitfall: '지만 直接接词干，不需要先变 아/어요。' },
]

export interface Expression {
  ko: string
  zh: string
  category: '生活场景' | 'K-drama' | 'K-pop' | '惯用表达' | '流行口语'
  note: string
  level: '入门' | '进阶'
}

export const expressionData: Expression[] = [
  { ko: '처음 뵙겠습니다.', zh: '初次见面，请多关照。', category: '生活场景', note: '比 单纯问候更正式，适合第一次见面的场合。', level: '入门' },
  { ko: '화장실이 어디예요?', zh: '洗手间在哪里？', category: '生活场景', note: '어디예요 是“在哪里”，前面可替换为 역、출구 等地点。', level: '入门' },
  { ko: '이거 얼마예요?', zh: '这个多少钱？', category: '生活场景', note: '购物时高频；이거 是“이것”的口语形式。', level: '入门' },
  { ko: '커피 한 잔 주세요.', zh: '请给我一杯咖啡。', category: '生活场景', note: '点单模板：饮品／食物 + 数量 + 주세요。', level: '入门' },
  { ko: '괜찮아요?', zh: '还好吗？／没事吧？', category: 'K-drama', note: '也可作回答“没关系”，通过语调和语境判断。', level: '入门' },
  { ko: '정말이에요?', zh: '真的吗？', category: 'K-drama', note: '确认事实或表达惊讶；口语中也常说 진짜요?。', level: '入门' },
  { ko: '잠깐만요.', zh: '请稍等一下。', category: 'K-drama', note: '请别人暂停、等待或让自己插话时都常见。', level: '入门' },
  { ko: '걱정하지 마세요.', zh: '请不要担心。', category: 'K-drama', note: '结构：V-지 마세요，表示“请不要做……”。', level: '进阶' },
  { ko: '이 노래 진짜 좋아요.', zh: '这首歌真的很好听。', category: 'K-pop', note: '진짜 是口语强调词，相当于“真的、非常”。', level: '入门' },
  { ko: '이 부분을 다시 들어 볼게요.', zh: '我再听一遍这一部分。', category: 'K-pop', note: '适合精听歌词；다시 是“再次”。', level: '进阶' },
  { ko: '가사가 너무 좋아요.', zh: '歌词太好了。', category: 'K-pop', note: '가사 是歌词；曲是 곡，旋律是 멜로디。', level: '入门' },
  { ko: '무대가 정말 멋있어요.', zh: '舞台表演真的很帅。', category: 'K-pop', note: '무대 可指舞台，也可指整场舞台表演。', level: '入门' },
  { ko: '눈치가 빠르다', zh: '善于察言观色', category: '惯用表达', note: '눈치 是察言观色的能力，不只是“眼力”。', level: '进阶' },
  { ko: '손이 크다', zh: '做饭或准备食物份量很大', category: '惯用表达', note: '常用来形容主人准备食物豪爽，不是字面“手大”。', level: '进阶' },
  { ko: '발이 넓다', zh: '交际面广、人脉广', category: '惯用表达', note: '形容认识的人很多、活动范围广。', level: '进阶' },
  { ko: '귀가 얇다', zh: '耳根软，容易受别人影响', category: '惯用表达', note: '通常带轻微负面评价，使用对象要注意。', level: '进阶' },
]

export interface TopikQuestion {
  id: string
  level: 'TOPIK 1' | 'TOPIK 2'
  kind: '阅读' | '听力'
  passage: string
  question: string
  options: string[]
  answer: number
  explanation: string
}

export const topikData: TopikQuestion[] = [
  { id: 't01', level: 'TOPIK 1', kind: '阅读', passage: '저는 민수입니다. 학생입니다. 한국어를 배웁니다.', question: '민수는 무엇을 배웁니다?', options: ['한국어', '영어', '중국어', '일본어'], answer: 0, explanation: '最后一句“한국어를 배웁니다”明确表示学习韩语。' },
  { id: 't02', level: 'TOPIK 1', kind: '阅读', passage: '이 사과는 천 원입니다.', question: '사과는 얼마입니까?', options: ['백 원', '천 원', '이천 원', '삼천 원'], answer: 1, explanation: '천 원 是 1000 韩元。' },
  { id: 't03', level: 'TOPIK 1', kind: '阅读', passage: '저는 학교(     ) 갑니다.', question: '괄호에 알맞은 것을 고르십시오.', options: ['에', '을', '은', '도'], answer: 0, explanation: '학교에 가다 表示“去学校”，에 标记目的地。' },
  { id: 't04', level: 'TOPIK 1', kind: '阅读', passage: '저는 커피(     ) 마십니다.', question: '괄호에 알맞은 것을 고르십시오.', options: ['이', '를', '은', '에서'], answer: 1, explanation: '커피 无收音，宾格助词使用 를。' },
  { id: 't05', level: 'TOPIK 1', kind: '阅读', passage: '오늘은 월요일입니다. 내일은 화요일입니다.', question: '내일은 무슨 요일입니까?', options: ['월요일', '화요일', '수요일', '금요일'], answer: 1, explanation: '第二句直接说明 내일은 화요일입니다，即明天星期二。' },
  { id: 't06', level: 'TOPIK 2', kind: '阅读', passage: '동생은 매운 음식을 못 먹습니다.', question: '이 글의 내용과 같은 것을 고르십시오.', options: ['동생은 매운 음식을 좋아합니다.', '동생은 매운 음식을 먹을 수 없습니다.', '동생은 매운 음식을 자주 먹습니다.', '동생은 음식을 만들지 못합니다.'], answer: 1, explanation: '못 먹습니다 表示“吃不了”，与 먹을 수 없습니다 同义。' },
  { id: 't07', level: 'TOPIK 1', kind: '听力', passage: '여기는 도서관입니다. 사람들이 책을 읽습니다.', question: '여기는 어디입니까?', options: ['학교', '도서관', '식당', '회사'], answer: 1, explanation: '开头直接说明“여기는 도서관입니다”。' },
  { id: 't08', level: 'TOPIK 2', kind: '听力', passage: '지하철역은 여기에서 가깝습니다. 걸어서 오 분 걸립니다.', question: '지하철역까지 얼마나 걸립니까?', options: ['오 분', '십오 분', '삼십 분', '한 시간'], answer: 0, explanation: '걸어서 오 분 걸립니다 表示步行需要 5 分钟。' },
]

export const typingSentences = [
  '안녕하세요',
  '제 이름은 왕입니다',
  '한국어를 공부해요',
  '오늘 날씨가 좋아요',
  '커피 한 잔 주세요',
  '지하철역이 어디예요',
  '저는 한국 드라마를 좋아해요',
  '한국어는 어렵지만 재미있어요',
]

export const weeklyPlan = [
  { week: '第 1 周', focus: '四十音复核', detail: '补齐易混元音与紧音，能直接拼读常见词。', output: '随机认读 40 音，正确率 ≥ 90%' },
  { week: '第 2 周', focus: '句子骨架', detail: '语序、이다、은/는、이/가、을/를。', output: '写出 8 句自我介绍' },
  { week: '第 3 周', focus: '现在时与地点', detail: '아/어요、에、에서、도；积累日常动词。', output: '描述一天中的 5 个动作' },
  { week: '第 4 周', focus: '基础生存对话', detail: '问候、点单、购物、问路。', output: '完成 4 个场景对话' },
  { week: '第 5 周', focus: '否定与能力', detail: '안、못、(으)ㄹ 수 있다/없다。', output: '表达喜欢、不会与不能做' },
  { week: '第 6 周', focus: '过去时', detail: '았/었어요；时间与频率词。', output: '写 80 字左右的周末日记' },
  { week: '第 7 周', focus: '将来与计划', detail: '(으)ㄹ 거예요；약속与计划表达。', output: '与朋友约定出行' },
  { week: '第 8 周', focus: '句子连接', detail: '-고、-아/어서、-지만。', output: '把短句连接成自然段落' },
  { week: '第 9 周', focus: '韩剧高频表达', detail: '确认、安慰、请求、拒绝与语气。', output: '精听并复述 3 个原创片段' },
  { week: '第 10 周', focus: 'K-pop 与兴趣表达', detail: '歌词、舞台、喜好与推荐理由。', output: '介绍一首喜欢的歌' },
  { week: '第 11 周', focus: '综合沟通', detail: '混合场景与打字练习，补齐薄弱语法。', output: '连续完成 8 轮文字沟通' },
  { week: '第 12 周', focus: '复盘与测评', detail: 'TOPIK 入门练习、口语脚本与错题回顾。', output: '完成 3 分钟自我介绍稿' },
]

export interface DialogueChoice {
  ko: string
  zh: string
  good: boolean
  feedback: string
}

export interface DialogueStep {
  bot: string
  botZh: string
  choices: DialogueChoice[]
  reply: string
  replyZh: string
}

export interface DialogueScenario {
  id: string
  title: string
  subtitle: string
  level: string
  steps: DialogueStep[]
}

export const dialogueData: DialogueScenario[] = [
  {
    id: 'cafe', title: '咖啡店点单', subtitle: '练习饮品、温度与堂食表达', level: '入门',
    steps: [
      { bot: '어서 오세요. 뭐 드릴까요?', botZh: '欢迎光临，您想喝点什么？', reply: '네. 따뜻한 걸로 드릴까요, 차가운 걸로 드릴까요?', replyZh: '好的。给您做热的还是冰的？', choices: [
        { ko: '아메리카노 한 잔 주세요.', zh: '请给我一杯美式咖啡。', good: true, feedback: '很自然：饮品 + 数量 + 주세요。' },
        { ko: '커피를 좋아해요.', zh: '我喜欢咖啡。', good: false, feedback: '语法没错，但没有回答“想点什么”。' },
        { ko: '여기는 카페예요?', zh: '这里是咖啡店吗？', good: false, feedback: '在已经点单的场景中不够符合语境。' },
      ] },
      { bot: '', botZh: '', reply: '네. 여기서 드실 건가요?', replyZh: '好的。您在这里喝吗？', choices: [
        { ko: '따뜻한 걸로 주세요.', zh: '请给我热的。', good: true, feedback: '“따뜻한 걸로”准确选择了热饮。' },
        { ko: '아메리카노를 좋아해요.', zh: '我喜欢美式。', good: false, feedback: '还需要明确选择热的或冰的。' },
        { ko: '한 잔이에요.', zh: '是一杯。', good: false, feedback: '数量已经确认，这里应回答温度。' },
      ] },
      { bot: '', botZh: '', reply: '네, 잠시만 기다려 주세요.', replyZh: '好的，请稍等。', choices: [
        { ko: '네, 여기서 마실게요.', zh: '好的，我在这里喝。', good: true, feedback: '여기서 表示动作发生地点，마실게요 表示意愿。' },
        { ko: '집에 가요.', zh: '回家。', good: false, feedback: '可以表达带走，但这句话没有清楚回答堂食问题。' },
        { ko: '커피가 맛있어요.', zh: '咖啡很好喝。', good: false, feedback: '这是喝完后的评价，不是当前问题的回答。' },
      ] },
    ],
  },
  {
    id: 'intro', title: '初次见面', subtitle: '练习姓名、来自哪里与学习经历', level: '入门',
    steps: [
      { bot: '안녕하세요. 이름이 뭐예요?', botZh: '你好，你叫什么名字？', reply: '만나서 반가워요. 어디에서 왔어요?', replyZh: '很高兴见到你。你来自哪里？', choices: [
        { ko: '제 이름은 왕이에요.', zh: '我的名字是王。', good: true, feedback: '제 이름은…이에요／예요 是标准自我介绍结构。' },
        { ko: '저는 중국 사람이에요.', zh: '我是中国人。', good: false, feedback: '这回答了国籍，没有回答姓名。' },
        { ko: '한국어를 배워요.', zh: '我学习韩语。', good: false, feedback: '可以留到后面的学习经历问题再使用。' },
      ] },
      { bot: '', botZh: '', reply: '아, 그렇군요. 한국어를 얼마나 배웠어요?', replyZh: '啊，原来如此。你学韩语多久了？', choices: [
        { ko: '중국에서 왔어요.', zh: '我来自中国。', good: true, feedback: '에서 왔어요 表示“来自……”，其中 에서 标记出发地。' },
        { ko: '중국에 가요.', zh: '我去中国。', good: false, feedback: '에 가요 表示“去……”，不是“来自……”。' },
        { ko: '중국을 좋아해요.', zh: '我喜欢中国。', good: false, feedback: '表达了喜好，但没有回答来自哪里。' },
      ] },
      { bot: '', botZh: '', reply: '잘하시네요. 앞으로 같이 공부해요.', replyZh: '说得不错。以后一起学习吧。', choices: [
        { ko: '조금 배웠어요. 아직 초보예요.', zh: '学了一点，现在还是初学者。', good: true, feedback: '조금 和 아직 都能自然降低绝对程度。' },
        { ko: '한국어를 아주 잘해요.', zh: '我韩语说得非常好。', good: false, feedback: '语法可以，但不符合当前学习情况。' },
        { ko: '이름이 뭐예요?', zh: '你叫什么名字？', good: false, feedback: '反问姓名没有回答学习时长。' },
      ] },
    ],
  },
  {
    id: 'direction', title: '询问地铁站在哪里', subtitle: '练习地点、方向与步行时间', level: '入门',
    steps: [
      { bot: '실례합니다. 무엇을 도와드릴까요?', botZh: '你好，请问需要什么帮助？', reply: '지하철역이요? 저쪽으로 쭉 가세요.', replyZh: '地铁站吗？请朝那边一直走。', choices: [
        { ko: '지하철역이 어디예요?', zh: '地铁站在哪里？', good: true, feedback: '地点 + 이／가 + 어디예요 是问路的核心模板。' },
        { ko: '지하철을 좋아해요.', zh: '我喜欢地铁。', good: false, feedback: '表达了喜好，但没有询问地点。' },
        { ko: '집에 가고 싶어요.', zh: '我想回家。', good: false, feedback: '可以补充目的，但当前应先问地铁站位置。' },
      ] },
      { bot: '', botZh: '', reply: '아니요. 걸어서 오 분쯤 걸려요.', replyZh: '不远，步行大约需要 5 分钟。', choices: [
        { ko: '여기에서 멀어요?', zh: '离这里远吗？', good: true, feedback: '여기에서 表示“从这里”，멀어요 表示“远”。' },
        { ko: '지하철이 비싸요?', zh: '地铁贵吗？', good: false, feedback: '对方刚才回答方向，这里先确认距离更连贯。' },
        { ko: '이거 얼마예요?', zh: '这个多少钱？', good: false, feedback: '这是购物问价，不符合当前问路语境。' },
      ] },
      { bot: '', botZh: '', reply: '천만에요. 좋은 하루 보내세요.', replyZh: '不客气，祝你今天愉快。', choices: [
        { ko: '감사합니다. 좋은 하루 보내세요.', zh: '谢谢，祝你今天愉快。', good: true, feedback: '感谢并回赠祝福，结束自然。' },
        { ko: '다시 말해 주세요.', zh: '请再说一遍。', good: false, feedback: '如果没听清可以用，但当前信息已经完整。' },
        { ko: '커피를 마셔요.', zh: '喝咖啡。', good: false, feedback: '与结束问路的语境不连贯。' },
      ] },
    ],
  },
]
