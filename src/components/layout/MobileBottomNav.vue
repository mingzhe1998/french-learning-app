<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const tabs = [
  { path: '/', label: '首页', icon: 'HomeFilled' },
  { path: '/review', label: '复习', icon: 'Reading' },
  { path: '/library', label: '素材库', icon: 'FolderOpened' },
  { path: '/progress', label: '统计', icon: 'DataAnalysis' },
]
</script>

<template>
  <nav class="mobile-bottom-nav">
    <router-link
      v-for="tab in tabs" :key="tab.path"
      :to="tab.path"
      class="bottom-nav-item"
      :class="{ active: route.path === tab.path }"
    >
      <el-icon><component :is="tab.icon" /></el-icon>
      <span class="bottom-nav-label">{{ tab.label }}</span>
    </router-link>
  </nav>
</template>

<style scoped>
.bottom-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  color: #999;
  font-size: 0.7rem;
  text-decoration: none;
  padding: 6px 12px;
  transition: color 0.15s;
}

.bottom-nav-item.active {
  color: var(--color-primary);
}

.bottom-nav-item .el-icon {
  font-size: 1.2rem;
}
</style>
