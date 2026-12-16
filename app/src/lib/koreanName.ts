const surnames: Record<string, string> = {
  wang: '왕', li: '이', zhang: '장', chen: '진', liu: '유', yang: '양', huang: '황', zhao: '조',
  wu: '오', zhou: '주', xu: '서', sun: '손', ma: '마', zhu: '주', hu: '호', guo: '곽', he: '하',
  lin: '임', gao: '고', luo: '나', zheng: '정', liang: '양', xie: '사', song: '송', tang: '당',
  deng: '등', han: '한', feng: '풍', yu: '우', dong: '동', xiao: '소', cheng: '정', cao: '조',
  yuan: '원', du: '두', ye: '엽', jiang: '강', fan: '범', peng: '팽', lu: '노', cai: '채', jin: '김',
}

const syllables: Record<string, string> = {
  ai: '아이', an: '안', ang: '앙', ao: '아오', ba: '바', bai: '바이', ban: '반', bang: '방', bao: '바오',
  bei: '베이', ben: '번', beng: '벙', bi: '비', bian: '비엔', biao: '비아오', bie: '비에', bin: '빈', bing: '빙', bo: '보', bu: '부',
  ca: '차', cai: '차이', can: '찬', cang: '창', cao: '차오', ce: '처', cen: '천', ceng: '청', cha: '차', chai: '차이', chan: '찬', chang: '창', chao: '차오', che: '처', chen: '천', cheng: '청', chi: '츠', chong: '충', chou: '처우', chu: '추', chuan: '추안', chuang: '추앙', chui: '추이', chun: '춘', chuo: '추오', ci: '츠', cong: '충', cou: '커우', cu: '추', cuan: '추안', cui: '추이', cun: '췬', cuo: '추오',
  da: '다', dai: '다이', dan: '단', dang: '당', dao: '다오', de: '더', deng: '덩', di: '디', dian: '디엔', diao: '디아오', die: '디에', ding: '딩', diu: '디우', dong: '동', dou: '더우', du: '두', duan: '두안', dui: '두이', dun: '둔', duo: '두오',
  e: '어', en: '언', er: '얼', fa: '파', fan: '판', fang: '팡', fei: '페이', fen: '펀', feng: '펑', fo: '포', fou: '포우', fu: '푸',
  ga: '가', gai: '가이', gan: '간', gang: '강', gao: '가오', ge: '거', gei: '게이', gen: '건', geng: '겅', gong: '공', gou: '거우', gu: '구', gua: '구아', guai: '구아이', guan: '관', guang: '광', gui: '구이', gun: '군', guo: '구오',
  ha: '하', hai: '하이', han: '한', hang: '항', hao: '하오', he: '허', hei: '헤이', hen: '헌', heng: '헝', hong: '홍', hou: '허우', hu: '후', hua: '화', huai: '화이', huan: '환', huang: '황', hui: '후이', hun: '훈', huo: '훠',
  ji: '지', jia: '자', jian: '젠', jiang: '장', jiao: '자오', jie: '제', jin: '진', jing: '징', jiong: '지옹', jiu: '지우', ju: '쥐', juan: '쥐안', jue: '쥐에', jun: '쥔',
  ka: '카', kai: '카이', kan: '칸', kang: '캉', kao: '카오', ke: '커', ken: '켄', keng: '켕', kong: '콩', kou: '커우', ku: '쿠', kua: '쿠아', kuai: '쿠아이', kuan: '쿠안', kuang: '쿠앙', kui: '쿠이', kun: '쿤', kuo: '쿠오',
  la: '라', lai: '라이', lan: '란', lang: '랑', lao: '라오', le: '러', lei: '레이', leng: '렁', li: '리', lian: '롄', liang: '량', liao: '랴오', lie: '례', lin: '린', ling: '링', liu: '류', long: '룽', lou: '러우', lu: '루', luan: '루안', lun: '룬', luo: '뤄', lü: '뤼',
  ma: '마', mai: '마이', man: '만', mang: '망', mao: '마오', me: '머', mei: '메이', men: '먼', meng: '멍', mi: '미', mian: '몐', miao: '먀오', mie: '몌', min: '민', ming: '밍', miu: '미우', mo: '모', mou: '모우', mu: '무',
  na: '나', nai: '나이', nan: '난', nang: '낭', nao: '나오', ne: '너', nei: '네이', nen: '넨', neng: '넝', ni: '니', nian: '녠', niang: '냥', niao: '냐오', nie: '녜', nin: '닌', ning: '닝', niu: '니우', nong: '농', nu: '누', nuan: '누안', nuo: '누오', nü: '뉘',
  ou: '어우', pa: '파', pai: '파이', pan: '판', pang: '팡', pao: '파오', pei: '페이', pen: '펀', peng: '펑', pi: '피', pian: '피엔', piao: '피아오', pie: '피에', pin: '핀', ping: '핑', po: '포', pou: '포우', pu: '푸',
  qi: '치', qia: '치아', qian: '첸', qiang: '창', qiao: '차오', qie: '체', qin: '친', qing: '칭', qiong: '치옹', qiu: '치우', qu: '취', quan: '취안', que: '취에', qun: '췬',
  ran: '란', rang: '랑', rao: '라오', re: '러', ren: '런', reng: '렁', ri: '르', rong: '룽', rou: '러우', ru: '루', ruan: '루안', rui: '루이', run: '룬', ruo: '뤄',
  sa: '사', sai: '사이', san: '산', sang: '상', sao: '사오', se: '서', sen: '센', seng: '성', sha: '사', shai: '샤이', shan: '산', shang: '상', shao: '사오', she: '서', shen: '선', sheng: '성', shi: '스', shou: '서우', shu: '수', shua: '수아', shuai: '수아이', shuan: '수안', shuang: '솽', shui: '수이', shun: '순', shuo: '슈오', si: '쓰', song: '송', sou: '소우', su: '수', suan: '수안', sui: '수이', sun: '쑨', suo: '쒀',
  ta: '타', tai: '타이', tan: '탄', tang: '탕', tao: '타오', te: '터', teng: '텅', ti: '티', tian: '톈', tiao: '탸오', tie: '톄', ting: '팅', tong: '통', tou: '터우', tu: '투', tuan: '투안', tui: '투이', tun: '툰', tuo: '퉈',
  wa: '와', wai: '와이', wan: '완', wang: '왕', wei: '웨이', wen: '원', weng: '웡', wo: '워', wu: '우',
  xi: '시', xia: '샤', xian: '셴', xiang: '샹', xiao: '샤오', xie: '셰', xin: '신', xing: '싱', xiong: '슝', xiu: '시우', xu: '쉬', xuan: '쉬안', xue: '쉬에', xun: '쉰',
  ya: '야', yan: '옌', yang: '양', yao: '야오', ye: '예', yi: '이', yin: '인', ying: '잉', yo: '요', yong: '융', you: '유', yu: '위', yuan: '위안', yue: '웨', yun: '윈',
  za: '자', zai: '자이', zan: '잔', zang: '장', zao: '자오', ze: '저', zei: '제이', zen: '젠', zeng: '정', zha: '자', zhai: '자이', zhan: '잔', zhang: '장', zhao: '자오', zhe: '저', zhen: '전', zheng: '정', zhi: '즈', zhong: '중', zhou: '저우', zhu: '주', zhua: '주아', zhuai: '주아이', zhuan: '주안', zhuang: '좡', zhui: '주이', zhun: '준', zhuo: '줘', zi: '즈', zong: '종', zou: '저우', zu: '주', zuan: '주안', zui: '주이', zun: '준', zuo: '쭤',
}

