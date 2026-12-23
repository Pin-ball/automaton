import type { RulePart } from '@src/features/lab/rule/rulePart.ts'
import type { CountSide, RuleSettings } from '@src/game/ruleSettings.ts'
import { squareSide } from '@src/game/ruleSettings.ts'
import { cn } from '@src/ui/cn.ts'
import { Trans, useTranslation } from 'react-i18next'

type RuleSentenceProps = { settings: RuleSettings; litPart: RulePart | null }

export function RuleSentence({ settings, litPart }: RuleSentenceProps) {
  const { t, i18n } = useTranslation()
  const countList = new Intl.ListFormat(i18n.language, { type: 'disjunction' })

  function part(rulePart: RulePart) {
    return (
      <b
        className={cn(
          'font-semibold',
          rulePart === litPart
            ? 'text-yellow underline decoration-2 underline-offset-4'
            : 'text-foreground',
        )}
      />
    )
  }

  function countsClause(side: CountSide, counts: readonly number[]): string {
    if (counts.length === 0) {
      return t(side === 'birth' ? 'lab.sentence.birthNever' : 'lab.sentence.surviveNever')
    }

    const values = { count: counts.at(-1), counts: countList.format(counts.map(String)) }

    return side === 'birth' ? t('lab.sentence.birth', values) : t('lab.sentence.survive', values)
  }

  function sentence() {
    switch (settings.family) {
      case 'cells':
        return (
          <Trans
            i18nKey="lab.sentence.cells"
            values={{
              birth: countsClause('birth', settings.birth),
              survive: countsClause('survive', settings.survive),
            }}
            components={{ birth: part('birth'), survive: part('survive') }}
          />
        )
      case 'range':
        return (
          <Trans
            i18nKey="lab.sentence.range"
            values={{
              side: squareSide(settings.radius),
              birthMin: settings.birth[0],
              birthMax: settings.birth[1],
              surviveMin: settings.survive[0],
              surviveMax: settings.survive[1],
            }}
            components={{ radius: part('radius'), birth: part('birth'), survive: part('survive') }}
          />
        )
      case 'shades':
        return (
          <Trans
            i18nKey="lab.sentence.shades"
            values={{ radius: settings.radius, mu: Math.round(settings.mu * 100) }}
            components={{ radius: part('radius'), mu: part('mu') }}
          />
        )
    }
  }

  return <p className="text-foreground-muted text-sm leading-snug">{sentence()}</p>
}
