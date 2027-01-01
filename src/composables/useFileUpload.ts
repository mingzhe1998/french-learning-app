// ============================================================
// 文件拖拽上传 — File Upload with drag-and-drop
// ============================================================
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

export interface UploadedFile {
  name: string
  size: number
  type: string
  content: string | ArrayBuffer
  blob?: Blob
}

export function useFileUpload() {
  const isDragging = ref(false)
  const uploading = ref(false)
  const error = ref('')

  const TEXT_ACCEPT = '.txt,.md,.json,.csv'
  const AUDIO_ACCEPT = '.mp3,.wav,.ogg,.m4a,.aac'
  const VIDEO_ACCEPT = '.mp4,.webm,.mov'

  /**
   * Read a file as text
   */
  function readAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => reject(new Error('文件读取失败'))
      reader.readAsText(file, 'UTF-8')
    })
  }

  /**
   * Read a file as ArrayBuffer (for audio/video)
   */
  function readAsArrayBuffer(file: File): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = () => reject(new Error('文件读取失败'))
      reader.readAsArrayBuffer(file)
    })
  }

  /**
   * Validate file type and size
   */
  function validateFile(file: File, accept: string, maxSizeMB: number = 500): boolean {
    // Check extension
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    const acceptedExts = accept.split(',').map(e => e.trim())
    if (!acceptedExts.includes(ext)) {
      error.value = `不支持的文件格式: ${ext}。支持: ${accept}`
      return false
    }

    // Check size
    const maxBytes = maxSizeMB * 1024 * 1024
    if (file.size > maxBytes) {
      error.value = `文件过大（${(file.size / 1024 / 1024).toFixed(1)}MB），最大允许 ${maxSizeMB}MB`
      return false
    }

    return true
  }

  /**
   * Upload a text file
   */
  async function uploadTextFile(file: File): Promise<UploadedFile | null> {
    uploading.value = true
    error.value = ''
    try {
      if (!validateFile(file, TEXT_ACCEPT, 10)) return null
      const content = await readAsText(file)
      ElMessage.success(`已加载: ${file.name}`)
      return { name: file.name, size: file.size, type: 'text', content }
    } catch (e) {
      error.value = '文本文件读取失败'
      ElMessage.error(error.value)
      return null
    } finally {
      uploading.value = false
    }
  }

  /**
   * Upload an audio file
   */
  async function uploadAudioFile(file: File): Promise<UploadedFile | null> {
    uploading.value = true
    error.value = ''
    try {
      if (!validateFile(file, AUDIO_ACCEPT, 200)) return null
      const buffer = await readAsArrayBuffer(file)
      const blob = new Blob([buffer], { type: file.type })
      ElMessage.success(`已加载音频: ${file.name}`)
      return { name: file.name, size: file.size, type: 'audio', content: buffer, blob }
    } catch (e) {
      error.value = '音频文件读取失败'
      ElMessage.error(error.value)
      return null
    } finally {
      uploading.value = false
    }
  }

  /**
   * Upload a video file
   */
  async function uploadVideoFile(file: File): Promise<UploadedFile | null> {
    uploading.value = true
    error.value = ''
    try {
      if (!validateFile(file, VIDEO_ACCEPT, 1000)) return null
      const buffer = await readAsArrayBuffer(file)
      const blob = new Blob([buffer], { type: file.type })
      ElMessage.success(`已加载视频: ${file.name}`)
      return { name: file.name, size: file.size, type: 'video', content: buffer, blob }
    } catch (e) {
      error.value = '视频文件读取失败'
      ElMessage.error(error.value)
      return null
    } finally {
      uploading.value = false
    }
  }

  // ---- Drag-and-drop helpers ----
  function onDragOver(e: DragEvent) {
    e.preventDefault()
    isDragging.value = true
  }

  function onDragLeave(e: DragEvent) {
    e.preventDefault()
    isDragging.value = false
  }

  async function onDrop(e: DragEvent, fileType: 'text' | 'audio' | 'video'): Promise<UploadedFile | null> {
    e.preventDefault()
    isDragging.value = false

    const file = e.dataTransfer?.files?.[0]
    if (!file) return null

    switch (fileType) {
      case 'text': return uploadTextFile(file)
      case 'audio': return uploadAudioFile(file)
      case 'video': return uploadVideoFile(file)
    }
  }

  /**
   * Create an object URL for a Blob (for audio/video playback in browser)
   */
  function createObjectURL(blob: Blob): string {
    return URL.createObjectURL(blob)
  }

  function revokeObjectURL(url: string) {
    URL.revokeObjectURL(url)
  }

  return {
    isDragging, uploading, error,
    uploadTextFile, uploadAudioFile, uploadVideoFile,
    onDragOver, onDragLeave, onDrop,
    createObjectURL, revokeObjectURL,
  }
}
