import Tooltip from '@/components/Tooltip'
import { COLORED_ICON_BUTTON, TEXT_LINK } from '@/components/ui/styles'
import type { ComponentType } from 'react'
import type React from 'react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import IconGithub from '~icons/tabler/brand-github'
import IconInfo from '~icons/tabler/info-circle'

const Footer: React.FC = () => {
  const { t } = useTranslation()

  return (
    <footer className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-1 px-6 text-xs text-muted-foreground">
      <div className="flex items-center gap-0.5">
        <FooterIcon
          name={t('footer.links.about')}
          icon={IconInfo}
          href="https://github.com/saq2003/AngreziKeys-IELTS#readme"
        />
        <FooterIcon
          name="GitHub"
          icon={IconGithub}
          color="hover:text-foreground"
          href="https://github.com/saq2003/AngreziKeys-IELTS"
        />
      </div>
      <a
        className={TEXT_LINK}
        href="https://github.com/RealKai42/qwerty-learner"
        target="_blank"
        rel="noreferrer"
      >
        UI based on Qwerty Learner (GPLv3)
      </a>
      <span className="select-none">
        AngreziKeys · 700,000 IELTS &amp; English Words{LATEST_COMMIT_HASH ? ` · ${LATEST_COMMIT_HASH}` : ''}
      </span>
    </footer>
  )
}

type FooterIconProps = {
  name: string
  icon: ComponentType<{ className?: string }>
  color?: string
  href: string
}

function FooterIcon({ name, icon: Icon, color = 'hover:text-brand', href }: FooterIconProps) {
  const className = `${COLORED_ICON_BUTTON} ${color}`
  return (
    <Tooltip content={name}>
      <a className={className} href={href} target="_blank" rel="noreferrer" aria-label={name} onClick={(e) => e.currentTarget.blur()}>
        <Icon className="h-[18px] w-[18px]" />
      </a>
    </Tooltip>
  )
}

export default memo(Footer)
