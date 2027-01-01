// ============================================================
// 音频 Store — 全局播放器状态（Howler.js 封装）
// ============================================================
import { defineStore } from 'pinia'
import { Howl } from 'howler'
import { ref } from 'vue'

export interface AudioTrack {
  id: string
  url: string
  titleZh: string
}

export const useAudioStore = defineStore('audio', () => {
  const track = ref<AudioTrack | null>(null)
  const isPlaying = ref(false)
  const position = ref(0)
  const duration = ref(0)
  const rate = ref(1)
  const loopSegment = ref<[number, number] | null>(null)

  let howl: Howl | null = null
  let positionTimer: ReturnType<typeof setInterval> | null = null

  function stopTimer() {
    if (positionTimer) {
      clearInterval(positionTimer)
      positionTimer = null
    }
  }

  function startTimer() {
    stopTimer()
    positionTimer = setInterval(() => {
      if (howl && howl.playing()) {
        const pos = howl.seek() as number
        position.value = pos
        // Auto-stop at segment end
        if (loopSegment.value && pos >= loopSegment.value[1]) {
          howl.seek(loopSegment.value[0])
        }
      }
    }, 250)
  }

  function play(newTrack: AudioTrack, opts?: { start?: number; end?: number; rate?: number }) {
    // Stop previous
    if (howl) {
      howl.unload()
      stopTimer()
    }

    track.value = newTrack
    loopSegment.value = opts?.end ? [opts.start ?? 0, opts.end] : null
    rate.value = opts?.rate ?? 1

    howl = new Howl({
      src: [newTrack.url],
      html5: true, // for larger files
      rate: rate.value,
      onload: () => {
        duration.value = howl!.duration()
        const startPos = opts?.start ?? 0
        howl!.seek(startPos)
        howl!.play()
        isPlaying.value = true
        startTimer()
      },
      onend: () => {
        if (loopSegment.value) {
          // Loop segment
          howl!.seek(loopSegment.value[0])
          howl!.play()
        } else {
          stop()
        }
      },
      onplay: () => {
        isPlaying.value = true
        startTimer()
      },
      onpause: () => {
        isPlaying.value = false
        stopTimer()
      },
      onstop: () => {
        isPlaying.value = false
        position.value = 0
        stopTimer()
      },
    })
  }

  function pause() {
    howl?.pause()
  }

  function resume() {
    howl?.play()
    startTimer()
  }

  function stop() {
    howl?.stop()
    stopTimer()
    isPlaying.value = false
    position.value = 0
    track.value = null
  }

  function setRate(r: number) {
    rate.value = r
    if (howl) howl.rate(r)
  }

  function seek(pos: number) {
    howl?.seek(pos)
    position.value = pos
  }

  function togglePlayPause() {
    if (!howl) return
    if (isPlaying.value) {
      pause()
    } else {
      resume()
    }
  }

  return {
    track, isPlaying, position, duration, rate, loopSegment,
    play, pause, resume, stop, setRate, seek, togglePlayPause,
  }
})
