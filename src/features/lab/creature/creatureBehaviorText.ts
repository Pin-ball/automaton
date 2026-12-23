import type { CreatureBehavior } from '@src/game/labCreatures.ts'
import type { TFunction } from 'i18next'

export function creatureBehaviorText(t: TFunction, behavior: CreatureBehavior): string {
  switch (behavior.kind) {
    case 'still':
      return t('lab.behaviors.still')
    case 'cycle':
      return t('lab.behaviors.cycle', { count: behavior.period })
    case 'travel':
      return behavior.dx !== 0 && behavior.dy !== 0
        ? t('lab.behaviors.travelDiagonal')
        : t('lab.behaviors.travelStraight')
    case 'glide':
      return t('lab.behaviors.glide')
    case 'gun':
      return t('lab.behaviors.gun', { count: behavior.period })
    case 'lives':
      return t('lab.behaviors.lives', { count: behavior.generations })
    case 'dies':
      return t('lab.behaviors.dies', { count: behavior.generations })
    case 'grows':
      return t('lab.behaviors.grows')
  }
}
