import { CUSTOM_URL, parseCustomUrl } from '@/resources/customDictionaryIndex'
import { idDictionaryMap } from '@/resources/dictionary'
import type { Word, WordExamples, WordNotes, WordSenses } from '@/typings'

/**
 * A full-width mark such as ， or ； has its own blank half. Many dictionaries put a space after it as well, and the gap
 * shows: 「取消， 撤销； 删去」. The space after "vt." or between English words stays.
 */
export function tidyMeaning(meaning: string): string {
  return meaning.replace(/\s*([，；。、：？！])\s*/g, '$1')
}

// Some dictionaries store trans as one string, or leave it out.
export function toTransList(trans: unknown): string[] {
  if (Array.isArray(trans)) return trans.filter((item): item is string => typeof item === 'string').map(tidyMeaning)
  if (trans === null || trans === undefined || typeof trans === 'object') return []
  return [tidyMeaning(String(trans))]
}

export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Failed to load ${url}: ${response.status}`)
  return response.json()
}

const supportsExampleResources = (dictId: string): boolean => {
  const dictionary = idDictionaryMap[dictId]
  return Boolean(dictionary && !dictionary.url.startsWith(CUSTOM_URL))
}

/** Lookup key in per-dictionary example/notes JSON. Japanese entries include notation to separate homophones. */
export function getWordLookupKey(wordName: string, notation?: string): string {
  return notation ? `${wordName.trim()}\t${notation.trim()}` : wordName
}

/** The example sentences of a dictionary. Disabled when version === '0' (AngreziKeys embeds examples per word). */
export function getExampleUrl(dictId: string): string | undefined {
  if (EXAMPLES.version === '0' || !supportsExampleResources(dictId) || EXAMPLES.without.includes(dictId)) return undefined
  return `/examples/${encodeURIComponent(dictId)}.${EXAMPLES.version}.json`
}

/** Lazy-loaded collocations & memory tips of a dictionary, disabled when version === '0'. */
export function getNotesUrl(dictId: string): string | undefined {
  if (WORD_NOTES.version === '0' || !supportsExampleResources(dictId) || WORD_NOTES.without.includes(dictId)) return undefined
  return `/notes/${encodeURIComponent(dictId)}.${WORD_NOTES.version}.json`
}

/** The common meanings of the words of a dictionary, disabled when version === '0'. */
export function getSensesUrl(dictId: string): string | undefined {
  if (WORD_SENSES.version === '0' || !supportsExampleResources(dictId) || WORD_SENSES.without.includes(dictId)) return undefined
  return `/senses/${encodeURIComponent(dictId)}.${WORD_SENSES.version}.json`
}

export const examplesFetcher = (url: string) => fetchJson<WordExamples>(url)
export const notesFetcher = (url: string) => fetchJson<WordNotes>(url)
export const sensesFetcher = (url: string) => fetchJson<WordSenses>(url)

export async function wordListFetcher(url: string): Promise<Word[]> {
  // The words of a dictionary of the user are in this browser.
  if (url.startsWith(CUSTOM_URL)) {
    const { dictId, isAll } = parseCustomUrl(url)
    return (await import('./db/custom-dicts')).readCustomWords(dictId, isAll)
  }
  const words = await fetchJson<unknown>(url)
  if (!Array.isArray(words)) {
    throw new Error(`Invalid dictionary data at ${url}`)
  }
  return (words as Word[]).map((word) => ({ ...word, trans: toTransList(word.trans) }))
}
