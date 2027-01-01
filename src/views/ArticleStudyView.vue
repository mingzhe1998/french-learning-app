<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLibraryStore } from '@/stores/userLibrary'
import { useTextProcessor } from '@/composables/useTextProcessor'
import { useSessionStore } from '@/stores/session'
import type { LibraryArticle } from '@/stores/userLibrary'

const route = useRoute()
const router = useRouter()
const library = useLibraryStore()
const { wordList, wordCount, uniqueWordCount, difficulty, processing, processText, generateClozeExercises } = useTextProcessor()
const session = useSessionStore()

const article = ref<LibraryArticle | null>(null)
const loading = ref(true)
const showExercises = ref(false)
const clozeExercise = ref<{ text: string; blanks: { marker: string; answers: string[]; hint: string }[] } | null>(null)

onMounted(async () => {
  const id = route.params.id as string
  article.value = await library.getArticle(id) ?? null
  loading.value = false
  if (article.value) {
    processText(article.value.content)
  }
})

function generateExercise() {
  if (!article.value) return
  const result = generateClozeExercises(article.value.content, 6)
  clozeExercise.value = result
  showExercises.value = true
}

function startFlashcards() {
  if (!article.value || wordList.value.length === 0) return
  const vocabItems = wordList.value.map((w, i) => ({
    id: `lib-${article.value!.id}-w${i}`,
    word: w.word,
    pos: 'v' as const,
    translation: w.translation ?? '?',
    example: '',
    exampleZh: '',
    audio: '',
    category: article.value!.title,
  }))
  session.startFlashcardSession(vocabItems, 'learn')
  router.push('/review')
}
</script>

<template>
  <div class="page-container" v-if="!loading && article">
    <router-link to="/library" class="back-link">← 返回素材库</router-link>

    <div class="article-header">
      <h2>{{ article.title }}</h2>
      <div class="article-meta">
        <el-tag :type="difficulty === 'A1' ? 'success' : difficulty === 'A2' ? '' : 'warning'">
          {{ difficulty }}
        </el-tag>
        <span class="meta-text">{{ wordCount }} 词 · {{ uniqueWordCount }} 不同词汇</span>
      </div>
    </div>

    <div class="article-content fle-card">
      <div class="fr-text" style="font-size:1.05rem;line-height:2">
        {{ article.content }}
      </div>
    </div>

    <div class="word-list fle-card">
      <h4>📝 词汇分析</h4>
      <div v-if="processing" class="loading-state"><el-icon class="is-loading"><Loading /></el-icon> 分析中...</div>
      <div v-else class="word-chips">
        <el-tag
          v-for="w in wordList.slice(0, 25)"
          :key="w.word"
          class="word-chip"
          :type="w.count > 3 ? 'warning' : ''"
          effect="plain"
        >
          {{ w.word }} ({{ w.count }})
        </el-tag>
      </div>
    </div>

    <div class="article-actions">
      <el-button type="primary" @click="generateExercise" :disabled="wordList.length === 0">
        ✍️ 生成填空练习
      </el-button>
      <el-button type="success" @click="startFlashcards" :disabled="wordList.length === 0">
        🎴 生成闪卡复习
      </el-button>
    </div>

    <div v-if="showExercises && clozeExercise" class="generated-exercise fle-card">
      <h4>✍️ 自动生成的填空练习</h4>
      <p class="ex-text fr-text" style="font-size:1.05rem;line-height:2.5">
        <template v-for="(part, idx) in clozeExercise.text.split(/(\{\{\d+\}\})/g)" :key="idx">
          <span v-if="part.match(/^\{\{\d+\}\}$/)" class="blank-placeholder">______</span>
          <template v-else>{{ part }}</template>
        </template>
      </p>
      <div class="ex-answers">
        <h5>答案提示：</h5>
        <div class="answer-chips">
          <el-tag v-for="b in clozeExercise.blanks" :key="b.marker" type="info" effect="plain">
            {{ b.answers[0] }}
          </el-tag>
        </div>
      </div>
    </div>
  </div>

  <div v-else-if="loading" class="page-container">
    <el-skeleton :rows="5" animated />
  </div>

  <div v-else class="page-container">
    <el-result icon="error" title="文章未找到" sub-title="该文章可能已被删除">
      <template #extra>
        <router-link to="/library"><el-button type="primary">返回素材库</el-button></router-link>
      </template>
    </el-result>
  </div>
</template>

<style scoped>
.back-link { display: inline-block; margin-bottom: 16px; color: #999; font-size: 0.85rem; text-decoration: none; }
.back-link:hover { color: var(--color-primary); }
.article-header { margin-bottom: 16px; }
.article-header h2 { font-size: 1.2rem; font-weight: 700; margin-bottom: 8px; }
.article-meta { display: flex; align-items: center; gap: 12px; }
.meta-text { font-size: 0.85rem; color: #999; }
.article-content { margin-bottom: 16px; white-space: pre-wrap; }
.word-list { margin-bottom: 16px; }
.word-list h4 { margin-bottom: 12px; }
.word-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.word-chip { cursor: default; }
.loading-state { color: #999; padding: 12px 0; }
.article-actions { display: flex; gap: 12px; margin-bottom: 20px; }
.generated-exercise h4 { margin-bottom: 16px; }
.ex-text { margin-bottom: 16px; }
.blank-placeholder {
  display: inline-block; min-width: 80px;
  border-bottom: 2px solid var(--color-primary);
  margin: 0 4px; text-align: center; color: var(--color-primary);
}
.ex-answers h5 { margin-bottom: 8px; font-size: 0.9rem; }
.answer-chips { display: flex; flex-wrap: wrap; gap: 6px; }
</style>
