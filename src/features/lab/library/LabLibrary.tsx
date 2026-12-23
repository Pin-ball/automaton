import type { LibraryCardState } from '@src/features/lab/library/LibraryCard.tsx'
import { matchesQuery } from '@src/features/lab/library/matchesQuery.ts'
import { useShortcutLabel } from '@src/features/lab/useShortcutLabel.ts'
import type { LabLock } from '@src/game/labLocks.ts'
import { worldsProgress } from '@src/game/labLocks.ts'
import type { ProgressData } from '@src/game/progress.ts'
import { cn } from '@src/ui/cn.ts'
import { IconButton } from '@src/ui/IconButton.tsx'
import { PanelTitle } from '@src/ui/Panel.tsx'
import type { ReactNode } from 'react'
import { Fragment, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

type LibrarySection<Item> = { id: string; title: string; items: readonly Item[] }

type LibraryItem = { id: string }

type LabLibraryProps<Item extends LibraryItem> = {
  title: string
  searchLabel: string
  filtersTitle: string
  emptyText: string
  sections: readonly LibrarySection<Item>[]
  progress: ProgressData
  cardColumns: { panel: string; expanded: string }
  isExpanded: boolean
  itemName: (item: Item) => string
  itemLock: (item: Item) => LabLock | null
  renderCard: (item: Item, card: LibraryCardState) => ReactNode
  onExpandToggle: () => void
  onClose: () => void
  onItemChoose: (item: Item) => void
  onLockedItemChoose: (item: Item, lock: LabLock) => void
}

const ALL_SECTIONS = 'all'

export function LabLibrary<Item extends LibraryItem>({
  title,
  searchLabel,
  filtersTitle,
  emptyText,
  sections,
  progress,
  cardColumns,
  isExpanded,
  itemName,
  itemLock,
  renderCard,
  onExpandToggle,
  onClose,
  onItemChoose,
  onLockedItemChoose,
}: LabLibraryProps<Item>) {
  const { t } = useTranslation()
  const shortcutLabel = useShortcutLabel()
  const searchRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState(ALL_SECTIONS)
  const [nudgedId, setNudgedId] = useState<string | null>(null)
  const allItems = sections.flatMap(({ items }) => items)
  const activeFilter = sections.some(({ id }) => id === filter) ? filter : ALL_SECTIONS
  const filters = [{ id: ALL_SECTIONS, title: t('lab.library.all'), items: allItems }, ...sections]
  const shownSections = sections
    .filter(({ id }) => activeFilter === ALL_SECTIONS || id === activeFilter)
    .map((section) => ({
      ...section,
      shown: section.items.filter((item) => matchesQuery(itemName(item), query)),
    }))
    .filter(({ shown }) => shown.length > 0)

  useEffect(() => {
    if (isExpanded) searchRef.current?.focus()
  }, [isExpanded])

  function choose(item: Item) {
    const lock = itemLock(item)
    if (lock === null) {
      onItemChoose(item)
      return
    }

    setNudgedId(item.id)
    onLockedItemChoose(item, lock)
  }

  function emptyMessage(): string {
    return allItems.length === 0 ? emptyText : t('lab.library.empty')
  }

  const filterButtons = filters.map((section) => {
    const isSelected = section.id === activeFilter

    return (
      <button
        key={section.id}
        type="button"
        aria-pressed={isSelected}
        className={cn(
          'pixel-corners-sm shrink-0 cursor-pointer text-left text-sm whitespace-nowrap inset-ring-2',
          isExpanded ? 'px-2.5 pt-1.5 pb-2' : 'px-1.5 pt-0.75 pb-1.25',
          isSelected
            ? 'bg-yellow text-yellow-foreground inset-ring-yellow-shade'
            : 'bg-panel-inset text-foreground-muted hover:text-foreground inset-ring-border',
        )}
        onClick={() => setFilter(section.id)}
      >
        {section.title}
      </button>
    )
  })

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 pt-2.5 pr-2.5 pb-2 pl-4">
        <h2 className="min-w-0 flex-1 truncate text-base font-bold">{title}</h2>
        <IconButton
          icon={isExpanded ? 'collapse' : 'expand'}
          variant="ghost"
          tooltip={{ label: t(isExpanded ? 'lab.library.collapse' : 'lab.library.expand') }}
          onClick={onExpandToggle}
        />
        <IconButton
          icon="close"
          variant="ghost"
          tooltip={{ label: t('lab.library.close'), shortcut: shortcutLabel('menu') }}
          onClick={onClose}
        />
      </div>
      <div className="flex flex-col gap-2 px-4 pb-2.5">
        <input
          ref={searchRef}
          type="search"
          value={query}
          placeholder={searchLabel}
          aria-label={searchLabel}
          className="pixel-corners-sm bg-panel-inset inset-ring-control placeholder:text-foreground-dim focus-visible:inset-ring-yellow h-9 w-full px-2.5 font-mono text-lg inset-ring-2 focus-visible:outline-none"
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
        {!isExpanded && sections.length > 1 && (
          <div className="flex [scrollbar-width:none] gap-0.75 overflow-x-auto">
            {filterButtons}
          </div>
        )}
      </div>
      <div className="flex min-h-0 flex-1">
        {isExpanded && (
          <nav className="flex w-60 shrink-0 flex-col gap-1 overflow-y-auto pr-2 pb-4 pl-4">
            <PanelTitle className="mx-2.5 my-1">{filtersTitle}</PanelTitle>
            {filterButtons}
          </nav>
        )}
        <div className="min-w-0 flex-1 [scrollbar-width:thin] [scrollbar-color:var(--color-border)_transparent] overflow-y-auto px-4 pb-4">
          {shownSections.length === 0 ? (
            <p className="text-foreground-dim py-6 text-center text-sm">{emptyMessage()}</p>
          ) : (
            shownSections.map((section) => (
              <section key={section.id} className="mb-4 flex flex-col gap-2">
                <PanelTitle>{section.title}</PanelTitle>
                <div
                  className={cn(
                    'grid gap-2',
                    isExpanded ? cardColumns.expanded : cardColumns.panel,
                  )}
                >
                  {section.shown.map((item) => {
                    const lock = itemLock(item)

                    return (
                      <Fragment key={item.id}>
                        {renderCard(item, {
                          lock,
                          worldsProgress:
                            lock?.kind === 'world' ? worldsProgress(lock.worldId, progress) : null,
                          isNudged: item.id === nudgedId,
                          onChoose: () => choose(item),
                          onNudgeEnd: () => setNudgedId(null),
                        })}
                      </Fragment>
                    )
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
