import { LanguagePicker } from '@src/features/settings/LanguagePicker.tsx'
import { Button } from '@src/ui/Button.tsx'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

export function Settings() {
  return <LanguagePicker />
}

export function SettingsView({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-5">
      <Settings />
      <Button variant="secondary" autoFocus onClick={onBack}>
        {t('menu.back')}
      </Button>
    </div>
  )
}

export function useIsBackFromSettings(view: string | null): boolean {
  const [hasOpenedSettings, setHasOpenedSettings] = useState(false)

  if (view === 'settings' && !hasOpenedSettings) setHasOpenedSettings(true)
  if (view === null && hasOpenedSettings) setHasOpenedSettings(false)

  return hasOpenedSettings
}
