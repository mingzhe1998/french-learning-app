// ============================================================
// 进度持久化类型 — Progress Types
// ============================================================

export type Grade = 'again' | 'hard' | 'good' | 'easy'

export interface VocabCardState {
  ease: number // SM-2 ease factor (default 2.5)
  interval: number // days
  reps: number
  lapses: number
  due: number // epoch ms
  lastGrade?: Grade
}

export interface ExerciseRecord {
  bestScore: number // 0–100
  attempts: number
  lastResult: number // 0–100
  completedAt: number
}

export interface PersistedProgress {
  version: 1
  xp: number
  streak: {
    current: number
    lastDay: string // '2026-08-02'
  }
  dailyGoal: number // default 20 XP
  exercises: Record<string, ExerciseRecord>
  grammarViewed: Record<string, number> // grammarId → timestamp
  vocabMastery: Record<string, VocabCardState>
  unitSections: Record<string, string[]> // unitId → completed section ids
  lastReviewedAt: Record<string, number> // per-word last review
}
