import { useState } from 'react'
import JSZip from 'jszip'
import { BookOpen, Check, CircleCheck, Cloud, Download, ExternalLink, FileJson, FileSpreadsheet, GraduationCap, MessagesSquare, PackageOpen, Quote } from 'lucide-react'
import { expressionData, grammarData as rawGrammarData, jamoData, topikData, vocabularyData } from '@/data/all'
import { netdiskExpressions, netdiskVocabulary } from '@/data/netdisk'
import { PageHeader } from '@/components/common'
import { formatGrammarPoint } from '@/lib/grammarNotation'

const grammarData = rawGrammarData.map(formatGrammarPoint)
const netdiskUrl = 'https://pan.baidu.com/s/1Iqrr7UYYfgJnL9xoJT32sw?pwd=rkyk'
const idioms = netdiskExpressions.filter((item) => item.category === '惯用表达')
const slang = netdiskExpressions.filter((item) => item.category === '流行口语')

const csvCell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`
const toCsv = (headers: string[], rows: (string | number)[][]) => `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')}`

const guideMarkdown = `# 韩语可用学习资料\n\n## 使用顺序\n\n四十音复核 → 语法地图 → 分类闪卡 → 实际表达 → TOPIK 练习。\n\n本资料包只包含可以直接打开和使用的整理内容，不包含百度网盘临时下载文件。\n\n## 当前内容\n\n- ${jamoData.length} 个四十音条目\n- ${grammarData.length} 个语法节点\n- ${vocabularyData.length} 个词汇及例句\n- ${expressionData.length} 条实际表达\n- ${topikData.length} 道原创 TOPIK 练习题\n\nCSV 可用 Excel 或表格软件打开，JSON 可用文本编辑器打开，Markdown 可用常见笔记软件打开。\n`

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

type ReaderId = 'topik' | 'idioms' | 'slang'

