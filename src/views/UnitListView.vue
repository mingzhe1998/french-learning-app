<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useProgressStore } from '@/stores/progress'
import { getLevel } from '@/data'

const route = useRoute()
const progress = useProgressStore()
const levelId = computed(() => route.params.levelId as string)
const level = computed(() => getLevel(levelId.value))

const units = computed(() => {
  if (!level.value) return []
  return Array.from({ length: level.value.unitCount }, (_, i) => {
    const num = i + 1
    const unitId = `${levelId.value}-u${String(num).padStart(2, '0')}`
    const prevUnitId = i > 0 ? `${levelId.value}-u${String(i).padStart(2, '0')}` : undefined
    return {
      id: unitId,
      number: num,
      completion: progress.unitCompletion(unitId),
      locked: !progress.isUnitUnlocked(unitId, prevUnitId),
    }
  })
})
</script>

<template>
  <div v-if="level">
    <h2 class="page-title">{{ level.titleZh }} <span class="fr-text">— {{ level.titleFr }}</span></h2>
    <p class="page-desc">{{ level.description }}</p>

    <div class="unit-grid">
      <router-link
        v-for="unit in units"
        :key="unit.id"
        :to="`/level/${levelId}/unit/${unit.id}`"
        class="unit-card fle-card"
        :class="{ locked: unit.locked }"
      >
        <div class="unit-card-header">
          <span class="unit-number" :style="{ background: level.color }">U{{ unit.number }}</span>
          <el-icon v-if="unit.locked" class="unit-lock"><Lock /></el-icon>
        </div>
        <ProgressRing :percent="unit.completion" :size="48" :color="level.color" />
        <div class="unit-card-footer" v-if="unit.locked">
          <span class="locked-text">🔒 请先完成前一单元</span>
        </div>
        <div class="unit-card-footer" v-else-if="unit.completion >= 80">
          <el-tag type="success" size="small">已完成</el-tag>
        </div>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.page-title { font-size: 1.3rem; font-weight: 700; margin-bottom: 8px; }
.page-desc { color: #777; margin-bottom: 24px; font-size: 0.9rem; }

.unit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 14px;
}

.unit-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s;
  padding: 20px 16px;
}

.unit-card:hover:not(.locked) { transform: translateY(-3px); }
.unit-card.locked { opacity: 0.5; pointer-events: none; }

.unit-card-header {
  display: flex;
  justify-content: center;
  width: 100%;
}

.unit-number {
  display: inline-block;
  color: #fff;
  padding: 4px 14px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.85rem;
}

.unit-lock { color: #ccc; font-size: 1rem; }

.unit-card-footer {
  font-size: 0.75rem;
  text-align: center;
}

.locked-text { color: #bbb; }
</style>
