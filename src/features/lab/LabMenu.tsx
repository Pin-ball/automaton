import { LAB_SHORTCUTS } from '@src/features/lab/labShortcuts.ts'
import { useShortcutLabel } from '@src/features/lab/useShortcutLabel.ts'
import { SettingsView, useIsBackFromSettings } from '@src/features/settings/Settings.tsx'
import { Button } from '@src/ui/Button.tsx'
import { Kbd } from '@src/ui/Kbd.tsx'
import { Modal } from '@src/ui/Modal.tsx'
import { useTranslation } from 'react-i18next'

export type LabMenuView = 'menu' | 'shortcuts' | 'settings'

type LabMenuProps = {
  view: LabMenuView | null
  onResume: () => void
  onShortcutsOpen: () => void
  onSettingsOpen: () => void
  onSettingsClose: () => void
  onTourReplay: () => void
  onMap: () => void
}

export function LabMenu({
  view,
  onResume,
  onShortcutsOpen,
  onSettingsOpen,
  onSettingsClose,
  onTourReplay,
  onMap,
}: LabMenuProps) {
  const { t } = useTranslation()
  const isBackFromSettings = useIsBackFromSettings(view)
  const shortcutLabel = useShortcutLabel()
  const titles: Record<LabMenuView, string> = {
    menu: t('menu.title'),
    shortcuts: t('lab.shortcuts.title'),
    settings: t('menu.settings'),
  }

  return (
    <Modal
      open={view !== null}
      onClose={view === 'settings' ? onSettingsClose : onResume}
      title={titles[view ?? 'menu']}
      className={view === 'shortcuts' ? 'w-[min(520px,92vw)]' : 'w-[min(420px,92vw)]'}
    >
      {view === 'shortcuts' ? (
        <div className="flex flex-col gap-5">
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2.5">
            {LAB_SHORTCUTS.map(({ action }) => (
              <div key={action} className="contents">
                <dt className="justify-self-end">
                  <Kbd>{shortcutLabel(action)}</Kbd>
                </dt>
                <dd className="text-foreground-muted text-sm">
                  {t(`lab.shortcuts.actions.${action}`)}
                </dd>
              </div>
            ))}
            <dt className="justify-self-end">
              <Kbd>{t('lab.shortcuts.rightClick')}</Kbd>
            </dt>
            <dd className="text-foreground-muted text-sm">{t('lab.shortcuts.options')}</dd>
          </dl>
          <Button onClick={onResume}>{t('menu.resume')}</Button>
        </div>
      ) : view === 'settings' ? (
        <SettingsView onBack={onSettingsClose} />
      ) : (
        <div className="flex flex-col gap-3">
          <Button onClick={onResume}>{t('menu.resume')}</Button>
          <Button variant="secondary" onClick={onShortcutsOpen}>
            {t('lab.shortcuts.open')}
            <Kbd>{shortcutLabel('shortcuts')}</Kbd>
          </Button>
          <Button variant="secondary" onClick={onTourReplay}>
            {t('lab.menu.tour')}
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
