import { LabLibrary } from '@src/features/lab/library/LabLibrary.tsx'
import { RuleCard } from '@src/features/lab/rule/RuleCard.tsx'
import type { RulePreviews } from '@src/features/lab/rule/useRulePreviews.ts'
import type { LabLock } from '@src/game/labLocks.ts'
import { labLock } from '@src/game/labLocks.ts'
import type { LabRule } from '@src/game/labRules.ts'
import { LAB_RULES } from '@src/game/labRules.ts'
import type { ProgressData } from '@src/game/progress.ts'
import { RULE_FAMILIES, ruleFamily } from '@src/game/ruleSettings.ts'
import { useTranslation } from 'react-i18next'

type LabRuleLibraryProps = {
  current: LabRule
  previews: RulePreviews
  progress: ProgressData
  isExpanded: boolean
  onExpandToggle: () => void
  onClose: () => void
  onRuleChoose: (labRule: LabRule) => void
  onLockedRuleChoose: (labRule: LabRule, lock: LabLock) => void
}

const RULE_CARD_COLUMNS = {
  panel: 'grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]',
  expanded: 'grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))]',
}

export function LabRuleLibrary({
  current,
  previews,
  progress,
  isExpanded,
  onExpandToggle,
  onClose,
  onRuleChoose,
  onLockedRuleChoose,
}: LabRuleLibraryProps) {
  const { t } = useTranslation()
  const sections = RULE_FAMILIES.map((family) => ({
    id: family,
    title: t(`lab.families.${family}`),
    items: LAB_RULES.filter(({ rule }) => ruleFamily(rule) === family),
  }))

  return (
    <LabLibrary
      title={t('lab.library.title')}
      searchLabel={t('lab.library.search')}
      filtersTitle={t('lab.library.families')}
      emptyText={t('lab.library.empty')}
      sections={sections}
      progress={progress}
      cardColumns={RULE_CARD_COLUMNS}
      isExpanded={isExpanded}
      itemName={({ id }) => t(`lab.rules.${id}`)}
      itemLock={(labRule) => labLock(labRule, progress)}
      renderCard={(labRule, card) => (
        <RuleCard
          labRule={labRule}
          picture={previews.get(labRule.id)}
          isCurrent={labRule === current}
          {...card}
        />
      )}
      onExpandToggle={onExpandToggle}
      onClose={onClose}
      onItemChoose={onRuleChoose}
      onLockedItemChoose={onLockedRuleChoose}
    />
  )
}
