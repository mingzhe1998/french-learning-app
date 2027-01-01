<script setup lang="ts">
import { ref } from 'vue'
import type { Exercise, UserAnswer } from '@/types/exercise'
import { exerciseRegistry } from './registry'
import { evaluateExercise } from '@/utils/exerciseEngine'
import { useProgressStore } from '@/stores/progress'
import FeedbackPanel from './FeedbackPanel.vue'

const props = defineProps<{
  exercise: Exercise
  showFeedback?: boolean
}>()

const emit = defineEmits<{
  complete: [result: { score: number; isCorrect: boolean }]
}>()

const progress = useProgressStore()
const submitted = ref(false)
const score = ref(0)
const xpEarned = ref(0)
const attempt = ref(0)

function handleSubmit(answer: UserAnswer) {
  attempt.value++
  const result = evaluateExercise(props.exercise, answer)
  score.value = result.score
  xpEarned.value = Math.round((result.score / 100) * props.exercise.xp)

  submitted.value = true
  progress.reportExercise(props.exercise.id, result.score)
  emit('complete', { score: result.score, isCorrect: result.isCorrect })
}

function retry() {
  submitted.value = false
  score.value = 0
}
</script>

<template>
  <div class="exercise-container" :key="`${exercise.id}-${attempt}`">
    <div class="exercise-header">
      <el-tag size="small" effect="plain" type="info">
        {{ exercise.instructionsZh }}
      </el-tag>
      <span class="exercise-xp">+{{ exercise.xp }} XP</span>
    </div>

    <component
      :is="exerciseRegistry[exercise.type]"
      :exercise="exercise"
      @submit="handleSubmit"
    />

    <FeedbackPanel
      v-if="submitted && showFeedback !== false"
      :score="score"
      :xp="xpEarned"
    />

    <div v-if="submitted" class="retry-action">
      <el-button text type="primary" @click="retry">🔄 重新练习</el-button>
    </div>
  </div>
</template>

<style scoped>
.exercise-container {
  padding: 16px;
}

.exercise-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.exercise-xp {
  font-size: 0.85rem;
  color: var(--color-primary);
  font-weight: 600;
}

.retry-action {
  text-align: center;
  margin-top: 12px;
}
</style>
