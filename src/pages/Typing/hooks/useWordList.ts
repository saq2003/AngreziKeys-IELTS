import { useIsSkippingKnown } from './useIsSkippingKnown'
import { CHAPTER_LENGTH } from '@/constants'
import { currentChapterAtom, currentDictInfoAtom, reviewModeInfoAtom } from '@/store'
import { OTHER_TAB_DELAY, isOtherTabOpeningChapter } from '@/store/otherTab'
import { isPracticeListId, wordBookPracticeAtom } from '@/store/wordBookAtom'
import type { Word, WordWithIndex } from '@/typings/index'
import { isCustomDictId } from '@/utils/db/custom-dict-db'
import { isKnownWord, useAreKnownWordsReady } from '@/utils/db/known-words'
import { toTransList, wordListFetcher } from '@/utils/wordListFetcher'
import { useAtom, useAtomValue } from 'jotai'
import { useEffect, useMemo, useRef } from 'react'
import useSWR from 'swr'

export type UseWordListResult = {
  /** The words to practice, without the known ones. */
  words: WordWithIndex[]
  /** All words of the chapter. */
  chapterWords: WordWithIndex[]
  isLoading: boolean
  error: Error | undefined
  retry: () => void
}

/**
 * Use word lists from the current selected dictionary.
 */
export function useWordList(): UseWordListResult {
  const currentDictInfo = useAtomValue(currentDictInfoAtom)
  const [currentChapter, setCurrentChapter] = useAtom(currentChapterAtom)
  const { isReviewMode, reviewRecord } = useAtomValue(reviewModeInfoAtom)

  // Reset current chapter to 0, when currentChapter is greater than chapterCount, or is still -1 after a review.
  const isOutOfRange = currentChapter >= currentDictInfo.chapterCount || (currentChapter < 0 && !isReviewMode)
  if (isOutOfRange && !isOtherTabOpeningChapter()) {
    setCurrentChapter(0)
  }
  // The other tab gets this value too. Setting it before the right chapter arrives would move that tab to chapter 1.
  useEffect(() => {
    if (!isOutOfRange) return
    const timer = window.setTimeout(() => setCurrentChapter(0), OTHER_TAB_DELAY)
    return () => window.clearTimeout(timer)
  }, [isOutOfRange, setCurrentChapter])

  const { words: listWords } = useAtomValue(wordBookPracticeAtom)
  const isPracticeList = isPracticeListId(currentDictInfo.id)

  const { data: dictWordList, error, isLoading, mutate } = useSWR(isPracticeList ? null : currentDictInfo.url, wordListFetcher)
  // Review mode supplies its own word list; dictionary fetch arrival must not restart it.
  const hasOwnWords = isReviewMode
  const wordList = hasOwnWords ? undefined : isPracticeList ? listWords : dictWordList

  const isOwnDict = isCustomDictId(currentDictInfo.id)
  // The user may have taken every word out of a chapter in the middle. The practice goes on with the one after it.
  const nextWithWords =
    isOwnDict && !isReviewMode && wordList && !wordList.some(({ chapter }) => chapter === currentChapter)
      ? wordList.find(({ chapter = 0 }) => chapter > currentChapter)?.chapter
      : undefined
  useEffect(() => {
    if (nextWithWords !== undefined) setCurrentChapter(nextWithWords)
  }, [nextWithWords, setCurrentChapter])

  const isSkippingKnown = useIsSkippingKnown()
  const areKnownWordsReady = useAreKnownWordsReady()
  const isWaiting = isSkippingKnown && !areKnownWordsReady

  // Those of a dictionary of the user are made anew with every change to it, and are not needed: see below.
  const sections = isOwnDict ? undefined : currentDictInfo.sections
  const newChapterWords: WordWithIndex[] = useMemo(() => {
    if (isWaiting) return []

    let newWords: Word[]
    if (isReviewMode) {
      newWords = reviewRecord?.words ?? []
    } else if (wordList) {
      const section = sections?.[currentChapter]
      // The words of the user know their chapter. Counting would be wrong for a moment after one was added or removed.
      newWords = isOwnDict
        ? wordList.filter(({ chapter }) => chapter === currentChapter)
        : section
          ? wordList.slice(section.start, section.end)
          : wordList.slice(currentChapter * CHAPTER_LENGTH, (currentChapter + 1) * CHAPTER_LENGTH)
    } else {
      newWords = []
    }

    return newWords.map((word, index) => ({ ...word, index, trans: toTransList(word.trans) }))
  }, [isWaiting, isReviewMode, wordList, reviewRecord?.words, currentChapter, sections, isOwnDict])

  // A change to another chapter, perhaps in another tab, must not restart the word that the user is typing.
  const chapterWordsRef = useRef(newChapterWords)
  if (isOwnDict && chapterWordsRef.current !== newChapterWords) {
    const isSame = JSON.stringify(chapterWordsRef.current) === JSON.stringify(newChapterWords)
    if (!isSame) chapterWordsRef.current = newChapterWords
  } else {
    chapterWordsRef.current = newChapterWords
  }
  const chapterWords = chapterWordsRef.current

  // Known as of now. A word marked during the chapter must not restart it.
  const { language } = currentDictInfo
  const words = useMemo(
    () => (isSkippingKnown ? chapterWords.filter((word) => !isKnownWord(word, language)) : chapterWords),
    [chapterWords, isSkippingKnown, language],
  )

  return { words, chapterWords, isLoading, error, retry: () => void mutate() }
}
