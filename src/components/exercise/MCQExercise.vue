<script setup lang="ts">
import { ref } from 'vue'
import type { MCQExercise } from '@/types/exercise'

const props = defineProps<{ exercise: MCQExercise }>()
const emit = defineEmits<{ submit: [answer: { type: 'mcq'; selectedIndex: number }] }>()

const selected = ref<number | null>(null)
const submitted = ref(false)

function submit() {
  if (selected.value === null) return
  submitted.value = true
  emit('submit', { type: 'mcq', selectedIndex: selected.value })
}
</script>

<template>
  <div class="mcq-exercise">
    <p class="ex-prompt">{{ exercise.prompt }}</p>
    <div class="ex-options">
      <div
        v-for="(opt, i) in exercise.options"
        :key="i"
        class="ex-option"
        :class="{
          selected: selected === i,
          correct: submitted && i === exercise.correctIndex,
          wrong: submitted && selected === i && i !== exercise.correctIndex,
        }"
        @click="!submitted && (selected = i)"
      >
        <span class="opt-letter">{{ String.fromCharCode(65 + i) }}</span>
        <span class="opt-text">{{ opt }}</span>
        <el-icon v-if="submitted && i === exercise.correctIndex" class="opt-icon" color="#67C23A"><CircleCheckFilled /></el-icon>
        <el-icon v-else-if="submitted && selected === i && i !== exercise.correctIndex" class="opt-icon" color="#F56C6C"><CircleCloseFilled /></el-icon>
      </div>
    </div>

    <div v-if="submitted && exercise.explanationZh" class="ex-explanation">
      💡 {{ exercise.explanationZh }}
    </div>

    <el-button
      v-if="!submitted"
      type="primary"
      :disabled="selected === null"
      @click="submit"
      style="margin-top:16px"
    >
      提交答案
    </el-button>
  </div>
</template>

<style scoped>
.ex-prompt {
  font-size: 1.05rem;
  margin-bottom: 16px;
  font-weight: 500;
  line-height: 1.6;
}

.ex-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ex-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 2px solid #eee;
  border-radius: var(--radius);
  cursor: pointer;
  transition: all 0.2s;
}

.ex-option:hover:not(.selected):not(.correct):not(.wrong) {
  border-color: #c0c4cc;
  background: #fafafa;
}

.ex-option.selected {
  border-color: var(--color-primary);
  background: #ecf5ff;
}

.ex-option.correct {
  border-color: var(--color-success);
  background: #f0f9eb;
}

.ex-option.wrong {
  border-color: var(--color-danger);
  background: #fef0f0;
}

.opt-letter {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f0f2f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.85rem;
  flex-shrink: 0;
}

.opt-text { flex: 1; font-size: 0.95rem; }

.opt-icon { font-size: 1.1rem; }

.ex-explanation {
  margin-top: 12px;
  padding: 10px 14px;
  background: #fdf6ec;
  border-radius: 6px;
  font-size: 0.9rem;
  color: #e6a23c;
  line-height: 1.6;
}
</style>
