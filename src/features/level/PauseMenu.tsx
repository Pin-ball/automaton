import { SettingsView, useIsBackFromSettings } from '@src/features/settings/Settings.tsx'
import { Button } from '@src/ui/Button.tsx'
import { Modal } from '@src/ui/Modal.tsx'
import { useTranslation } from 'react-i18next'

export type PauseMenuView = 'menu' | 'settings'

type PauseMenuProps = {
  view: PauseMenuView | null
  canGoToNextWorld: boolean
  onResume: () => void
  onSettingsOpen: () => void
  onSettingsClose: () => void
  onNextWorld: () => void
  onRestart: () => void
  onMap: () => void
}

export function PauseMenu({
  view,
  canGoToNextWorld,
  onResume,
  onSettingsOpen,
  onSettingsClose,
  onNextWorld,
  onRestart,
  onMap,
}: PauseMenuProps) {
  const { t } = useTranslation()
  const isBackFromSettings = useIsBackFromSettings(view)

  return (
    <Modal
      open={view !== null}
      onClose={view === 'settings' ? onSettingsClose : onResume}
      title={view === 'settings' ? t('menu.settings') : t('menu.title')}
      className="w-[min(420px,92vw)]"
    >
      {view === 'settings' ? (
        <SettingsView onBack={onSettingsClose} />
      ) : (
        <div className="flex flex-col gap-3">
          <Button onClick={onResume}>{t('menu.resume')}</Button>
          {canGoToNextWorld && (
            <Button variant="secondary" onClick={onNextWorld}>
              {t('level.pause.next')}
            </Button>
          )}
          <Button variant="secondary" onClick={onRestart}>
            {t('level.pause.restart')}
          </Button>
          <Button variant="secondary" autoFocus={isBackFromSettings} onClick={onSettingsOpen}>
            {t('menu.settings')}
          </Button>
          <Button variant="secondary" onClick={onMap}>
            {t('menu.map')}
          </Button>
        </div>
      )}
    </Modal>
  )
}
