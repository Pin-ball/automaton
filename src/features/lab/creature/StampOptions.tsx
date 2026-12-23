import type { Rule } from '@src/engine/index.ts'
import { regionPicture } from '@src/engine/index.ts'
import { creatureBehaviorText } from '@src/features/lab/creature/creatureBehaviorText.ts'
import { PictureCanvas } from '@src/features/lab/PictureCanvas.tsx'
import { useShortcutLabel } from '@src/features/lab/useShortcutLabel.ts'
import type { LabCreature } from '@src/game/labCreatures.ts'
import type { Grid } from '@src/patterns/grid.ts'
import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import { Button } from '@src/ui/Button.tsx'
import { Kbd } from '@src/ui/Kbd.tsx'
import { PixelIcon } from '@src/ui/PixelIcon.tsx'
import { useTranslation } from 'react-i18next'

export type Stamp = { creature: LabCreature; cells: Grid }

type StampOptionsProps = {
  stamp: Stamp | null
  rule: Rule
  onRotate: () => void
  onCreatureLibraryOpen: () => void
}

export function StampOptions({ stamp, rule, onRotate, onCreatureLibraryOpen }: StampOptionsProps) {
  const { t } = useTranslation()
  const shortcutLabel = useShortcutLabel()
  const { palette } = useRuntime()

  return (
    <>
      {stamp ? (
        <div className="flex items-center gap-3">
          <span className="bg-panel-inset pixel-corners-sm relative size-14 shrink-0 overflow-hidden">
            <PictureCanvas
              picture={palette ? regionPicture(stamp.cells, rule, palette) : undefined}
              className="absolute inset-0 size-full object-contain p-1.5"
            />
          </span>
          <span className="flex min-w-0 flex-col gap-1">
            <strong className="truncate text-sm font-semibold">
              {t(`lab.creatures.${stamp.creature.id}`)}
            </strong>
            <small className="text-foreground-dim font-mono text-base leading-none">
              {creatureBehaviorText(t, stamp.creature.behavior)}
            </small>
          </span>
        </div>
      ) : (
        <p className="text-foreground-muted text-sm">{t('lab.bestiary.choose')}</p>
      )}
      <div className="grid grid-cols-2 gap-1.5">
        <Button variant="secondary" size="sm" disabled={!stamp} onClick={onRotate}>
          <PixelIcon name="rotate" className="size-3" />
          {t('lab.bestiary.rotate')}
          <Kbd>{shortcutLabel('rotate')}</Kbd>
        </Button>
        <Button variant="secondary" size="sm" onClick={onCreatureLibraryOpen}>
          <PixelIcon name="book" className="size-3" />
          {t('lab.bestiary.open')}
        </Button>
      </div>
    </>
  )
}
