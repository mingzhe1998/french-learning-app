<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useLibraryStore } from '@/stores/userLibrary'
import { useFileUpload } from '@/composables/useFileUpload'
import { useTextProcessor } from '@/composables/useTextProcessor'

const router = useRouter()
const library = useLibraryStore()
const upload = useFileUpload()
const processor = useTextProcessor()

const activeTab = ref<'articles' | 'audio' | 'video'>('articles')
const showUpload = ref(false)
const pasteText = ref('')
const pasteTitle = ref('')

// ---- Text Upload ----
async function handleTextFileDrop(e: DragEvent) {
  const file = await upload.onDrop(e, 'text')
  if (file && typeof file.content === 'string') {
    processAndSave(file.name, file.content)
  }
}

async function handlePasteSubmit() {
  if (!pasteText.value.trim()) return
  processAndSave(pasteTitle.value || '未命名文章', pasteText.value)
}

async function processAndSave(name: string, content: string) {
  const title = name.replace(/\.(txt|md)$/, '')
  const result = processor.processText(content)
  const article = await library.addArticle({
    title,
    content,
    wordList: result.wordList,
    wordCount: result.wordCount,
    uniqueWordCount: result.uniqueWordCount,
    difficulty: result.difficulty,
    tags: [],
  })
  showUpload.value = false
  pasteText.value = ''
  pasteTitle.value = ''
  router.push(`/library/article/${article.id}`)
}

// ---- Audio Upload ----
async function handleAudioFileDrop(e: DragEvent) {
  const file = await upload.onDrop(e, 'audio')
  if (file && file.blob) {
    const media = await library.addMedia({
      title: file.name.replace(/\.(mp3|wav|ogg|m4a)$/, ''),
      type: 'audio',
      fileBlob: file.blob,
      duration: 0,
      tags: [],
    })
    router.push(`/library/media/${media.id}`)
  }
}

// ---- Video Upload ----
async function handleVideoFileDrop(e: DragEvent) {
  const file = await upload.onDrop(e, 'video')
  if (file && file.blob) {
    const media = await library.addMedia({
      title: file.name.replace(/\.(mp4|webm|mov)$/, ''),
      type: 'video',
      fileBlob: file.blob,
      duration: 0,
      tags: [],
    })
    router.push(`/library/media/${media.id}`)
  }
}

// ---- Delete ----
async function deleteArticle(id: string) {
  await library.deleteArticle(id)
}

async function deleteMedia(id: string) {
  await library.deleteMedia(id)
}

// ---- Computed ----
const articleList = computed(() => library.articles)
const audioList = computed(() => library.mediaItems.filter(m => m.type === 'audio'))
const videoList = computed(() => library.mediaItems.filter(m => m.type === 'video'))
</script>

