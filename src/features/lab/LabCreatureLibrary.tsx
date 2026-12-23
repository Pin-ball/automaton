import type { Rule } from '@src/engine/index.ts'
import { regionPicture } from '@src/engine/index.ts'
import { CreatureCard } from '@src/features/lab/creature/CreatureCard.tsx'
import { LabLibrary } from '@src/features/lab/library/LabLibrary.tsx'
import type { LabCreature, LabCreatureId } from '@src/game/labCreatures.ts'
import {
  CREATURE_CATEGORIES,
  creatureCategory,
  creatureCells,
  creaturesOf,
} from '@src/game/labCreatures.ts'
import type { LabLock } from '@src/game/labLocks.ts'
import { labLock } from '@src/game/labLocks.ts'
import type { LabRule } from '@src/game/labRules.ts'
import type { ProgressData } from '@src/game/progress.ts'
import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import { useTranslation } from 'react-i18next'

type LabCreatureLibraryProps = {
  labRule: LabRule
  rule: Rule
  creatureId: LabCreatureId | null
  progress: ProgressData
  isExpanded: boolean
  onExpandToggle: () => void
  onClose: () => void
  onCreatureChoose: (creature: LabCreature) => void
  onLockedCreatureChoose: (creature: LabCreature, lock: LabLock) => void
}

const CREATURE_CARD_COLUMNS = {
  panel: 'grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))]',
  expanded: 'grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))]',
}

export function LabCreatureLibrary({
  labRule,
  rule,
  creatureId,
  progress,
  isExpanded,
  onExpandToggle,
  onClose,
  onCreatureChoose,
  onLockedCreatureChoose,
}: LabCreatureLibraryProps) {
  const { t } = useTranslation()
  const { palette } = useRuntime()
  const creatures = creaturesOf(labRule.id)
  const sections = CREATURE_CATEGORIES.map((category) => ({
    id: category,
    title: t(`lab.categories.${category}`),
    items: creatures.filter((creature) => creatureCategory(creature) === category),
  })).filter(({ items }) => items.length > 0)

  return (
    <LabLibrary
      title={t('lab.bestiary.title', { rule: t(`lab.rules.${labRule.id}`) })}
      searchLabel={t('lab.bestiary.search')}
      filtersTitle={t('lab.bestiary.categories')}
      emptyText={t('lab.bestiary.none')}
      sections={sections}
      progress={progress}
      cardColumns={CREATURE_CARD_COLUMNS}
      isExpanded={isExpanded}
      itemName={({ id }) => t(`lab.creatures.${id}`)}
      itemLock={(creature) => labLock(creature, progress)}
      renderCard={(creature, card) => (
        <CreatureCard
          creature={creature}
          picture={
            palette ? regionPicture(creatureCells(creature, rule), rule, palette) : undefined
          }
          isCurrent={creature.id === creatureId}
          {...card}
        />
      )}
      onExpandToggle={onExpandToggle}
      onClose={onClose}
      onItemChoose={onCreatureChoose}
      onLockedItemChoose={onLockedCreatureChoose}
    />
  )
}
