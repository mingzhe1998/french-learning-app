<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useLibraryStore, type LibraryMedia } from '@/stores/userLibrary'
import { useAudioStore } from '@/stores/audio'
import { useFileUpload } from '@/composables/useFileUpload'

const route = useRoute()
const library = useLibraryStore()
const audio = useAudioStore()
const upload = useFileUpload()

const media = ref<LibraryMedia | null>(null)
const loading = ref(true)
const transcriptInput = ref('')
const editingTranscript = ref(false)
const objectUrl = ref('')
const playbackRate = ref(1)

onMounted(async () => {
  const id = route.params.id as string
  media.value = await library.getMedia(id) ?? null
  loading.value = false

  if (media.value?.fileBlob) {
    objectUrl.value = upload.createObjectURL(media.value.fileBlob)
  }
})

// Cleanup on unmount
import { onUnmounted } from 'vue'
onUnmounted(() => {
  if (objectUrl.value) upload.revokeObjectURL(objectUrl.value)
})

function playMedia() {
  if (!media.value || !objectUrl.value) return
  if (media.value.type === 'audio') {
    audio.play({
      id: media.value.id,
      url: objectUrl.value,
      titleZh: media.value.title,
    }, { rate: playbackRate.value })
  }
}

async function saveTranscript() {
  if (!media.value) return
  const updated = { ...media.value, transcript: transcriptInput.value }
  await library.addMedia({ ...updated, id: updated.id, createdAt: updated.createdAt } as LibraryMedia)
  media.value.transcript = transcriptInput.value
  editingTranscript.value = false
}

const wordCount = computed(() => {
  return media.value?.transcript?.split(/\s+/).filter(Boolean).length ?? 0
})
</script>

<template>
  <div class="page-container" v-if="!loading && media">
    <router-link to="/library" class="back-link">← 返回素材库</router-link>

    <div class="media-header">
      <h2>{{ media.type === 'audio' ? '🎵' : '🎬' }} {{ media.title }}</h2>
      <el-tag effect="plain">{{ media.type === 'audio' ? '音频' : '视频' }}</el-tag>
    </div>

    <!-- Player -->
    <div class="media-player fle-card">
      <div v-if="objectUrl && media.type === 'audio'" class="audio-player-section">
        <div class="player-controls">
          <el-button type="primary" size="large" circle @click="playMedia">
            <el-icon :size="20"><VideoPlay /></el-icon>
          </el-button>
          <el-select v-model="playbackRate" size="small" style="width:80px" @change="(v: number) => { if (audio.isPlaying) audio.setRate(v) }">
            <el-option :value="0.5" label="0.5x" />
            <el-option :value="0.75" label="0.75x" />
            <el-option :value="1" label="1x" />
            <el-option :value="1.25" label="1.25x" />
          </el-select>
        </div>
      </div>

      <div v-else-if="objectUrl && media.type === 'video'" class="video-player-section">
        <video
          :src="objectUrl"
          controls
          style="width:100%;max-height:400px;border-radius:8px"
          :playbackRate="playbackRate"
        />
      </div>

      <div v-else class="no-playback">
        <p>无法播放此文件</p>
      </div>
    </div>

    <!-- Transcript -->
    <div class="transcript-section fle-card">
      <div class="transcript-header">
        <h4>📝 文本 / 字幕</h4>
        <el-button v-if="!editingTranscript" text type="primary" @click="editingTranscript = true">
          {{ media.transcript ? '编辑' : '添加文本' }}
        </el-button>
      </div>

      <div v-if="editingTranscript">
        <el-input
          v-model="transcriptInput"
          type="textarea"
          :rows="6"
          placeholder="粘贴音频的文本内容或字幕..."
          class="fr-text"
        />
        <div class="transcript-actions">
          <el-button type="primary" size="small" @click="saveTranscript">保存</el-button>
          <el-button text size="small" @click="editingTranscript = false">取消</el-button>
        </div>
      </div>

      <div v-else-if="media.transcript" class="transcript-text fr-text">
        <pre>{{ media.transcript }}</pre>
        <p class="transcript-meta">约 {{ wordCount }} 词</p>
      </div>

      <div v-else class="transcript-empty">
        <p>尚未添加文本。添加文本后，可以自动生成听写和听力理解练习。</p>
      </div>
    </div>

    <!-- Practice -->
    <div v-if="media.transcript" class="practice-section">
      <h4>🎯 生成练习</h4>
      <div class="practice-actions">
        <el-button type="primary" :disabled="media.type !== 'audio'" @click="null">
          ✍️ 听写练习
        </el-button>
        <el-button type="success" @click="null">
          📖 阅读理解
        </el-button>
      </div>
      <p class="practice-hint">音频听写功能需要标记时间段，即将在后续版本中支持。</p>
    </div>
  </div>

  <div v-else-if="loading" class="page-container">
    <el-skeleton :rows="5" animated />
  </div>

  <div v-else class="page-container">
    <el-result icon="error" title="媒体未找到" sub-title="该文件可能已被删除">
      <template #extra>
        <router-link to="/library"><el-button type="primary">返回素材库</el-button></router-link>
      </template>
    </el-result>
  </div>
</template>

<style scoped>
.back-link { display: inline-block; margin-bottom: 16px; color: #999; font-size: 0.85rem; text-decoration: none; }
.back-link:hover { color: var(--color-primary); }

.media-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.media-header h2 { font-size: 1.2rem; font-weight: 700; }

.media-player { margin-bottom: 16px; text-align: center; }

.player-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 24px;
}

.no-playback { padding: 40px; color: #999; }

.transcript-section { margin-bottom: 16px; }
.transcript-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.transcript-header h4 { font-size: 0.95rem; }

.transcript-text pre {
  font-size: 0.95rem;
  line-height: 1.8;
  white-space: pre-wrap;
  font-family: var(--font-fr);
}

.transcript-meta { font-size: 0.8rem; color: #999; margin-top: 8px; }

.transcript-actions { display: flex; gap: 8px; margin-top: 8px; }
.transcript-empty { color: #999; text-align: center; padding: 24px; }

.practice-section h4 { font-size: 0.95rem; margin-bottom: 12px; }
.practice-actions { display: flex; gap: 12px; }
.practice-hint { font-size: 0.8rem; color: #bbb; margin-top: 8px; }
</style>
