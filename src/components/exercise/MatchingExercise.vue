<script setup lang="ts">
import { ref, computed } from 'vue'
import type { MatchingExercise } from '@/types/exercise'

const props = defineProps<{ exercise: MatchingExercise }>()
const emit = defineEmits<{ submit: [answer: { type: 'matching'; pairs: [string, string][] }] }>()

// Shuffle right-side items
const shuffledRight = ref(
  [...props.exercise.pairs]
    .map((p, i) => ({ text: p.right, originalIndex: i }))
    .sort(() => Math.random() - 0.5)
)

const selectedLeft = ref<number | null>(null)
const matches = ref<Map<number, number>>(new Map()) // leftIndex → rightShuffledIndex
const submitted = ref(false)

function selectLeft(idx: number) {
  if (submitted.value) return
  selectedLeft.value = idx
}

function selectRight(shuffledIdx: number) {
  if (submitted.value || selectedLeft.value === null) return
  matches.value.set(selectedLeft.value, shuffledIdx)
  selectedLeft.value = null
}

const isMatchedLeft = (i: number) => matches.value.has(i)
const isMatchedRight = (i: number) => Array.from(matches.value.values()).includes(i)

const results = computed(() => {
  if (!submitted.value) return null
  const correct: number[] = []
  const wrong: number[] = []
  matches.value.forEach((shuffledIdx, leftIdx) => {
    if (shuffledRight.value[shuffledIdx].originalIndex === leftIdx) {
      correct.push(leftIdx)
    } else {
      wrong.push(leftIdx)
    }
  })
  return { correct, wrong }
})

// Template helpers — check if right-column item is correct/wrong
function isRightCorrect(rightIdx: number): boolean {
  if (!results.value) return false
  const matchEntries = Array.from(matches.value.entries())
  return matchEntries.some(([l, r]) => r === rightIdx && results.value!.correct.includes(l))
}

function isRightWrong(rightIdx: number): boolean {
  if (!results.value) return false
  const matchEntries = Array.from(matches.value.entries())
  return matchEntries.some(([l, r]) => r === rightIdx && results.value!.wrong.includes(l))
}

function submit() {
  if (matches.value.size < props.exercise.pairs.length) return
  submitted.value = true
  const pairs = Array.from(matches.value.entries()).map(
    ([leftIdx, shuffledIdx]) => [props.exercise.pairs[leftIdx].left, shuffledRight.value[shuffledIdx].text] as [string, string]
  )
  emit('submit', { type: 'matching', pairs })
}

function reset() {
  submitted.value = false
  selectedLeft.value = null
  matches.value = new Map()
  shuffledRight.value = [...props.exercise.pairs]
    .map((p, i) => ({ text: p.right, originalIndex: i }))
    .sort(() => Math.random() - 0.5)
}
</script>

<template>
  <div class="matching-exercise">
    <p class="ex-prompt">{{ exercise.instructionsZh }}</p>

    <div class="matching-grid">
      <div class="matching-col">
        <div
          v-for="(pair, i) in exercise.pairs"
          :key="'l' + i"
          class="match-item"
          :class="{
            selected: selectedLeft === i,
            matched: isMatchedLeft(i),
            correct: results && results.correct.includes(i),
            wrong: results && results.wrong.includes(i),
          }"
          @click="selectLeft(i)"
        >
          {{ pair.left }}
        </div>
      </div>

      <div class="matching-col">
        <div
          v-for="(item, i) in shuffledRight"
          :key="'r' + i"
          class="match-item"
          :class="{
            matched: isMatchedRight(i),
            correct: isRightCorrect(i),
            wrong: isRightWrong(i),
          }"
          @click="selectRight(i)"
        >
          {{ item.text }}
        </div>
      </div>
    </div>

    <div v-if="submitted && results" class="match-result">
      <el-tag :type="results.wrong.length === 0 ? 'success' : 'warning'">
        {{ results.correct.length }} / {{ exercise.pairs.length }} 正确
      </el-tag>
    </div>

    <div class="match-actions">
      <el-button
        v-if="!submitted"
        type="primary"
        :disabled="matches.size < exercise.pairs.length"
        @click="submit"
      >
        提交答案
      </el-button>
      <el-button v-else @click="reset">重新练习</el-button>
    </div>
  </div>
</template>

<style scoped>
.ex-prompt {
  color: #666;
  margin-bottom: 16px;
  font-size: 0.95rem;
}

.matching-grid {
  display: flex;
  gap: 32px;
  justify-content: center;
}

.matching-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 140px;
}

.match-item {
  padding: 10px 16px;
  border: 2px solid #eee;
  border-radius: var(--radius);
  cursor: pointer;
  text-align: center;
  font-size: 0.95rem;
  transition: all 0.2s;
  user-select: none;
}

.match-item:hover { border-color: #c0c4cc; }
.match-item.selected { border-color: var(--color-primary); background: #ecf5ff; }
.match-item.matched { border-color: #b3d8ff; background: #f0f7ff; }
.match-item.correct { border-color: var(--color-success); background: #f0f9eb; }
.match-item.wrong { border-color: var(--color-danger); background: #fef0f0; }

.match-result { margin-top: 12px; }
.match-actions { margin-top: 16px; display: flex; gap: 8px; }
</style>
