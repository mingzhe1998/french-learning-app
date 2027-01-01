<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useProgressStore } from '@/stores/progress'
import { getLevel } from '@/data'
import LevelSideNav from '@/components/layout/LevelSideNav.vue'

const route = useRoute()
const progress = useProgressStore()
const levelId = computed(() => route.params.levelId as string)
const level = computed(() => getLevel(levelId.value))

// Generate unit list for sidebar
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
  <div class="level-layout" v-if="level">
    <LevelSideNav :units="units" :level-id="level.id" :level-title="level.titleZh" />
    <div class="level-content">
      <router-view />
    </div>
  </div>
  <div v-else class="page-container">
    <el-result icon="warning" title="级别未找到" sub-title="请返回首页选择级别">
      <template #extra>
        <router-link to="/">
          <el-button type="primary">返回首页</el-button>
        </router-link>
      </template>
    </el-result>
  </div>
</template>

<style scoped>
.level-layout {
  display: flex;
  height: 100%;
}

.level-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

@media (max-width: 767px) {
  .level-content {
    padding: 12px;
    padding-bottom: calc(var(--player-bar-height) + var(--bottom-nav-height) + 12px);
  }
}
</style>
