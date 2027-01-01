// ============================================================
// 进度助手 — Unit unlock logic, completion helpers
// ============================================================
import { computed } from 'vue'
import { useProgressStore } from '@/stores/progress'
import { getLevels } from '@/data'

export function useProgress() {
  const store = useProgressStore()

  /**
   * Check if a specific unit is unlocked.
   * Unit 1 of each level is always unlocked.
   * Subsequent units unlock when the previous unit is ≥80% complete.
   */
  function isUnitUnlocked(levelId: string, unitNumber: number): boolean {
    if (unitNumber === 1) return true
    const prevUnitId = `${levelId}-u${String(unitNumber - 1).padStart(2, '0')}`
    return store.unitCompletion(prevUnitId) >= 80
  }

  /**
   * Get all unlocked units for a level.
   */
  function getUnlockedUnits(levelId: string): number[] {
    const level = getLevels().find(l => l.id === levelId)
    if (!level) return []
    const unlocked: number[] = []
    for (let i = 1; i <= level.unitCount; i++) {
      if (isUnitUnlocked(levelId, i)) unlocked.push(i)
      else break // stop at first locked unit
    }
    return unlocked
  }

  /**
   * Level completion percentage.
   */
  function levelCompletion(levelId: string): number {
    const level = getLevels().find(l => l.id === levelId)
    if (!level || level.unitCount === 0) return 0
    let total = 0
    for (let i = 1; i <= level.unitCount; i++) {
      const unitId = `${levelId}-u${String(i).padStart(2, '0')}`
      total += store.unitCompletion(unitId)
    }
    return Math.round(total / level.unitCount)
  }

  const todayGoalPercent = computed(() => {
    return Math.min(100, Math.round((store.todayXp / store.dailyGoal) * 100))
  })

  return {
    isUnitUnlocked,
    getUnlockedUnits,
    levelCompletion,
    todayGoalPercent,
    store,
  }
}
