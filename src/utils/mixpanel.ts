import type { TypingState } from '@/pages/Typing/store/type'
import type { InfoPanelType, PronunciationType } from '@/typings'
import type { WordResult } from '@/utils/clueGuess/game'
import { useCallback } from 'react'

export type openInfoPanelLocation = 'footer' | 'resultScreen'
export function recordOpenInfoPanelAction(_type: InfoPanelType, _location: openInfoPanelLocation) {}

export type shareType = 'open' | 'download' | 'copy' | 'share'
export function recordShareAction(_type: shareType, _style?: string) {}

export function recordMissedPracticeAction(_total: number) {}
export function recordChapterReview(_counts: { total: number; typed: number; recalled: number }) {}
export function recordAutoReviewSwitch(_isOpen: boolean, _source: 'header' | 'phone' | 'results' | 'settings', _isInReview = false) {}
export function recordFinishedText(_type: 'sentences' | 'article') {}
export function recordChapterText(_action: 'open' | 'finish') {}
export function recordClueGuess(_result: WordResult, _isDaily: boolean) {}

export type analysisType = 'open'
export function recordAnalysisAction(_type: analysisType) {}

export type errorBookType = 'open' | 'detail'
export function recordErrorBookAction(_type: errorBookType) {}

export type DonationSource = 'invite' | 'footer' | 'header' | 'resultScreen' | 'about' | 'yearReview'
export type DonationEvent = {
  action: string
  source: DonationSource
  scene?: string
  amount?: number | 'custom'
  isDefaultAmount?: boolean
  isSupporter: boolean
  reason?: string
}
export function recordDonationAction(_event: DonationEvent) {}

export type ModeInfo = {
  modeDictation: boolean
  modeListening: boolean
  modeDark: boolean
  modeShuffle: boolean
  enabledKeyboardSound: boolean
  enabledPhotonicsSymbol: boolean
  enabledSingleWordLoop: boolean
  pronunciationAuto: boolean
  pronunciationOption: PronunciationType | 'none'
}

export type WordLogUpload = ModeInfo & {
  headword: string
  timeStart: string
  timeEnd: string
  countInput: number
  countCorrect: number
  countTypo: number
  order: number
  chapter: string
  wordlist: string
}

export type ChapterLogUpload = ModeInfo & {
  chapter: string
  wordlist: string
  timeEnd: string
  duration: number
  countInput: number
  countCorrect: number
  countTypo: number
  modeAutoReview: boolean
}

export function useMixPanelWordLogUploader(_typingState: TypingState) {
  return useCallback(
    (_wordLog: { headword: string; timeStart: string; timeEnd: string; countInput: number; countCorrect: number; countTypo: number }) => {},
    [],
  )
}

export function useMixPanelChapterLogUploader(_typingState: TypingState) {
  return useCallback(() => {}, [])
}

export function recordDataAction(_payload: { type: 'export' | 'import'; size: number; wordCount: number; chapterCount: number }) {}

export function getUtcStringForMixpanel() {
  return new Date().toISOString().substring(0, 19).replace('T', ' ')
}
