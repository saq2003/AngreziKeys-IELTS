import { speakText, stopSpeaking } from './systemVoice'
import type { LanguageType } from '@/typings'

type PlayOptions = { volume: number; rate: number; isBritish: boolean }

let language: LanguageType = 'en'
export function setWordLanguage(next: LanguageType) {
  language = next
}

export function unlockWordSounds() {}
export function preloadWords(_sentence: string, _isBritish: boolean) {}
export const hasLoadedWords = () => typeof window !== 'undefined' && 'speechSynthesis' in window

export function stopWord() {
  stopSpeaking()
}

export function playWord(word: string, { volume, rate, isBritish }: PlayOptions, onSettled: (hasSound: boolean) => void) {
  if (!word || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onSettled(false)
    return
  }
  const locale = language !== 'en' ? language : isBritish ? 'en-GB' : 'en-US'
  onSettled(true)
  speakText(word, { volume, rate, locale })
}

export function playText(text: string, { volume, rate, isBritish }: PlayOptions, onEnd: (hasSound: boolean) => void) {
  if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd(false)
    return
  }
  const locale = language !== 'en' ? language : isBritish ? 'en-GB' : 'en-US'
  speakText(text, {
    volume,
    rate,
    locale,
    onEnd: () => onEnd(true),
    onFailure: () => onEnd(false),
    onStop: () => onEnd(false),
  })
}

export function unloadWords() {
  stopSpeaking()
}
