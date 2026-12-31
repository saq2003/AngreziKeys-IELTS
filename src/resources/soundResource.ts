import type { LanguagePronunciationMap, SoundResource } from '@/typings'

export const SOUND_URL_PREFIX = './sounds/'
export const KEY_SOUND_URL_PREFIX = SOUND_URL_PREFIX + 'key-sound/'

// will add more sound resource and add config ui in the future
const videoList = import.meta.glob(['../../public/sounds/key-sound/*.(wav|mp3)'], {
  eager: false,
})

/**
 * the Mechanical keyboard sound from https://github.com/tplai/kbsim
 */
export const keySoundResources: SoundResource[] = Object.keys(videoList)
  .map((k) => {
    const name = k.replace(/(.*\/)*([^.]+).*/gi, '$2')
    const suffix = k.substring(k.lastIndexOf('.'))
    return {
      key: name,
      name: `${name}`,
      filename: `${name}${suffix}`,
    }
  })
  .sort((a, b) => {
    // default key should be the first one
    if (a.key === 'Default') {
      return -1
    }
    if (b.key === 'Default') {
      return 1
    }

    return a.key.localeCompare(b.key)
  })

export const wrongSoundResources: SoundResource[] = [{ key: '1', name: 'Sound 1', filename: 'beep.wav' }]

export const correctSoundResources: SoundResource[] = [{ key: '1', name: 'Sound 1', filename: 'correct.wav' }]

export const LANG_PRON_MAP: LanguagePronunciationMap = {
  en: {
    defaultPronIndex: 0,
    pronunciation: [
      {
        name: 'US English',
        pron: 'us',
      },
      {
        name: 'UK English',
        pron: 'uk',
      },
    ],
  },
  code: {
    defaultPronIndex: 0,
    pronunciation: [
      {
        name: 'US English',
        pron: 'us',
      },
      {
        name: 'UK English',
        pron: 'uk',
      },
    ],
  },
  de: { defaultPronIndex: 0, pronunciation: [{ name: 'German', pron: 'de' }] },
  fr: { defaultPronIndex: 0, pronunciation: [{ name: 'French', pron: 'fr' }] },
  es: { defaultPronIndex: 0, pronunciation: [{ name: 'Spanish', pron: 'es' }] },
  it: { defaultPronIndex: 0, pronunciation: [{ name: 'Italian', pron: 'it' }] },
  pt: { defaultPronIndex: 0, pronunciation: [{ name: 'Portuguese', pron: 'pt' }] },
  romaji: { defaultPronIndex: 0, pronunciation: [{ name: 'Japanese (Romaji)', pron: 'romaji' }] },
  hapin: { defaultPronIndex: 0, pronunciation: [{ name: 'Kazakh (Hapin)', pron: 'hapin' }] },
  zh: { defaultPronIndex: 0, pronunciation: [{ name: 'Mandarin', pron: 'zh' }] },
  ja: { defaultPronIndex: 0, pronunciation: [{ name: 'Japanese', pron: 'ja' }] },
  kk: { defaultPronIndex: 0, pronunciation: [{ name: 'Kazakh', pron: 'kk' }] },
  ko: { defaultPronIndex: 0, pronunciation: [{ name: 'Korean', pron: 'ko' }] },
  ru: { defaultPronIndex: 0, pronunciation: [{ name: 'Russian', pron: 'ru' }] },
  id: { defaultPronIndex: 0, pronunciation: [{ name: 'Indonesian', pron: 'id' }] },
}
