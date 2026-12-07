import { cn } from '@/shared/lib/cn'

type SectionLabelProps = {
  index?: string
  children: React.ReactNode
  tone?: 'dark' | 'light' | 'accent'
  className?: string
}

/** Small editorial label: "(02) — Koleksi". */
export function SectionLabel({ index, children, tone = 'dark', className }: SectionLabelProps) {
  return (
    <p
      className={cn(
        'type-label flex items-center gap-3',
        tone === 'dark' ? 'text-muted' : tone === 'light' ? 'text-muted-light' : 'text-white/90',
        className,
      )}
    >
      {index ? <span className="tabular-nums">({index})</span> : null}
      <span aria-hidden="true" className={cn('h-px w-8', tone === 'dark' ? 'bg-line-strong' : 'bg-line-light')} />
      <span className={tone === 'dark' ? 'text-ink' : 'text-white'}>{children}</span>
    </p>
  )
}
