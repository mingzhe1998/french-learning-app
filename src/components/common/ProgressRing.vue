<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  percent: number
  size?: number
  color?: string
}>()

const size = computed(() => props.size ?? 60)
const radius = computed(() => size.value / 2 - 4)
const circumference = computed(() => 2 * Math.PI * radius.value)
const strokeDashoffset = computed(() => circumference.value * (1 - props.percent / 100))
const strokeColor = computed(() => props.color ?? 'var(--color-primary)')
</script>

<template>
  <div class="progress-ring" :style="{ width: size + 'px', height: size + 'px' }">
    <svg :width="size" :height="size">
      <circle
        :cx="size / 2" :cy="size / 2" :r="radius"
        fill="none" stroke="#eee" stroke-width="4"
      />
      <circle
        :cx="size / 2" :cy="size / 2" :r="radius"
        fill="none"
        :stroke="strokeColor"
        stroke-width="4"
        stroke-linecap="round"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="strokeDashoffset"
        transform="rotate(-90, 12, 12)"
        :style="{
          transformOrigin: 'center',
          transform: `rotate(-90deg)`,
          transition: 'stroke-dashoffset 0.5s ease',
        }"
      />
    </svg>
    <span class="progress-ring__text">{{ Math.round(percent) }}%</span>
  </div>
</template>

<style scoped>
.progress-ring {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.progress-ring__text {
  position: absolute;
  font-size: 0.75rem;
  font-weight: 600;
  color: #666;
}
</style>
