import { SHADES_LIMITS } from '@src/game/ruleSettings.ts'
import type { TFunction } from 'i18next'

type WordedSetting = keyof typeof SETTING_WORDS

type SettingWord<TSetting extends WordedSetting> = (typeof SETTING_WORDS)[TSetting][number][1]

const SETTING_WORDS = {
  sigma: [
    [0.012, 'veryNarrow'],
    [0.02, 'narrow'],
    [0.032, 'medium'],
    [0.045, 'wide'],
    [Number.POSITIVE_INFINITY, 'veryWide'],
  ],
  dt: [
    [0.06, 'verySlow'],
    [0.12, 'slow'],
    [0.22, 'normal'],
    [0.35, 'quick'],
    [Number.POSITIVE_INFINITY, 'veryQuick'],
  ],
} as const

export function settingWord<TSetting extends WordedSetting>(
  setting: TSetting,
  value: number,
): SettingWord<TSetting> {
  const words: readonly (readonly [number, SettingWord<TSetting>])[] = SETTING_WORDS[setting]
  const [[, narrowest]] = SETTING_WORDS[setting]

  return words.find(([limit]) => value < limit)?.[1] ?? narrowest
}

export function statesText(t: TFunction, states: number): string {
  return states >= SHADES_LIMITS.states.max
    ? t('lab.editor.continuous')
    : t('lab.editor.levels', { count: states })
}