const suffixes = ['민', '준', '연', '아', '윤', '원', '희', '우', '서', '현', '영', '수']
const surnameKeys = Object.keys(surnames).sort((a, b) => b.length - a.length)
const syllableKeys = Object.keys(syllables).sort((a, b) => b.length - a.length)

function randomItem<T>(items: T[]) {
  const value = new Uint32Array(1)
  window.crypto.getRandomValues(value)
  return items[value[0] % items.length]
}

export function generateKoreanNameCandidates(input: string) {
  const normalized = input.toLowerCase().replace(/[^a-zü]/g, '')
  const surnameKey = surnameKeys.find((key) => normalized.startsWith(key))
  if (!surnameKey) return []
  let rest = normalized.slice(surnameKey.length)
  const parts: string[] = []
  while (rest) {
    const next = syllableKeys.find((key) => rest.startsWith(key))
    if (!next) return []
    parts.push(syllables[next])
    rest = rest.slice(next.length)
  }
  if (!parts.length) return []
  const surname = surnames[surnameKey]
  const base = `${surname}${parts.join('')}`
  const candidates = new Set<string>([base])
  while (candidates.size < 3) {
    const first = parts[0]
    const second = parts.length > 1 && Math.random() > 0.45 ? parts[1] : randomItem(suffixes)
    candidates.add(`${surname}${first}${second}`)
  }
  return Array.from(candidates).slice(0, 3)
}
