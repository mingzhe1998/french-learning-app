// ============================================================
// 听写流程管理 — Dictation Flow Composable
// ============================================================
import { ref, computed } from 'vue'
import { useAudioStore } from '@/stores/audio'
import { normalizeAnswer } from '@/utils/exerciseEngine'

export interface DictationSegment {
  text: string
  start: number
  end: number
  hint?: string
}

export function useDictation(segments: DictationSegment[], audioUrl: string) {
  const audio = useAudioStore()

  const currentIndex = ref(0)
  const inputs = ref<string[]>(segments.map(() => ''))
  const results = ref<('correct' | 'wrong' | 'pending')[]>(segments.map(() => 'pending'))
  const showAnswers = ref(false)
  const loopCurrent = ref(true)

  const currentSegment = computed(() => segments[currentIndex.value] ?? null)
  const totalSegments = computed(() => segments.length)
  const correctCount = computed(() => results.value.filter(r => r === 'correct').length)

  const isComplete = computed(() => results.value.every(r => r !== 'pending'))

  function playSegment(index?: number) {
    const idx = index ?? currentIndex.value
    const seg = segments[idx]
    if (!seg) return

    audio.play(
      {
        id: `dict-${idx}`,
        url: audioUrl,
        titleZh: `听写 第 ${idx + 1} 段`,
      },
      {
        start: seg.start,
        end: seg.end,
        rate: audio.rate,
      }
    )
  }

  function playCurrentSegment() {
    playSegment(currentIndex.value)
  }

  function checkSegment(index?: number) {
    const idx = index ?? currentIndex.value
    const seg = segments[idx]
    if (!seg) return false

    const userInput = inputs.value[idx]
    const normInput = normalizeAnswer(userInput)
    const normTarget = normalizeAnswer(seg.text)

    if (normInput === normTarget) {
      results.value[idx] = 'correct'
      return true
    }
    return false
  }

  function submitSegment() {
    if (showAnswers.value) {
      // User is viewing answer, move to next
      advanceSegment()
      return
    }

    const isCorrect = checkSegment()
    if (isCorrect) {
      advanceSegment()
    } else {
      results.value[currentIndex.value] = 'wrong'
    }
  }

  function revealAnswer() {
    showAnswers.value = true
  }

  function advanceSegment() {
    if (currentIndex.value < segments.length - 1) {
      currentIndex.value++
      showAnswers.value = false
      // Auto-play next segment
      setTimeout(() => playCurrentSegment(), 300)
    }
  }

  function retrySegment() {
    results.value[currentIndex.value] = 'pending'
    showAnswers.value = false
    inputs.value[currentIndex.value] = ''
    playCurrentSegment()
  }

  function getHint(): string {
    const seg = currentSegment.value
    if (!seg) return ''
    if (seg.hint) return seg.hint
    // Show first 2 letters as hint
    const firstWord = seg.text.trim().split(/\s+/)[0]
    return firstWord.slice(0, 2)
  }

  function submitAll() {
    const allInputs = inputs.value.map((input) => input || '')
    // Check each one
    for (let i = 0; i < segments.length; i++) {
      checkSegment(i)
    }
    return {
      type: 'dictation' as const,
      inputs: allInputs,
    }
  }

  return {
    // State
    currentIndex,
    inputs,
    results,
    showAnswers,
    loopCurrent,
    currentSegment,
    totalSegments,
    correctCount,
    isComplete,
    // Actions
    playCurrentSegment,
    playSegment,
    submitSegment,
    revealAnswer,
    advanceSegment,
    retrySegment,
    getHint,
    submitAll,
  }
}
