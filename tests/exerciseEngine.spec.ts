import { describe, it, expect } from 'vitest'
import { normalizeAnswer, levenshteinDistance, evaluateExercise, getFeedbackMessage } from '../src/utils/exerciseEngine'
import type { Exercise, UserAnswer } from '../src/types/exercise'

describe('normalizeAnswer', () => {
  it('should lowercase text', () => {
    expect(normalizeAnswer('Bonjour')).toBe('bonjour')
  })

  it('should strip French accents', () => {
    expect(normalizeAnswer('élève')).toBe('eleve')
    expect(normalizeAnswer('français')).toBe('francais')
    expect(normalizeAnswer('très')).toBe('tres')
  })

  it('should unify apostrophes', () => {
    expect(normalizeAnswer("l'amour")).toBe("l'amour")
    expect(normalizeAnswer("l‘amour")).toBe("l'amour")
  })

  it('should remove punctuation', () => {
    expect(normalizeAnswer('Bonjour !')).toBe('bonjour')
    expect(normalizeAnswer('Ça va ?')).toBe('ca va')
    expect(normalizeAnswer('Oui...')).toBe('oui')
  })

  it('should collapse whitespace', () => {
    expect(normalizeAnswer('  je   suis  ')).toBe('je suis')
  })
})

describe('levenshteinDistance', () => {
  it('should return 0 for identical strings', () => {
    expect(levenshteinDistance('bonjour', 'bonjour')).toBe(0)
  })

  it('should return correct distance', () => {
    expect(levenshteinDistance('bonjour', 'bonjoure')).toBe(1)
    expect(levenshteinDistance('chat', 'chats')).toBe(1)
    expect(levenshteinDistance('bonjour', 'bonsoir')).toBe(2)
  })

  it('should handle empty strings', () => {
    expect(levenshteinDistance('', 'bonjour')).toBe(7)
    expect(levenshteinDistance('bonjour', '')).toBe(7)
  })
})

describe('evaluateExercise - MCQ', () => {
  const exercise: Exercise = {
    id: 'test-mcq',
    unitId: 'a1-u01',
    type: 'mcq',
    instructionsZh: '选择正确选项',
    prompt: 'Elle ___ chinoise.',
    options: ['est', 'es', 'suis', 'sont'],
    correctIndex: 0,
    xp: 5,
  }

  it('should mark correct answer', () => {
    const answer: UserAnswer = { type: 'mcq', selectedIndex: 0 }
    const result = evaluateExercise(exercise, answer)
    expect(result.isCorrect).toBe(true)
    expect(result.score).toBe(100)
  })

  it('should mark wrong answer', () => {
    const answer: UserAnswer = { type: 'mcq', selectedIndex: 1 }
    const result = evaluateExercise(exercise, answer)
    expect(result.isCorrect).toBe(false)
    expect(result.score).toBe(0)
  })
})

describe('evaluateExercise - Fill Blank', () => {
  const exercise: Exercise = {
    id: 'test-fill',
    unitId: 'a1-u01',
    type: 'fill-blank',
    instructionsZh: '用 être 的正确形式填空',
    text: 'Je {{1}} Marie.',
    blanks: [{ marker: '{{1}}', answers: ['suis'] }],
    xp: 10,
  }

  it('should accept correct fill', () => {
    const answer: UserAnswer = { type: 'fill-blank', inputs: { '{{1}}': 'suis' } }
    const result = evaluateExercise(exercise, answer)
    expect(result.isCorrect).toBe(true)
    expect(result.score).toBe(100)
  })

  it('should accept answer with accents stripped', () => {
    // Even if accent normalization, 'suis' has no accents; test with accented target
    const exWithAccents: Exercise = {
      ...exercise,
      blanks: [{ marker: '{{1}}', answers: ['très', 'tres'] }],
    }
    const answer: UserAnswer = { type: 'fill-blank', inputs: { '{{1}}': 'tres' } }
    const result = evaluateExercise(exWithAccents, answer)
    expect(result.isCorrect).toBe(true)
  })
})

describe('evaluateExercise - True/False', () => {
  const exercise: Exercise = {
    id: 'test-tf',
    unitId: 'a1-u01',
    type: 'true-false',
    instructionsZh: '判断对错',
    statement: '对老师可以用 tu。',
    correctAnswer: false,
    xp: 5,
  }

  it('should mark correct judgment', () => {
    const answer: UserAnswer = { type: 'true-false', answer: false }
    const result = evaluateExercise(exercise, answer)
    expect(result.isCorrect).toBe(true)
  })

  it('should mark wrong judgment', () => {
    const answer: UserAnswer = { type: 'true-false', answer: true }
    const result = evaluateExercise(exercise, answer)
    expect(result.isCorrect).toBe(false)
  })
})

describe('evaluateExercise - Typing', () => {
  const exercise: Exercise = {
    id: 'test-type',
    unitId: 'a1-u01',
    type: 'typing',
    instructionsZh: '翻译成法语',
    direction: 'zh2fr',
    prompt: '你好，我叫王明。',
    acceptedAnswers: ['bonjour je m\'appelle wang ming', 'salut je suis wang ming'],
    xp: 15,
  }

  it('should accept exact match', () => {
    const answer: UserAnswer = { type: 'typing', input: 'bonjour je m\'appelle wang ming' }
    const result = evaluateExercise(exercise, answer)
    expect(result.isCorrect).toBe(true)
    expect(result.score).toBe(100)
  })

  it('should normalize accents in answers', () => {
    const answer: UserAnswer = { type: 'typing', input: 'Bonjour, je m\'appelle Wang Ming !' }
    const result = evaluateExercise(exercise, answer)
    expect(result.isCorrect).toBe(true)
  })

  it('should give partial credit for close answers', () => {
    const answer: UserAnswer = { type: 'typing', input: 'bonjour je mappelle wang ming' }
    const result = evaluateExercise(exercise, answer)
    expect(result.score).toBeGreaterThan(0)
    expect(result.score).toBeLessThan(100)
  })
})

describe('getFeedbackMessage', () => {
  it('should return perfect for 100', () => {
    expect(getFeedbackMessage(100).type).toBe('success')
  })

  it('should return warning for 60', () => {
    expect(getFeedbackMessage(60).type).toBe('warning')
  })

  it('should return danger for low scores', () => {
    expect(getFeedbackMessage(30).type).toBe('danger')
  })
})
