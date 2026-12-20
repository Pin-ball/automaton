import { Button } from '@src/ui/Button.tsx'
import { Kbd } from '@src/ui/Kbd.tsx'
import { Panel } from '@src/ui/Panel.tsx'
import { useTranslation } from 'react-i18next'

type TimeControlsProps = {
  isRunning: boolean
  isDisabled: boolean
  onToggle: () => void
  onStep: () => void
}

export function TimeControls({ isRunning, isDisabled, onToggle, onStep }: TimeControlsProps) {
  const { t } = useTranslation()

  return (
    <Panel className="flex gap-3 px-4 py-3" data-coach-target="controls">
      <Button
        variant={isRunning ? 'secondary' : 'primary'}
        className="flex-1"
        disabled={isDisabled}
        onClick={onToggle}
      >
        {isRunning ? t('level.freeze') : t('level.run')}
        <Kbd>{t('level.spaceKey')}</Kbd>
      </Button>
      <Button variant="secondary" className="flex-1" disabled={isDisabled} onClick={onStep}>
        {t('level.step')}
        <Kbd>→</Kbd>
      </Button>
    </Panel>
  )
}
