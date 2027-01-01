<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useProgressStore } from '@/stores/progress'
import type { UnitBundle, GrammarPoint } from '@/types/content'

const props = defineProps<{ bundle: UnitBundle }>()
const route = useRoute()
const progress = useProgressStore()

const grammarId = computed(() => route.params.grammarId as string)
const grammarPoint = computed<GrammarPoint | undefined>(() =>
  props.bundle.grammar.find(g => g.id === grammarId.value)
)

// Mark as viewed
import { onMounted } from 'vue'
onMounted(() => {
  if (grammarPoint.value) {
    progress.markGrammarViewed(grammarPoint.value.id)
    progress.markSectionDone(props.bundle.unit.id, 'grammar')
  }
})
</script>

<template>
  <div v-if="grammarPoint" class="grammar-detail">
    <h3>{{ grammarPoint.title }}</h3>

    <div v-if="grammarPoint.pattern" class="grammar-pattern fle-card">
      <span class="pattern-label">句式结构</span>
      <code class="pattern-text fr-text">{{ grammarPoint.pattern }}</code>
    </div>

    <div class="grammar-body fle-card">
      <div class="markdown-content" v-html="grammarPoint.rulesMd.replace(/\n/g, '<br>').replace(/## (.*)/g, '<h4>$1</h4>').replace(/\|.*\|/g, '')" />
    </div>

    <div v-if="grammarPoint.examples.length" class="grammar-examples fle-card">
      <h4>例句</h4>
      <div v-for="(ex, i) in grammarPoint.examples" :key="i" class="example-item">
        <p class="fr-text example-fr">{{ ex.fr }}</p>
        <p class="example-zh">{{ ex.zh }}</p>
      </div>
    </div>

    <div v-if="grammarPoint.caution" class="grammar-caution fle-card">
      <p>{{ grammarPoint.caution }}</p>
    </div>

    <!-- Other grammar points navigation -->
    <div class="grammar-nav" v-if="bundle.grammar.length > 1">
      <h4>本单元其他语法点</h4>
      <div class="grammar-links">
        <router-link
          v-for="g in bundle.grammar.filter(g => g.id !== grammarId)"
          :key="g.id"
          :to="`../grammar/${g.id}`"
          class="grammar-link"
        >
          {{ g.title }}
        </router-link>
      </div>
    </div>
  </div>
  <div v-else>
    <el-result icon="warning" title="语法点未找到" />
  </div>
</template>

<style scoped>
.grammar-detail > * { margin-bottom: 16px; }
.grammar-detail h3 { font-size: 1.15rem; font-weight: 700; }
.grammar-detail h4 { font-size: 1rem; font-weight: 600; margin-bottom: 8px; }

.grammar-pattern {
  display: flex;
  align-items: center;
  gap: 12px;
}
.pattern-label { font-size: 0.85rem; color: #999; }
.pattern-text {
  font-size: 1.1rem;
  background: #f5f7fa;
  padding: 6px 14px;
  border-radius: 6px;
  color: var(--color-primary);
}

.grammar-body { font-size: 0.95rem; line-height: 1.8; color: #444; }

.example-item {
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
}
.example-item:last-child { border-bottom: none; }
.example-fr { font-size: 1rem; color: #1a1a2e; }
.example-zh { font-size: 0.85rem; color: #888; margin-top: 4px; }

.grammar-caution {
  border-left: 3px solid var(--color-warning);
  font-size: 0.9rem;
  color: #666;
}

.grammar-nav h4 { margin-bottom: 8px; font-size: 0.9rem; }
.grammar-links { display: flex; gap: 8px; flex-wrap: wrap; }
.grammar-link {
  font-size: 0.85rem;
  padding: 6px 12px;
  background: #f0f2f5;
  border-radius: 6px;
  text-decoration: none;
  color: #555;
  transition: background 0.15s;
}
.grammar-link:hover { background: #ecf5ff; color: var(--color-primary); }
</style>
