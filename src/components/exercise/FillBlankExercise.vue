<script setup lang="ts">
import { ref, computed } from 'vue'
import type { FillBlankExercise } from '@/types/exercise'
import { normalizeAnswer } from '@/utils/exerciseEngine'

const props = defineProps<{ exercise: FillBlankExercise }>()
const emit = defineEmits<{ submit: [answer: { type: 'fill-blank'; inputs: Record<string, string> }] }>()

const inputs = ref<Record<string, string>>(
  Object.fromEntries(props.exercise.blanks.map(b => [b.marker, '']))
)
const submitted = ref(false)

const blankResults = computed(() => {
  if (!submitted.value) return {}
  const results: Record<string, boolean> = {}
  for (const blank of props.exercise.blanks) {
    const userInput = inputs.value[blank.marker] ?? ''
    const normInput = normalizeAnswer(userInput)
    results[blank.marker] = blank.answers.some(a => normalizeAnswer(a) === normInput)
  }
  return results
})

const correctCount = computed(() => Object.values(blankResults.value).filter(Boolean).length)

function submit() {
  submitted.value = true
  emit('submit', { type: 'fill-blank', inputs: { ...inputs.value } })
}

// Split text into segments around blanks
const segments = computed(() => {
  const parts: { text: string; blank?: { marker: string; hint?: string } }[] = []
  const regex = /\{\{[^}]+\}\}/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  const text = props.exercise.text
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index) })
    }
    const marker = match[0]
    const blank = props.exercise.blanks.find(b => b.marker === marker)
    parts.push({ text: '', blank: { marker, hint: blank?.hint } })
    lastIndex = match.index + match[0].length
  }
  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex) })
  }
  return parts
})
</script>

<template>
  <div class="fill-blank-exercise">
    <p class="ex-prompt">{{ exercise.instructionsZh }}</p>

    <div class="fill-text">
      <template v-for="(part, idx) in segments" :key="idx">
        <span v-if="!part.blank" class="text-segment">{{ part.text }}</span>
        <span v-else class="blank-input-wrapper">
          <input
            v-model="inputs[part.blank.marker]"
            class="blank-input"
            :class="{
              correct: submitted && blankResults[part.blank.marker],
              wrong: submitted && !blankResults[part.blank.marker],
            }"
            :disabled="submitted"
            :placeholder="part.blank.hint ?? '...'"
            size="8"
          />
          <span v-if="submitted && blankResults[part.blank.marker]" class="blank-mark correct-mark">✓</span>
          <span v-else-if="submitted && !blankResults[part.blank.marker]" class="blank-mark wrong-mark">✗</span>
        </span>
      </template>
    </div>

    <div v-if="submitted" class="fill-result">
      <el-tag :type="correctCount === exercise.blanks.length ? 'success' : 'warning'">
        {{ correctCount }} / {{ exercise.blanks.length }} 正确
      </el-tag>
    </div>

    <el-button
      v-if="!submitted"
      type="primary"
      :disabled="Object.values(inputs).some(v => !v.trim())"
      @click="submit"
      style="margin-top:16px"
    >
      提交答案
    </el-button>
  </div>
</template>

<style scoped>
.ex-prompt {
  font-size: 0.95rem;
  color: #666;
  margin-bottom: 16px;
}

.fill-text {
  font-size: 1.1rem;
  line-height: 2.2;
  font-family: var(--font-fr);
}

.text-segment {
  color: #333;
}

.blank-input-wrapper {
  display: inline-flex;
  align-items: center;
  position: relative;
}

.blank-input {
  border: none;
  border-bottom: 2px dashed #ccc;
  padding: 2px 8px;
  font-size: 1.05rem;
  font-family: var(--font-fr);
  outline: none;
  min-width: 80px;
  background: transparent;
  transition: border-color 0.2s;
}

.blank-input:focus {
  border-bottom-color: var(--color-primary);
}

.blank-input.correct {
  border-bottom-color: var(--color-success);
  color: var(--color-success);
}

.blank-input.wrong {
  border-bottom-color: var(--color-danger);
  color: var(--color-danger);
}

.blank-mark {
  font-size: 0.85rem;
  margin-left: 2px;
  font-weight: 700;
}

.correct-mark { color: var(--color-success); }
.wrong-mark { color: var(--color-danger); }

.fill-result { margin-top: 12px; }
</style>
