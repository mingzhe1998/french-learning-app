<script setup lang="ts">
import { getLevels } from '@/data'
import { useProgressStore } from '@/stores/progress'
import { computed } from 'vue'

const levels = getLevels()
const progress = useProgressStore()

const todayGoalPercent = computed(() => {
  return Math.min(100, Math.round((progress.todayXp / progress.dailyGoal) * 100))
})
</script>

<template>
  <div class="page-container">
    <!-- Hero -->
    <div class="hero">
      <h1 class="hero-title">🇫🇷 FLE 法语学习</h1>
      <p class="hero-subtitle">基于 Édito 教学体系，从 A1 到 B1 系统学习法语</p>
    </div>

    <!-- Daily Goal -->
    <div class="daily-goal fle-card">
      <div class="goal-ring">
        <ProgressRing :percent="todayGoalPercent" :size="72" color="var(--color-success)" />
      </div>
      <div class="goal-info">
        <h3>今日目标</h3>
        <p>{{ progress.todayXp }} / {{ progress.dailyGoal }} XP</p>
        <p class="goal-streak" v-if="progress.streak.current > 0">
          🔥 连续学习 {{ progress.streak.current }} 天
        </p>
      </div>
    </div>

    <!-- Level Selection -->
    <h2 class="section-title">选择学习级别</h2>
    <div class="level-grid">
      <router-link
        v-for="level in levels"
        :key="level.id"
        :to="`/level/${level.id}`"
        class="level-card fle-card"
      >
        <div class="level-header">
          <span class="level-badge" :style="{ background: level.color }">
            {{ level.titleFr }}
          </span>
        </div>
        <h3 class="level-title">{{ level.titleZh }}</h3>
        <p class="level-desc">{{ level.description }}</p>
        <div class="level-meta">
          <el-tag size="small" effect="plain">{{ level.unitCount }} 个单元</el-tag>
        </div>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.hero {
  text-align: center;
  padding: 32px 0 24px;
}

.hero-title {
  font-size: 1.8rem;
  font-weight: 800;
  margin-bottom: 8px;
  color: #1a1a2e;
}

.hero-subtitle {
  color: #888;
  font-size: 1rem;
}

.daily-goal {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 32px;
}

.goal-info h3 {
  font-size: 1rem;
  margin-bottom: 4px;
}

.goal-info p {
  color: #666;
  font-size: 0.9rem;
}

.goal-streak {
  color: var(--color-warning) !important;
  font-weight: 600;
}

.section-title {
  font-size: 1.2rem;
  font-weight: 700;
  margin-bottom: 16px;
}

.level-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.level-card {
  display: block;
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s;
}

.level-card:hover {
  transform: translateY(-3px);
}

.level-badge {
  display: inline-block;
  color: #fff;
  padding: 4px 14px;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 600;
}

.level-title {
  font-size: 1.15rem;
  margin: 12px 0 8px;
}

.level-desc {
  font-size: 0.85rem;
  color: #777;
  line-height: 1.5;
  margin-bottom: 12px;
}

.level-meta {
  display: flex;
  gap: 8px;
}
</style>
