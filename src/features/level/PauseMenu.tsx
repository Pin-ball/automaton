import { Button } from '@src/ui/Button.tsx'
import { Modal } from '@src/ui/Modal.tsx'
import { useTranslation } from 'react-i18next'

type PauseMenuProps = {
  open: boolean
  canGoToNextWorld: boolean
  onResume: () => void
  onNextWorld: () => void
  onRestart: () => void
  onMap: () => void
}

export function PauseMenu({
  open,
  canGoToNextWorld,
  onResume,
  onNextWorld,
  onRestart,
  onMap,
}: PauseMenuProps) {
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
        {canGoToNextWorld && (
          <Button variant="secondary" onClick={onNextWorld}>
            {t('level.pause.next')}
          </Button>
        )}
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
