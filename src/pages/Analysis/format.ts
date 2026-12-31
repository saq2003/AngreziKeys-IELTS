import i18n from '@/i18n'

const getLocale = () => 'en'

export const formatNumber = (value: number) => value.toLocaleString(getLocale())
export const formatPercent = (share: number, digits = 0) => `${(share * 100).toFixed(digits)}%`
export const formatSeconds = (time: number) => i18n.t('analysis.seconds', { value: (time / 1000).toFixed(2) })

export const toDate = (day: number) => new Date(day * 86_400_000)

export function formatDay(day: number, today: number) {
  const isThisYear = toDate(day).getUTCFullYear() === toDate(today).getUTCFullYear()
  return toDate(day).toLocaleDateString(getLocale(), {
    year: isThisYear ? undefined : 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

export const formatMonth = (day: number) => toDate(day).toLocaleDateString(getLocale(), { month: 'short', timeZone: 'UTC' })

export function formatDuration(seconds: number): { value: string; unit: string } {
  const hours = seconds / 3600
  return hours >= 1
    ? { value: hours.toFixed(1), unit: i18n.t('analysis.totals.hours') }
    : { value: `${Math.round(seconds / 60)}`, unit: i18n.t('analysis.totals.minutes') }
}
