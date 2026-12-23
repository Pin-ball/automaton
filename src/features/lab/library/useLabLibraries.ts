import { useLayoutEffect, useRef, useState } from 'react'

export type LibraryKind = 'rules' | 'creatures'

export function useLabLibraries(isUiHidden: boolean) {
  const openerRef = useRef<HTMLElement | null>(null)
  const [openKind, setOpenKind] = useState<LibraryKind | null>(null)
  const [isExpandedChosen, setIsExpandedChosen] = useState(false)
  const shownKind = isUiHidden ? null : openKind
  const isExpanded = shownKind !== null && isExpandedChosen

  useLayoutEffect(() => {
    if (shownKind) return

    openerRef.current?.focus()
    openerRef.current = null
  }, [shownKind])

  function open(kind: LibraryKind) {
    if (openKind === null && document.activeElement instanceof HTMLElement) {
      openerRef.current = document.activeElement
    }

    setOpenKind(kind)
  }

  function close() {
    setOpenKind(null)
  }

  return {
    shownKind,
    isExpanded,
    open,
    close,
    toggle(kind: LibraryKind) {
      if (openKind === kind) close()
      else open(kind)
    },
    closeIfExpanded() {
      if (isExpanded) close()
    },
    toggleExpanded() {
      if (shownKind) setIsExpandedChosen(!isExpandedChosen)
    },
  }
}
