import { regionPicture } from '@src/engine/index.ts'
import type { LabRuleId } from '@src/game/labRules.ts'
import { LAB_RULES } from '@src/game/labRules.ts'
import { previewSetup } from '@src/game/labSetup.ts'
import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import { useReadyRuntime } from '@src/runtime/react/useReadyRuntime.ts'
import { isWorldGone } from '@src/runtime/reportUnlessWorldGone.ts'
import { useEffect, useState } from 'react'

export type RulePreviews = ReadonlyMap<LabRuleId, ImageData>

const PREVIEW_PAUSE_MS = 40

export function useRulePreviews(firstId: LabRuleId): RulePreviews {
  const readyRuntime = useReadyRuntime()
  const { palette, isContextLost } = useRuntime()
  const [previews, setPreviews] = useState<RulePreviews>(new Map())
  const [failedIds, setFailedIds] = useState<ReadonlySet<LabRuleId>>(new Set())
  const missing = LAB_RULES.filter(({ id }) => !previews.has(id) && !failedIds.has(id))
  const next = missing.find(({ id }) => id === firstId) ?? missing[0]

  useEffect(() => {
    if (!readyRuntime || !palette || isContextLost || !next) return

    const { id, rule } = next
    const timeout = window.setTimeout(() => {
      readyRuntime.previewRegion({ ...previewSetup(rule), rule }).then(
        (region) => {
          const picture = regionPicture(region, rule, palette)
          setPreviews((known) => new Map(known).set(id, picture))
        },
        (error: unknown) => {
          if (isWorldGone(error)) return

          reportError(error)
          setFailedIds((failed) => new Set(failed).add(id))
        },
      )
    }, PREVIEW_PAUSE_MS)

    return () => window.clearTimeout(timeout)
  }, [readyRuntime, palette, isContextLost, next])

  return previews
}
