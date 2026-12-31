import en from '@/locales/en/translation.json'
import hiLatn from '@/locales/hi-Latn/translation.json'
import { safeStorage } from '@/utils/safeStorage'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

export type InterfaceLanguage = 'en' | 'hi-Latn'

const STORAGE_KEY = 'interfaceLanguage'

// Both files must share the exact same key structure so missing translations fail type-checking.
const translations: Record<InterfaceLanguage, typeof en & typeof hiLatn> = { en, 'hi-Latn': hiLatn }

const getInitialLanguage = (): InterfaceLanguage => (safeStorage.getItem(STORAGE_KEY) === 'hi-Latn' ? 'hi-Latn' : 'en')

function updateDocument(language: string) {
  document.documentElement.lang = language === 'hi-Latn' ? 'hi-Latn' : 'en'
  document.title = i18n.t('app.pageTitle')
}

i18n.on('languageChanged', updateDocument)

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: translations.en },
    'hi-Latn': { translation: translations['hi-Latn'] },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  initImmediate: false,
  interpolation: { escapeValue: false },
})

function followLanguage() {
  const saved = safeStorage.getItem(STORAGE_KEY)
  if ((saved === 'en' || saved === 'hi-Latn') && saved !== i18n.language) i18n.changeLanguage(saved)
}
window.addEventListener('storage', ({ key }) => key === STORAGE_KEY && followLanguage())
window.addEventListener('pageshow', ({ persisted }) => persisted && followLanguage())

export function changeInterfaceLanguage(language: InterfaceLanguage) {
  safeStorage.setItem(STORAGE_KEY, language)
  i18n.changeLanguage(language)
}

export default i18n
