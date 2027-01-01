// ============================================================
// 用户素材库 Store — Dexie.js IndexedDB 封装
// 所有文件存储在浏览器本地，保护隐私
// ============================================================
import { defineStore } from 'pinia'
import Dexie, { type Table } from 'dexie'
import { ref } from 'vue'
import { nanoid } from '@/utils/nanoid'

// ---- Types ----
export interface LibraryArticle {
  id: string
  title: string
  content: string
  sourceUrl?: string
  wordList: ExtractedWord[]
  wordCount: number
  uniqueWordCount: number
  difficulty: string
  createdAt: number
  tags: string[]
  exerciseIds: string[]
}

export interface ExtractedWord {
  word: string
  count: number
  translation?: string
}

export interface LibraryMedia {
  id: string
  title: string
  type: 'audio' | 'video'
  fileBlob?: Blob
  sourceUrl?: string
  transcript?: string
  segments?: { start: number; end: number; text: string }[]
  duration: number
  createdAt: number
  tags: string[]
}

// ---- Dexie DB ----
class LibraryDB extends Dexie {
  articles!: Table<LibraryArticle, string>
  media!: Table<LibraryMedia, string>

  constructor() {
    super('FLE_Library')
    this.version(1).stores({
      articles: 'id, createdAt, difficulty',
      media: 'id, type, createdAt',
    })
  }
}

const db = new LibraryDB()

// ---- Store ----
export const useLibraryStore = defineStore('userLibrary', () => {
  const articles = ref<LibraryArticle[]>([])
  const mediaItems = ref<LibraryMedia[]>([])
  const loading = ref(false)

  async function loadAll() {
    loading.value = true
    try {
      articles.value = await db.articles.orderBy('createdAt').reverse().toArray()
      mediaItems.value = await db.media.orderBy('createdAt').reverse().toArray()
    } finally {
      loading.value = false
    }
  }

  // ---- Articles ----
  async function addArticle(article: Omit<LibraryArticle, 'id' | 'createdAt' | 'exerciseIds'>): Promise<LibraryArticle> {
    const newArticle: LibraryArticle = {
      ...article,
      id: nanoid(),
      createdAt: Date.now(),
      exerciseIds: [],
    }
    await db.articles.put(newArticle)
    articles.value.unshift(newArticle)
    return newArticle
  }

  async function getArticle(id: string): Promise<LibraryArticle | undefined> {
    return db.articles.get(id)
  }

  async function deleteArticle(id: string) {
    await db.articles.delete(id)
    articles.value = articles.value.filter(a => a.id !== id)
  }

  // ---- Media ----
  async function addMedia(media: Omit<LibraryMedia, 'id' | 'createdAt'>): Promise<LibraryMedia> {
    const newMedia: LibraryMedia = {
      ...media,
      id: nanoid(),
      createdAt: Date.now(),
    }
    await db.media.put(newMedia)
    mediaItems.value.unshift(newMedia)
    return newMedia
  }

  async function getMedia(id: string): Promise<LibraryMedia | undefined> {
    return db.media.get(id)
  }

  async function deleteMedia(id: string) {
    await db.media.delete(id)
    mediaItems.value = mediaItems.value.filter(m => m.id !== id)
  }

  // ---- Init ----
  loadAll()

  return {
    articles, mediaItems, loading,
    addArticle, getArticle, deleteArticle,
    addMedia, getMedia, deleteMedia,
    loadAll,
  }
})
