import { useTranslation } from 'react-i18next'

export default function Slogan() {
  const { t } = useTranslation()
  return <span className="text-balance">{t('about.slogan')}</span>
}
