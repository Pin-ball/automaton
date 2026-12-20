import { Button } from '@src/ui/Button.tsx'
import { Modal } from '@src/ui/Modal.tsx'
import { useTranslation } from 'react-i18next'

type PauseMenuProps = {
  open: boolean
  onResume: () => void
  onRestart: () => void
  onMap: () => void
}

export function PauseMenu({ open, onResume, onRestart, onMap }: PauseMenuProps) {
  const { t } = useTranslation()

  return (
    <Modal
      open={open}
      onClose={onResume}
      title={t('level.pause.title')}
      className="w-[min(420px,92vw)]"
    >
      <div className="flex flex-col gap-3">
        <Button onClick={onResume}>{t('level.pause.resume')}</Button>
        <Button variant="secondary" onClick={onRestart}>
          {t('level.pause.restart')}
        </Button>
        <Button variant="secondary" onClick={onMap}>
          {t('level.pause.map')}
        </Button>
      </div>
    </Modal>
  )
}
