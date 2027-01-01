<script setup lang="ts">
import { useProgressStore } from '@/stores/progress'

const progress = useProgressStore()
</script>

<template>
  <header class="app-header">
    <div class="header-left">
      <router-link to="/" class="logo">
        <span class="logo-icon">🇫🇷</span>
        <span class="logo-text">FLE 法语学习</span>
      </router-link>
    </div>
    <nav class="header-nav desktop-only">
      <router-link to="/" class="nav-link">首页</router-link>
      <router-link to="/review" class="nav-link">
        复习
        <el-badge v-if="progress.dueCards.length > 0" :value="progress.dueCards.length" class="nav-badge" />
      </router-link>
      <router-link to="/library" class="nav-link">素材库</router-link>
      <router-link to="/progress" class="nav-link">统计</router-link>
      <router-link to="/settings" class="nav-link">设置</router-link>
    </nav>
    <div class="header-right">
      <span class="streak-badge" v-if="progress.streak.current > 0">
        🔥 {{ progress.streak.current }} 天
      </span>
      <span class="xp-badge">{{ progress.xp }} XP</span>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  height: var(--header-height);
  background: #fff;
  border-bottom: 1px solid #eee;
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 24px;
  flex-shrink: 0;
  z-index: 100;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 1.1rem;
  color: #333;
  text-decoration: none;
}

.logo-icon { font-size: 1.4rem; }

.header-nav {
  display: flex;
  gap: 4px;
  flex: 1;
}

.nav-link {
  padding: 6px 14px;
  border-radius: 6px;
  color: #555;
  font-size: 0.9rem;
  transition: background 0.15s, color 0.15s;
  text-decoration: none;
  position: relative;
}

.nav-link:hover, .nav-link.router-link-active {
  background: #ecf5ff;
  color: var(--color-primary);
}

.nav-badge { margin-left: 4px; }

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.streak-badge {
  font-size: 0.85rem;
  color: var(--color-warning);
  font-weight: 600;
}

.xp-badge {
  font-size: 0.8rem;
  background: var(--color-primary);
  color: #fff;
  padding: 2px 10px;
  border-radius: 12px;
  font-weight: 600;
}
</style>
