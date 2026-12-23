import type { Interval } from '@src/engine/index.ts'
import { RangeChart } from '@src/features/lab/rule/RangeChart.tsx'
import type { PartLighting } from '@src/features/lab/rule/rulePart.ts'
import { partLightProps } from '@src/features/lab/rule/rulePart.ts'
import type { CountSide, RangeSettings } from '@src/game/ruleSettings.ts'
import {
  COUNT_SIDES,
  RANGE_LIMITS,
  rangeNeighborTotal,
  squareSide,
} from '@src/game/ruleSettings.ts'
import { PanelTitle } from '@src/ui/Panel.tsx'
import { SliderField } from '@src/ui/SliderField.tsx'
import { SliderInput } from '@src/ui/SliderInput.tsx'
import { useTranslation } from 'react-i18next'

type RangeEditorProps = {
  settings: RangeSettings
  onSettingsChange: (settings: RangeSettings) => void
  onPartLit: PartLighting
}

export function RangeEditor({ settings, onSettingsChange, onPartLit }: RangeEditorProps) {
  const { t } = useTranslation()
  const side = squareSide(settings.radius)
  const neighborTotal = rangeNeighborTotal(settings.radius)
  const sideText = t('lab.editor.side', { side })

  function changeInterval(countSide: CountSide, [min, max]: Interval, movedEnd: 0 | 1) {
    const interval: Interval =
      movedEnd === 0 ? [min, Math.max(min, max)] : [Math.min(min, max), max]

    onSettingsChange({ ...settings, [countSide]: interval })
  }

  return (
    <div className="flex flex-col gap-3">
      <PanelTitle
        aside={
          <span className="text-foreground-muted font-mono text-lg font-normal tracking-normal normal-case">
            {t('lab.editor.outOf', { count: neighborTotal })}
          </span>
        }
      >
        {t('lab.editor.neighbors')}
      </PanelTitle>
      <RangeChart neighborTotal={neighborTotal} birth={settings.birth} survive={settings.survive} />
      <div className="text-foreground-dim flex gap-4 font-mono text-lg leading-none">
        <span className="flex items-center gap-1.5">
          <i className="bg-yellow size-2.5" />
          {t('lab.editor.birthLegend')}
        </span>
        <span className="flex items-center gap-1.5">
          <i className="bg-foreground size-2.5" />
          {t('lab.editor.surviveLegend')}
        </span>
      </div>
      <div className="mt-1 flex flex-col gap-4">
        <SliderField
          label={t('lab.editor.neighborhood')}
          value={sideText}
          {...partLightProps('radius', onPartLit)}
        >
          <SliderInput
            aria-label={t('lab.editor.neighborhood')}
            aria-valuetext={sideText}
            {...RANGE_LIMITS.radius}
            value={settings.radius}
            onValueChange={(radius) => onSettingsChange({ ...settings, radius })}
          />
        </SliderField>
        {COUNT_SIDES.map((countSide) => {
          const [low, high] = settings[countSide]
          const label = t(
            countSide === 'birth' ? 'lab.editor.birthRange' : 'lab.editor.surviveRange',
          )

          return (
            <SliderField
              key={countSide}
              label={label}
              value={t('lab.editor.rangeValue', { min: low, max: high })}
              {...partLightProps(countSide, onPartLit)}
            >
              <SliderInput
                aria-label={t('lab.editor.atLeast', { label })}
                min={0}
                max={neighborTotal}
                step={1}
                value={low}
                onValueChange={(value) => changeInterval(countSide, [value, high], 0)}
              />
              <SliderInput
                aria-label={t('lab.editor.atMost', { label })}
                min={0}
                max={neighborTotal}
                step={1}
                value={high}
                onValueChange={(value) => changeInterval(countSide, [low, value], 1)}
              />
            </SliderField>
          )
        })}
      </div>
    </div>
  )
}
