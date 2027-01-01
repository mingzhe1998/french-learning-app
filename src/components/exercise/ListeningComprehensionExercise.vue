<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ListeningChoiceExercise } from '@/types/exercise'
import { useAudioStore } from '@/stores/audio'

const props = defineProps<{ exercise: ListeningChoiceExercise }>()
const emit = defineEmits<{ submit: [answer: { type: 'listening-choice'; selectedIndices: number[] }] }>()

const audio = useAudioStore()

const selectedIndices = ref<number[]>([...props.exercise.questions.map(() => -1)])
const submitted = ref(false)
const playCount = ref(0)
const showTranscriptMode = ref(false)

const results = computed(() => {
  if (!submitted.value) return null
  return props.exercise.questions.map((q, i) => selectedIndices.value[i] === q.correctIndex)
})

function playAudio(cueAt?: number) {
  audio.play(
    {
      id: props.exercise.id,
      url: props.exercise.audioSrc,
      titleZh: '听力理解',
    },
    {
      start: cueAt ?? 0,
      rate: audio.rate,
    }
  )
  if (!cueAt) playCount.value++
}

function submit() {
  submitted.value = true
  emit('submit', { type: 'listening-choice', selectedIndices: [...selectedIndices.value] })
}
</script>

<template>
  <div class="listening-exercise">
    <p class="ex-instructions">{{ exercise.instructionsZh }}</p>

    <!-- Audio Controls -->
    <div class="audio-controls fle-card">
      <div class="controls-row">
        <el-button type="primary" size="large" @click="playAudio()" :icon="'VideoPlay'">
          播放完整音频 ({{ playCount }} 次)
        </el-button>
        <el-tag v-if="playCount === 0" type="warning" size="small">请至少听一遍</el-tag>
        <el-tag v-else-if="playCount >= 3" type="info" size="small">已听 {{ playCount }} 遍</el-tag>
        <el-button text @click="showTranscriptMode = !showTranscriptMode">
          {{ showTranscriptMode ? '隐藏' : '显示' }}提示
        </el-button>
      </div>

      <div v-if="showTranscriptMode" class="transcript-hint">
        <el-alert type="info" :closable="false" show-icon>
          <template #title>
            先仔细听完整段音频，再尝试答题。可以点击每题旁边的 🎯 跳转到对应时间点重听。
          </template>
        </el-alert>
      </div>
    </div>

    <!-- Questions -->
    <div class="questions-list">
      <div
        v-for="(q, qi) in exercise.questions"
        :key="qi"
        class="question-card fle-card"
      >
        <div class="q-header">
          <span class="q-num">第 {{ qi + 1 }} 题</span>
          <el-button
            v-if="q.cueAt !== undefined"
            text
            size="small"
            type="primary"
            @click="playAudio(q.cueAt)"
          >
            🎯 跳转重听
          </el-button>
        </div>

        <p class="q-prompt">{{ q.prompt }}</p>

        <el-radio-group v-model="selectedIndices[qi]" :disabled="submitted">
          <el-radio
            v-for="(opt, oi) in q.options"
            :key="oi"
            :value="oi"
            class="q-option"
          >
            <span :class="{
              'correct-answer': submitted && oi === q.correctIndex,
              'wrong-answer': submitted && selectedIndices[qi] === oi && oi !== q.correctIndex,
            }">
              {{ opt }}
              <el-icon v-if="submitted && oi === q.correctIndex" color="#67C23A"><CircleCheckFilled /></el-icon>
              <el-icon v-else-if="submitted && selectedIndices[qi] === oi && oi !== q.correctIndex" color="#F56C6C"><CircleCloseFilled /></el-icon>
            </span>
          </el-radio>
        </el-radio-group>
      </div>
    </div>

    <!-- Submit / Results -->
    <div class="listening-footer">
      <el-button
        v-if="!submitted"
        type="primary"
        size="large"
        :disabled="selectedIndices.some(i => i === -1)"
        @click="submit"
      >
        提交答案
      </el-button>

      <div v-else class="listening-result">
        <el-tag
          :type="results!.every(Boolean) ? 'success' : 'warning'"
          size="large"
        >
          {{ results!.filter(Boolean).length }} / {{ exercise.questions.length }} 正确
        </el-tag>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ex-instructions {
  color: #666;
  margin-bottom: 16px;
  font-size: 0.95rem;
}

.audio-controls {
  margin-bottom: 20px;
}

.controls-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.transcript-hint {
  margin-top: 12px;
}

.questions-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 20px;
}

.question-card .q-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.q-num {
  font-weight: 600;
  font-size: 0.85rem;
  color: #888;
}

.q-prompt {
  font-size: 0.95rem;
  margin-bottom: 10px;
  line-height: 1.6;
}

.q-option {
  display: block;
  margin-bottom: 6px;
  font-size: 0.95rem;
}

.correct-answer {
  color: var(--color-success);
  font-weight: 600;
}

.wrong-answer {
  color: var(--color-danger);
}

.listening-footer {
  text-align: center;
}

.listening-result {
  font-size: 1.1rem;
}
</style>
