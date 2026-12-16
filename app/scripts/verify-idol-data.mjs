import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

const dataUrl = new URL('../src/data/kpop.ts', import.meta.url)
const source = await readFile(dataUrl, 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
})
const { idolGroups, idolGenerations } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)

const expectedIds = [
  'hot', 'god', 'sechskies', 'shinhwa', 'ses', 'finkl', 'babyvox',
  'zea', 'bestie', 'tvxq', 'superjunior', 'bigbang', '2pm', '2am', 'shinee', 'highlight', 'snsd', 'wondergirls', 'kara', 'fx', '2ne1', 'tara', '4minute',
  'exo', 'bts', 'nuest', 'btob', 'missa', 'aoa', 'apink', 'girlsday', 'exid', 'sistar',
  'got7', 'winner', 'ikon', 'seventeen', 'monstax', 'wannaone', 'twice', 'blackpink', 'redvelvet', 'mamamoo', 'gfriend', 'ioi', 'wjsn', 'lovelyz', 'ohmygirl',
  'straykids', 'ateez', 'txt', 'enhypen', 'treasure', 'idle', 'itzy', 'aespa', 'ive',
  'zb1', 'riize', 'boynextdoor', 'tws', 'cortis', 'idid', 'lesserafim', 'newjeans', 'nmixx', 'babymonster', 'illit', 'h2h', 'kiiikiii',
]
const generationRanges = { 1: [1996, 2002], 2: [2003, 2013], 3: [2010, 2013], 4: [2014, 2017], 5: [2018, 2021], 6: [2022, 2025] }
const expectedCounts = {
  1: { 男团: 4, 女团: 3 },
  2: { 男团: 8, 女团: 8 },
  3: { 男团: 4, 女团: 6 },
  4: { 男团: 6, 女团: 9 },
  5: { 男团: 5, 女团: 4 },
  6: { 男团: 6, 女团: 7 },
}

assert.equal(expectedIds.length, 70)
assert.equal(idolGroups.length, 70, '必须收录 70 个团体')
assert.deepEqual([...idolGroups.map((group) => group.id)].sort(), [...expectedIds].sort(), '团体清单存在缺漏或额外条目')
assert.equal(new Set(idolGroups.map((group) => group.id)).size, 70, '团体 ID 必须唯一')
assert.equal(new Set(idolGroups.map((group) => group.name.toLowerCase())).size, 70, '团体英文名不得重复')
assert.equal(idolGenerations.length, 6)
assert.equal(idolGroups.filter((group) => group.id === 'bts' || group.name === 'BTS' || group.zh === '防弹少年团').length, 1, 'BTS 只能收录一次')
assert.equal(idolGroups.find((group) => group.id === 'zea').members.length, 9, 'ZE:A 必须收录九名成员')
assert.equal(idolGroups.find((group) => group.id === 'bestie').members.length, 4, 'BESTie 必须收录四名成员')
assert.equal(source.includes('https://'), false, '名录中不得展示检索来源链接')

for (const group of idolGroups) {
  assert.ok(group.id && group.name && group.ko && group.zh, `${group.id}: 团体名不能为空`)
  assert.ok(group.members.length > 0, `${group.id}: 成员不能为空`)
  assert.equal('source' in group, false, `${group.id}: 不应包含来源字段`)
  const [start, end] = generationRanges[group.generation]
  assert.ok(Number.isInteger(group.debut) && group.debut >= start && group.debut <= end, `${group.id}: 出道年份与代际不符`)
  assert.equal(new Set(group.members.map((member) => `${member.zh}|${member.ko}`)).size, group.members.length, `${group.id}: 团内成员重复`)
  for (const member of group.members) {
    assert.ok(member.zh?.trim() && member.ko?.trim(), `${group.id}: 成员中韩名不能为空`)
  }
}

for (const [generation, counts] of Object.entries(expectedCounts)) {
  for (const [gender, count] of Object.entries(counts)) {
    assert.equal(idolGroups.filter((group) => group.generation === Number(generation) && group.gender === gender).length, count, `${generation} 代${gender}数量不正确`)
  }
}

const byId = (id) => {
  const group = idolGroups.find((item) => item.id === id)
  assert.ok(group, `缺少团体 ${id}`)
  return group
}
const member = (id, text) => {
  const found = byId(id).members.find((item) => `${item.zh}${item.ko}`.includes(text))
  assert.ok(found, `${id}: 缺少成员 ${text}`)
  return found
}
const activeWithoutStatus = (id) => byId(id).members.filter((item) => !item.note)

assert.equal(byId('blackpink').generation, 4)
assert.equal(byId('twice').generation, 4)
assert.equal(byId('straykids').generation, 5)
assert.equal(byId('txt').generation, 5)
assert.equal(byId('aespa').generation, 5)
assert.equal(byId('zb1').generation, 6)
assert.equal(byId('lesserafim').generation, 6)
assert.equal(activeWithoutStatus('exo').length, 9)
assert.ok(member('exo', '레이').note === undefined, 'Lay 必须保留为 EXO 现成员')
assert.equal(activeWithoutStatus('zb1').length, 5)
assert.equal(byId('zb1').members.length, 9)
assert.equal(activeWithoutStatus('enhypen').length, 6)
assert.match(member('enhypen', '이희승').note, /前成员/)
assert.equal(activeWithoutStatus('riize').length, 6)
assert.match(member('riize', '홍승한').note, /前成员/)
assert.equal(activeWithoutStatus('lesserafim').length, 5)
assert.equal(activeWithoutStatus('nmixx').length, 6)
assert.equal(byId('babymonster').members.length, 7)
assert.match(member('babymonster', '신하람').note, /暂停活动/)
assert.doesNotMatch(member('babymonster', '신하람').note, /前成员/)
assert.equal(activeWithoutStatus('newjeans').length, 2)
assert.equal(byId('newjeans').members.length, 5)
assert.doesNotMatch(member('newjeans', '김민지').note, /前成员/)
assert.doesNotMatch(member('newjeans', '하니').note, /前成员/)
assert.match(member('newjeans', '다니엘르').note, /前成员/)
assert.match(member('illit', '이영서').note, /出道前离开/)
assert.equal(member('kiiikiii', 'Kya').ko, '키야')
assert.equal(byId('kiiikiii').members.some((item) => item.ko === '카야'), false)

const memberCount = idolGroups.reduce((total, group) => total + group.members.length, 0)
console.log(`韩团名录校验通过：${idolGroups.length} 个团体，${memberCount} 条成员姓名对照。`)
