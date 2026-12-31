import { useStableCallback } from './useStableCallback'
import { type WordSource, useWordAccent } from './useWordAccent'
import { pronunciationConfigAtom, pronunciationIsOpenAtom } from '@/store'
import type { PronunciationType } from '@/typings'
import { hasVoice, speakText, stopSpeaking, unlockVoice } from '@/utils/systemVoice'
import { useAtomValue } from 'jotai'
import { useCallback, useEffect, useRef, useState } from 'react'

const VOICE_LOCALES: Partial<Record<Exclude<PronunciationType, false>, string>> = {
  us: 'en-US',
  uk: 'en-GB',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  it: 'it-IT',
  pt: 'pt-PT',
  'pt-br': 'pt-BR',
  id: 'id-ID',
  ko: 'ko-KR',
  ru: 'ru-RU',
}

const getVoiceLocale = (type: PronunciationType): string => {
  if (!type) return 'en-US'
  return VOICE_LOCALES[type] ?? 'en-US'
}

export const prepareVoice = (_type: PronunciationType) => {
  unlockVoice()
}

export function speakWord(
  word: string,
  type: PronunciationType,
  options: Omit<Parameters<typeof speakText>[1], 'locale'>,
): boolean {
  if (!word || typeof window === 'undefined' || !('speechSynthesis' in window)) return false
  const locale = getVoiceLocale(type)
  const fallbackLocale = hasVoice(locale) === false ? 'en-US' : locale
  speakText(word, { ...options, locale: fallbackLocale })
  return true
}

/**
 * Offline-safe pronunciation hook powered directly by the OS/browser Web Speech API.
 * Replaces Youdao network requests while preserving the exact Qwerty Learner hook interface.
 */
export function getSoundSources(_word: string, _type: PronunciationType, _notation?: string): string[] {
  return []
}

export default function usePronunciationSound(
  word: string,
  isLoop?: boolean,
  _notation?: string,
  _canUsePreloaded = false,
  source?: WordSource,
  isPaused = false,
) {
  const pronunciationConfig = useAtomValue(pronunciationConfigAtom)
  const isOpen = useAtomValue(pronunciationIsOpenAtom)
  const type = useWordAccent(source)
  const loop = !isPaused && (typeof isLoop === 'boolean' ? isLoop : pronunciationConfig.isLoop)
  const loopRef = useRef(loop)
  loopRef.current = loop
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  const readingRef = useRef<object | null>(null)
  const latestRef = useRef(pronunciationConfig)
  latestRef.current = pronunciationConfig

  const stop = useCallback(() => {
    if (!readingRef.current) return
    readingRef.current = null
    stopSpeaking()
    setIsPlaying(false)
  }, [])

  const play = useStableCallback(() => {
    if (!word || !isOpen) return
    stop()
    const { volume, rate } = latestRef.current
    const reading = {}
    readingRef.current = reading
    const onStopped = () => {
      if (readingRef.current !== reading) return
      readingRef.current = null
      setIsPlaying(false)
    }
    const ok = speakWord(word, type, {
      volume,
      rate,
      onStart: () => {
        if (readingRef.current !== reading) return
        setHasFailed(false)
        setIsPlaying(true)
      },
      onEnd: () => {
        onStopped()
        if (loopRef.current && word) play()
      },
      onFailure: () => {
        onStopped()
        setHasFailed(true)
      },
      onStop: onStopped,
    })
    if (!ok) {
      onStopped()
      setHasFailed(true)
    }
  })

  useEffect(() => {
    if (isPaused) stop()
  }, [isPaused, stop])

  useEffect(() => {
    return stop
  }, [word, stop])

  const playUnlessPlaying = useCallback(() => {
    if (!readingRef.current) play()
  }, [play])

  const playAgain = useCallback(() => {
    if (readingRef.current) return false
    play()
    return true
  }, [play])

  const isLoaded = useCallback(() => typeof window !== 'undefined' && 'speechSynthesis' in window, [])
  const reload = useCallback(() => {
    setHasFailed(false)
    play()
  }, [play])

  return {
    play,
    playUnlessPlaying,
    playAgain,
    stop,
    isPlaying,
    isLoaded,
    hasFailed,
    reload,
    isReady: Boolean(word),
  }
}

export function usePreloadPronunciationSound(
  _word: string | undefined,
  _notation: string | undefined,
  _isTyping: boolean,
  _source?: WordSource,
) {
  // OS Web Speech API requires no pre-download.
}
