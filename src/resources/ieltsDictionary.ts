import type { DictionaryResource, Word } from '../typings/index'

export const DEFAULT_DICT_ID = 'angrezikeys-ielts-part1'
export const SEARCH_LIMIT = 50
export const INDEX_CHUNK = 5000

const ESTIMATED_WORDS_PER_PART = 2000
const EARLY_LARGE_PARTS = 5

export type RawManifest = {
  total?: number
  parts?: Array<string | { file?: string; path?: string; url?: string; count?: number }>
  files?: Array<string | { file?: string; path?: string; url?: string; count?: number }>
}

export type NormalisedManifest = {
  files: string[]
  total: number | null
}

function toDataPath(entry: unknown): { file: string; count?: number } | null {
  let raw: unknown
  let count: number | undefined
  if (typeof entry === 'string') {
    raw = entry
  } else if (entry && typeof entry === 'object') {
    const obj = entry as { file?: unknown; path?: unknown; url?: unknown; count?: unknown }
    raw = obj.file ?? obj.path ?? obj.url
    if (typeof obj.count === 'number' && Number.isFinite(obj.count)) count = obj.count
  } else {
    return null
  }
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed || trimmed.includes('\0') || trimmed.includes('\\') || trimmed.startsWith('/') || /(?:^|\/)\.\.(?:\/|$)/.test(trimmed)) {
    return null
  }
  return { file: trimmed.startsWith('data/') ? trimmed : `data/${trimmed}`, count }
}

export function normaliseManifest(raw: unknown): NormalisedManifest | null {
  if (!raw) return null
  let list: unknown[] | undefined
  let declaredTotal: number | null = null

  if (Array.isArray(raw)) {
    list = raw
  } else if (typeof raw === 'object') {
    const obj = raw as RawManifest
    list = Array.isArray(obj.parts) ? obj.parts : Array.isArray(obj.files) ? obj.files : undefined
    if (typeof obj.total === 'number' && Number.isFinite(obj.total)) declaredTotal = obj.total
  }
  if (!list || list.length === 0) return null

  const files: string[] = []
  let summedCount = 0
  let sawCount = false
  for (const item of list) {
    const parsed = toDataPath(item)
    if (!parsed) continue
    files.push(parsed.file)
    if (parsed.count !== undefined) {
      summedCount += parsed.count
      sawCount = true
    }
  }
  if (files.length === 0) return null
  return {
    files,
    total: declaredTotal ?? (sawCount ? summedCount : null),
  }
}

function getPartBandLabel(partNumber: number, totalParts: number): string {
  const start = Math.floor((partNumber - 1) / 50) * 50 + 1
  const end = Math.min(start + 49, totalParts)
  return `Parts ${start}–${end}`
}

function getPartNumber(file: string, fallback: number): number {
  const match = file.match(/part(\d+)\.json$/i)
  return match ? Number(match[1]) : fallback
}

function estimatePartLength(partNumber: number, totalParts: number, totalWords: number | null): number {
  if (partNumber <= 3) return 4000
  if (partNumber === 4) return 3575
  if (partNumber === 5) return 4125
  if (totalWords && totalParts > EARLY_LARGE_PARTS) {
    const remaining = Math.max(totalWords - (4000 * 3 + 3575 + 4125), 0)
    return Math.max(1, Math.round(remaining / (totalParts - EARLY_LARGE_PARTS)))
  }
  return ESTIMATED_WORDS_PER_PART
}

function describePart(partNumber: number): string {
  if (partNumber <= 5) return `Core IELTS & Foundation vocabulary (Part ${partNumber}) with Hindi, Hinglish, English definitions, and examples.`
  if (partNumber <= 9) return `High-frequency phrases & expressions (Part ${partNumber}) with Hindi, Hinglish, and English examples.`
  return `Expanded English-to-IELTS vocabulary vault (Part ${partNumber}) with Hindi, Hinglish, and English meanings.`
}

export function buildIeltsDictionaries(manifest: RawManifest): DictionaryResource[] {
  const normalised = normaliseManifest(manifest)
  if (!normalised) return []
  const totalParts = normalised.files.length

  return normalised.files.map((file, idx) => {
    const partNumber = getPartNumber(file, idx + 1)
    const band = getPartBandLabel(partNumber, totalParts)
    const filename = file.replace(/^data\//, '')
    return {
      id: `angrezikeys-ielts-part${partNumber}`,
      name: partNumber === 1 ? 'IELTS Core Part 1' : `AngreziKeys Part ${partNumber}`,
      description: describePart(partNumber),
      category: 'AngreziKeys IELTS',
      tags: [band],
      url: `./data/${filename}`,
      length: estimatePartLength(partNumber, totalParts, normalised.total),
      language: 'en',
      languageCategory: 'en',
    }
  })
}

export async function fetchDictionaryPart(url: string, fetchFn: typeof fetch = fetch): Promise<Word[]> {
  const response = await fetchFn(url)
  if (!response.ok) {
    throw new Error(`Failed to load dictionary part (${response.status}): ${url}`)
  }
  const data = (await response.json()) as unknown
  if (!Array.isArray(data)) {
    throw new Error(`Invalid dictionary format at ${url}`)
  }
  return data as Word[]
}

export type WordDisplayLines = {
  hindi: string
  hinglish: string
  english: string
  pos: string
  example: string
}

export function getWordDisplayLines(word: Word): WordDisplayLines {
  return {
    hindi: word.hindi?.devanagari?.trim() ?? '',
    hinglish: word.hindi?.hinglish?.trim() ?? '',
    english: word.english?.trim() ?? '',
    pos: word.pos?.trim() ?? '',
    example: word.example?.trim() ?? '',
  }
}

export type DictIndex = {
  byName: Map<string, Word>
  grams: Map<string, Word[]>
}

export function createDictIndex(): DictIndex {
  return { byName: new Map(), grams: new Map() }
}

export function addWordsToIndex(index: DictIndex, words: Word[]): void {
  for (const word of words) {
    if (!index.byName.has(word.name)) {
      index.byName.set(word.name, word)
    }
    const lower = word.name.toLowerCase()
    const seen = new Set<string>()
    for (let i = 0; i <= lower.length - 2; i++) {
      const gram = lower.slice(i, i + 2)
      if (seen.has(gram)) continue
      seen.add(gram)
      let bucket = index.grams.get(gram)
      if (!bucket) {
        bucket = []
        index.grams.set(gram, bucket)
      }
      bucket.push(word)
    }
  }
}

export function searchDict(index: DictIndex, rawQuery: string, limit = SEARCH_LIMIT): Word[] {
  const q = rawQuery.trim().toLowerCase()
  if (q.length < 2) return []
  const candidates = index.grams.get(q.slice(0, 2)) ?? []
  const results: Word[] = []
  for (const word of candidates) {
    if (word.name.toLowerCase().includes(q)) {
      results.push(word)
      if (results.length >= limit) break
    }
  }
  return results
}
