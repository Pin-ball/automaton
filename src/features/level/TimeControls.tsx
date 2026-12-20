import { coachTargetProps } from '@src/features/level/coachTarget.ts'
import { Button } from '@src/ui/Button.tsx'
import { FixedWidthLabel } from '@src/ui/FixedWidthLabel.tsx'
import { Kbd } from '@src/ui/Kbd.tsx'
import { Panel } from '@src/ui/Panel.tsx'
import { useTranslation } from 'react-i18next'

export type TimeControl = 'toggle' | 'step'

type TimeControlsProps = {
  isRunning: boolean
  pressedControl: TimeControl | null
  isDisabled: boolean
  onToggle: () => void
  onStep: () => void
}

export function TimeControls({
  isRunning,
  pressedControl,
  isDisabled,
  onToggle,
  onStep,
}: TimeControlsProps) {
  const { t } = useTranslation()

  return (
    <Panel className="flex gap-3 px-4 py-3" {...coachTargetProps('controls')}>
      <Button
        variant={isRunning ? 'secondary' : 'primary'}
        className="flex-1"
        data-pressed={pressedControl === 'toggle' || undefined}
        disabled={isDisabled}
        onClick={onToggle}
      >
        <FixedWidthLabel
          labels={[t('level.run'), t('level.freeze')]}
          label={isRunning ? t('level.freeze') : t('level.run')}
        />
        <Kbd>{t('level.spaceKey')}</Kbd>
      </Button>
      <Button
        variant="secondary"
        className="flex-1"
        data-pressed={pressedControl === 'step' || undefined}
        disabled={isDisabled}
        onClick={onStep}
      >
        {t('level.step')}
        <Kbd>→</Kbd>
      </Button>
    </Panel>
  )
}
