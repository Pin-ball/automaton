import type { Interval } from '@src/engine/index.ts'
import type { LibraryCardState } from '@src/features/lab/library/LibraryCard.tsx'
import { LibraryCard } from '@src/features/lab/library/LibraryCard.tsx'
import { statesText } from '@src/features/lab/rule/settingWords.ts'
import type { LabRule } from '@src/game/labRules.ts'
import { ruleSettings, squareSide } from '@src/game/ruleSettings.ts'
import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'

type RuleCardProps = LibraryCardState & {
  labRule: LabRule
  picture: ImageData | undefined
  isCurrent: boolean
}

type RuleFact = { label: string; value: string }

const NO_COUNT = '–'

export function RuleCard({ labRule, picture, isCurrent, ...card }: RuleCardProps) {
  const { t } = useTranslation()

  function facts(): RuleFact[] {
    const settings = ruleSettings(labRule.rule)
    switch (settings.family) {
      case 'cells':
        return [
          { label: t('lab.editor.birthRow'), value: settings.birth.join(' ') || NO_COUNT },
          { label: t('lab.editor.surviveRow'), value: settings.survive.join(' ') || NO_COUNT },
        ]
      case 'range':
        return [
          {
            label: t('lab.editor.neighborhood'),
            value: t('lab.editor.side', { side: squareSide(settings.radius) }),
          },
          { label: t('lab.editor.birthRow'), value: intervalText(settings.birth) },
          { label: t('lab.editor.surviveRow'), value: intervalText(settings.survive) },
        ]
      case 'shades':
        return [
          {
            label: t('lab.library.ring'),
            value: t('lab.editor.ringCells', { count: settings.radius }),
          },
          {
            label: t('lab.editor.shades'),
            value: statesText(t, settings.states),
          },
        ]
    }
  }

  function intervalText([min, max]: Interval): string {
    return t('lab.editor.rangeValue', { min, max })
  }

  return (
    <LibraryCard
      name={t(`lab.rules.${labRule.id}`)}
      origin={labRule.origin}
      picture={picture}
      pictureClassName="object-cover"
      isCurrent={isCurrent}
      {...card}
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 font-mono text-base leading-none">
        {facts().map(({ label, value }) => (
          <Fragment key={label}>
            <dt className="text-foreground-dim">{label}</dt>
            <dd className="text-foreground-muted text-right">{value}</dd>
          </Fragment>
        ))}
      </dl>
    </LibraryCard>
  )
}
