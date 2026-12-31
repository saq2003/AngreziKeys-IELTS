import manifest from '../../data/dictionary-manifest.json'
import { readIndex, register } from './customDictionaryIndex'
import { buildIeltsDictionaries } from './ieltsDictionary'
import type { Dictionary, DictionaryResource } from '@/typings/index'
import { calcChapterCount, splitChapters } from '@/utils'

const ieltsResources: DictionaryResource[] = buildIeltsDictionaries(manifest)

export const dictionaries: Dictionary[] = ieltsResources.map(({ chapters, ...resource }) => {
  const sections = chapters && splitChapters(chapters)
  return {
    ...resource,
    sections,
    chapterCount: sections?.length ?? calcChapterCount(resource.length),
  }
})

/**
 * An object-map from dictionary IDs to dictionaries themselves.
 */
export const idDictionaryMap: Record<string, Dictionary> = Object.fromEntries(dictionaries.map((dict) => [dict.id, dict]))

// Restore custom user dictionaries stored in localStorage.
register(idDictionaryMap, readIndex())
