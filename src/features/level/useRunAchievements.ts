import { progressStore } from '@src/game/progress.ts'
import type { AchievementId } from '@src/game/worlds.ts'
import { useState } from 'react'
import { useStore } from 'zustand'

export function useRunAchievements(): readonly AchievementId[] {
  const achievements = useStore(progressStore, (state) => state.achievements)
  const [earnedBefore] = useState(achievements)

  return achievements.filter((id) => !earnedBefore.includes(id))
}
