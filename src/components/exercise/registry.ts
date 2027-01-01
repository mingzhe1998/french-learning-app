// ============================================================
// 题型注册表 — Exercise Type Registry
// 新增题型: 添加 import + 注册一条记录
// ============================================================
import type { Component } from 'vue'
import type { ExerciseType } from '@/types/exercise'
import MCQExercise from './MCQExercise.vue'
import FillBlankExercise from './FillBlankExercise.vue'
import MatchingExercise from './MatchingExercise.vue'
import OrderingExercise from './OrderingExercise.vue'
import TrueFalseExercise from './TrueFalseExercise.vue'
import TypingExercise from './TypingExercise.vue'
import DictationExercise from './DictationExercise.vue'
import ListeningComprehensionExercise from './ListeningComprehensionExercise.vue'

export const exerciseRegistry: Record<ExerciseType, Component> = {
  'mcq': MCQExercise,
  'fill-blank': FillBlankExercise,
  'matching': MatchingExercise,
  'ordering': OrderingExercise,
  'true-false': TrueFalseExercise,
  'typing': TypingExercise,
  'dictation': DictationExercise,
  'listening-choice': ListeningComprehensionExercise,
}
