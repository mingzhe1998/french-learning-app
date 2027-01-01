<script setup lang="ts">
import { computed } from 'vue'
import { useProgressStore } from '@/stores/progress'
import { useSessionStore } from '@/stores/session'
import { loadUnitBundle } from '@/data'

const progress = useProgressStore()
const session = useSessionStore()

const dueCount = computed(() => progress.dueCards.length)

async function startReview() {
  // Collect all mastered vocab cards for review
  const wordIds = progress.dueCards.slice(0, 30) // cap at 30
  // For now, load A1U01 vocab as demo
  const bundle = await loadUnitBundle('a1-u01')
  const dueVocab = bundle.vocab.filter(v => wordIds.includes(v.id))
  if (dueVocab.length > 0) {
    session.startFlashcardSession(dueVocab, 'review')
  }
}
</script>

<template>
  <div class="page-container">
    <h2>📚 间隔复习</h2>

    <div class="review-status fle-card">
      <div class="status-stat">
        <span class="stat-value">{{ dueCount }}</span>
        <span class="stat-label">待复习卡片</span>
      </div>
      <div class="status-stat">
        <span class="stat-value">{{ Object.keys(progress.vocabMastery).length }}</span>
        <span class="stat-label">已学习单词</span>
      </div>
    </div>

    <div v-if="dueCount === 0" class="empty-state">
      <el-result icon="success" title="🎉 暂无需要复习的卡片！" sub-title="完成更多单元后，这里会显示需要间隔复习的单词" />
    </div>

    <div v-else class="review-actions">
      <el-button type="primary" size="large" @click="startReview" :disabled="dueCount === 0">
        开始复习 ({{ dueCount }} 张)
      </el-button>
    </div>
  </div>
</template>

<style scoped>
h2 { font-size: 1.2rem; font-weight: 700; margin-bottom: 20px; }

.review-status {
  display: flex;
  gap: 32px;
  margin-bottom: 24px;
}

.status-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 2rem;
  font-weight: 800;
  color: var(--color-primary);
}

.stat-label {
  font-size: 0.85rem;
  color: #999;
}

.review-actions {
  text-align: center;
  margin-top: 24px;
}
</style>
