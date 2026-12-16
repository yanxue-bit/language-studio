export type GoalId = 'conversation' | 'travel' | 'media' | 'topik' | 'fluent'

export interface LearningGoal {
  id: GoalId
  title: string
  horizon: string
  description: string
  grammarBranches: string[]
  vocabularyDirectory: '场景' | '韩国旅行' | 'K-pop' | 'TOPIK 1'
  applicationCategory: '全部' | '生活场景' | 'K-drama' | 'K-pop'
}

export const learningGoals: LearningGoal[] = [
  { id: 'conversation', title: '基础对话与沟通', horizon: '3 个月短期目标', description: '先完成自我介绍、点单、购物、问路，再逐步扩展到日常表达。', grammarBranches: ['句子骨架', '助词系统', '时态与敬语'], vocabularyDirectory: '场景', applicationCategory: '生活场景' },
  { id: 'travel', title: '韩国旅行沟通', horizon: '按出行时间准备', description: '优先机场、住宿、交通、餐厅、购物与紧急求助表达。', grammarBranches: ['助词系统', '否定与能力', '时态与敬语'], vocabularyDirectory: '韩国旅行', applicationCategory: '生活场景' },
  { id: 'media', title: '韩剧与偶像内容', horizon: '兴趣驱动长期积累', description: '先理解高频口语，再拆解歌词、舞台与粉丝文化表达。', grammarBranches: ['句子连接', '时态与敬语', '句子骨架'], vocabularyDirectory: 'K-pop', applicationCategory: 'K-drama' },
  { id: 'topik', title: 'TOPIK 考级', horizon: '按目标级别规划', description: '系统补齐助词、连接与修饰结构，结合阅读和听力练习。', grammarBranches: ['句子连接', '助词系统', '否定与能力'], vocabularyDirectory: 'TOPIK 1', applicationCategory: '全部' },
  { id: 'fluent', title: '无障碍沟通', horizon: '长期最终目标', description: '不限定知识上限，围绕真实沟通不断扩展语法、词汇和文化语用。', grammarBranches: ['句子骨架', '助词系统', '时态与敬语', '否定与能力', '句子连接'], vocabularyDirectory: '场景', applicationCategory: '全部' },
]

export const getGoal = (id: GoalId) => learningGoals.find((goal) => goal.id === id) ?? learningGoals[0]
