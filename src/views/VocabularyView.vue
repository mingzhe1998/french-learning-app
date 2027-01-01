<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { UnitBundle } from '@/types/content'
import { useSessionStore } from '@/stores/session'
import { useProgressStore } from '@/stores/progress'

const props = defineProps<{ bundle: UnitBundle }>()
const router = useRouter()
const session = useSessionStore()
const progress = useProgressStore()

const filterCategory = ref('')
const categories = computed(() => {
  const cats = new Set(props.bundle.vocab.map(v => v.category))
  return Array.from(cats)
})

const filteredVocab = computed(() => {
  if (!filterCategory.value) return props.bundle.vocab
  return props.bundle.vocab.filter(v => v.category === filterCategory.value)
})

function startFlashcards() {
  progress.markSectionDone(props.bundle.unit.id, 'vocab')
  session.startFlashcardSession(filteredVocab.value)
  router.push('flashcards')
}

const posLabels: Record<string, string> = {
  'n.m': '阳性名词', 'n.f': '阴性名词', 'v': '动词',
  'adj': '形容词', 'adv': '副词', 'prep': '介词',
  'conj': '连词', 'expr': '表达', 'pron': '代词',
}
</script>

<template>
  <div>
    <div class="vocab-toolbar">
      <el-select v-model="filterCategory" placeholder="按类别筛选" clearable size="default" style="width: 160px">
        <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
      </el-select>
      <span class="vocab-count">共 {{ filteredVocab.length }} 个单词</span>
      <el-button type="primary" @click="startFlashcards" :disabled="filteredVocab.length === 0">
        🎴 开始闪卡练习
      </el-button>
    </div>

    <el-table :data="filteredVocab" stripe class="vocab-table" style="width: 100%">
      <el-table-column prop="word" label="单词" width="180">
        <template #default="{ row }">
          <span class="fr-text vocab-word">{{ row.word }}</span>
          <span v-if="row.gender" class="gender-badge" :class="row.gender">
            {{ row.gender === 'm' ? '♂' : '♀' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="pos" label="词性" width="100">
        <template #default="{ row }">{{ posLabels[row.pos] ?? row.pos }}</template>
      </el-table-column>
      <el-table-column prop="translation" label="翻译" width="140" />
      <el-table-column prop="example" label="例句">
        <template #default="{ row }">
          <div class="fr-text">{{ row.example }}</div>
          <div class="example-zh">{{ row.exampleZh }}</div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.vocab-toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.vocab-count {
  font-size: 0.85rem;
  color: #999;
}

.vocab-word {
  font-weight: 600;
  color: #1a1a2e;
}

.gender-badge {
  font-size: 0.7rem;
  margin-left: 4px;
}

.gender-badge.m { color: var(--color-primary); }
.gender-badge.f { color: var(--color-danger); }

.example-zh {
  font-size: 0.8rem;
  color: #999;
}
</style>
