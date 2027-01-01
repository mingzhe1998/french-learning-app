<script setup lang="ts">
import { useProgressStore } from '@/stores/progress'
import { computed } from 'vue'

const progress = useProgressStore()

const masteredVocab = computed(() => Object.keys(progress.vocabMastery).length)
const exercisesDone = computed(() => Object.keys(progress.exercises).length)
const avgScore = computed(() => {
  const records = Object.values(progress.exercises)
  if (records.length === 0) return 0
  return Math.round(records.reduce((sum, r) => sum + r.bestScore, 0) / records.length)
})
</script>

<template>
  <div class="page-container">
    <h2>📊 学习统计</h2>

    <div class="stats-grid">
      <div class="stat-card fle-card">
        <span class="stat-icon">⭐</span>
        <span class="stat-value">{{ progress.xp }}</span>
        <span class="stat-label">总经验值</span>
      </div>
      <div class="stat-card fle-card">
        <span class="stat-icon">🔥</span>
        <span class="stat-value">{{ progress.streak.current }}</span>
        <span class="stat-label">连续学习天数</span>
      </div>
      <div class="stat-card fle-card">
        <span class="stat-icon">📝</span>
        <span class="stat-value">{{ masteredVocab }}</span>
        <span class="stat-label">已掌握词汇</span>
      </div>
      <div class="stat-card fle-card">
        <span class="stat-icon">✅</span>
        <span class="stat-value">{{ exercisesDone }}</span>
        <span class="stat-label">已完成练习</span>
      </div>
      <div class="stat-card fle-card">
        <span class="stat-icon">🎯</span>
        <span class="stat-value">{{ avgScore }}%</span>
        <span class="stat-label">平均得分</span>
      </div>
    </div>

    <div class="daily-goal fle-card" style="margin-top:20px">
      <h4>今日目标进度</h4>
      <el-progress
        :percentage="Math.min(100, Math.round((progress.todayXp / progress.dailyGoal) * 100))"
        :stroke-width="12"
        color="#67C23A"
      />
      <p class="goal-text">{{ progress.todayXp }} / {{ progress.dailyGoal }} XP</p>
    </div>
  </div>
</template>

<style scoped>
h2 { font-size: 1.2rem; font-weight: 700; margin-bottom: 20px; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 14px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 24px 16px;
}

.stat-icon { font-size: 1.5rem; }
.stat-value { font-size: 1.5rem; font-weight: 800; color: #1a1a2e; }
.stat-label { font-size: 0.8rem; color: #999; }

.goal-text { font-size: 0.85rem; color: #666; margin-top: 8px; text-align: center; }
</style>
