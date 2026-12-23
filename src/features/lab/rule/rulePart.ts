export type RulePart = 'birth' | 'survive' | 'radius' | 'mu'

export type PartLighting = (part: RulePart | null) => void

export function partLightProps(part: RulePart, onPartLit: PartLighting) {
  return {
    onPointerEnter: () => onPartLit(part),
    onPointerLeave: () => onPartLit(null),
    onFocus: () => onPartLit(part),
    onBlur: () => onPartLit(null),
  }
}
