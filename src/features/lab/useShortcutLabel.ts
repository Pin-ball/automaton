import type { LabAction } from '@src/features/lab/labShortcuts.ts'
import { shortcutKey } from '@src/features/lab/labShortcuts.ts'
import { useTranslation } from 'react-i18next'

export function useShortcutLabel(): (action: LabAction) => string {
  const { t } = useTranslation()

  return (action) => {
    const key = shortcutKey(action)
    if (key === ' ') return t('keys.space')
    if (key === 'Escape') return t('keys.escape')
    if (key === 'ArrowRight') return '→'

    return key.toUpperCase()
  }
}
