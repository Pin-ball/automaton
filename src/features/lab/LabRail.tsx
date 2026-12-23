import type { Rule } from '@src/engine/index.ts'
import type { Stamp } from '@src/features/lab/creature/StampOptions.tsx'
import { StampOptions } from '@src/features/lab/creature/StampOptions.tsx'
import type { LabAction } from '@src/features/lab/labShortcuts.ts'
import { RailButton } from '@src/features/lab/RailButton.tsx'
import { useShortcutLabel } from '@src/features/lab/useShortcutLabel.ts'
import type { BrushSize, FillAmount, LabTool } from '@src/game/labSetup.ts'
import { BRUSH_SIZES, FILL_AMOUNTS, LAB_SPEEDS, LAB_TOOLS } from '@src/game/labSetup.ts'
import { Button } from '@src/ui/Button.tsx'
import { ChoiceGrid } from '@src/ui/ChoiceGrid.tsx'
import { Kbd } from '@src/ui/Kbd.tsx'
import { PixelIcon } from '@src/ui/PixelIcon.tsx'
import type { PopoverAnchor } from '@src/ui/Popover.tsx'
import { Popover } from '@src/ui/Popover.tsx'
import type { PixelIconName } from '@src/ui/pixelIcons.ts'
import { Switch } from '@src/ui/Switch.tsx'
import { useTranslation } from 'react-i18next'

export type LabControl = Extract<LabAction, 'toggle' | 'step'>

type LabOptionsKind = LabTool | 'fill' | 'speed' | 'view'

export type OpenOptions = { kind: LabOptionsKind; anchor: PopoverAnchor }

type LabRailProps = {
  tool: LabTool
  stamp: Stamp | null
  rule: Rule
  brushSize: BrushSize
  fillAmount: FillAmount
  isRunning: boolean
  speed: number
  showTrails: boolean
  pressedControl: LabControl | null
  isDisabled: boolean
  openOptions: OpenOptions | null
  onMenuOpen: () => void
  onOptionsChange: (options: OpenOptions | null) => void
  onToolChange: (tool: LabTool) => void
  onBrushSizeChange: (size: BrushSize) => void
  onFillAmountChange: (amount: FillAmount) => void
  onFill: () => void
  onClear: () => void
  onToggle: () => void
  onStep: () => void
  onSpeedChange: (speed: number) => void
  onTrailsToggle: () => void
  onUiHide: () => void
  onRotate: () => void
  onCreatureLibraryOpen: () => void
}

const RAIL_DIVIDER_CLASS = 'bg-border my-1 h-0.5 w-8 shrink-0'

const FILL_ICONS: Record<FillAmount, PixelIconName> = {
  sparse: 'fillSparse',
  medium: 'fillMedium',
  dense: 'fillDense',
}

const BRUSH_SWATCH_CLASSES: Record<BrushSize, string> = {
  small: 'size-1',
  medium: 'size-2.5',
  large: 'size-4.5',
}

