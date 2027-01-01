<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useSessionStore } from '@/stores/session'
import { useProgressStore } from '@/stores/progress'
import { useAudioStore } from '@/stores/audio'
import type { Grade } from '@/types/progress'

const session = useSessionStore()
const progress = useProgressStore()
const audio = useAudioStore()
const router = useRouter()

const flipped = ref(false)

const card = computed(() => session.currentCard)

function flip() {
  flipped.value = !flipped.value
}

function rate(grade: Grade) {
  if (!card.value) return

  // Update SRS card
  const wordId = card.value.id
  const existing = progress.vocabMastery[wordId]
  const now = Date.now()
  const easeFactors: Record<Grade, number> = { again: 1.3, hard: 2.0, good: 2.5, easy: 3.0 }
  const intervals: Record<Grade, number> = { again: 0, hard: 1, good: existing ? Math.round(existing.interval * 1.5) : 4, easy: existing ? Math.round(existing.interval * 2) : 10 }

  progress.updateVocabCard(wordId, {
    ease: easeFactors[grade],
    interval: intervals[grade],
    reps: (existing?.reps ?? 0) + 1,
    lapses: (existing?.lapses ?? 0) + (grade === 'again' ? 1 : 0),
    due: now + intervals[grade] * 86_400_000,
    lastGrade: grade,
  })

  // Advance
  if (grade === 'again' || grade === 'hard') {
    session.markIncorrect()
  } else {
    session.markCorrect()
  }
  flipped.value = false
}

function playAudio() {
  if (card.value) {
    audio.play({
      id: card.value.id,
      url: card.value.audio,
      titleZh: card.value.word,
    })
  }
}

function endSession() {
  session.endSession()
  router.back()
}
</script>

<template>
  <div class="flashcard-page">
    <div class="flashcard-header">
      <el-button text @click="endSession">✕ 结束</el-button>
      <span class="session-progress">
        {{ session.sessionProgress.current }} / {{ session.sessionProgress.total }}
      </span>
    </div>

    <div v-if="session.isSessionComplete" class="session-complete">
      <el-result icon="success" title="本轮复习完成！">
        <template #sub-title>
          正确 {{ session.flashcard?.correct ?? 0 }} / {{ session.sessionProgress.total }}
        </template>
        <template #extra>
          <el-button type="primary" @click="endSession">返回</el-button>
        </template>
      </el-result>
    </div>

    <div v-else-if="card" class="flashcard-container">
      <div class="flashcard" :class="{ flipped }" @click="flip">
        <!-- Front -->
        <div class="flashcard__face flashcard__front">
          <div class="card-word fr-text">{{ card.word }}</div>
          <el-tag size="small" effect="plain" style="margin-top:8px">{{ card.category }}</el-tag>
          <el-button circle class="audio-btn-card" @click.stop="playAudio" style="margin-top:12px">
            <el-icon :size="20"><VideoPlay /></el-icon>
          </el-button>
          <p class="tap-hint">点击翻转查看释义</p>
        </div>

        <!-- Back -->
        <div class="flashcard__face flashcard__back">
          <div class="card-translation">{{ card.translation }}</div>
          <div class="card-example fr-text">{{ card.example }}</div>
          <div class="card-example-zh">{{ card.exampleZh }}</div>
          <el-tag size="small" effect="plain">{{ card.pos }}</el-tag>
        </div>
      </div>

      <!-- Rating Buttons -->
      <div class="rating-buttons">
        <el-button type="danger" plain @click="rate('again')">😣 忘记</el-button>
        <el-button type="warning" plain @click="rate('hard')">🤔 困难</el-button>
        <el-button type="primary" plain @click="rate('good')">😊 认识</el-button>
        <el-button type="success" plain @click="rate('easy')">🤩 简单</el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.flashcard-page {
  max-width: 480px;
  margin: 0 auto;
  padding: 16px;
}

.flashcard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.session-progress {
  font-size: 0.85rem;
  color: #999;
}

.flashcard-container {
  perspective: 1000px;
}

.flashcard {
  width: 100%;
  max-width: 400px;
  min-height: 260px;
  margin: 0 auto;
  cursor: pointer;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.5s;
}

.flashcard.flipped {
  transform: rotateY(180deg);
}

.flashcard__face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  border-radius: 16px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.12);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: #fff;
}

.flashcard__back {
  transform: rotateY(180deg);
  background: linear-gradient(135deg, #f8f9ff 0%, #eef0ff 100%);
}

.card-word {
  font-size: 2rem;
  font-weight: 700;
  color: #1a1a2e;
}

.card-translation {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 12px;
}

.card-example {
  font-size: 1rem;
  color: #555;
  margin-bottom: 8px;
  text-align: center;
}

.card-example-zh {
  font-size: 0.85rem;
  color: #999;
  margin-bottom: 12px;
}

.tap-hint {
  font-size: 0.75rem;
  color: #bbb;
  margin-top: 16px;
}

.audio-btn-card {
  width: 44px;
  height: 44px;
}

.rating-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 24px;
  flex-wrap: wrap;
}

.session-complete {
  text-align: center;
  padding: 48px 0;
}
</style>
