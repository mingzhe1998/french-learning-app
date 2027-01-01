<script setup lang="ts">
import { computed } from 'vue'
import { useAudioStore } from '@/stores/audio'
import { useTts } from '@/composables/useTts'

const props = defineProps<{
  word: string
  audioSrc?: string
  size?: 'small' | 'default' | 'large'
}>()

const audio = useAudioStore()
const tts = useTts()

const isPlaying = computed(() => {
  return audio.isPlaying && audio.track?.id?.startsWith(props.word)
})

function play() {
  if (props.audioSrc) {
    audio.play({
      id: `word-${props.word}`,
      url: props.audioSrc,
      titleZh: props.word,
    })
  } else {
    // TTS fallback
    tts.speak(props.word, 0.85)
  }
}
</script>

<template>
  <span
    class="audio-btn"
    :class="[`size-${size ?? 'default'}`, { playing: isPlaying }]"
    @click.stop="play"
    title="播放发音"
  >
    🔊
  </span>
</template>

<style scoped>
.audio-btn {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  transition: transform 0.15s;
}

.audio-btn:hover { transform: scale(1.2); }

.audio-btn.size-small { font-size: 0.85rem; }
.audio-btn.size-default { font-size: 1.1rem; }
.audio-btn.size-large { font-size: 1.4rem; }

.audio-btn.playing {
  animation: pulse 0.8s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
</style>
