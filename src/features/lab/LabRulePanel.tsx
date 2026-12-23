import type { Rule } from '@src/engine/index.ts'
import { CellsEditor } from '@src/features/lab/rule/CellsEditor.tsx'
import { RangeEditor } from '@src/features/lab/rule/RangeEditor.tsx'
import { RuleBanner } from '@src/features/lab/rule/RuleBanner.tsx'
import { RuleSentence } from '@src/features/lab/rule/RuleSentence.tsx'
import type { RulePart } from '@src/features/lab/rule/rulePart.ts'
import { ShadesEditor } from '@src/features/lab/rule/ShadesEditor.tsx'
import type { RulePreviews } from '@src/features/lab/rule/useRulePreviews.ts'
import type { LabRule } from '@src/game/labRules.ts'
import { isRuleModified } from '@src/game/labRules.ts'
import type { RuleSettings } from '@src/game/ruleSettings.ts'
import { ruleSettings, ruleWithSettings } from '@src/game/ruleSettings.ts'
import { Button } from '@src/ui/Button.tsx'
import { IconButton } from '@src/ui/IconButton.tsx'
import { PanelTitle } from '@src/ui/Panel.tsx'
import { PixelIcon } from '@src/ui/PixelIcon.tsx'
import { Switch } from '@src/ui/Switch.tsx'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'

type LabRulePanelProps = {
  labRule: LabRule
  rule: Rule
  position: { index: number; total: number }
  previews: RulePreviews
  isLibraryOpen: boolean
  onLibraryToggle: () => void
  onSiblingChoose: (step: 1 | -1) => void
  onRuleEdit: (rule: Rule) => void
  onEdgeToggle: () => void
  onReset: () => void
}

export function LabRulePanel({
  labRule,
  rule,
  position,
  previews,
  isLibraryOpen,
  onLibraryToggle,
  onSiblingChoose,
  onRuleEdit,
  onEdgeToggle,
  onReset,
}: LabRulePanelProps) {
  const { t } = useTranslation()
  const [litPart, setLitPart] = useState<RulePart | null>(null)
  const isModified = isRuleModified(labRule, rule)
  const isWrapped = rule.edge === 'wrap'
  const settings = ruleSettings(rule)
  const canChooseSibling = position.total > 1

  function editSettings(changed: RuleSettings) {
    onRuleEdit(ruleWithSettings(rule, changed))
  }

  function editor() {
    switch (settings.family) {
      case 'cells':
        return (
          <CellsEditor settings={settings} onSettingsChange={editSettings} onPartLit={setLitPart} />
        )
      case 'range':
        return (
          <RangeEditor settings={settings} onSettingsChange={editSettings} onPartLit={setLitPart} />
        )
      case 'shades':
        return (
          <ShadesEditor
            settings={settings}
            onSettingsChange={editSettings}
            onPartLit={setLitPart}
          />
        )
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex min-h-0 flex-1 [scrollbar-width:thin] [scrollbar-color:var(--color-border)_transparent] flex-col gap-3 overflow-y-auto px-4.5 pt-4.5 pb-5 *:shrink-0">
        <PanelTitle
          aside={
            <span className="text-foreground-muted font-mono text-lg font-normal tracking-normal">
              {position.index > 0 && t('lab.rule.position', position)}
            </span>
          }
        >
          {t('lab.rule.title')}
        </PanelTitle>
        <RuleBanner
          labRule={labRule}
          picture={previews.get(labRule.id)}
          isModified={isModified}
          isLibraryOpen={isLibraryOpen}
          onLibraryToggle={onLibraryToggle}
        />
        <div className="grid grid-cols-[auto_1fr_auto] gap-1.5">
          <IconButton
            icon="previous"
            tooltip={{ label: t('lab.rule.previous') }}
            isDisabled={!canChooseSibling}
            onClick={() => onSiblingChoose(-1)}
          />
          <Button
            variant="secondary"
            size="sm"
            className="h-9.5"
            aria-expanded={isLibraryOpen}
            onClick={onLibraryToggle}
          >
            {t('lab.library.open')}
          </Button>
          <IconButton
            icon="next"
            tooltip={{ label: t('lab.rule.next') }}
            isDisabled={!canChooseSibling}
            onClick={() => onSiblingChoose(1)}
          />
        </div>
        <RuleSentence settings={settings} litPart={litPart} />
        <div className="mt-3">{editor()}</div>
        <div className="mt-4 flex flex-col gap-3">
          <PanelTitle>{t('lab.edges.title')}</PanelTitle>
          <Switch
            isOn={isWrapped}
            icon={
              <PixelIcon
                name={isWrapped ? 'edgesWrap' : 'edgesBounded'}
                className="text-foreground-dim size-8 shrink-0"
              />
            }
            label={t(isWrapped ? 'lab.edges.wrap' : 'lab.edges.bounded')}
            description={t(isWrapped ? 'lab.edges.wrapLine' : 'lab.edges.boundedLine')}
            className="pixel-corners-sm bg-panel-inset inset-ring-control hover:inset-ring-border px-3 pt-2.5 pb-3 inset-ring-2"
            onToggle={onEdgeToggle}
          />
        </div>
      </div>
      <div className="border-control flex min-h-14 items-center gap-2 border-t-2 px-4 py-2.5">
        {isModified ? (
          <>
            <span className="text-foreground-dim flex-1 text-sm">
              <Trans
                i18nKey="lab.rule.modifiedLine"
                values={{ name: t(`lab.rules.${labRule.id}`) }}
                components={{ title: <b className="text-yellow font-semibold" /> }}
              />
            </span>
            <Button variant="secondary" size="sm" onClick={onReset}>
              <PixelIcon name="reset" className="size-3.5" />
              {t('lab.rule.reset')}
            </Button>
          </>
        ) : (
          <span className="text-foreground-dim text-sm">{t('lab.rule.original')}</span>
        )}
      </div>
    </div>
  )
}
