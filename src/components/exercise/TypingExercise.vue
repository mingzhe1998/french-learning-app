<script setup lang="ts">
import { ref, computed } from 'vue'
import type { TypingExercise } from '@/types/exercise'
import { normalizeAnswer, levenshteinDistance } from '@/utils/exerciseEngine'

const props = defineProps<{ exercise: TypingExercise }>()
const emit = defineEmits<{ submit: [answer: { type: 'typing'; input: string }] }>()

const input = ref('')
const submitted = ref(false)

const result = computed(() => {
  if (!submitted.value) return null
  const userInput = props.exercise.strictAccents ? input.value.trim() : normalizeAnswer(input.value)
  const accepted = props.exercise.acceptedAnswers.map(
    a => props.exercise.strictAccents ? a : normalizeAnswer(a)
  )

  const isCorrect = accepted.some(a => a === userInput)
  const bestDist = Math.min(...accepted.map(a => levenshteinDistance(userInput, a)))

  return { isCorrect, distance: bestDist, showAnswer: accepted[0] }
})

function submit() {
  if (!input.value.trim()) return
  submitted.value = true
  emit('submit', { type: 'typing', input: input.value })
}

function reset() {
  input.value = ''
  submitted.value = false
}
</script>

<template>
  <div class="typing-exercise">
    <div class="typing-prompt fle-card">
      <span class="prompt-label">{{ exercise.direction === 'zh2fr' ? '🇨🇳 中文' : '🇫🇷 Français' }}</span>
      <p class="prompt-text">{{ exercise.prompt }}</p>
    </div>

    <div class="typing-input-area">
      <span class="input-label">{{ exercise.direction === 'zh2fr' ? '🇫🇷 输入法语' : '🇨🇳 输入中文' }}</span>
      <el-input
        v-model="input"
        :disabled="submitted"
        type="textarea"
        :rows="2"
        :class="{ 'fr-text': exercise.direction === 'zh2fr' }"
        :placeholder="exercise.direction === 'zh2fr' ? '输入法语翻译...' : '输入中文翻译...'"
        @keyup.enter.exact="!submitted && submit()"
      />
    </div>

    <div v-if="submitted && result" class="typing-result">
      <el-tag :type="result.isCorrect ? 'success' : 'warning'" size="large">
        {{ result.isCorrect ? '✨ 完全正确！' : '📝 不太对哦' }}
      </el-tag>
      <div v-if="!result.isCorrect" class="typing-feedback">
        <p>参考译法：<strong>{{ result.showAnswer }}</strong></p>
        <p class="your-input">你的输入：{{ input }}</p>
        <p v-if="result.distance <= 3" class="almost-there">
          💡 很接近了！注意拼写和重音符号。
        </p>
      </div>
      <el-button style="margin-top:12px" @click="reset">再试一次</el-button>
    </div>

    <el-button
      v-else
      type="primary"
      :disabled="!input.trim()"
      @click="submit"
      style="margin-top:16px"
    >
      提交答案
    </el-button>
  </div>
</template>

<style scoped>
.typing-prompt {
  margin-bottom: 20px;
  text-align: center;
}

.prompt-label {
  font-size: 0.8rem;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.prompt-text {
  font-size: 1.3rem;
  font-weight: 600;
  margin-top: 8px;
  line-height: 1.6;
}

.typing-input-area {
  margin-bottom: 8px;
}

.input-label {
  font-size: 0.8rem;
  color: #999;
  display: block;
  margin-bottom: 6px;
}

.typing-result {
  margin-top: 16px;
  text-align: center;
}

.typing-feedback {
  margin-top: 12px;
  padding: 12px;
  background: #fdf6ec;
  border-radius: var(--radius);
}

.typing-feedback p {
  margin-bottom: 4px;
  font-size: 0.9rem;
}

.your-input {
  color: #999;
  text-decoration: line-through;
}

.almost-there {
  color: var(--color-warning);
}
</style>
