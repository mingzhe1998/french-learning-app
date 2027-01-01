// ============================================================
// 中法双语界面字符串 — Chinese UI Strings
// 导航框架用中文，学习内容用法语
// ============================================================

export const zh = {
  // ---- 通用 ----
  app: {
    name: 'FLE 法语学习',
    tagline: '基于 Édito 教学体系',
  },

  // ---- 导航 ----
  nav: {
    home: '首页',
    learn: '学习',
    review: '复习',
    library: '素材库',
    progress: '统计',
    settings: '设置',
  },

  // ---- 级别 ----
  level: {
    a1: '初级 A1',
    a2: '进阶 A2',
    b1: '中级 B1',
    selectLevel: '选择学习级别',
    units: '个单元',
  },

  // ---- 单元 ----
  unit: {
    vocab: '词汇 Vocabulaire',
    grammar: '语法 Grammaire',
    listening: '听力 Écoute',
    reading: '阅读 Lecture',
    phonetics: '语音 Phonétique',
    culture: '文化 Découvrir',
    quiz: '测验 Bilan',
    locked: '🔒 请先完成前一单元',
    complete: '已完成',
    progress: '完成度',
  },

  // ---- 词汇 ----
  vocab: {
    title: '词汇表',
    filter: '按类别筛选',
    all: '全部',
    startFlashcards: '开始闪卡练习',
    word: '单词',
    translation: '翻译',
    pos: '词性',
    example: '例句',
    category: '分类',
    known: '认识',
    unknown: '不认识',
  },

  // ---- 闪卡 ----
  flashcard: {
    again: '忘记',
    hard: '困难',
    good: '认识',
    easy: '简单',
    tapToFlip: '点击翻转',
    sessionComplete: '本轮复习完成！',
    cardsReviewed: '已复习 {count} 张卡片',
  },

  // ---- 语法 ----
  grammar: {
    title: '语法讲解',
    pattern: '句式结构',
    examples: '例句',
    caution: '⚠️ 常见错误',
    relatedExercises: '相关练习',
  },

  // ---- 听力 ----
  listening: {
    title: '听力练习',
    playAudio: '播放音频',
    replayCount: '已播放 {count} 次',
    dictation: '听写练习',
    segmentHint: '开头字母: {hint}',
    dictationComplete: '听写完成！正确 {correct}/{total}',
  },

  // ---- 阅读 ----
  reading: {
    title: '阅读理解',
    tapWord: '点击单词查看释义',
    questions: '理解题',
    wordCount: '{count} 词',
  },

  // ---- 练习 ----
  exercise: {
    submit: '提交答案',
    correct: '✓ 正确！',
    incorrect: '✗ 错误',
    tryAgain: '再试一次',
    score: '得分 {score}%',
    complete: '练习完成！',
    next: '下一题',
    xpEarned: '+{xp} XP',
  },

  // ---- 进度 ----
  progress: {
    title: '学习统计',
    xp: '总经验',
    streak: '连续学习',
    days: '天',
    todayGoal: '今日目标',
    unitProgress: '单元进度',
    vocabMastered: '已掌握词汇',
    exercisesDone: '已完成练习',
  },

  // ---- 复习 ----
  review: {
    title: '间隔复习',
    dueCards: '待复习卡片',
    noCards: '🎉 暂无需要复习的卡片！',
    queueSize: '待复习 {count} 张',
  },

  // ---- 素材库 ----
  library: {
    title: '我的素材库',
    articles: '文章',
    audio: '音频',
    video: '视频',
    upload: '上传素材',
    pasteText: '粘贴文本',
    dropFile: '或拖拽文件到此处',
    processing: '正在分析...',
    difficulty: '难度评级',
    generateExercises: '生成练习',
  },

  // ---- 设置 ----
  settings: {
    title: '设置',
    audioSpeed: '默认语速',
    dailyGoal: '每日目标 (XP)',
    exportData: '导出学习数据',
    importData: '导入学习数据',
    resetData: '重置所有数据',
    resetConfirm: '此操作不可恢复，确定要重置吗？',
    language: '界面语言',
  },
} as const