export default function ResourceLibrary() {
  const [activeReader, setActiveReader] = useState<ReaderId>('topik')
  const [downloaded, setDownloaded] = useState(false)
  const [packing, setPacking] = useState(false)

  const downloadPack = async () => {
    setPacking(true)
    try {
      const zip = new JSZip()
      zip.file('开始学习.md', guideMarkdown)
      zip.file('四十音速记表.csv', toCsv(['字母', '名称', '罗马音', '分类', '例词', '中文', '提示'], jamoData.map((item) => [item.char, item.name, item.roman, item.group, item.example, item.meaning, item.tip])))
      zip.file('核心单词.csv', toCsv(['韩文', '中文', '罗马音', '场景', '例句', '例句翻译'], vocabularyData.map((item) => [item.ko, item.zh, item.roman, item.category, item.example, item.exampleZh])))
      zip.file('场景表达.csv', toCsv(['韩文表达', '中文', '分类', '难度', '使用说明'], expressionData.map((item) => [item.ko, item.zh, item.category, item.level, item.note])))
      zip.file('语法体系.json', JSON.stringify(grammarData, null, 2))
      zip.file('TOPIK原创练习.json', JSON.stringify(topikData, null, 2))
      const blob = await zip.generateAsync({ type: 'blob' })
      saveBlob(blob, '韩语可用学习资料包.zip')
      setDownloaded(true)
      window.setTimeout(() => setDownloaded(false), 2200)
    } finally {
      setPacking(false)
    }
  }

  const readers = [
    { id: 'topik' as const, title: 'TOPIK 1 高频词', description: '80 个词条，带释义、罗马音和例句', count: netdiskVocabulary.length, icon: GraduationCap },
    { id: 'idioms' as const, title: '惯用表达', description: '16 条常用惯用语及真实含义', count: idioms.length, icon: Quote },
    { id: 'slang' as const, title: '流行口语', description: '12 条口语及使用场合提示', count: slang.length, icon: MessagesSquare },
  ]
  const activeExpressions = activeReader === 'idioms' ? idioms : slang

  return (
    <div>
      <PageHeader eyebrow="08 · RESOURCE LIBRARY" title="专属资料包" description="这里只保留能直接阅读、下载或打开的内容。已提取资料可在线阅读，也可以保存为离线学习包。" action={<button className="primary-button" disabled={packing} onClick={() => { void downloadPack() }}>{downloaded ? <Check size={17} /> : <Download size={17} />}{packing ? '正在打包…' : downloaded ? '资料包已下载' : '下载可用资料 ZIP'}</button>} />

      <section className="resource-ready-note" aria-label="资料可用状态"><CircleCheck size={24} /><div><strong>无法打开的网盘临时文件已移除</strong><p>下方内容可以直接在网页中阅读；需要查看原始分享文件时，可使用右侧的百度网盘入口。</p></div></section>

      <section className="pack-hero">
        <div className="pack-icon"><PackageOpen size={34} /></div>
        <div><span className="section-index">READABLE STUDY PACK</span><h2>从可访问网盘内容整理的学习资料</h2><p>6 个文件 · {vocabularyData.length} 个单词 · {grammarData.length} 个语法节点 · {expressionData.length} 条表达</p></div>
        <div className="pack-contents"><span><BookOpen size={15} />网页直接阅读</span><span><FileJson size={15} />通用格式离线保存</span></div>
      </section>

      <div className="resource-layout">
        <section>
          <div className="section-title-row"><div><span className="section-index">在线阅读</span><h2>不用下载，点开就能看</h2></div></div>
          <div className="resource-list" role="tablist" aria-label="可用资料目录">
            {readers.map(({ id, title, description, count, icon: Icon }) => (
              <article className={activeReader === id ? 'resource-row active' : 'resource-row'} key={id}>
                <Icon size={24} />
                <div><h3>{title}</h3><p>{description}</p></div>
                <button className="soft-button" role="tab" aria-selected={activeReader === id} onClick={() => setActiveReader(id)}><BookOpen size={16} />阅读 {count} 条</button>
              </article>
            ))}
          </div>

          <section className="resource-reader" role="tabpanel" aria-label={readers.find((reader) => reader.id === activeReader)?.title}>
            <div className="resource-reader-heading"><div><span className="section-index">正在阅读</span><h2>{readers.find((reader) => reader.id === activeReader)?.title}</h2></div><FileSpreadsheet size={22} /></div>
            {activeReader === 'topik' ? <div className="resource-reader-scroll"><table className="reader-table"><thead><tr><th>韩文</th><th>中文</th><th>例句</th></tr></thead><tbody>{netdiskVocabulary.map((item) => <tr key={item.ko}><td><strong lang="ko">{item.ko}</strong><small>{item.roman}</small></td><td>{item.zh}</td><td><span lang="ko">{item.example}</span><small>{item.exampleZh}</small></td></tr>)}</tbody></table></div> : <div className="resource-reader-scroll"><div className="reader-expression-list">{activeExpressions.map((item) => <article key={item.ko}><span>{item.level}</span><h3 lang="ko">{item.ko}</h3><strong>{item.zh}</strong><p>{item.note}</p></article>)}</div></div>}
          </section>
        </section>

        <aside className="resource-notes netdisk-access">
          <Cloud size={25} />
          <h2>百度网盘原资料</h2>
          <p>打开包含 79 个文件的原始分享页，可在百度网盘内查看支持预览的文件。</p>
          <div className="netdisk-code"><span>提取码</span><code>rkyk</code></div>
          <a className="primary-button full-button" href={netdiskUrl} target="_blank" rel="noreferrer"><ExternalLink size={16} />打开百度网盘</a>
          <ul><li>分享链接在新页面打开，不影响当前学习进度。</li><li>原文件能否预览由百度网盘中的文件状态决定。</li><li>网页不再提供无法打开的临时文件下载。</li><li>离线 ZIP 只包含整理后的可用学习内容。</li></ul>
        </aside>
      </div>
    </div>
  )
}
