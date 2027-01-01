// ============================================================
// 进度 Store — XP、连续天数、练习记录、单元完成度
// Pinia 4 Composition API style
// ============================================================
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { PersistedProgress, VocabCardState } from '@/types/progress'

const STORAGE_KEY = 'fle-progress'

function defaultProgress(): PersistedProgress {
  return {
    version: 1,
    xp: 0,
    streak: { current: 0, lastDay: '' },
    dailyGoal: 20,
    exercises: {},
    grammarViewed: {},
    vocabMastery: {},
    unitSections: {},
    lastReviewedAt: {},
  }
}

function load(): PersistedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed.version === 1) return parsed
    }
  } catch { /* ignore */ }
  return defaultProgress()
}

function save(state: PersistedProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch { /* quota exceeded */ }
}

const initial = load()

export const useProgressStore = defineStore('progress', () => {
  // ---- State ----
  const xp = ref(initial.xp)
  const streak = ref({ ...initial.streak })
  const dailyGoal = ref(initial.dailyGoal)
  const exercises = ref({ ...initial.exercises })
  const grammarViewed = ref({ ...initial.grammarViewed })
  const vocabMastery = ref({ ...initial.vocabMastery })
  const unitSections = ref(structuredClone(initial.unitSections))
  const lastReviewedAt = ref({ ...initial.lastReviewedAt })

  // ---- Getters ----
  const unitCompletion = computed(() => (unitId: string): number => {
    const sections = unitSections.value[unitId]
    if (!sections || sections.length === 0) return 0
    return Math.round((sections.length / 6) * 100)
  })

  const isUnitUnlocked = computed(() => (_unitId: string, prevUnitId?: string): boolean => {
    if (!prevUnitId) return true
    const completion = unitSections.value[prevUnitId]?.length ?? 0
    return completion >= 5
  })

  const dueCards = computed(() => {
    const now = Date.now()
    return Object.entries(vocabMastery.value)
      .filter(([, card]) => card.due <= now)
      .map(([id]) => id)
  })

  const todayXp = computed(() => {
    const today = new Date().toISOString().slice(0, 10)
    return Object.values(exercises.value)
      .filter(e => new Date(e.completedAt).toISOString().slice(0, 10) === today)
      .reduce((sum, e) => sum + Math.round((e.lastResult / 100) * 20), 0)
  })

  // ---- Actions ----
  function persist() {
    const state: PersistedProgress = {
      version: 1,
      xp: xp.value,
      streak: { ...streak.value },
      dailyGoal: dailyGoal.value,
      exercises: { ...exercises.value },
      grammarViewed: { ...grammarViewed.value },
      vocabMastery: { ...vocabMastery.value },
      unitSections: structuredClone(unitSections.value),
      lastReviewedAt: { ...lastReviewedAt.value },
    }
    save(state)
  }

  function updateStreak() {
    const today = new Date().toISOString().slice(0, 10)
    if (streak.value.lastDay === today) return

    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)
    if (streak.value.lastDay === yesterday) {
      streak.value.current++
    } else {
      streak.value.current = 1
    }
    streak.value.lastDay = today
  }

  function reportExercise(exerciseId: string, score: number) {
    const existing = exercises.value[exerciseId]
    const now = Date.now()

    const today = new Date().toISOString().slice(0, 10)
    const lastDone = existing ? new Date(existing.completedAt).toISOString().slice(0, 10) : ''

    if (existing) {
      existing.attempts++
      existing.lastResult = score
      if (score > existing.bestScore) existing.bestScore = score
      existing.completedAt = now
    } else {
      exercises.value[exerciseId] = {
        bestScore: score,
        attempts: 1,
        lastResult: score,
        completedAt: now,
      }
    }

    if (lastDone !== today) {
      xp.value += Math.round((score / 100) * 20)
    }
    updateStreak()
    persist()
  }

  function markSectionDone(unitId: string, section: string) {
    if (!unitSections.value[unitId]) {
      unitSections.value[unitId] = []
    }
    if (!unitSections.value[unitId].includes(section)) {
      unitSections.value[unitId] = [...unitSections.value[unitId], section]
    }
    persist()
  }

  function markGrammarViewed(grammarId: string) {
    grammarViewed.value[grammarId] = Date.now()
    persist()
  }

  function updateVocabCard(wordId: string, card: VocabCardState) {
    vocabMastery.value[wordId] = card
    lastReviewedAt.value[wordId] = Date.now()
    persist()
  }

  function exportData(): string {
    const state: PersistedProgress = {
      version: 1,
      xp: xp.value,
      streak: { ...streak.value },
      dailyGoal: dailyGoal.value,
      exercises: { ...exercises.value },
      grammarViewed: { ...grammarViewed.value },
      vocabMastery: { ...vocabMastery.value },
      unitSections: structuredClone(unitSections.value),
      lastReviewedAt: { ...lastReviewedAt.value },
    }
    return JSON.stringify(state, null, 2)
  }

  function importData(json: string): boolean {
    try {
      const parsed = JSON.parse(json)
      if (parsed.version === 1) {
        xp.value = parsed.xp
        streak.value = parsed.streak
        dailyGoal.value = parsed.dailyGoal
        exercises.value = parsed.exercises
        grammarViewed.value = parsed.grammarViewed
        vocabMastery.value = parsed.vocabMastery
        unitSections.value = parsed.unitSections
        lastReviewedAt.value = parsed.lastReviewedAt
        persist()
        return true
      }
      return false
    } catch {
      return false
    }
  }

  function resetAll() {
    const d = defaultProgress()
    xp.value = d.xp
    streak.value = d.streak
    dailyGoal.value = d.dailyGoal
    exercises.value = d.exercises
    grammarViewed.value = d.grammarViewed
    vocabMastery.value = d.vocabMastery
    unitSections.value = d.unitSections
    lastReviewedAt.value = d.lastReviewedAt
    persist()
  }

  return {
    // State
    xp, streak, dailyGoal, exercises, grammarViewed, vocabMastery, unitSections, lastReviewedAt,
    // Getters
    unitCompletion, isUnitUnlocked, dueCards, todayXp,
    // Actions
    reportExercise, markSectionDone, markGrammarViewed, updateVocabCard,
    updateStreak, exportData, importData, resetAll,
  }
})
