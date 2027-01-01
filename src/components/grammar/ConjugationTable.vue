<script setup lang="ts">
defineProps<{
  verb: string // infinitive: 'être', 'avoir', 'aller'
  conjugations: {
    person: string // 'je', 'tu', 'il/elle/on' ...
    personZh: string // '我', '你', '他/她' ...
    form: string // 'suis', 'es', 'est' ...
  }[]
  tense?: string // '现在时', '复合过去时' ...
  notes?: string // irregularity notes
}>()
</script>

<template>
  <div class="conjugation-table">
    <div class="conj-header" v-if="tense">
      <h5>{{ verb }} — {{ tense }}</h5>
    </div>
    <table>
      <thead>
        <tr>
          <th>人称</th>
          <th>变位</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(c, i) in conjugations" :key="i">
          <td>
            <span class="conj-person fr-text">{{ c.person }}</span>
            <span class="conj-person-zh">{{ c.personZh }}</span>
          </td>
          <td>
            <span class="conj-form fr-text">{{ c.form }}</span>
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="notes" class="conj-notes">
      📝 {{ notes }}
    </div>
  </div>
</template>

<style scoped>
.conjugation-table {
  margin: 16px 0;
  border: 1px solid #eee;
  border-radius: var(--radius);
  overflow: hidden;
}

.conj-header {
  padding: 10px 16px;
  background: #f5f7fa;
  border-bottom: 1px solid #eee;
}

.conj-header h5 {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1a1a2e;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  background: #fafafa;
  padding: 8px 14px;
  text-align: left;
  font-size: 0.85rem;
  color: #888;
  font-weight: 600;
}

td {
  padding: 8px 14px;
  border-top: 1px solid #f5f5f5;
  font-size: 0.95rem;
}

.conj-person {
  font-weight: 600;
  color: #555;
}

.conj-person-zh {
  font-size: 0.8rem;
  color: #aaa;
  margin-left: 8px;
}

.conj-form {
  font-weight: 700;
  color: var(--color-primary);
  font-size: 1rem;
}

.conj-notes {
  padding: 10px 16px;
  background: #fdf6ec;
  font-size: 0.85rem;
  color: #8c6d1f;
  border-top: 1px solid #eee;
}
</style>
