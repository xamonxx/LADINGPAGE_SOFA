import type { ReactNode } from 'react'
import { SplitHeading } from '@/shared/motion'
import { SectionLabel } from './section-label'

type PageIntroProps = {
  label: string
  title: string
  description: string
  actions?: ReactNode
}

/** Editorial page opener for sub-pages: oversized lowercase title, copy offset to the right. */
export function PageIntro({ label, title, description, actions }: PageIntroProps) {
  return (
    <section aria-labelledby="page-title" className="bg-ivory pt-28 pb-12 sm:pt-36 sm:pb-16">
      <div className="shell">
        <SectionLabel>{label}</SectionLabel>
        <SplitHeading as="h1" id="page-title" text={title} className="type-display mt-6 max-w-[14ch]" start="top 95%" />
        <div className="mt-8 grid gap-6 md:grid-cols-12">
          <p className="type-lead max-w-xl text-muted md:col-span-6 md:col-start-7">{description}</p>
          {actions ? <div className="flex flex-wrap gap-3 md:col-span-6 md:col-start-7">{actions}</div> : null}
        </div>
      </div>
    </section>
  )
}
