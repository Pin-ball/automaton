import type { ModifierKeys } from '@src/ui/keyboard.ts'

export type LabAction = (typeof LAB_SHORTCUTS)[number]['action']

type ShortcutEvent = Pick<KeyboardEvent, 'key'> & ModifierKeys

export const LAB_SHORTCUTS = [
  { action: 'toggle', key: ' ' },
  { action: 'step', key: 'ArrowRight' },
  { action: 'brush', key: 'b' },
  { action: 'eraser', key: 'e' },
  { action: 'stamp', key: 'p' },
  { action: 'rotate', key: 'r' },
  { action: 'smaller', key: '[' },
  { action: 'larger', key: ']' },
  { action: 'trails', key: 't' },
  { action: 'hideUi', key: '\\' },
  { action: 'menu', key: 'Escape' },
  { action: 'shortcuts', key: '?' },
] as const

function isTypedSymbol(key: string): boolean {
  return key.length === 1 && !/[\p{L}\p{N} ]/u.test(key)
}

export function shortcutKey(action: LabAction): string {
  return LAB_SHORTCUTS.find((shortcut) => shortcut.action === action)?.key ?? ''
}

export function labActionFor(event: ShortcutEvent): LabAction | null {
  if (event.metaKey || (event.ctrlKey && !event.altKey)) return null

  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  if (!isTypedSymbol(key) && (event.altKey || event.ctrlKey)) return null

  return LAB_SHORTCUTS.find((shortcut) => shortcut.key === key)?.action ?? null
}
