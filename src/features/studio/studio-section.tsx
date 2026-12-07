import { SectionLabel } from '@/shared/ui'
import { Studio } from './studio.client'

type StudioSectionProps = {
  index?: string
  /** Hide the section heading when the page intro already introduces the studio. */
  showHeading?: boolean
}

export function StudioSection({ index, showHeading = true }: StudioSectionProps) {
  return (
    <section id="studio" aria-labelledby={showHeading ? 'studio-title' : undefined} aria-label={showHeading ? undefined : 'Studio 3D'} className="bg-ivory pb-24 sm:pb-32">
      <div className="shell">
        {showHeading ? (
          <>
            <SectionLabel index={index}>Studio 3D</SectionLabel>
            <h2 id="studio-title" className="type-h2 mt-5 mb-10 max-w-[18ch]">
              putar, pilih kain, ukur ruang.
            </h2>
          </>
        ) : null}
        <Studio />
      </div>
    </section>
  )
}
