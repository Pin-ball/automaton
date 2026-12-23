import { labActionFor } from '@src/features/lab/labShortcuts.ts'
import { describe, expect, it } from 'vitest'

const PLAIN = { altKey: false, ctrlKey: false, metaKey: false }

describe('lab shortcuts', () => {
  it('reads letters in either case and ignores them under a command modifier', () => {
    expect(labActionFor({ ...PLAIN, key: 'B' })).toBe('brush')
    expect(labActionFor({ ...PLAIN, key: 'e', ctrlKey: true })).toBeNull()
    expect(labActionFor({ ...PLAIN, key: 't', metaKey: true })).toBeNull()
  })

  it('accepts symbols typed with AltGr or Option, as on French keyboards', () => {
    expect(labActionFor({ ...PLAIN, key: '[', ctrlKey: true, altKey: true })).toBe('smaller')
    expect(labActionFor({ ...PLAIN, key: '\\', altKey: true })).toBe('hideUi')
    expect(labActionFor({ ...PLAIN, key: '?' })).toBe('shortcuts')
  })
})
