import { PATHS } from '@src/app/paths.ts'
import { Notice } from '@src/layout/Notice.tsx'
import { buttonVariants } from '@src/ui/Button.tsx'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

export function NotFound() {
  const { t } = useTranslation()
  return (
    <Notice title={t('notFound.title')} description={t('notFound.description')}>
      <Link to={PATHS.home} className={buttonVariants()}>
        {t('notFound.home')}
      </Link>
    </Notice>
  )
}
