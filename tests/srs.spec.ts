import { describe, it, expect } from 'vitest'
import { reviewCard, createCard, isCardDue, getNextReviewLabel } from '../src/utils/srs'
import type { VocabCardState } from '../src/types/progress'

describe('createCard', () => {
  it('should create a fresh card due immediately', () => {
    const card = createCard(1000)
    expect(card.ease).toBe(2.5)
    expect(card.interval).toBe(0)
    expect(card.reps).toBe(0)
    expect(card.lapses).toBe(0)
    expect(card.due).toBe(1000)
  })
})

describe('reviewCard', () => {
  const freshCard: VocabCardState = {
    ease: 2.5,
    interval: 0,
    reps: 0,
    lapses: 0,
    due: 0,
  }

  it('should reset interval on "again"', () => {
    const result = reviewCard(freshCard, 'again', 1000)
    expect(result.interval).toBe(0)
    expect(result.lapses).toBe(1)
    expect(result.due).toBe(1000) // due immediately
  })

  it('should set interval to 1 after first "good"', () => {
    const result = reviewCard(freshCard, 'good', 1000)
    expect(result.interval).toBe(1)
    expect(result.reps).toBe(1)
    expect(result.due).toBe(1000 + 86_400_000)
  })

  it('should set interval to 6 after second "good"', () => {
    const afterFirst = reviewCard(freshCard, 'good', 1000)
    const result = reviewCard(afterFirst, 'good', 1000)
    expect(result.interval).toBe(6)
    expect(result.reps).toBe(2)
  })

  it('should increase ease on "easy"', () => {
    const card: VocabCardState = { ...freshCard, reps: 2, interval: 6 }
    const result = reviewCard(card, 'easy', 1000)
    expect(result.ease).toBeGreaterThan(2.5)
    expect(result.interval).toBeGreaterThanOrEqual(6)
  })

  it('should decrease ease on "again"', () => {
    const card: VocabCardState = { ease: 3.0, interval: 10, reps: 5, lapses: 0, due: 0 }
    const result = reviewCard(card, 'again', 1000)
    expect(result.ease).toBeLessThan(3.0)
  })

  it('should not drop ease below 1.3', () => {
    const card: VocabCardState = { ease: 1.3, interval: 0, reps: 10, lapses: 10, due: 0 }
    const result = reviewCard(card, 'again', 1000)
    expect(result.ease).toBeGreaterThanOrEqual(1.3)
  })
})

describe('isCardDue', () => {
  it('should return true for past-due cards', () => {
    const card: VocabCardState = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 1000 }
    expect(isCardDue(card, 2000)).toBe(true)
  })

  it('should return false for future cards', () => {
    const card: VocabCardState = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 3000 }
    expect(isCardDue(card, 2000)).toBe(false)
  })
})

describe('getNextReviewLabel', () => {
  it('should return "现在" for interval 0', () => {
    const card: VocabCardState = { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0 }
    expect(getNextReviewLabel(card)).toBe('现在')
  })

  it('should return "明天" for interval 1', () => {
    const card: VocabCardState = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0 }
    expect(getNextReviewLabel(card)).toBe('明天')
  })

  it('should return weeks for intervals >= 7', () => {
    const card: VocabCardState = { ease: 2.5, interval: 14, reps: 3, lapses: 0, due: 0 }
    expect(getNextReviewLabel(card)).toBe('2 周后')
  })
})
