<script setup lang="ts">
import { ref, computed } from 'vue'
import type { OrderingExercise } from '@/types/exercise'

const props = defineProps<{ exercise: OrderingExercise }>()
const emit = defineEmits<{ submit: [answer: { type: 'ordering'; order: number[] }] }>()

const shuffledItems = ref(
  [...props.exercise.items]
    .map((text, i) => ({ text, originalIndex: i }))
    .sort(() => Math.random() - 0.5)
)

const submitted = ref(false)

function moveUp(idx: number) {
  if (submitted.value || idx === 0) return
  const arr = shuffledItems.value
  ;[arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]]
}

function moveDown(idx: number) {
  if (submitted.value || idx >= shuffledItems.value.length - 1) return
  const arr = shuffledItems.value
  ;[arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]]
}

const results = computed(() => {
  if (!submitted.value) return null
  return shuffledItems.value.map((item, i) => item.originalIndex === i)
})

function submit() {
  submitted.value = true
  emit('submit', { type: 'ordering', order: shuffledItems.value.map(item => item.originalIndex) })
}

function reset() {
  submitted.value = false
  shuffledItems.value = [...props.exercise.items]
    .map((text, i) => ({ text, originalIndex: i }))
    .sort(() => Math.random() - 0.5)
}
</script>

<template>
  <div class="ordering-exercise">
    <p class="ex-prompt">
      {{ exercise.context ?? exercise.instructionsZh }}
    </p>

    <div class="ordering-list">
      <div
        v-for="(item, idx) in shuffledItems"
        :key="idx"
        class="order-item"
        :class="{
          correct: results && results[idx],
          wrong: results && !results[idx],
        }"
      >
        <span class="order-num">{{ idx + 1 }}</span>
        <span class="order-text">{{ item.text }}</span>
        <div v-if="!submitted" class="order-arrows">
          <el-button :disabled="idx === 0" circle size="small" @click="moveUp(idx)">
            <el-icon><ArrowUp /></el-icon>
          </el-button>
          <el-button :disabled="idx === shuffledItems.length - 1" circle size="small" @click="moveDown(idx)">
            <el-icon><ArrowDown /></el-icon>
          </el-button>
        </div>
        <el-icon v-else-if="results && results[idx]" color="#67C23A"><CircleCheckFilled /></el-icon>
        <el-icon v-else color="#F56C6C"><CircleCloseFilled /></el-icon>
      </div>
    </div>

    <div class="order-actions">
      <el-button
        v-if="!submitted"
        type="primary"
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
  font-size: 0.95rem;
  color: #666;
  margin-bottom: 16px;
}

.ordering-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.order-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 2px solid #eee;
  border-radius: var(--radius);
  transition: all 0.2s;
}

.order-item.correct {
  border-color: var(--color-success);
  background: #f0f9eb;
}

.order-item.wrong {
  border-color: var(--color-danger);
  background: #fef0f0;
}

.order-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f0f2f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.85rem;
  flex-shrink: 0;
}

.order-text { flex: 1; font-size: 0.95rem; }

.order-arrows {
  display: flex;
  gap: 4px;
}

.order-actions { margin-top: 16px; display: flex; gap: 8px; }
</style>
