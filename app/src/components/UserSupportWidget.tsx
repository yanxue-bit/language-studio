import { useEffect, useRef, useState, type FormEvent } from 'react'
import { BookOpenText, Bug, CheckCircle2, ChevronDown, ChevronRight, Code2, Folder, FolderOpen, HeartHandshake, Info, LoaderCircle, MessageSquareText, MousePointer2, Send, UsersRound, X } from 'lucide-react'
import { submitFeedback, type FeedbackCategory } from '@/lib/auth'

type RootFolder = 'feedback' | 'guide' | 'developer' | 'treehole'

const categories: { id: FeedbackCategory; label: string; description: string; icon: typeof Info }[] = [
  { id: 'info_error', label: '信息错误', description: '单词、语法、人物或资料内容有误', icon: Info },
  { id: 'usability', label: '使用不便', description: '操作不顺手，或功能不够清楚', icon: MousePointer2 },
  { id: 'bug', label: '这有 BUG', description: '页面异常、功能失效或显示错误', icon: Bug },
]

const emptyDrafts: Record<FeedbackCategory, string> = { info_error: '', usability: '', bug: '' }

export default function UserSupportWidget() {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<RootFolder | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<FeedbackCategory | null>(null)
  const [drafts, setDrafts] = useState(emptyDrafts)
  const [busyCategory, setBusyCategory] = useState<FeedbackCategory | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const toggleRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open) closeRef.current?.focus()
  }, [open])

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !open) return
      setOpen(false)
      toggleRef.current?.focus()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open])

  const toggleRoot = (folder: RootFolder) => {
    setExpanded((current) => current === folder ? null : folder)
    setError('')
    setSuccess('')
  }

  const selectCategory = (category: FeedbackCategory) => {
    setSelectedCategory((current) => current === category ? null : category)
    setError('')
    setSuccess('')
  }

  const submit = async (event: FormEvent, category: FeedbackCategory) => {
    event.preventDefault()
    const message = drafts[category].trim()
    if (!message) {
      setError('请先写下具体反馈，再提交。')
      return
    }
    setBusyCategory(category)
    setError('')
    setSuccess('')
    try {
      await submitFeedback(category, message)
      setDrafts((current) => ({ ...current, [category]: '' }))
      setSuccess('反馈已提交，感谢你帮自习室变得更好。')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '反馈暂时未能提交，请稍后重试。')
    } finally {
      setBusyCategory(null)
    }
  }

  return (
    <aside className="support-widget" aria-label="帮助与反馈">
      {open && <section className="support-panel" id="user-support-panel" role="dialog" aria-modal="false" aria-labelledby="support-title">
        <header className="support-panel-header">
          <div><span className="section-index">HELP & FEEDBACK</span><h2 id="support-title">一起完善自习室</h2><p>选择一个文件夹，找到你需要的内容。</p></div>
          <button ref={closeRef} className="icon-button" type="button" aria-label="关闭帮助与反馈" onClick={() => { setOpen(false); toggleRef.current?.focus() }}><X size={19} /></button>
        </header>

        <div className="support-folder-tree">
          <div className="support-root-folder">
            <button className={expanded === 'feedback' ? 'support-folder-button active' : 'support-folder-button'} type="button" aria-expanded={expanded === 'feedback'} onClick={() => toggleRoot('feedback')}>
              {expanded === 'feedback' ? <FolderOpen size={19} /> : <Folder size={19} />}<span><strong>我要反馈</strong><small>告诉我们你遇到的问题</small></span>{expanded === 'feedback' ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            {expanded === 'feedback' && <div className="support-subfolders">
              {categories.map(({ id, label, description, icon: Icon }) => <div className="support-subfolder" key={id}>
                <button className={selectedCategory === id ? 'support-category-button active' : 'support-category-button'} type="button" aria-expanded={selectedCategory === id} onClick={() => selectCategory(id)}>
                  {selectedCategory === id ? <FolderOpen size={17} /> : <Folder size={17} />}<Icon size={15} /><span>{label}</span>{selectedCategory === id ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                </button>
                {selectedCategory === id && <form className="support-feedback-form" onSubmit={(event) => { void submit(event, id) }}>
                  <label htmlFor={`feedback-${id}`}>{description}<span>必填</span></label>
                  <textarea id={`feedback-${id}`} value={drafts[id]} onChange={(event) => { setDrafts((current) => ({ ...current, [id]: event.target.value })); setError(''); setSuccess('') }} placeholder="请写下具体情况，方便我们准确定位…" required maxLength={2000} rows={5} disabled={busyCategory === id} autoFocus />
                  <div className="support-character-count"><span>提交后可在管理员的“反馈待处理”中查看</span><span>{drafts[id].length} / 2000</span></div>
                  {error && <p className="support-form-message error" role="alert">{error}</p>}
                  {success && <p className="support-form-message success" role="status"><CheckCircle2 size={15} />{success}</p>}
                  <button className="primary-button support-submit" type="submit" disabled={busyCategory === id || !drafts[id].trim()}>{busyCategory === id ? <LoaderCircle size={16} className="spin" /> : <Send size={16} />}{busyCategory === id ? '正在提交…' : `提交${label}反馈`}</button>
                </form>}
              </div>)}
            </div>}
          </div>

          <div className="support-root-folder">
            <button className={expanded === 'guide' ? 'support-folder-button active' : 'support-folder-button'} type="button" aria-expanded={expanded === 'guide'} onClick={() => toggleRoot('guide')}>
              {expanded === 'guide' ? <FolderOpen size={19} /> : <Folder size={19} />}<BookOpenText size={17} /><span><strong>使用说明</strong></span>{expanded === 'guide' ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            {expanded === 'guide' && <div className="support-placeholder">暂未添加内容</div>}
          </div>

          <div className="support-root-folder">
            <button className={expanded === 'developer' ? 'support-folder-button active' : 'support-folder-button'} type="button" aria-expanded={expanded === 'developer'} onClick={() => toggleRoot('developer')}>
              {expanded === 'developer' ? <FolderOpen size={19} /> : <Folder size={19} />}<Code2 size={17} /><span><strong>开发者说</strong></span>{expanded === 'developer' ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            {expanded === 'developer' && <div className="support-placeholder">hello我看到你了</div>}
          </div>

          <div className="support-root-folder">
            <button className={expanded === 'treehole' ? 'support-folder-button active' : 'support-folder-button'} type="button" aria-expanded={expanded === 'treehole'} onClick={() => toggleRoot('treehole')}>
              {expanded === 'treehole' ? <FolderOpen size={19} /> : <Folder size={19} />}<HeartHandshake size={17} /><span><strong>树洞</strong></span>{expanded === 'treehole' ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            {expanded === 'treehole' && <div className="support-placeholder support-treehole-link">
              <p>把想说的话留给管理员，进入后台「与用户」查看。</p>
              <button className="soft-button" type="button" onClick={() => { window.location.hash = 'admin' }}><UsersRound size={16} />前往管理员区的「与用户」</button>
            </div>}
          </div>
        </div>
        <footer className="support-panel-footer"><MessageSquareText size={14} /><span>反馈会绑定当前账户，仅用于改进学习体验。</span></footer>
      </section>}
      <button ref={toggleRef} className={open ? 'support-widget-toggle active' : 'support-widget-toggle'} type="button" aria-expanded={open} aria-controls="user-support-panel" onClick={() => setOpen((current) => !current)}><MessageSquareText size={19} /><span>帮助与反馈</span></button>
    </aside>
  )
}
