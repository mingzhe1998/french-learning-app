// ============================================================
// TTS 备选发音 — Web Speech API fallback for words without audio
// ============================================================
import { ref } from 'vue'

const isSpeaking = ref(false)
const isSupported = ref(typeof window !== 'undefined' && 'speechSynthesis' in window)

export function useTts() {
  function speak(text: string, rate: number = 0.9): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!isSupported.value) {
        reject(new Error('Speech synthesis not supported'))
        return
      }

      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'fr-FR'
      utterance.rate = rate
      utterance.pitch = 1

      utterance.onstart = () => { isSpeaking.value = true }
      utterance.onend = () => {
        isSpeaking.value = false
        resolve()
      }
      utterance.onerror = (e) => {
        isSpeaking.value = false
        reject(e)
      }

      window.speechSynthesis.speak(utterance)
    })
  }

  function stop() {
    window.speechSynthesis.cancel()
    isSpeaking.value = false
  }

  return {
    speak,
    stop,
    isSpeaking,
    isSupported,
  }
}
