<script setup lang="ts">
import { ref } from 'vue'
import type { TrueFalseExercise } from '@/types/exercise'

const props = defineProps<{ exercise: TrueFalseExercise }>()
const emit = defineEmits<{ submit: [answer: { type: 'true-false'; answer: boolean }] }>()

const selected = ref<boolean | null>(null)
const submitted = ref(false)

function submit(answer: boolean) {
  if (submitted.value) return
  selected.value = answer
  submitted.value = true
  emit('submit', { type: 'true-false', answer })
}
</script>

<template>
  <div class="tf-exercise">
    <div class="tf-statement fle-card">
      <p>{{ exercise.statement }}</p>
    </div>

    <div class="tf-buttons">
      <el-button
        v-if="!submitted"
        size="large"
        type="success"
        plain
        @click="submit(true)"
        style="width:120px"
      >
        ✓ 正确
      </el-button>
      <el-button
        v-if="!submitted"
        size="large"
        type="danger"
        plain
        @click="submit(false)"
        style="width:120px"
      >
        ✗ 错误
      </el-button>
    </div>

    <div v-if="submitted" class="tf-result">
      <el-tag
        :type="selected === exercise.correctAnswer ? 'success' : 'danger'"
        size="large"
      >
        {{ selected === exercise.correctAnswer ? '✓ 回答正确！' : '✗ 回答错误' }}
      </el-tag>
      <p v-if="exercise.explanationZh" class="tf-explanation">
        💡 {{ exercise.explanationZh }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.tf-statement {
  font-size: 1.05rem;
  margin-bottom: 20px;
  text-align: center;
  line-height: 1.6;
}

.tf-buttons {
  display: flex;
  gap: 20px;
  justify-content: center;
  margin-bottom: 16px;
}

.tf-result {
  text-align: center;
}

.tf-explanation {
  margin-top: 12px;
  padding: 10px 14px;
  background: #fdf6ec;
  border-radius: 6px;
  font-size: 0.9rem;
  color: #e6a23c;
}
</style>
