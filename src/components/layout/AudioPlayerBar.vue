<script setup lang="ts">
import { computed } from 'vue'
import { useAudioStore } from '@/stores/audio'

const audio = useAudioStore()

const showBar = computed(() => !!audio.track)

const posStr = computed(() => {
  const m = Math.floor(audio.position / 60)
  const s = Math.floor(audio.position % 60)
  return `${m}:${String(s).padStart(2, '0')}`
})

const durStr = computed(() => {
  const m = Math.floor(audio.duration / 60)
  const s = Math.floor(audio.duration % 60)
  return `${m}:${String(s).padStart(2, '0')}`
})

const progressPercent = computed(() => {
  if (audio.duration === 0) return 0
  return (audio.position / audio.duration) * 100
})
</script>

<template>
  <Transition name="slide-up">
    <div class="audio-player-bar" v-if="showBar">
      <div class="player-track-info">
        <span class="player-title">{{ audio.track?.titleZh }}</span>
      </div>

      <div class="player-controls">
        <el-button :icon="audio.isPlaying ? 'VideoPause' : 'VideoPlay'" circle size="small" @click="audio.togglePlayPause()" />

        <div class="player-progress" @click="(e) => {
          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
          const pct = (e.clientX - rect.left) / rect.width
          audio.seek(pct * audio.duration)
        }">
          <div class="player-progress-bar" :style="{ width: progressPercent + '%' }" />
        </div>

        <span class="player-time">{{ posStr }} / {{ durStr }}</span>

        <el-select v-model="audio.rate" size="small" style="width: 70px" @change="(v: number) => audio.setRate(v)">
          <el-option :value="0.5" label="0.5x" />
          <el-option :value="0.75" label="0.75x" />
          <el-option :value="1" label="1x" />
          <el-option :value="1.25" label="1.25x" />
        </el-select>

        <el-button :icon="'Close'" circle size="small" @click="audio.stop()" />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.player-track-info {
  min-width: 120px;
  max-width: 200px;
  overflow: hidden;
}

.player-title {
  font-size: 0.85rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  justify-content: center;
}

.player-progress {
  flex: 1;
  max-width: 300px;
  height: 6px;
  background: #eee;
  border-radius: 3px;
  cursor: pointer;
  position: relative;
}

.player-progress-bar {
  height: 100%;
  background: var(--color-primary);
  border-radius: 3px;
  transition: width 0.1s linear;
}

.player-time {
  font-size: 0.75rem;
  color: #999;
  min-width: 80px;
  text-align: center;
}

.slide-up-enter-active, .slide-up-leave-active {
  transition: transform 0.3s ease;
}
.slide-up-enter-from, .slide-up-leave-to {
  transform: translateY(100%);
}
</style>
