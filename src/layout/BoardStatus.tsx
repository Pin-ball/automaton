import { isEngineError } from '@src/engine/index.ts'
import { useTranslation } from 'react-i18next'

type BoardStatusProps = { error: unknown; isContextLost: boolean }

export function BoardStatus({ error, isContextLost }: BoardStatusProps) {
  const { t } = useTranslation()

  if (error) {
    return (
      <p className="text-coral absolute inset-0 grid place-items-center p-4 text-center">
        {t(isEngineError(error, 'unsupported') ? 'board.unsupported' : 'board.error')}
      </p>
    )
  }
  if (!isContextLost) return null

  return (
    <p className="text-foreground-dim absolute inset-0 grid place-items-center p-4 text-center">
      {t('board.contextLost')}
    </p>
  )
}
