import { creatureBehaviorText } from '@src/features/lab/creature/creatureBehaviorText.ts'
import type { LibraryCardState } from '@src/features/lab/library/LibraryCard.tsx'
import { LibraryCard } from '@src/features/lab/library/LibraryCard.tsx'
import type { LabCreature } from '@src/game/labCreatures.ts'
import { useTranslation } from 'react-i18next'

type CreatureCardProps = LibraryCardState & {
  creature: LabCreature
  picture: ImageData | undefined
  isCurrent: boolean
}

export function CreatureCard({ creature, picture, isCurrent, ...card }: CreatureCardProps) {
  const { t } = useTranslation()

  return (
    <LibraryCard
      name={t(`lab.creatures.${creature.id}`)}
      origin={creature.origin}
      picture={picture}
      pictureClassName="object-contain p-[14%]"
      isCurrent={isCurrent}
      {...card}
    >
      <small className="text-foreground-dim font-mono text-base leading-none">
        {creatureBehaviorText(t, creature.behavior)}
      </small>
    </LibraryCard>
  )
}
