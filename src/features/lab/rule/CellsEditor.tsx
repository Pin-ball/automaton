import type { PartLighting } from '@src/features/lab/rule/rulePart.ts'
import { partLightProps } from '@src/features/lab/rule/rulePart.ts'
import type { CellsSettings, CountSide } from '@src/game/ruleSettings.ts'
import { CELL_COUNTS, COUNT_SIDES, toggledCounts } from '@src/game/ruleSettings.ts'
import { cn } from '@src/ui/cn.ts'
import { PanelTitle } from '@src/ui/Panel.tsx'
import { useTranslation } from 'react-i18next'

type CellsEditorProps = {
  settings: CellsSettings
  onSettingsChange: (settings: CellsSettings) => void
  onPartLit: PartLighting
}

const PRESSED_CLASSES: Record<CountSide, string> = {
  birth: 'bg-yellow inset-ring-yellow-shade inset-ring-2',
  survive: 'bg-foreground inset-ring-foreground-dim inset-ring-2',
}

export function CellsEditor({ settings, onSettingsChange, onPartLit }: CellsEditorProps) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-3">
      <PanelTitle>{t('lab.editor.neighbors')}</PanelTitle>
      <div className="grid grid-cols-[3rem_repeat(9,1fr)] items-center gap-x-0.75 gap-y-2">
        <span />
        {CELL_COUNTS.map((count) => (
          <span
            key={count}
            className="text-foreground-dim text-center font-mono text-lg leading-none"
          >
            {count}
          </span>
        ))}
        {COUNT_SIDES.map((side) => [
          <span key={side} className="text-foreground-muted text-sm">
            {t(side === 'birth' ? 'lab.editor.birthRow' : 'lab.editor.surviveRow')}
          </span>,
          ...CELL_COUNTS.map((count) => {
            const isOn = settings[side].includes(count)

            return (
              <button
                key={`${side}-${count}`}
                type="button"
                aria-pressed={isOn}
                aria-label={t(
                  side === 'birth' ? 'lab.editor.birthCount' : 'lab.editor.surviveCount',
                  { count },
                )}
                className={cn(
                  'pixel-corners-sm h-8.5 cursor-pointer',
                  isOn
                    ? PRESSED_CLASSES[side]
                    : 'bg-panel-inset inset-ring-border hover:inset-ring-foreground-dim inset-ring-2',
                )}
                onClick={() =>
                  onSettingsChange({ ...settings, [side]: toggledCounts(settings[side], count) })
                }
                {...partLightProps(side, onPartLit)}
              />
            )
          }),
        ])}
      </div>
    </div>
  )
}
