// ============================================================
// 可扩展的题型系统 — Extensible Exercise Types
// 新增题型 = 添加接口 + 组件 + registry 注册
// ============================================================

export type ExerciseType =
  | 'mcq'
  | 'fill-blank'
  | 'matching'
  | 'ordering'
  | 'true-false'
  | 'dictation'
  | 'listening-choice'
  | 'typing'

// ---- 基础接口 ----

interface ExerciseBase {
  id: string // 'a1-u05-e03'
  unitId: string
  type: ExerciseType
  instructionsZh: string
  audio?: string // for listening types
  tags?: string[] // ['grammar:aller', 'vocab:transport']
  xp: number // XP awarded on completion
}

// ---- 选择题 ----

export interface MCQExercise extends ExerciseBase {
  type: 'mcq'
  prompt: string
  options: string[]
  correctIndex: number
  explanationZh?: string
}

// ---- 填空题 ----

export interface FillBlankExercise extends ExerciseBase {
  type: 'fill-blank'
  text: string // 'Je ___ (aller) à la gare.'
  blanks: {
    marker: string // unique token '{{1}}'
    answers: string[] // accepted ['vais']
    hint?: string // 'aller 的第一人称'
  }[]
}

// ---- 配对题 ----

export interface MatchingExercise extends ExerciseBase {
  type: 'matching'
  pairs: {
    left: string
    right: string
  }[]
}

// ---- 排序题 ----

export interface OrderingExercise extends ExerciseBase {
  type: 'ordering'
  items: string[] // correct order — client shuffles
  context?: string // '将下列句子排成正确的对话'
}

// ---- 判断题 ----

export interface TrueFalseExercise extends ExerciseBase {
  type: 'true-false'
  statement: string
  correctAnswer: boolean
  explanationZh?: string
}

// ---- 听写题 ----

export interface DictationExercise extends ExerciseBase {
  type: 'dictation'
  segments: {
    text: string
    start: number
    end: number
    hint?: string // first 2 letters
  }[]
}

// ---- 听力选择题 ----

export interface ListeningChoiceExercise extends ExerciseBase {
  type: 'listening-choice'
  audioSrc: string
  questions: {
    prompt: string
    options: string[]
    correctIndex: number
    cueAt?: number // seconds
  }[]
}

// ---- 输入翻译题 ----

export interface TypingExercise extends ExerciseBase {
  type: 'typing'
  direction: 'zh2fr' | 'fr2zh' // 看中文输入法语 / 看法语输入中文
  prompt: string
  acceptedAnswers: string[] // multiple acceptable translations
  strictAccents?: boolean // 是否严格要求重音
}

// ---- 联合类型 ----

export type Exercise =
  | MCQExercise
  | FillBlankExercise
  | MatchingExercise
  | OrderingExercise
  | TrueFalseExercise
  | DictationExercise
  | ListeningChoiceExercise
  | TypingExercise

// ---- 用户答题结果 ----

export interface ExerciseResult {
  exerciseId: string
  type: ExerciseType
  score: number // 0–100
  answers: UserAnswer[]
  timeSpent: number // seconds
  completedAt: number
}

export type UserAnswer =
  | { type: 'mcq'; selectedIndex: number }
  | { type: 'fill-blank'; inputs: Record<string, string> }
  | { type: 'matching'; pairs: [string, string][] }
  | { type: 'ordering'; order: number[] }
  | { type: 'true-false'; answer: boolean }
  | { type: 'dictation'; inputs: string[] }
  | { type: 'listening-choice'; selectedIndices: number[] }
  | { type: 'typing'; input: string }
