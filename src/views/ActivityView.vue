<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useProgressStore } from '@/stores/progress'
import { useAudioStore } from '@/stores/audio'
import type { UnitBundle, ListeningMaterial, ReadingMaterial } from '@/types/content'

const props = defineProps<{ bundle: UnitBundle }>()
const route = useRoute()
const progress = useProgressStore()
const audio = useAudioStore()

const activityType = computed(() => route.params.activityType as 'listening' | 'reading')

const material = computed(() => {
  if (activityType.value === 'listening') return props.bundle.listening
  return props.bundle.reading
})

// --- Listening state ---
const showTranscript = ref(false)
const playCount = ref(0)

function playListening() {
  if (!material.value || activityType.value !== 'listening') return
  const lm = material.value as ListeningMaterial
  audio.play({
    id: lm.id,
    url: lm.audioSrc,
    titleZh: lm.title,
  })
  playCount.value++
}

// --- Reading state ---
const userAnswers = ref<Record<string, number>>({})
const showAnswers = ref(false)

function submitReading() {
  showAnswers.value = true
  if (material.value) {
    progress.markSectionDone(props.bundle.unit.id, 'reading')
    const questions = (material.value as ReadingMaterial).questions
    const correct = questions.filter((q) => userAnswers.value[q.id] === q.correctIndex).length
    progress.reportExercise(`reading-${material.value.id}`, Math.round((correct / questions.length) * 100))
  }
}
</script>

<template>
  <div v-if="material">
    <!-- ===== LISTENING ===== -->
    <template v-if="activityType === 'listening'">
      <div class="activity-header">
        <h3>🎧 {{ (material as ListeningMaterial).title }}</h3>
        <p class="activity-desc">{{ (material as ListeningMaterial).description }}</p>
      </div>

      <div class="audio-section fle-card">
        <el-button type="primary" size="large" @click="playListening" :icon="'VideoPlay'">
          播放音频 ({{ playCount }} 次)
        </el-button>
        <el-button text @click="showTranscript = !showTranscript">
          {{ showTranscript ? '隐藏' : '显示' }}文本
        </el-button>
      </div>

      <div v-if="showTranscript && (material as ListeningMaterial).transcript" class="transcript fle-card">
        <pre class="fr-text">{{ (material as ListeningMaterial).transcript }}</pre>
      </div>

      <!-- Listening Questions -->
      <div v-if="(material as ListeningMaterial).questions.length" class="questions-section">
        <h4>听力理解</h4>
        <div v-for="q in (material as ListeningMaterial).questions" :key="q.id" class="question-item fle-card">
          <p class="q-prompt">{{ q.prompt }}</p>
          <el-radio-group v-model="userAnswers[q.id]" :disabled="showAnswers">
            <el-radio v-for="(opt, i) in q.options" :key="i" :value="i">{{ opt }}</el-radio>
          </el-radio-group>
          <p v-if="showAnswers && userAnswers[q.id] === q.correctIndex" class="answer-correct">✓ 正确</p>
          <p v-else-if="showAnswers" class="answer-wrong">✗ 正确答案: {{ q.options[q.correctIndex] }}</p>
        </div>
        <el-button v-if="!showAnswers" type="primary" @click="submitReading">提交答案</el-button>
      </div>

      <!-- Dictation -->
      <div v-if="(material as ListeningMaterial).dictation" class="dictation-section fle-card">
        <h4>✍️ 听写练习</h4>
        <p class="hint-text">播放每段录音，在输入框中写下听到的内容</p>
        <!-- Dictation component placeholder — Phase 3 -->
        <p class="placeholder-text">听写组件将在第 3 阶段实现</p>
      </div>
    </template>

    <!-- ===== READING ===== -->
    <template v-else-if="activityType === 'reading'">
      <div class="activity-header">
        <h3>📖 {{ (material as ReadingMaterial).title }}</h3>
        <p class="activity-meta">{{ (material as ReadingMaterial).wordCount }} 词 · {{ (material as ReadingMaterial).difficulty }} 级别</p>
      </div>

      <div class="reading-content fle-card">
        <div class="fr-text" v-html="(material as ReadingMaterial).content.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/^> (.*)/gm, '<blockquote>$1</blockquote>')" />
      </div>

      <div v-if="(material as ReadingMaterial).questions.length" class="questions-section">
        <h4>阅读理解</h4>
        <div v-for="q in (material as ReadingMaterial).questions" :key="q.id" class="question-item fle-card">
          <p class="q-prompt">{{ q.prompt }}</p>
          <el-radio-group v-model="userAnswers[q.id]" :disabled="showAnswers">
            <el-radio v-for="(opt, i) in q.options" :key="i" :value="i">{{ opt }}</el-radio>
          </el-radio-group>
          <p v-if="showAnswers && userAnswers[q.id] === q.correctIndex" class="answer-correct">✓ 正确</p>
          <p v-else-if="showAnswers" class="answer-wrong">
            ✗ 正确答案: {{ q.options[q.correctIndex] }}
            <span v-if="q.explanationZh"> — {{ q.explanationZh }}</span>
          </p>
        </div>
        <el-button v-if="!showAnswers" type="primary" @click="submitReading">提交答案</el-button>
        <div v-else class="reading-score">
          <el-tag type="success" size="large">
            {{ Object.keys(userAnswers).filter(k => userAnswers[k] === (material as ReadingMaterial).questions.find(q => q.id === k)?.correctIndex).length }} / {{ (material as ReadingMaterial).questions.length }} 正确
          </el-tag>
        </div>
      </div>
    </template>
  </div>

  <div v-else class="page-container">
    <el-result icon="warning" title="内容未找到" sub-title="该活动的内容尚未编写" />
  </div>
</template>

<style scoped>
.activity-header { margin-bottom: 16px; }
.activity-header h3 { font-size: 1.15rem; }
.activity-desc, .activity-meta { color: #888; font-size: 0.85rem; margin-top: 4px; }

.audio-section { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; }

.transcript { margin-bottom: 16px; }
.transcript pre {
  font-size: 0.95rem;
  line-height: 1.8;
  white-space: pre-wrap;
  font-family: var(--font-fr);
}

.questions-section { margin-top: 20px; }
.questions-section h4 { font-size: 1rem; margin-bottom: 12px; }

.question-item { margin-bottom: 12px; }
.question-item .q-prompt { font-weight: 600; margin-bottom: 10px; }
.question-item .el-radio-group { display: flex; flex-direction: column; gap: 6px; }

.answer-correct { color: var(--color-success); font-weight: 600; margin-top: 8px; }
.answer-wrong { color: var(--color-danger); margin-top: 8px; }

.reading-content {
  font-size: 1rem;
  line-height: 2;
  margin-bottom: 20px;
}
.reading-content :deep(blockquote) {
  border-left: 3px solid var(--color-primary);
  padding-left: 16px;
  color: #555;
  margin: 12px 0;
}
.reading-content :deep(strong) { color: #1a1a2e; }

.reading-score { margin-top: 16px; }

.dictation-section { margin-top: 20px; }
.hint-text { font-size: 0.85rem; color: #999; margin-bottom: 12px; }
.placeholder-text { color: #bbb; font-style: italic; }
</style>
