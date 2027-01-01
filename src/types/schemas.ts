// ============================================================
// Zod 校验 Schema — 运行时验证所有内容 JSON
// ============================================================
import { z } from 'zod'

// ---- 基础 ----
const levelIdSchema = z.enum(['a1', 'a2', 'b1'])

const posSchema = z.enum(['n.m', 'n.f', 'v', 'adj', 'adv', 'prep', 'conj', 'expr', 'pron'])

// ---- 级别 ----
export const levelMetaSchema = z.object({
  id: levelIdSchema,
  titleZh: z.string(),
  titleFr: z.string(),
  color: z.string(),
  unitCount: z.number().int().positive(),
  description: z.string(),
})

export const levelsDataSchema = z.object({
  levels: z.array(levelMetaSchema),
})

// ---- 单元 ----
export const unitSchema = z.object({
  id: z.string(),
  level: levelIdSchema,
  number: z.number().int().min(1).max(12),
  themeFr: z.string(),
  themeZh: z.string(),
  canDo: z.array(z.string()),
  phonetique: z.string().optional(),
  culture: z.object({ title: z.string(), content: z.string() }).optional(),
  grammarIds: z.array(z.string()),
})

// ---- 词汇 ----
export const vocabItemSchema = z.object({
  id: z.string(),
  word: z.string(),
  pos: posSchema,
  translation: z.string(),
  example: z.string(),
  exampleZh: z.string(),
  audio: z.string(),
  category: z.string(),
  gender: z.enum(['m', 'f']).optional(),
  related: z.array(z.string()).optional(),
})

// ---- 语法 ----
export const grammarPointSchema = z.object({
  id: z.string(),
  unitId: z.string(),
  title: z.string(),
  pattern: z.string().optional(),
  rulesMd: z.string(),
  examples: z.array(z.object({ fr: z.string(), zh: z.string() })),
  caution: z.string().optional(),
  relatedExercises: z.array(z.string()),
})

// ---- 阅读 ----
export const readingMaterialSchema = z.object({
  id: z.string(),
  unitId: z.string(),
  title: z.string(),
  content: z.string(),
  source: z.string().optional(),
  wordCount: z.number(),
  difficulty: z.string(),
  vocabulary: z.array(z.string()),
  questions: z.array(z.object({
    id: z.string(),
    type: z.enum(['mcq', 'true-false']),
    prompt: z.string(),
    options: z.array(z.string()),
    correctIndex: z.number().int().min(0),
    explanationZh: z.string().optional(),
  })),
})

// ---- 听力 ----
export const listeningMaterialSchema = z.object({
  id: z.string(),
  unitId: z.string(),
  title: z.string(),
  description: z.string(),
  audioSrc: z.string(),
  transcript: z.string().optional(),
  duration: z.number(),
  questions: z.array(z.object({
    id: z.string(),
    prompt: z.string(),
    options: z.array(z.string()),
    correctIndex: z.number().int().min(0),
    cueAt: z.number().optional(),
  })),
  dictation: z.object({
    segments: z.array(z.object({
      text: z.string(),
      start: z.number(),
      end: z.number(),
    })),
  }).optional(),
})

// ---- 练习 (discriminated union) ----
const exerciseBaseSchema = z.object({
  id: z.string(),
  unitId: z.string(),
  type: z.string(),
  instructionsZh: z.string(),
  audio: z.string().optional(),
  tags: z.array(z.string()).optional(),
  xp: z.number().int().positive(),
})

export const exerciseSchema = z.discriminatedUnion('type', [
  exerciseBaseSchema.extend({ type: z.literal('mcq'), prompt: z.string(), options: z.array(z.string()), correctIndex: z.number().int().min(0), explanationZh: z.string().optional() }),
  exerciseBaseSchema.extend({ type: z.literal('fill-blank'), text: z.string(), blanks: z.array(z.object({ marker: z.string(), answers: z.array(z.string()), hint: z.string().optional() })) }),
  exerciseBaseSchema.extend({ type: z.literal('matching'), pairs: z.array(z.object({ left: z.string(), right: z.string() })) }),
  exerciseBaseSchema.extend({ type: z.literal('ordering'), items: z.array(z.string()), context: z.string().optional() }),
  exerciseBaseSchema.extend({ type: z.literal('true-false'), statement: z.string(), correctAnswer: z.boolean(), explanationZh: z.string().optional() }),
  exerciseBaseSchema.extend({ type: z.literal('dictation'), segments: z.array(z.object({ text: z.string(), start: z.number(), end: z.number(), hint: z.string().optional() })) }),
  exerciseBaseSchema.extend({ type: z.literal('listening-choice'), audioSrc: z.string(), questions: z.array(z.object({ prompt: z.string(), options: z.array(z.string()), correctIndex: z.number().int().min(0), cueAt: z.number().optional() })) }),
  exerciseBaseSchema.extend({ type: z.literal('typing'), direction: z.enum(['zh2fr', 'fr2zh']), prompt: z.string(), acceptedAnswers: z.array(z.string()), strictAccents: z.boolean().optional() }),
])
