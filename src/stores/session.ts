// ============================================================
// 会话 Store — 当前闪卡/练习会话状态
// ============================================================
import { defineStore } from 'pinia'
import type { VocabItem } from '@/types/content'

export type CardMode = 'learn' | 'review'

export interface FlashcardSession {
  mode: CardMode
  cards: VocabItem[]
  currentIndex: number
  correct: number
  incorrect: number
}

export const useSessionStore = defineStore('session', {
  state: () => ({
    flashcard: null as FlashcardSession | null,
  }),

  getters: {
    currentCard(state): VocabItem | null {
      if (!state.flashcard || state.flashcard.currentIndex >= state.flashcard.cards.length) return null
      return state.flashcard.cards[state.flashcard.currentIndex]
    },
    isSessionComplete(state): boolean {
      if (!state.flashcard) return true
      return state.flashcard.currentIndex >= state.flashcard.cards.length
    },
    sessionProgress(state): { current: number; total: number } {
      if (!state.flashcard) return { current: 0, total: 0 }
      return {
        current: Math.min(state.flashcard.currentIndex, state.flashcard.cards.length),
        total: state.flashcard.cards.length,
      }
    },
  },

  actions: {
    startFlashcardSession(cards: VocabItem[], mode: CardMode = 'learn') {
      // Shuffle cards
      const shuffled = [...cards].sort(() => Math.random() - 0.5)
      this.flashcard = {
        mode,
        cards: shuffled,
        currentIndex: 0,
        correct: 0,
        incorrect: 0,
      }
    },

    markCorrect() {
      if (this.flashcard) {
        this.flashcard.correct++
        this.flashcard.currentIndex++
      }
    },

    markIncorrect() {
      if (this.flashcard) {
        this.flashcard.incorrect++
        // Move to end for review later
        const card = this.flashcard.cards[this.flashcard.currentIndex]
        this.flashcard.cards.push(card)
        this.flashcard.currentIndex++
      }
    },

    endSession() {
      this.flashcard = null
    },
  },
})
