// ============================================================
// 核心内容类型 — Content Types
// ============================================================

export type LevelId = 'a1' | 'a2' | 'b1'

export interface LevelMeta {
  id: LevelId
  titleZh: string // 初级 A1
  titleFr: string // Niveau A1
  color: string // #67C23A
  unitCount: number
  description: string
}

export interface Unit {
  id: string // 'a1-u05'
  level: LevelId
  number: number // 1..12
  themeFr: string // 'En ville'
  themeZh: string // '城市与方向'
  canDo: string[] // ['能问路并指路', ...]
  phonetique?: string // '连读 liaisons [z]'
  culture?: {
    title: string
    content: string // markdown
  }
  grammarIds: string[] // reference to grammar points
}

// ============================================================
// 语法 — Grammar
// ============================================================

export interface GrammarPoint {
  id: string // 'a1-u05-g01'
  unitId: string
  title: string // 'aller + à : 去某个地方'
  pattern?: string // 'je vais / tu vas / il va…'
  rulesMd: string // markdown body
  examples: {
    fr: string
    zh: string
  }[]
  caution?: string // 常见错误提示
  relatedExercises: string[] // exercise ids
}

// ============================================================
// 词汇 — Vocabulary
// ============================================================

export interface VocabItem {
  id: string // 'a1-u05-w01'
  word: string // 'la gare'
  pos: 'n.m' | 'n.f' | 'v' | 'adj' | 'adv' | 'prep' | 'conj' | 'expr' | 'pron'
  translation: string // '火车站'
  example: string // 'Je vais à la gare.'
  exampleZh: string // '我去火车站。'
  audio: string // '/audio/a1/u05/word-01.mp3'
  category: string // '交通' — used for filtering
  gender?: 'm' | 'f' // for nouns
  related?: string[] // synonym/antonym ids
}

// ============================================================
// 阅读 — Reading
// ============================================================

export interface ReadingMaterial {
  id: string // 'a1-u05-r01'
  unitId: string
  title: string
  content: string // markdown
  source?: string
  wordCount: number
  difficulty: string // CEFR level
  vocabulary: string[] // referenced vocab item ids
  questions: {
    id: string
    type: 'mcq' | 'true-false'
    prompt: string
    options: string[]
    correctIndex: number
    explanationZh?: string
  }[]
}

// ============================================================
// 听力 — Listening
// ============================================================

export interface ListeningMaterial {
  id: string // 'a1-u05-l01'
  unitId: string
  title: string
  description: string
  audioSrc: string // '/audio/a1/u05/lesson-01.mp3'
  transcript?: string // full text (hidden during first play)
  duration: number // seconds
  questions: {
    id: string
    prompt: string
    options: string[]
    correctIndex: number
    cueAt?: number // seconds — optional auto-skip timestamp
  }[]
  dictation?: {
    segments: {
      text: string
      start: number // seconds
      end: number
    }[]
  }
}

// ============================================================
// 单元数据包 — Unit Bundle (loaded at once)
// ============================================================

export interface UnitBundle {
  unit: Unit
  vocab: VocabItem[]
  grammar: GrammarPoint[]
  reading: ReadingMaterial | null
  listening: ListeningMaterial | null
  exerciseIds: string[]
}
