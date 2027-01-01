// ============================================================
// 练习评估引擎 — Exercise Evaluator
// 法语容错：去重音、统一撇号、忽略标点、模糊匹配
// ============================================================
import type { Exercise, UserAnswer } from '@/types/exercise'

// ---- 文本标准化 ----

/**
 * Normalize French text for accent/typo-tolerant comparison.
 * - Strip accents (crème → creme)
 * - Unify apostrophes (l'amour → l'amour)
 * - Remove punctuation
 * - Collapse whitespace
 * - Lowercase
 */
export function normalizeAnswer(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .replace(/[‘’‚‛′‵`´]/g, "'") // unify apostrophes
    .replace(/['']/g, "'")
    .replace(/[.,!?;:…"«»()\-—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Levenshtein distance for fuzzy matching (dictation feedback)
 */
export function levenshteinDistance(a: string, b: string): number {
  const m = a.length
  const n = b.length
  if (m === 0) return n
  if (n === 0) return m

  const prev = Array.from({ length: n + 1 }, (_, i) => i)
  const curr = new Array(n + 1)

  for (let i = 1; i <= m; i++) {
    curr[0] = i
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(
        prev[j] + 1,       // deletion
        curr[j - 1] + 1,   // insertion
        prev[j - 1] + cost // substitution
      )
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j]
  }
  return prev[n]
}

// ---- Per-type evaluators ----

function evaluateMCQ(exercise: { correctIndex: number }, answer: { selectedIndex: number }): boolean {
  return answer.selectedIndex === exercise.correctIndex
}

function evaluateFillBlank(
  exercise: { blanks: { marker: string; answers: string[] }[] },
  answer: { inputs: Record<string, string> }
): { correct: number; total: number; results: Record<string, boolean> } {
  const results: Record<string, boolean> = {}
  let correct = 0

  for (const blank of exercise.blanks) {
    const userInput = answer.inputs[blank.marker] ?? ''
    const normalizedInput = normalizeAnswer(userInput)
    const isCorrect = blank.answers.some(a => normalizeAnswer(a) === normalizedInput)
    results[blank.marker] = isCorrect
    if (isCorrect) correct++
  }

  return { correct, total: exercise.blanks.length, results }
}

function evaluateMatching(
  exercise: { pairs: { left: string; right: string }[] },
  answer: { pairs: [string, string][] }
): { correct: number; total: number } {
  let correct = 0
  for (const [left, right] of answer.pairs) {
    const match = exercise.pairs.find(p => p.left === left && p.right === right)
    if (match) correct++
  }
  return { correct, total: exercise.pairs.length }
}

function evaluateOrdering(
  exercise: { items: string[] },
  answer: { order: number[] }
): { correct: number; total: number } {
  let correct = 0
  for (let i = 0; i < answer.order.length; i++) {
    if (answer.order[i] === i) correct++
  }
  return { correct, total: exercise.items.length }
}

function evaluateTrueFalse(exercise: { correctAnswer: boolean }, answer: { answer: boolean }): boolean {
  return answer.answer === exercise.correctAnswer
}

function evaluateDictation(
  exercise: { segments: { text: string }[] },
  answer: { inputs: string[] }
): { correct: number; total: number; results: { correct: boolean; distance: number }[] } {
  const results: { correct: boolean; distance: number }[] = []
  let correct = 0

  for (let i = 0; i < exercise.segments.length; i++) {
    const userInput = answer.inputs[i] ?? ''
    const normalizedInput = normalizeAnswer(userInput)
    const normalizedTarget = normalizeAnswer(exercise.segments[i].text)

    if (normalizedInput === normalizedTarget) {
      results.push({ correct: true, distance: 0 })
      correct++
    } else {
      const dist = levenshteinDistance(normalizedInput, normalizedTarget)
      results.push({ correct: false, distance: dist })
    }
  }

  return { correct, total: exercise.segments.length, results }
}

function evaluateListeningChoice(
  exercise: { questions: { correctIndex: number }[] },
  answer: { selectedIndices: number[] }
): { correct: number; total: number } {
  let correct = 0
  for (let i = 0; i < exercise.questions.length; i++) {
    if (answer.selectedIndices[i] === exercise.questions[i].correctIndex) correct++
  }
  return { correct, total: exercise.questions.length }
}

function evaluateTyping(
  exercise: { acceptedAnswers: string[]; strictAccents?: boolean },
  answer: { input: string }
): { isCorrect: boolean; distance: number } {
  const userInput = exercise.strictAccents ? answer.input.trim() : normalizeAnswer(answer.input)
  const accepted = exercise.acceptedAnswers.map(a => exercise.strictAccents ? a : normalizeAnswer(a))

  if (accepted.some(a => a === userInput)) {
    return { isCorrect: true, distance: 0 }
  }

  // Fuzzy fallback: find closest match
  const bestDist = Math.min(...accepted.map(a => levenshteinDistance(userInput, a)))
  return { isCorrect: false, distance: bestDist }
}

// ---- Main Evaluate Function ----

export interface EvaluationResult {
  isCorrect: boolean
  score: number // 0–100
  details: unknown // type-specific data
}

/**
 * Evaluate a user's answer against a given exercise.
 * Returns isCorrect, score (0-100), and type-specific details.
 */
export function evaluateExercise(exercise: Exercise, answer: UserAnswer): EvaluationResult {
  switch (exercise.type) {
    case 'mcq': {
      if (answer.type !== 'mcq') return { isCorrect: false, score: 0, details: null }
      const ok = evaluateMCQ(exercise, answer)
      return { isCorrect: ok, score: ok ? 100 : 0, details: { correctIndex: exercise.correctIndex } }
    }

    case 'fill-blank': {
      if (answer.type !== 'fill-blank') return { isCorrect: false, score: 0, details: null }
      const result = evaluateFillBlank(exercise, answer)
      const score = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0
      return { isCorrect: result.correct === result.total, score, details: result }
    }

    case 'matching': {
      if (answer.type !== 'matching') return { isCorrect: false, score: 0, details: null }
      const { correct, total } = evaluateMatching(exercise, answer)
      const score = total > 0 ? Math.round((correct / total) * 100) : 0
      return { isCorrect: correct === total, score, details: { correct, total } }
    }

    case 'ordering': {
      if (answer.type !== 'ordering') return { isCorrect: false, score: 0, details: null }
      const { correct, total } = evaluateOrdering(exercise, answer)
      const score = total > 0 ? Math.round((correct / total) * 100) : 0
      return { isCorrect: correct === total, score, details: { correct, total } }
    }

    case 'true-false': {
      if (answer.type !== 'true-false') return { isCorrect: false, score: 0, details: null }
      const ok = evaluateTrueFalse(exercise, answer)
      return { isCorrect: ok, score: ok ? 100 : 0, details: { correctAnswer: exercise.correctAnswer } }
    }

    case 'dictation': {
      if (answer.type !== 'dictation') return { isCorrect: false, score: 0, details: null }
      const result = evaluateDictation(exercise, answer)
      const score = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0
      return { isCorrect: result.correct === result.total, score, details: result }
    }

    case 'listening-choice': {
      if (answer.type !== 'listening-choice') return { isCorrect: false, score: 0, details: null }
      const { correct, total } = evaluateListeningChoice(exercise, answer)
      const score = total > 0 ? Math.round((correct / total) * 100) : 0
      return { isCorrect: correct === total, score, details: { correct, total } }
    }

    case 'typing': {
      if (answer.type !== 'typing') return { isCorrect: false, score: 0, details: null }
      const { isCorrect, distance } = evaluateTyping(exercise, answer)
      const score = isCorrect ? 100 : Math.max(0, 100 - distance * 10)
      return { isCorrect, score, details: { distance } }
    }

    default:
      return { isCorrect: false, score: 0, details: null }
  }
}

// ---- Feedback message generator ----

export function getFeedbackMessage(score: number): { text: string; type: 'success' | 'warning' | 'danger' } {
  if (score === 100) return { text: '✨ Parfait ! 完美！全部正确！', type: 'success' }
  if (score >= 80) return { text: '👏 Très bien ! 非常好！', type: 'success' }
  if (score >= 60) return { text: '👍 Bien ! 还不错，再练练！', type: 'warning' }
  if (score >= 40) return { text: '📖 Continuez ! 继续加油！', type: 'warning' }
  return { text: '💪 Courage ! 多做练习，一定会进步的！', type: 'danger' }
}
