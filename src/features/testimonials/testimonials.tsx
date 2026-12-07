import { testimonials } from '@/content/testimonials'
import { Reveal } from '@/shared/motion'
import { SectionLabel } from '@/shared/ui'

/** Renders nothing until verified testimonials exist in content/testimonials.ts. */
export function Testimonials({ index }: { index?: string }) {
  if (testimonials.length === 0) return null

  return (
    <section aria-labelledby="testimonials-title" className="bg-ivory py-16 sm:py-24 lg:py-32">
      <div className="shell">
        <SectionLabel index={index}>Kata penghuni</SectionLabel>
        <h2 id="testimonials-title" className="type-h1 mt-6">
          dari ruang tamu mereka.
        </h2>
        <Reveal stagger={0.1} className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item) => (
            <figure key={item.id} className="flex flex-col justify-between gap-10 rounded-[var(--radius-card)] bg-ivory-soft p-7">
              <blockquote className="font-display text-xl leading-snug font-medium tracking-[-0.02em]">
                “{item.quote}”
              </blockquote>
              <figcaption className="text-sm">
                <span className="font-semibold">{item.name}</span>
                <span className="block text-muted">{item.context}</span>
              </figcaption>
            </figure>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
