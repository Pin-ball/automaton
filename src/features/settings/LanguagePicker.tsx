import { localeNames, locales } from '@src/i18n/locales.ts'
import { ChoiceGrid } from '@src/ui/ChoiceGrid.tsx'
import { useTranslation } from 'react-i18next'

export function LanguagePicker() {
  const { t, i18n } = useTranslation()

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-foreground-muted mb-2 text-sm">{t('menu.language')}</legend>
      <ChoiceGrid
        columns={2}
        selected={i18n.resolvedLanguage ?? ''}
        choices={locales.map((locale) => ({
          value: locale,
          label: localeNames[locale],
          content: (
            <span lang={locale} className="text-sm font-semibold">
              {localeNames[locale]}
            </span>
          ),
        }))}
        onChoose={(locale) => void i18n.changeLanguage(locale)}
      />
    </fieldset>
  )
}
