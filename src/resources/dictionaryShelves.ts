import type { Dictionary } from '@/typings'

export type DictionaryTab = {
  language: DictionaryLanguage['id']
  name: string
  icon?: 'school' | 'college' | 'abroad' | 'daily' | 'code'
  shelves: Shelf[]
  isOnePage?: boolean
  startWith?: StartingPoint[]
}

export type StartingPoint = {
  id: string
  note: string
  sameExam?: string[]
}

export type DictionaryLanguage = {
  id: 'en' | 'ja' | 'ko' | 'de' | 'fr' | 'es' | 'ru' | 'pt' | 'it' | 'id' | 'other'
  name: string
  shortName?: string
  letter?: string
}

export const dictionaryLanguages: DictionaryLanguage[] = [{ id: 'en', name: 'English & IELTS', letter: 'A' }]

export type Shelf = {
  name: string
  hint?: string
  startWith?: StartingPoint[]
  items: (string | DictionarySet)[]
  accepts?: (dictionary: ShelfDictionary) => boolean
  isDefault?: boolean
}

export type DictionarySet = {
  name: string
  note?: string
  next?: 'volume' | 'day' | 'level'
  gapsBefore?: string[]
  volumes: [id: string, name: string][]
}

type ShelfDictionary = Pick<Dictionary, 'name' | 'description' | 'category' | 'tags' | 'languageCategory'>

export const dictionaryTabs: DictionaryTab[] = [
  {
    language: 'en',
    name: 'IELTS & English',
    icon: 'abroad',
    startWith: [
      {
        id: 'angrezikeys-ielts-part1',
        note: 'Start here: 4,000 high-frequency IELTS & foundation words with Hindi, Hinglish, English definitions, and examples.',
      },
    ],
    shelves: [
      {
        name: 'Core IELTS Vocabulary (Parts 1–5)',
        hint: '19,700 essential words from A0 foundation through IELTS Band 8+.',
        items: [
          'angrezikeys-ielts-part1',
          'angrezikeys-ielts-part2',
          'angrezikeys-ielts-part3',
          'angrezikeys-ielts-part4',
          'angrezikeys-ielts-part5',
        ],
      },
      {
        name: 'Phrases & Expressions (Parts 6–9)',
        hint: '3,200 everyday and academic phrases organized A–Z.',
        items: [
          'angrezikeys-ielts-part6',
          'angrezikeys-ielts-part7',
          'angrezikeys-ielts-part8',
          'angrezikeys-ielts-part9',
        ],
      },
      {
        name: 'Full 700K Vocabulary Vault (Parts 10–362)',
        hint: 'Loaded lazily per part so startup stays fast and offline-friendly.',
        isDefault: true,
        items: [],
      },
    ],
  },
]

export const dictionaryVolumes = new Map<string, { set: DictionarySet; index: number }>()
export const setsWithUsedName = new Set<DictionarySet>()
export const supersededDictionaries: Record<string, string> = {}
