<script setup lang="ts">
import type { UnitBundle } from '@/types/content'
import { useProgressStore } from '@/stores/progress'
import { computed } from 'vue'

const props = defineProps<{ bundle: UnitBundle }>()
const progress = useProgressStore()

const sections = computed(() => [
  {
    key: 'vocab',
    title: '词汇 Vocabulaire',
    icon: 'Notebook',
    desc: `${props.bundle.vocab.length} 个单词`,
    route: `vocab`,
    done: progress.unitSections[props.bundle.unit.id]?.includes('vocab'),
  },
  {
    key: 'grammar',
    title: '语法 Grammaire',
    icon: 'Document',
    desc: `${props.bundle.grammar.length} 个语法点`,
    route: `grammar/${props.bundle.grammar[0]?.id ?? ''}`,
    done: progress.unitSections[props.bundle.unit.id]?.includes('grammar'),
  },
  {
    key: 'listening',
    title: '听力 Écoute',
    icon: 'Headset',
    desc: props.bundle.listening ? props.bundle.listening.title : '暂无',
    route: props.bundle.listening ? `activity/listening/${props.bundle.listening.id}` : '',
    done: progress.unitSections[props.bundle.unit.id]?.includes('listening'),
    disabled: !props.bundle.listening,
  },
  {
    key: 'reading',
    title: '阅读 Lecture',
    icon: 'Reading',
    desc: props.bundle.reading ? `${props.bundle.reading.title} (${props.bundle.reading.wordCount} 词)` : '暂无',
    route: props.bundle.reading ? `activity/reading/${props.bundle.reading.id}` : '',
    done: progress.unitSections[props.bundle.unit.id]?.includes('reading'),
    disabled: !props.bundle.reading,
  },
  {
    key: 'phonetics',
    title: '语音 Phonétique',
    icon: 'Microphone',
    desc: props.bundle.unit.phonetique ?? '本单元语音要点',
    route: '',
    done: progress.unitSections[props.bundle.unit.id]?.includes('phonetics'),
  },
  {
    key: 'culture',
    title: '文化 Découvrir',
    icon: 'DishDot',
    desc: props.bundle.unit.culture?.title ?? '法国文化小知识',
    route: '',
    done: progress.unitSections[props.bundle.unit.id]?.includes('culture'),
  },
])
</script>

<template>
  <div>
    <!-- Can-Do Goals -->
    <div class="can-do fle-card">
      <h4>🎯 本单元学习目标</h4>
      <ul>
        <li v-for="goal in bundle.unit.canDo" :key="goal">{{ goal }}</li>
      </ul>
    </div>

    <!-- Section Cards -->
    <div class="section-grid">
      <router-link
        v-for="section in sections"
        :key="section.key"
        :to="section.route || ''"
        class="section-card fle-card"
        :class="{ disabled: section.disabled, done: section.done }"
        :style="section.disabled ? { pointerEvents: 'none', opacity: 0.5 } : {}"
        @click="!section.route && !section.disabled ? null : null"
      >
        <div class="section-icon">
          <el-icon :size="24"><component :is="section.icon" /></el-icon>
        </div>
        <div class="section-info">
          <h4>{{ section.title }}</h4>
          <p>{{ section.desc }}</p>
        </div>
        <div class="section-status">
          <el-icon v-if="section.done" color="#67C23A" :size="20"><CircleCheckFilled /></el-icon>
          <el-icon v-else color="#ccc" :size="20"><ArrowRight /></el-icon>
        </div>
      </router-link>
    </div>

    <!-- Culture Preview -->
    <div v-if="bundle.unit.culture" class="culture-card fle-card" style="margin-top:16px">
      <h4>📖 {{ bundle.unit.culture.title }}</h4>
      <div class="culture-content" v-html="bundle.unit.culture.content.replace(/\n/g, '<br>')" />
    </div>
  </div>
</template>

<style scoped>
.can-do {
  margin-bottom: 20px;
}
.can-do h4 { margin-bottom: 8px; font-size: 0.95rem; }
.can-do ul { padding-left: 20px; }
.can-do li { font-size: 0.9rem; color: #555; line-height: 1.8; }

.section-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
}

.section-card {
  display: flex;
  align-items: center;
  gap: 14px;
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s;
}

.section-card:hover:not(.disabled) { transform: translateY(-2px); }
.section-card.done { border-left: 3px solid var(--color-success); }

.section-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: #f0f2f5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-primary);
}

.section-info { flex: 1; }
.section-info h4 { font-size: 0.95rem; margin-bottom: 2px; }
.section-info p { font-size: 0.8rem; color: #999; }

.section-status { min-width: 24px; }

.culture-card h4 { margin-bottom: 12px; }
.culture-content { font-size: 0.9rem; line-height: 1.8; color: #555; }
</style>