export function LabRail({
  tool,
  stamp,
  rule,
  brushSize,
  fillAmount,
  isRunning,
  speed,
  showTrails,
  pressedControl,
  isDisabled,
  openOptions,
  onMenuOpen,
  onOptionsChange,
  onToolChange,
  onBrushSizeChange,
  onFillAmountChange,
  onFill,
  onClear,
  onToggle,
  onStep,
  onSpeedChange,
  onTrailsToggle,
  onUiHide,
  onRotate,
  onCreatureLibraryOpen,
}: LabRailProps) {
  const { t } = useTranslation()
  const shortcutLabel = useShortcutLabel()
  const sizeKeys = `${shortcutLabel('smaller')} ${shortcutLabel('larger')}`

  function closeOptions() {
    onOptionsChange(null)
  }

  function toggleOptions(kind: LabOptionsKind, anchor: HTMLElement) {
    onOptionsChange(openOptions?.anchor === anchor ? null : { kind, anchor })
  }

  function toolLabel(railTool: LabTool): string {
    if (railTool === 'stamp' && stamp) {
      return t('lab.tools.stampWith', { name: t(`lab.creatures.${stamp.creature.id}`) })
    }

    return t(`lab.tools.${railTool}`)
  }

  function optionsProps(kind: LabOptionsKind) {
    return {
      isOptionsOpen: openOptions?.kind === kind,
      onOptionsOpen: (anchor: HTMLElement) => toggleOptions(kind, anchor),
    }
  }

  return (
    <nav className="flex h-full flex-col items-center gap-1 pt-2 pb-3">
      <RailButton
        tooltip={{ label: t('menu.title'), shortcut: shortcutLabel('menu') }}
        onClick={onMenuOpen}
      >
        <PixelIcon name="menu" />
      </RailButton>
      <span className="text-yellow tracking-caps mt-1 text-xs font-bold uppercase">
        {t('lab.title')}
      </span>
      <span className={RAIL_DIVIDER_CLASS} />
      {LAB_TOOLS.map((railTool) => (
        <RailButton
          key={railTool}
          tooltip={{ label: toolLabel(railTool), shortcut: shortcutLabel(railTool) }}
          isSelected={tool === railTool}
          coachTarget={railTool === 'stamp' ? 'stampTool' : undefined}
          isDisabled={isDisabled}
          onClick={() => onToolChange(railTool)}
          {...optionsProps(railTool)}
        >
          <PixelIcon name={railTool} />
        </RailButton>
      ))}
      <span className={RAIL_DIVIDER_CLASS} />
      <RailButton
        tooltip={{ label: t('lab.fill.label', { amount: t(`lab.fill.amounts.${fillAmount}`) }) }}
        isDisabled={isDisabled}
        onClick={onFill}
        {...optionsProps('fill')}
      >
        <PixelIcon name="dice" />
      </RailButton>
      <RailButton tooltip={{ label: t('lab.clear') }} isDisabled={isDisabled} onClick={onClear}>
        <PixelIcon name="trash" />
      </RailButton>
      <span className="flex-1" />
      <RailButton
        tooltip={{
          label: isRunning ? t('lab.pause') : t('lab.run'),
          shortcut: shortcutLabel('toggle'),
        }}
        isPrimary
        isPressed={pressedControl === 'toggle'}
        isDisabled={isDisabled}
        onClick={onToggle}
      >
        <PixelIcon name={isRunning ? 'pause' : 'play'} />
      </RailButton>
      <RailButton
        tooltip={{ label: t('lab.step'), shortcut: shortcutLabel('step') }}
        isPressed={pressedControl === 'step'}
        isDisabled={isDisabled}
        onClick={onStep}
      >
        <PixelIcon name="step" />
      </RailButton>
      <RailButton
        tooltip={{ label: t('lab.speed.open', { count: speed }) }}
        isDisabled={isDisabled}
        onClick={(event) => toggleOptions('speed', event.currentTarget)}
        {...optionsProps('speed')}
      >
        <span className="text-sm leading-none">{t('lab.speed.value', { count: speed })}</span>
      </RailButton>
      <span className={RAIL_DIVIDER_CLASS} />
      <RailButton
        tooltip={{ label: t('lab.hideUi'), shortcut: shortcutLabel('hideUi') }}
        onClick={onUiHide}
        {...optionsProps('view')}
      >
        <PixelIcon name="eye" />
      </RailButton>

      {(openOptions?.kind === 'brush' || openOptions?.kind === 'eraser') && (
        <Popover
          anchor={openOptions.anchor}
          title={t(`lab.tools.${openOptions.kind}`)}
          aside={<Kbd>{sizeKeys}</Kbd>}
          onClose={closeOptions}
        >
          <ChoiceGrid
            columns={3}
            selected={brushSize}
            choices={BRUSH_SIZES.map((size) => ({
              value: size,
              label: t(`lab.brushSizes.${size}`),
              content: (
                <span className="grid h-6 place-items-center">
                  <span className={`bg-current ${BRUSH_SWATCH_CLASSES[size]}`} />
                </span>
              ),
            }))}
            onChoose={onBrushSizeChange}
          />
        </Popover>
      )}
      {openOptions?.kind === 'stamp' && (
        <Popover
          anchor={openOptions.anchor}
          title={t('lab.tools.stamp')}
          aside={<Kbd>{shortcutLabel('stamp')}</Kbd>}
          onClose={closeOptions}
        >
          <StampOptions
            stamp={stamp}
            rule={rule}
            onRotate={onRotate}
            onCreatureLibraryOpen={() => {
              closeOptions()
              onCreatureLibraryOpen()
            }}
          />
        </Popover>
      )}
      {openOptions?.kind === 'fill' && (
        <Popover anchor={openOptions.anchor} title={t('lab.fill.title')} onClose={closeOptions}>
          <ChoiceGrid
            columns={3}
            selected={fillAmount}
            choices={FILL_AMOUNTS.map((amount) => ({
              value: amount,
              label: t(`lab.fill.amounts.${amount}`),
              content: (
                <>
                  <PixelIcon name={FILL_ICONS[amount]} className="size-6.75" />
                  <span className="text-xs">{t(`lab.fill.amounts.${amount}`)}</span>
                </>
              ),
            }))}
            onChoose={onFillAmountChange}
          />
          <Button variant="secondary" size="sm" onClick={onFill}>
            <PixelIcon name="dice" className="size-3" />
            {t('lab.fill.action')}
          </Button>
        </Popover>
      )}
      {openOptions?.kind === 'speed' && (
        <Popover
          anchor={openOptions.anchor}
          title={t('lab.speed.title')}
          aside={
            <span className="text-foreground-dim font-mono text-base tracking-normal normal-case">
              {t('lab.speed.unit')}
            </span>
          }
          onClose={closeOptions}
        >
          <ChoiceGrid
            columns={4}
            selected={speed}
            choices={LAB_SPEEDS.map((value) => ({
              value,
              label: String(value),
              content: <span className="font-mono text-xl leading-none">{value}</span>,
            }))}
            onChoose={onSpeedChange}
          />
        </Popover>
      )}
      {openOptions?.kind === 'view' && (
        <Popover anchor={openOptions.anchor} title={t('lab.view.title')} onClose={closeOptions}>
          <Switch
            isOn={showTrails}
            label={
              <>
                {t('lab.view.trails.title')}
                <Kbd aria-hidden>{shortcutLabel('trails')}</Kbd>
              </>
            }
            description={t('lab.view.trails.line')}
            onToggle={onTrailsToggle}
          />
          <Button variant="secondary" size="sm" onClick={onUiHide}>
            <PixelIcon name="eye" className="size-3" />
            {t('lab.hideUi')}
            <Kbd>{shortcutLabel('hideUi')}</Kbd>
          </Button>
        </Popover>
      )}
    </nav>
  )
}
