<script setup lang="ts">
import { useRoute } from 'vue-router'

defineProps<{
  units: { id: string; number: number; completion: number; locked: boolean }[]
  levelId: string
  levelTitle: string
}>()

const route = useRoute()
</script>

<template>
  <aside class="side-nav desktop-only">
    <div class="side-nav-header">
      <span class="level-label">{{ levelTitle }}</span>
    </div>
    <nav class="side-nav-list">
      <router-link
        v-for="unit in units"
        :key="unit.id"
        :to="`/level/${levelId}/unit/${unit.id}`"
        class="side-nav-item"
        :class="{
          active: route.params.unitId === unit.id,
          locked: unit.locked,
        }"
      >
        <span class="unit-num">U{{ unit.number }}</span>
        <el-progress
          :percentage="unit.completion"
          :stroke-width="4"
          :show-text="false"
          :color="unit.completion >= 80 ? '#67C23A' : '#409EFF'"
          style="flex:1;min-width:40px"
        />
        <el-icon v-if="unit.locked" class="lock-icon"><Lock /></el-icon>
        <el-icon v-else-if="unit.completion >= 80" class="done-icon" color="#67C23A"><CircleCheckFilled /></el-icon>
      </router-link>
    </nav>
  </aside>
</template>

<style scoped>
.side-nav {
  width: var(--side-nav-width);
  min-width: var(--side-nav-width);
  background: #fff;
  border-right: 1px solid #eee;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.side-nav-header {
  padding: 20px 16px 12px;
  border-bottom: 1px solid #f0f0f0;
}

.level-label {
  font-weight: 700;
  font-size: 0.95rem;
  color: #333;
}

.side-nav-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.side-nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius);
  text-decoration: none;
  color: #555;
  font-size: 0.85rem;
  transition: background 0.15s;
}

.side-nav-item:hover:not(.locked) {
  background: #f5f7fa;
}

.side-nav-item.active {
  background: #ecf5ff;
  color: var(--color-primary);
  font-weight: 600;
}

.side-nav-item.locked {
  opacity: 0.4;
  pointer-events: none;
}

.unit-num {
  font-weight: 600;
  font-size: 0.8rem;
  min-width: 36px;
}

.lock-icon, .done-icon {
  font-size: 1rem;
}
</style>