<template>
  <div class="page-container">
    <div class="library-header">
      <h2>📁 我的素材库</h2>
      <el-button type="primary" @click="showUpload = !showUpload">
        {{ showUpload ? '取消' : '+ 上传素材' }}
      </el-button>
    </div>

    <!-- Upload Panel -->
    <div v-if="showUpload" class="upload-panel fle-card">
      <el-tabs v-model="activeTab">
        <!-- Text Upload -->
        <el-tab-pane label="📄 文章" name="articles">
          <div class="upload-section">
            <h4>粘贴文本</h4>
            <el-input v-model="pasteTitle" placeholder="文章标题（可选）" style="margin-bottom:8px" />
            <el-input
              v-model="pasteText"
              type="textarea"
              :rows="8"
              placeholder="粘贴法语文章内容..."
              class="fr-text"
            />
            <el-button type="primary" style="margin-top:12px" :disabled="!pasteText.trim()" @click="handlePasteSubmit">
              {{ processor.processing ? '正在分析...' : '分析并保存' }}
            </el-button>

            <el-divider>或</el-divider>

            <div
              class="drop-zone"
              :class="{ dragging: upload.isDragging }"
              @dragover="upload.onDragOver"
              @dragleave="upload.onDragLeave"
              @drop="handleTextFileDrop"
            >
              <p>📂 拖拽 .txt / .md 文件到此处</p>
            </div>
          </div>
        </el-tab-pane>

        <!-- Audio Upload -->
        <el-tab-pane label="🎵 音频" name="audio">
          <div
            class="drop-zone"
            :class="{ dragging: upload.isDragging }"
            @dragover="upload.onDragOver"
            @dragleave="upload.onDragLeave"
            @drop="handleAudioFileDrop"
          >
            <p>🎵 拖拽 .mp3 / .wav / .ogg 文件到此处</p>
            <span class="drop-hint">最大 200MB</span>
          </div>
        </el-tab-pane>

        <!-- Video Upload -->
        <el-tab-pane label="🎬 视频" name="video">
          <div
            class="drop-zone"
            :class="{ dragging: upload.isDragging }"
            @dragover="upload.onDragOver"
            @dragleave="upload.onDragLeave"
            @drop="handleVideoFileDrop"
          >
            <p>🎬 拖拽 .mp4 / .webm 文件到此处</p>
            <span class="drop-hint">最大 1GB</span>
          </div>
          <div class="url-input" style="margin-top:12px">
            <el-input placeholder="或粘贴 YouTube / Bilibili 链接..." />
            <el-button type="primary" style="margin-top:8px" disabled>添加链接</el-button>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- Content Lists -->
    <div class="library-content">
      <!-- Articles -->
      <el-tabs v-model="activeTab">
        <el-tab-pane label="文章" name="articles">
          <div v-if="articleList.length === 0" class="empty-list">
            <el-empty description="还没有上传文章，点击上方按钮开始" />
          </div>
          <div v-else class="item-grid">
            <div v-for="item in articleList" :key="item.id" class="item-card fle-card" @click="router.push(`/library/article/${item.id}`)">
              <div class="item-icon">📄</div>
              <div class="item-info">
                <h4>{{ item.title }}</h4>
                <p>{{ item.wordCount ?? '?' }} 词 · {{ item.difficulty }}</p>
              </div>
              <div class="item-actions">
                <el-tag size="small" effect="plain">{{ item.difficulty }}</el-tag>
                <el-button text size="small" type="danger" @click.stop="deleteArticle(item.id)">🗑</el-button>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="音频" name="audio">
          <div v-if="audioList.length === 0" class="empty-list">
            <el-empty description="还没有上传音频" />
          </div>
          <div v-else class="item-grid">
            <div v-for="item in audioList" :key="item.id" class="item-card fle-card" @click="router.push(`/library/media/${item.id}`)">
              <div class="item-icon">🎵</div>
              <div class="item-info">
                <h4>{{ item.title }}</h4>
                <p>{{ item.transcript ? '已添加文本' : '尚未添加文本' }}</p>
              </div>
              <el-button text size="small" type="danger" @click.stop="deleteMedia(item.id)">🗑</el-button>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="视频" name="video">
          <div v-if="videoList.length === 0" class="empty-list">
            <el-empty description="还没有上传视频" />
          </div>
          <div v-else class="item-grid">
            <div v-for="item in videoList" :key="item.id" class="item-card fle-card" @click="router.push(`/library/media/${item.id}`)">
              <div class="item-icon">🎬</div>
              <div class="item-info">
                <h4>{{ item.title }}</h4>
              </div>
              <el-button text size="small" type="danger" @click.stop="deleteMedia(item.id)">🗑</el-button>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<style scoped>
.library-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.library-header h2 { font-size: 1.2rem; font-weight: 700; }

.upload-panel { margin-bottom: 24px; }

.upload-section h4 { margin-bottom: 8px; font-size: 0.95rem; }

.drop-zone {
  border: 2px dashed #ddd;
  border-radius: var(--radius);
  padding: 40px;
  text-align: center;
  transition: all 0.2s;
  cursor: pointer;
}

.drop-zone.dragging {
  border-color: var(--color-primary);
  background: #ecf5ff;
}

.drop-zone p { color: #999; font-size: 0.95rem; }

.drop-hint { font-size: 0.8rem; color: #bbb; }

.item-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

.item-card {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: transform 0.2s;
}

.item-card:hover { transform: translateY(-2px); }

.item-icon { font-size: 1.5rem; }

.item-info { flex: 1; min-width: 0; }
.item-info h4 {
  font-size: 0.95rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.item-info p { font-size: 0.8rem; color: #999; }

.empty-list { padding: 40px 0; }

.url-input { display: flex; flex-direction: column; gap: 8px; }
</style>
