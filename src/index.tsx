import CanonicalAddress from './components/CanonicalAddress'
import Loading from './components/Loading'
import PageErrorBoundary from './components/PageErrorBoundary'
import PageShellRoute, { ColumnPagesRoute, PracticePagesRoute } from './components/PageShell'
import ToIntroduction from './components/ToIntroduction'
import { renderPhoneRoutes } from './components/phone/PhoneRoutes'
import { useIsPhone } from './hooks/useIsPhone'
import { useIsPhoneWidth } from './hooks/useIsPhoneWidth'
import './i18n'
import './index.css'
import {
  AnalysisPage,
  ArticlesPage,
  DailyWordsPage,
  ErrorBookPage,
  GalleryPage,
  ImportDictPage,
  KnownWordsPage,
  LearnedWordsPage,
  LessonsPage,
  MemorizePage,
  OwnDictPage,
  SentencePage,
  WordBookPage,
  YearReviewPage,
} from './pages'
import TypingPage from './pages/Typing'
import { applyTheme } from './utils/applyTheme'
import { dropFinishedChapterPlaces } from './utils/db/chapterPlaces'
import { areResultsOpen } from './utils/openResults'
import { loadPolyfills } from './utils/polyfills'
import { takeWelcome } from './utils/takeWelcome'
import { REVIEW_PATH } from './utils/yearReview'
import AutoSaveDialog from '@/components/BackupFolder/AutoSaveDialog'
import AutoSaveWatcher from '@/components/BackupFolder/AutoSaveWatcher'
import Notice from '@/components/Notice'
import { currentChapterAtom, currentDictIdAtom, isOpenDarkModeAtom } from '@/store'
import { hasUncheckedPlace } from '@/store/chapterPlaces'
import { isAtFinishedAtom, leaveFinishedAtom } from '@/store/leaveFinishedAtom'
import { readStoredValue } from '@/store/readStoredValue'
import { getDefaultStore, useAtom } from 'jotai'
import React, { Suspense, useEffect, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom'

const isCapacitorNative = Boolean(
  (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.(),
)
const isAppProtocol = isCapacitorNative || ['app:', 'file:', 'capacitor:'].includes(window.location.protocol)

function AppRouter({ children }: { children: React.ReactNode }) {
  return isAppProtocol ? <HashRouter>{children}</HashRouter> : <BrowserRouter>{children}</BrowserRouter>
}

function Root() {
  const [darkMode, setDarkMode] = useAtom(isOpenDarkModeAtom)
  useLayoutEffect(() => applyTheme(darkMode), [darkMode])
  useEffect(() => {
    const onPageShow = ({ persisted }: PageTransitionEvent) => {
      if (persisted) setDarkMode((isDark) => readStoredValue('isOpenDarkModeAtom', isDark))
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [setDarkMode])

  const isPhone = useIsPhone()
  useLayoutEffect(() => void document.documentElement.classList.toggle('phone', isPhone), [isPhone])
  useLayoutEffect(takeWelcome, [])
  const isPhoneWidth = useIsPhoneWidth()

  return (
    <React.StrictMode>
      <AppRouter>
        {!isAppProtocol && <CanonicalAddress />}
        <PageErrorBoundary>
          <Suspense fallback={<Loading />}>
            <Routes>
              {isPhone ? (
                renderPhoneRoutes()
              ) : isPhoneWidth ? (
                <Route path="/*" element={<Navigate to="/mobile" replace />} />
              ) : (
                <>
                  <Route index element={<TypingPage />} />
                  <Route path={REVIEW_PATH} element={<YearReviewPage />} />
                  <Route element={<PageShellRoute />}>
                    <Route element={<PracticePagesRoute />}>
                      <Route path="/sentences" element={<SentencePage />} />
                      <Route path="/articles" element={<ArticlesPage />} />
                    </Route>
                    <Route element={<ColumnPagesRoute />}>
                      <Route path="/gallery" element={<GalleryPage />} />
                      <Route path="/lessons" element={<LessonsPage />} />
                      <Route path="/import-dict" element={<ImportDictPage />} />
                      <Route path="/own-dict" element={<OwnDictPage />} />
                      <Route path="/analysis" element={<AnalysisPage />} />
                      <Route path="/daily-words" element={<DailyWordsPage />} />
                      <Route path="/memorize" element={<MemorizePage />} />
                      <Route path="/learned-words" element={<LearnedWordsPage />} />
                      <Route path="/error-book" element={<ErrorBookPage />} />
                      <Route path="/word-book" element={<WordBookPage />} />
                      <Route path="/known-words" element={<KnownWordsPage />} />
                    </Route>
                  </Route>
                  <Route path="/*" element={<Navigate to="/" />} />
                </>
              )}
              <Route path="/about" element={<ToIntroduction />} />
              <Route path="/mobile" element={isPhoneWidth ? <ToIntroduction isNarrow /> : <Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </PageErrorBoundary>
      </AppRouter>
      <AutoSaveDialog />
      <AutoSaveWatcher />
      <Notice />
    </React.StrictMode>
  )
}

const container = document.getElementById('root')

async function leaveFinishedChapter() {
  const store = getDefaultStore()
  if (store.get(isAtFinishedAtom) && !(await areResultsOpen())) store.set(leaveFinishedAtom)
}

loadPolyfills().then(async () => {
  await leaveFinishedChapter().catch((error) => console.error('Failed to resume chapter:', error))
  const checked = dropFinishedChapterPlaces()
  const store = getDefaultStore()
  if (hasUncheckedPlace({ dictId: store.get(currentDictIdAtom), chapter: store.get(currentChapterAtom) })) await checked
  container && createRoot(container).render(<Root />)
})

void import('@/utils/db/custom-dicts').then(({ refreshIndex }) => refreshIndex()).catch(() => undefined)
