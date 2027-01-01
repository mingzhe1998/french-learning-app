<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { loadUnitBundle } from '@/data'
import type { UnitBundle } from '@/types/content'

const route = useRoute()
const bundle = ref<UnitBundle | null>(null)
const loading = ref(true)
const error = ref('')

async function load() {
  const unitId = route.params.unitId as string
  loading.value = true
  error.value = ''
  try {
    bundle.value = await loadUnitBundle(unitId)
  } catch (e) {
    error.value = '单元数据加载失败，请确认数据文件存在。'
    console.error(e)
  } finally {
    loading.value = false
  }
}

load()

// Reload when route params change
import { watch } from 'vue'
watch(() => route.params.unitId, () => load())
</script>

<template>
  <div v-if="loading" class="loading-state">
    <el-skeleton :rows="3" animated />
  </div>

  <div v-else-if="error">
    <el-result icon="error" :title="error">
      <template #extra>
        <router-link :to="`/level/${route.params.levelId}`">
          <el-button type="primary">返回单元列表</el-button>
        </router-link>
      </template>
    </el-result>
  </div>

  <template v-else-if="bundle">
    <div class="unit-header">
      <router-link :to="`/level/${bundle.unit.level}`" class="back-link">
        <el-icon><ArrowLeft /></el-icon>
        返回
      </router-link>
      <h2 class="unit-theme">
        <span class="fr-text">{{ bundle.unit.themeFr }}</span>
        <span class="unit-theme-zh"> — {{ bundle.unit.themeZh }}</span>
      </h2>
    </div>
    <router-view :bundle="bundle" />
  </template>
</template>

<style scoped>
.loading-state { padding: 24px; }
.unit-header { margin-bottom: 16px; }
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #999;
  font-size: 0.85rem;
  text-decoration: none;
  margin-bottom: 8px;
}
.back-link:hover { color: var(--color-primary); }
.unit-theme { font-size: 1.2rem; font-weight: 700; }
.unit-theme-zh { font-weight: 400; font-size: 1rem; color: #666; }
</style>
