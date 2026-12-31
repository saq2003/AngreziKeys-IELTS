import i18n from '.'
import type { Dictionary } from '@/typings'
import { dictionaryVolumes, setsWithUsedName } from '@/resources/dictionaryShelves'

export function getDictionaryName(dictionary: Pick<Dictionary, 'id' | 'name'>): string {
  const volume = dictionaryVolumes.get(dictionary.id)
  if (!volume) return dictionary.name
  const { set, index } = volume
  const name = `${set.name} ${set.volumes[index][1]}`
  return set.note && setsWithUsedName.has(set) ? i18n.t('gallery.nameWithNote', { name, note: set.note }) : name
}

export function getDictionaryNameParts(dictionary: Pick<Dictionary, 'id' | 'name'>): { set: string; volume: string; note: string } {
  const name = getDictionaryName(dictionary)
  const place = dictionaryVolumes.get(dictionary.id)
  if (!place) return { set: name, volume: '', note: '' }
  const set = place.set.name
  const volume = ` ${place.set.volumes[place.index][1]}`
  return { set, volume, note: name.slice(set.length + volume.length) }
}

export function getDictionaryDescription(dictionary: Pick<Dictionary, 'id' | 'description'>): string {
  return dictionary.description
}

export function getTagName(tag: string): string {
  return tag
}

export function getShelfText(text: string): string {
  return text
}
