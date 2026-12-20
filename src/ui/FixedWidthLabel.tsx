import { cn } from '@src/ui/cn.ts'

type FixedWidthLabelProps = { labels: readonly string[]; label: string }

export function FixedWidthLabel({ labels, label }: FixedWidthLabelProps) {
  return (
    <span className="grid justify-items-center">
      {labels.map((candidate) => (
        <span key={candidate} className={cn('[grid-area:1/1]', candidate !== label && 'invisible')}>
          {candidate}
        </span>
      ))}
    </span>
  )
}
