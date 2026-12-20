import { Notice } from '@src/layout/Notice.tsx'
import { Button } from '@src/ui/Button.tsx'
import { Panel } from '@src/ui/Panel.tsx'
import { useTranslation } from 'react-i18next'
import { isRouteErrorResponse, useRouteError } from 'react-router'

function describe(error: unknown): string {
  if (isRouteErrorResponse(error)) return `${error.status} ${error.statusText}`
  if (error instanceof Error) return `${error.name}: ${error.message}`
  return String(error)
}

export function RouteError() {
  const { t } = useTranslation()
  const error = useRouteError()

  return (
    <Notice title={t('routeError.title')} description={t('routeError.description')}>
      <Panel
        variant="inset"
        className="text-foreground-dim w-full overflow-x-auto px-3.5 py-3 text-left font-mono text-lg"
      >
        {describe(error)}
      </Panel>
      <Button onClick={() => window.location.reload()}>{t('routeError.reload')}</Button>
    </Notice>
  )
}
