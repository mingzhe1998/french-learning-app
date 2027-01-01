<script setup lang="ts">
import { computed } from 'vue'
import { getFeedbackMessage } from '@/utils/exerciseEngine'

const props = defineProps<{ score: number; xp: number }>()

const feedback = computed(() => getFeedbackMessage(props.score))
</script>

<template>
  <div class="feedback-panel" :class="'feedback-' + feedback.type">
    <div class="feedback-icon">
      <span v-if="score === 100">🏆</span>
      <span v-else-if="score >= 80">🎉</span>
      <span v-else-if="score >= 60">👍</span>
      <span v-else>💪</span>
    </div>
    <div class="feedback-text">
      <p class="feedback-message">{{ feedback.text }}</p>
      <p class="feedback-score">
        得分 <strong>{{ score }}%</strong>
        <span class="feedback-xp"> · +{{ xp }} XP</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.feedback-panel {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  border-radius: var(--radius);
  margin-top: 16px;
}

.feedback-success {
  background: #f0f9eb;
  border: 1px solid #e1f3d8;
}

.feedback-warning {
  background: #fdf6ec;
  border: 1px solid #faecd8;
}

.feedback-danger {
  background: #fef0f0;
  border: 1px solid #fde2e2;
}

.feedback-icon {
  font-size: 2rem;
}

.feedback-message {
  font-size: 1.05rem;
  font-weight: 600;
  margin-bottom: 4px;
}

.feedback-score {
  font-size: 0.9rem;
  color: #666;
}

.feedback-xp {
  color: var(--color-primary);
  font-weight: 600;
}
</style>
