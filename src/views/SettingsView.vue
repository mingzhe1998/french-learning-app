<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useProgressStore } from '@/stores/progress'
import { useAudioStore } from '@/stores/audio'

const progress = useProgressStore()
const audio = useAudioStore()

const dailyGoal = ref(progress.dailyGoal)
const defaultSpeed = ref(audio.rate)

function updateDailyGoal() {
  progress.dailyGoal = dailyGoal.value
  ElMessage.success('每日目标已更新')
}

function updateSpeed() {
  audio.setRate(defaultSpeed.value)
  ElMessage.success('默认语速已更新')
}

function exportData() {
  const json = progress.exportData()
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `fle-progress-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('学习数据已导出')
}

function importData() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      if (progress.importData(text)) {
        ElMessage.success('数据导入成功！页面将刷新')
        setTimeout(() => location.reload(), 1000)
      } else {
        ElMessage.error('数据格式不正确')
      }
    } catch {
      ElMessage.error('文件读取失败')
    }
  }
  input.click()
}

function resetAll() {
  ElMessageBox.confirm('此操作不可恢复，确定要重置所有学习数据吗？', '警告', {
    confirmButtonText: '确认重置',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    progress.resetAll()
    ElMessage.success('数据已重置')
    setTimeout(() => location.reload(), 500)
  }).catch(() => {})
}
</script>

<template>
  <div class="page-container">
    <h2>⚙️ 设置</h2>

    <div class="settings-section fle-card">
      <h4>每日学习目标</h4>
      <div class="setting-row">
        <el-input-number v-model="dailyGoal" :min="5" :max="100" :step="5" size="default" />
        <span class="setting-unit">XP</span>
        <el-button type="primary" size="small" @click="updateDailyGoal">保存</el-button>
      </div>
    </div>

    <div class="settings-section fle-card">
      <h4>默认播放语速</h4>
      <div class="setting-row">
        <el-select v-model="defaultSpeed" size="default" style="width:100px" @change="updateSpeed">
          <el-option :value="0.5" label="0.5x" />
          <el-option :value="0.75" label="0.75x" />
          <el-option :value="1" label="1x" />
          <el-option :value="1.25" label="1.25x" />
        </el-select>
      </div>
    </div>

    <div class="settings-section fle-card">
      <h4>数据管理</h4>
      <div class="setting-actions">
        <el-button type="primary" @click="exportData" :icon="'Download'">导出学习数据</el-button>
        <el-button type="warning" @click="importData" :icon="'Upload'">导入学习数据</el-button>
        <el-button type="danger" @click="resetAll" :icon="'Delete'">重置所有数据</el-button>
      </div>
    </div>

    <div class="settings-section fle-card">
      <h4>关于</h4>
      <p class="about-text">
        FLE 法语学习 v1.0<br>
        基于 Édito 教学体系设计<br>
        所有学习数据保存在本地浏览器<br><br>
        <span class="fr-text">Bonne chance pour votre apprentissage ! 🇫🇷</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
h2 { font-size: 1.2rem; font-weight: 700; margin-bottom: 20px; }

.settings-section { margin-bottom: 16px; }
.settings-section h4 { font-size: 0.95rem; margin-bottom: 12px; }

.setting-row { display: flex; align-items: center; gap: 12px; }
.setting-unit { color: #999; font-size: 0.85rem; }

.setting-actions { display: flex; gap: 12px; flex-wrap: wrap; }

.about-text { font-size: 0.9rem; color: #777; line-height: 1.8; }
</style>
