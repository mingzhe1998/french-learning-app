<script setup lang="ts">
import type { DictationExercise } from '@/types/exercise'
import { useDictation } from '@/composables/useDictation'

const props = defineProps<{ exercise: DictationExercise }>()
const emit = defineEmits<{ submit: [answer: { type: 'dictation'; inputs: string[] }] }>()

const {
  currentIndex, inputs, results, showAnswers, currentSegment,
  totalSegments, correctCount, isComplete,
  playCurrentSegment, submitSegment, revealAnswer, retrySegment,
  getHint, submitAll,
} = useDictation(props.exercise.segments, props.exercise.audio ?? '')

function handleSubmitAll() {
  const answer = submitAll()
  emit('submit', answer)
}
</script>

<template>
  <div class="dictation-exercise">
    <p class="ex-instructions">{{ exercise.instructionsZh }}</p>

    <!-- Current Segment -->
    <div v-if="!isComplete" class="dictation-current">
      <div class="segment-indicator">
        第 {{ currentIndex + 1 }} / {{ totalSegments }} 段
        <el-progress
          :percentage="Math.round((currentIndex / totalSegments) * 100)"
          :stroke-width="4"
          :show-text="false"
          style="width:120px;display:inline-flex;margin-left:12px;vertical-align:middle"
        />
      </div>

      <div class="play-area">
        <el-button
          type="primary"
          size="large"
          circle
          @click="playCurrentSegment()"
          :icon="'VideoPlay'"
        />
        <span class="play-hint">点击播放，仔细听</span>
        <span class="replay-hint">（会自动循环播放）</span>
      </div>

      <div class="input-area">
        <el-input
          v-model="inputs[currentIndex]"
          placeholder="在此输入你听到的内容..."
          :disabled="results[currentIndex] !== 'pending'"
          size="large"
          class="fr-text"
          @keyup.enter="submitSegment()"
        >
          <template #prefix>
            <span class="hint-prefix" v-if="inputs[currentIndex] === ''">
              💡 {{ getHint() }}...
            </span>
          </template>
        </el-input>
      </div>

      <div v-if="results[currentIndex] === 'wrong'" class="segment-result wrong-result">
        <p><strong>✗ 不太对哦</strong></p>
        <p v-if="!showAnswers">
          <el-button text type="primary" @click="revealAnswer()">显示答案</el-button>
          <el-button text type="warning" @click="retrySegment()">重试此段</el-button>
        </p>
        <p v-else class="correct-text fr-text">
          正确文本：<strong>{{ currentSegment?.text }}</strong>
          <el-button text type="primary" @click="submitSegment()" style="margin-left:8px">
            下一段 →
          </el-button>
        </p>
      </div>

      <div v-if="results[currentIndex] === 'correct'" class="segment-result correct-result">
        <p>✓ 正确！</p>
      </div>
    </div>

    <!-- All Segments Review -->
    <div v-if="isComplete" class="dictation-review">
      <h4>听写完成！</h4>
      <p class="dictation-score">
        {{ correctCount }} / {{ totalSegments }} 正确
      </p>

      <div
        v-for="(seg, i) in exercise.segments"
        :key="i"
        class="review-segment"
        :class="results[i]"
      >
        <span class="review-num">{{ i + 1 }}</span>
        <span class="review-input">{{ inputs[i] || '(空)' }}</span>
        <span v-if="results[i] !== 'correct'" class="review-correct fr-text">
          → {{ seg.text }}
        </span>
        <el-icon v-if="results[i] === 'correct'" color="#67C23A"><CircleCheckFilled /></el-icon>
      </div>

      <el-button type="primary" @click="handleSubmitAll" style="margin-top:16px">提交成绩</el-button>
    </div>
  </div>
</template>

<style scoped>
.ex-instructions {
  color: #666;
  margin-bottom: 16px;
  font-size: 0.95rem;
}

.dictation-current {
  background: #fafafa;
  border-radius: var(--radius);
  padding: 24px;
}

.segment-indicator {
  font-size: 0.9rem;
  color: #888;
  margin-bottom: 20px;
}

.play-area {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.play-hint {
  font-size: 1rem;
  color: #333;
}

.replay-hint {
  font-size: 0.8rem;
  color: #aaa;
}

.input-area {
  margin-bottom: 12px;
}

.hint-prefix {
  font-size: 0.85rem;
  color: #bbb;
}

.segment-result {
  padding: 12px 16px;
  border-radius: 6px;
  font-size: 0.9rem;
}

.wrong-result {
  background: #fef0f0;
  color: #e64040;
}

.correct-result {
  background: #f0f9eb;
  color: #67c23a;
}

.correct-text {
  font-size: 1rem;
}

.dictation-review h4 {
  font-size: 1.1rem;
  margin-bottom: 8px;
}

.dictation-score {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--color-primary);
  margin-bottom: 16px;
}

.review-segment {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 6px;
  margin-bottom: 6px;
  font-size: 0.9rem;
}

.review-segment.correct { background: #f0f9eb; }
.review-segment.wrong { background: #fef0f0; }

.review-num {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #eee;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
}

.review-input {
  color: #666;
  min-width: 100px;
}

.review-correct {
  color: var(--color-primary);
  font-weight: 500;
}
</style>
