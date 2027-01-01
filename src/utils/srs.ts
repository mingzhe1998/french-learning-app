// ============================================================
// SM-2 间隔重复算法 — Spaced Repetition Scheduler
// Pure functions, unit-tested
// ============================================================
import type { VocabCardState, Grade } from '@/types/progress'

export function reviewCard(
  card: VocabCardState,
  grade: Grade,
  now: number = Date.now()
): VocabCardState {
  const quality = { again: 1, hard: 3, good: 4, easy: 5 }[grade]
  const q = quality

  // SM-2 ease factor update
  const ease = Math.max(
    1.3,
    card.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  )

  const lapses = card.lapses + (grade === 'again' ? 1 : 0)
  const reps = card.reps + 1

  // SM-2 interval calculation
  let interval: number
  if (grade === 'again') {
    interval = 0
  } else if (grade === 'hard') {
    interval = Math.max(1, Math.round(card.interval * 1.2))
  } else if (reps === 1) {
    interval = 1
  } else if (reps === 2) {
    interval = 6
  } else {
    interval = Math.round(card.interval * ease)
  }

  return {
    ease,
    interval,
    lapses,
    reps,
    due: now + interval * 86_400_000,
    lastGrade: grade,
  }
}

/**
 * Create a fresh VocabCardState for a new word.
 */
export function createCard(now: number = Date.now()): VocabCardState {
  return {
    ease: 2.5,
    interval: 0,
    reps: 0,
    lapses: 0,
    due: now, // due immediately — user should review right away
  }
}

/**
 * Check if a card is due for review.
 */
export function isCardDue(card: VocabCardState, now: number = Date.now()): boolean {
  return card.due <= now
}

/**
 * Get the next review time as a human-readable string.
 */
export function getNextReviewLabel(card: VocabCardState): string {
  const days = card.interval
  if (days === 0) return '现在'
  if (days === 1) return '明天'
  if (days < 7) return `${days} 天后`
  if (days < 30) return `${Math.round(days / 7)} 周后`
  if (days < 365) return `${Math.round(days / 30)} 个月后`
  return `${Math.round(days / 365)} 年后`
}
