import { GrowthChart } from '@src/features/lab/rule/GrowthChart.tsx'
import { RingChart } from '@src/features/lab/rule/RingChart.tsx'
import type { PartLighting, RulePart } from '@src/features/lab/rule/rulePart.ts'
import { partLightProps } from '@src/features/lab/rule/rulePart.ts'
import { settingWord, statesText } from '@src/features/lab/rule/settingWords.ts'
import { WordedValue } from '@src/features/lab/rule/WordedValue.tsx'
import type { ShadesSettings } from '@src/game/ruleSettings.ts'
import { SHADES_LIMITS } from '@src/game/ruleSettings.ts'
import { PanelTitle } from '@src/ui/Panel.tsx'
import { SliderField } from '@src/ui/SliderField.tsx'
import { SliderInput } from '@src/ui/SliderInput.tsx'
import { useTranslation } from 'react-i18next'

type ShadesEditorProps = {
  settings: ShadesSettings
  onSettingsChange: (settings: ShadesSettings) => void
  onPartLit: PartLighting
}

type ShadesSetting = keyof typeof SHADES_LIMITS

type SettingRow = { setting: ShadesSetting; label: string; text: string; exactValue?: string }

const LIT_PARTS: Partial<Record<ShadesSetting, RulePart>> = { radius: 'radius', mu: 'mu' }

export function ShadesEditor({ settings, onSettingsChange, onPartLit }: ShadesEditorProps) {
  const { t } = useTranslation()
  const { radius, mu, sigma, dt, states } = settings
  const rows: SettingRow[] = [
    {
      setting: 'radius',
      label: t('lab.editor.ringSize'),
      text: t('lab.editor.ringCells', { count: radius }),
    },
    {
      setting: 'mu',
      label: t('lab.editor.idealFill'),
      text: t('lab.editor.percent', { value: Math.round(mu * 100) }),
    },
    {
      setting: 'sigma',
      label: t('lab.editor.tolerance'),
      text: t(`lab.editor.words.sigma.${settingWord('sigma', sigma)}`),
      exactValue: sigma.toFixed(3),
    },
    {
      setting: 'dt',
      label: t('lab.editor.reactivity'),
      text: t(`lab.editor.words.dt.${settingWord('dt', dt)}`),
      exactValue: dt.toFixed(3),
    },
    {
      setting: 'states',
      label: t('lab.editor.shades'),
      text: statesText(t, states),
    },
  ]

  function lightProps(setting: ShadesSetting) {
    const part = LIT_PARTS[setting]

    return part ? partLightProps(part, onPartLit) : {}
  }

  return (
    <div className="flex flex-col gap-3">
      <PanelTitle>{t('lab.editor.growthTitle')}</PanelTitle>
      <div className="grid grid-cols-2 gap-2.5">
        <figure className="flex flex-col gap-1.5">
          <RingChart />
          <figcaption className="text-foreground-dim font-mono text-base leading-none">
            {t('lab.editor.ringCaption')}
          </figcaption>
        </figure>
        <figure className="flex flex-col gap-1.5">
          <GrowthChart mu={mu} sigma={sigma} />
          <figcaption className="text-foreground-dim font-mono text-base leading-none">
            {t('lab.editor.growthCaption')}
          </figcaption>
        </figure>
      </div>
      <div className="mt-1 flex flex-col gap-4">
        {rows.map(({ setting, label, text, exactValue }) => (
          <SliderField
            key={setting}
            label={label}
            value={
              exactValue ? (
                <WordedValue
                  word={text}
                  exactValue={t('lab.editor.exactValue', { value: exactValue })}
                />
              ) : (
                text
              )
            }
            {...lightProps(setting)}
          >
            <SliderInput
              aria-label={label}
              aria-valuetext={
                exactValue ? t('lab.editor.wordedValue', { word: text, value: exactValue }) : text
              }
              {...SHADES_LIMITS[setting]}
              value={settings[setting]}
              onValueChange={(value) => onSettingsChange({ ...settings, [setting]: value })}
            />
          </SliderField>
        ))}
      </div>
    </div>
  )
}
