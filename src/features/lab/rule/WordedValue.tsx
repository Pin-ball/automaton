import { useTooltip } from '@src/ui/Tooltip.tsx'

type WordedValueProps = { word: string; exactValue: string }

export function WordedValue({ word, exactValue }: WordedValueProps) {
  const { onPointerEnter, onPointerLeave } = useTooltip({ label: exactValue })

  return (
    <span onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave}>
      {word}
    </span>
  )
}
