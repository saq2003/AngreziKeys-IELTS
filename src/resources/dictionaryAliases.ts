export type DictionaryAlias = {
  words: string[]
  ids?: string[]
  tags?: string[]
  categories?: string[]
  text?: RegExp
  wasName?: boolean
  wasDescription?: boolean
}

export const dictionaryAliases: DictionaryAlias[] = [
  {
    words: ['ielts', 'core', 'foundation', 'beginner', 'english', 'a0', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2'],
    ids: [
      'angrezikeys-ielts-part1',
      'angrezikeys-ielts-part2',
      'angrezikeys-ielts-part3',
      'angrezikeys-ielts-part4',
      'angrezikeys-ielts-part5',
    ],
  },
  {
    words: ['phrases', 'collocations', 'idioms', 'speaking'],
    ids: [
      'angrezikeys-ielts-part6',
      'angrezikeys-ielts-part7',
      'angrezikeys-ielts-part8',
      'angrezikeys-ielts-part9',
    ],
  },
  {
    words: ['hindi', 'hinglish', 'vocabulary', 'vocab'],
    categories: ['AngreziKeys IELTS'],
  },
]
