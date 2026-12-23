import { Settings } from '@src/features/settings/Settings.tsx'
import { Modal } from '@src/ui/Modal.tsx'
import { useTranslation } from 'react-i18next'

type SettingsModalProps = {
  open: boolean
  onClose: () => void
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { t } = useTranslation()

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('menu.settings')}
      closeLabel={t('map.closeSettings')}
      className="w-[min(420px,92vw)]"
    >
      <Settings />
    </Modal>
  )
}
