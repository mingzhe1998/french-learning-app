<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { VocabItem } from '@/types/content'
import { buildVocabIndex, lookupWord } from '@/data'

const props = defineProps<{
  content: string // markdown
  unitId: string
}>()

const emit = defineEmits<{
  wordTap: [word: string, vocab: VocabItem | undefined]
}>()

const vocabIndex = ref<Map<string, VocabItem> | null>(null)
const popoverVisible = ref(false)
const popoverWord = ref('')
const popoverVocab = ref<VocabItem | null>(null)
const popoverPos = ref({ x: 0, y: 0 })

onMounted(async () => {
  vocabIndex.value = await buildVocabIndex()
})

function handleWordClick(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (target.tagName !== 'SPAN' || !target.classList.contains('clickable-word')) return

  const word = target.dataset.word ?? target.textContent?.trim()
  if (!word || !vocabIndex.value) return

  const vocab = lookupWord(word, vocabIndex.value)
  popoverWord.value = word
  popoverVocab.value = vocab ?? null
  popoverPos.value = { x: event.clientX, y: event.clientY }
  popoverVisible.value = true

  emit('wordTap', word, vocab)
}

function closePopover() {
  popoverVisible.value = false
}

// Highlight known French words in content with clickable spans
function processContent(text: string): string {
  // Convert markdown to HTML (basic)
  let html = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^> (.*)/gm, '<blockquote>$1</blockquote>')
    .replace(/^## (.*)/gm, '<h4>$1</h4>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')

  html = `<p>${html}</p>`

  // Wrap French words (3+ letters, non-punctuation) in clickable spans
  // This is a simplified approach — a proper NLP tokenizer would be better
  html = html.replace(
    /(?<!<[^>]*)(?<![>\w])([A-Za-zÀ-ÿ][a-zà-ÿ]{2,})(?![^<]*>)/g,
    '<span class="clickable-word" data-word="$1">$1</span>'
  )

  return html
}

const processedContent = ref('')
import { watch } from 'vue'
watch(() => props.content, (val) => {
  processedContent.value = processContent(val)
}, { immediate: true })
</script>

<template>
  <div class="reading-text" @click="handleWordClick">
    <div class="fr-text reading-body" v-html="processedContent" />

    <!-- Word Popover -->
    <Teleport to="body">
      <div
        v-if="popoverVisible"
        class="word-popover"
        :style="{ left: popoverPos.x + 'px', top: (popoverPos.y + 10) + 'px' }"
      >
        <div class="popover-header">
          <strong class="fr-text">{{ popoverWord }}</strong>
          <el-button text size="small" @click="closePopover">✕</el-button>
        </div>
        <div v-if="popoverVocab" class="popover-body">
          <p class="popover-trans">{{ popoverVocab.translation }}</p>
          <p class="popover-pos">
            <el-tag size="small" effect="plain">{{ popoverVocab.pos }}</el-tag>
          </p>
          <p class="popover-example fr-text">{{ popoverVocab.example }}</p>
          <p class="popover-example-zh">{{ popoverVocab.exampleZh }}</p>
        </div>
        <div v-else class="popover-body">
          <p class="popover-unknown">该词暂未收录</p>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.reading-body {
  font-size: 1.05rem;
  line-height: 2;
  color: #333;
}

.reading-body :deep(p) {
  margin-bottom: 12px;
}

.reading-body :deep(blockquote) {
  border-left: 3px solid var(--color-primary);
  padding-left: 16px;
  color: #555;
  margin: 12px 0;
  font-style: italic;
}

.reading-body :deep(strong) {
  color: #1a1a2e;
  font-weight: 700;
}

.reading-body :deep(h4) {
  font-size: 1rem;
  margin: 16px 0 8px;
}

.reading-body :deep(.clickable-word) {
  cursor: pointer;
  border-bottom: 1px dotted #aaa;
  transition: background 0.15s;
}

.reading-body :deep(.clickable-word:hover) {
  background: #fff3cd;
  border-bottom-color: #f0ad4e;
}
</style>

<style>
/* Popover rendered via Teleport — unscoped */
.word-popover {
  position: fixed;
  z-index: 9999;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
  max-width: 300px;
  min-width: 180px;
  overflow: hidden;
}

.popover-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  background: #f8f9ff;
  border-bottom: 1px solid #eee;
  font-size: 1rem;
}

.popover-body {
  padding: 12px 14px;
}

.popover-trans {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 4px;
}

.popover-pos {
  margin-bottom: 8px;
}

.popover-example {
  font-size: 0.9rem;
  color: #555;
}

.popover-example-zh {
  font-size: 0.85rem;
  color: #999;
  margin-top: 2px;
}

.popover-unknown {
  color: #bbb;
  font-size: 0.9rem;
}
</style>
