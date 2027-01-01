<script setup lang="ts">
defineProps<{
  rulesMd: string
  pattern?: string
  caution?: string
}>()
</script>

<template>
  <div class="grammar-block">
    <div v-if="pattern" class="grammar-pattern-display">
      <span class="pattern-label">句式结构</span>
      <code class="pattern-code fr-text">{{ pattern }}</code>
    </div>

    <div class="grammar-content" v-html="renderMarkdown(rulesMd)" />

    <div v-if="caution" class="grammar-caution">
      <span class="caution-icon">⚠️</span>
      <span>{{ caution }}</span>
    </div>
  </div>
</template>

<script lang="ts">
function renderMarkdown(md: string): string {
  return md
    .replace(/^### (.*)/gm, '<h5>$1</h5>')
    .replace(/^## (.*)/gm, '<h4>$1</h4>')
    .replace(/^# (.*)/gm, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
    .replace(/^> (.*)/gm, '<blockquote>$1</blockquote>')
    .replace(/\|(.+)\|/g, (match) => {
      // Basic table support
      const cells = match.split('|').filter(Boolean).map(c => c.trim())
      if (cells.every(c => /^-+$/.test(c))) return '' // separator row
      const tag = cells.length > 0 ? 'td' : 'td'
      return `<tr>${cells.map(c => `<${tag}>${c}</${tag}>`).join('')}</tr>`
    })
    .replace(/(<tr>.*<\/tr>\n?)+/g, '<table>$&</table>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')
}
</script>

<style scoped>
.grammar-block {
  line-height: 1.8;
  color: #444;
}

.grammar-pattern-display {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: var(--radius);
}

.pattern-label {
  font-size: 0.85rem;
  color: #999;
  white-space: nowrap;
}

.pattern-code {
  font-size: 1.1rem;
  color: var(--color-primary);
  font-weight: 600;
}

.grammar-content :deep(h4) {
  font-size: 1rem;
  font-weight: 700;
  margin: 16px 0 8px;
  color: #1a1a2e;
}

.grammar-content :deep(h5) {
  font-size: 0.95rem;
  font-weight: 600;
  margin: 12px 0 6px;
}

.grammar-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 12px 0;
  font-size: 0.9rem;
}

.grammar-content :deep(td) {
  padding: 6px 10px;
  border: 1px solid #eee;
}

.grammar-content :deep(tr:first-child td) {
  background: #f5f7fa;
  font-weight: 600;
}

.grammar-content :deep(blockquote) {
  border-left: 3px solid #ddd;
  padding-left: 14px;
  color: #777;
  margin: 10px 0;
}

.grammar-content :deep(.inline-code) {
  background: #f0f2f5;
  padding: 1px 6px;
  border-radius: 3px;
  font-family: monospace;
  font-size: 0.9em;
}

.grammar-caution {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 16px;
  padding: 12px 14px;
  background: #fef8e8;
  border-radius: 6px;
  border-left: 3px solid var(--color-warning);
  font-size: 0.9rem;
  color: #8c6d1f;
}

.caution-icon { flex-shrink: 0; }
</style>
