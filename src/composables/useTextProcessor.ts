// ============================================================
// 法语文本分析器 — French Text Processor
// 分词、词频统计、难度评估、关键词提取
// ============================================================
import { ref } from 'vue'
import type { ExtractedWord } from '@/stores/userLibrary'

// Basic French stopwords
const STOPWORDS = new Set([
  'le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'à', 'au', 'aux',
  'et', 'ou', 'mais', 'donc', 'car', 'ni', 'or', 'que', 'qui', 'quoi',
  'dans', 'sur', 'sous', 'avec', 'sans', 'pour', 'par', 'en', 'y',
  'je', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles',
  'me', 'te', 'se', 'lui', 'leur', 'moi', 'toi', 'soi',
  'mon', 'ton', 'son', 'notre', 'votre', 'leur',
  'ce', 'cet', 'cette', 'ces', 'est', 'sont', 'suis', 'es', 'êtes', 'sommes',
  'a', 'ai', 'as', 'avons', 'avez', 'ont',
  'pas', 'ne', 'plus', 'très', 'bien', 'tout', 'tous', 'toute', 'toutes',
  'aussi', 'peu', 'beaucoup', 'alors', 'donc', 'ici', 'là',
])

export function useTextProcessor() {
  const processing = ref(false)
  const wordList = ref<ExtractedWord[]>([])
  const difficulty = ref('')
  const wordCount = ref(0)
  const uniqueWordCount = ref(0)

  /**
   * Tokenize French text into words (keep accents, lowercase)
   */
  function tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[.,!?;:…""«»()\-—'']/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 2 && !STOPWORDS.has(w))
  }

  /**
   * Estimate CEFR difficulty based on text characteristics
   */
  function estimateDifficulty(words: string[], uniqueCount: number, totalCount: number): string {
    const avgWordLen = words.reduce((s, w) => s + w.length, 0) / words.length
    const uniqueRatio = uniqueCount / totalCount

    if (uniqueCount <= 50 && avgWordLen < 4.5 && uniqueRatio < 0.6) return 'A1'
    if (uniqueCount <= 80 && avgWordLen < 5.5 && uniqueRatio < 0.7) return 'A2'
    if (uniqueCount <= 150 && avgWordLen < 7 && uniqueRatio < 0.8) return 'B1'
    if (uniqueCount <= 250 && avgWordLen < 8) return 'B2'
    return 'C1'
  }

  /**
   * Process a French text and extract vocabulary
   */
  function processText(text: string) {
    processing.value = true
    wordList.value = []

    const tokens = tokenize(text)
    wordCount.value = tokens.length

    // Count word frequencies
    const freq = new Map<string, number>()
    for (const t of tokens) {
      freq.set(t, (freq.get(t) ?? 0) + 1)
    }

    // Sort by frequency (descending)
    const sorted = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 50) // top 50
      .map(([word, count]) => ({ word, count }))

    wordList.value = sorted
    uniqueWordCount.value = sorted.length
    difficulty.value = estimateDifficulty(tokens, sorted.length, tokens.length)
    processing.value = false

    return {
      wordList: sorted,
      difficulty: difficulty.value,
      wordCount: wordCount.value,
      uniqueWordCount: uniqueWordCount.value,
    }
  }

  /**
   * Generate blank-fill exercises from text
   */
  function generateClozeExercises(
    text: string,
    count: number = 5
  ): { text: string; blanks: { marker: string; answers: string[]; hint: string }[] } {
    const tokens = tokenize(text)
    // Pick random nouns/verbs (words >= 4 chars) to blank out
    const candidates = tokens
      .map((w, i) => ({ word: w, index: i }))
      .filter(w => w.word.length >= 4)
      .sort(() => Math.random() - 0.5)
      .slice(0, count)

    const blanks = candidates.map((c, i) => ({
      marker: `{{${i + 1}}}`,
      answers: [c.word],
      hint: c.word.slice(0, 2),
    }))

    // Replace words with markers in text
    let resultText = text
    const sortedByLength = candidates.sort((a, b) => b.word.length - a.word.length)
    for (const [i, c] of sortedByLength.entries()) {
      const regex = new RegExp(`\\b${c.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
      resultText = resultText.replace(regex, `{{${i + 1}}}`)
    }

    return { text: resultText, blanks }
  }

  return {
    processing, wordList, difficulty, wordCount, uniqueWordCount,
    processText, generateClozeExercises, tokenize,
  }
}
