// ============================================================
// 内容数据加载器 — Content Loader
// 异步加载 + Zod 校验 + 词汇索引构建
// ============================================================
import type { LevelMeta, UnitBundle, VocabItem } from '@/types/content'
import { levelsDataSchema, unitSchema, vocabItemSchema, grammarPointSchema, readingMaterialSchema, listeningMaterialSchema, exerciseSchema } from '@/types/schemas'
import levelsRaw from './levels.json'

// ---- 级别元数据 ----
let _levels: LevelMeta[] | null = null

export function getLevels(): LevelMeta[] {
  if (!_levels) {
    _levels = levelsDataSchema.parse(levelsRaw).levels
  }
  return _levels
}

export function getLevel(id: string): LevelMeta | undefined {
  return getLevels().find(l => l.id === id)
}

// ---- 单元数据包（按需加载） ----
const unitCache = new Map<string, UnitBundle>()

export async function loadUnitBundle(unitId: string): Promise<UnitBundle> {
  if (unitCache.has(unitId)) return unitCache.get(unitId)!

  const [unitMod, vocabMod, grammarMod, exercisesMod, readingMod, listeningMod] = await Promise.all([
    import(`./units/${unitId}.json`),
    import(`./vocab/${unitId}.json`),
    import(`./grammar/${unitId}.json`),
    import(`./exercises/${unitId}.json`),
    import(`./reading/${unitId}.json`),
    import(`./listening/${unitId}.json`),
  ])

  const bundle: UnitBundle = {
    unit: unitSchema.parse(unitMod.default),
    vocab: vocabItemSchema.array().parse(vocabMod.default),
    grammar: grammarPointSchema.array().parse(grammarMod.default),
    reading: readingMaterialSchema.nullable().parse(readingMod.default ?? null),
    listening: listeningMaterialSchema.nullable().parse(listeningMod.default ?? null),
    exerciseIds: exerciseSchema.array().parse(exercisesMod.default).map(e => e.id),
  }

  unitCache.set(unitId, bundle)
  return bundle
}

// ---- 词汇全局索引（用于阅读点词查词） ----
let _vocabIndex: Map<string, VocabItem> | null = null

export async function buildVocabIndex(levelId?: string): Promise<Map<string, VocabItem>> {
  if (_vocabIndex && !levelId) return _vocabIndex

  const map = new Map<string, VocabItem>()
  const levels = levelId ? [levelId] : ['a1', 'a2', 'b1']

  for (const lvl of levels) {
    for (let i = 1; i <= 12; i++) {
      const unitId = `${lvl}-u${String(i).padStart(2, '0')}`
      try {
        const vocab = (await import(`./vocab/${unitId}.json`)).default as VocabItem[]
        for (const v of vocab) {
          // normalize key: lowercase, strip accents for lookup
          const key = v.word.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
          if (!map.has(key)) map.set(key, v)
          map.set(v.word.toLowerCase(), v)
        }
      } catch {
        // unit not yet authored — skip
      }
    }
  }

  if (!levelId) _vocabIndex = map
  return map
}

export function lookupWord(word: string, index: Map<string, VocabItem>): VocabItem | undefined {
  const key = word.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  return index.get(key) ?? index.get(word.toLowerCase())
}
