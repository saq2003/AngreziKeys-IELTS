import { TypingDispatchContext, TypingStateActionType } from '../store'
import Slogan from '@/components/Slogan'
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from '@/components/ui/menu'
import { returnFocusIfTabbed } from '@/utils/hotkeys'
import type { ReactNode } from 'react'
import { useContext, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import IconBook from '~icons/tabler/books'
import IconInfo from '~icons/tabler/info-circle'

type BrandMenuProps = { className: string; children: ReactNode }

export default function BrandMenu({ className, children }: BrandMenuProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useContext(TypingDispatchContext)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const onOpenChange = (isOpen: boolean) => {
    if (isOpen) dispatch?.({ type: TypingStateActionType.SET_IS_TYPING, payload: false })
  }

  return (
    <Menu onOpenChange={onOpenChange}>
      <MenuTrigger
        ref={triggerRef}
        className={`-mx-2 px-2 py-1 transition-colors hover:bg-accent active:bg-accent-press data-[state=open]:bg-accent ${className}`}
        aria-label="AngreziKeys"
      >
        {children}
      </MenuTrigger>
      <MenuContent align="start" sideOffset={8} className="w-80" onCloseAutoFocus={(e) => returnFocusIfTabbed(e, triggerRef.current)}>
        <MenuLabel className="px-2.5 pt-2 pb-1">
          <p className="text-[15px] leading-snug font-semibold text-foreground">
            <Slogan />
          </p>
          <p className="mt-1 text-sm leading-relaxed font-normal text-secondary-foreground">{t('about.otherLanguages')}</p>
        </MenuLabel>
        <MenuSeparator />
        <MenuItem onSelect={() => navigate('/lessons')}>
          <IconBook className="h-4 w-4 text-muted-foreground" />
          IELTS Course Lessons (A0–IELTS)
        </MenuItem>
        <MenuItem onSelect={() => window.open('https://github.com/saq2003/AngreziKeys-IELTS', '_blank', 'noreferrer')}>
          <IconInfo className="h-4 w-4 text-muted-foreground" />
          {t('footer.links.about')}
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}
