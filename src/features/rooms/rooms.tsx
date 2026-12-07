import Image from 'next/image'
import { projects, type Project } from '@/content/projects'
import { cn } from '@/shared/lib/cn'
import { MaskReveal, Reveal, SplitHeading } from '@/shared/motion'
import { Button, SectionLabel } from '@/shared/ui'

/** Asymmetric editorial layout per slot (not an e-commerce grid). */
const LAYOUT = [
  { frame: 'lg:col-span-7 lg:row-span-2', ratio: 'aspect-[4/5] lg:aspect-auto lg:min-h-[34rem] lg:flex-1', from: 'bottom' as const },
  { frame: 'lg:col-span-5', ratio: 'aspect-[4/3]', from: 'right' as const },
  { frame: 'lg:col-span-4 lg:col-start-9', ratio: 'aspect-[3/4]', from: 'bottom' as const },
  { frame: 'lg:col-span-8 lg:col-start-3', ratio: 'aspect-[16/9]', from: 'left' as const },
]

function RoomCard({ project, slot }: { project: Project; slot: (typeof LAYOUT)[number] }) {
  return (
    <figure className={cn('group flex flex-col', slot.frame)}>
      <MaskReveal from={slot.from} className={cn('relative rounded-[var(--radius-card)]', slot.ratio)}>
        <div data-mask-media className="absolute inset-0">
          <Image
            src={project.image}
            alt={project.alt}
            fill
            placeholder="blur"
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
          />
        </div>
      </MaskReveal>
      <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="font-display text-xl font-semibold tracking-[-0.03em]">{project.title}</span>
        <span className="text-sm text-muted">
          {project.categoryLabel} · {project.city}
        </span>
        <span className="flex w-full items-center gap-2 text-xs text-muted">
          <span aria-hidden="true" className={cn('h-2.5 w-2.5 rounded-full', project.swatchClass)} />
          {project.fabricName} · {project.roomDimension}
        </span>
      </figcaption>
    </figure>
  )
}

export function Rooms({ index }: { index?: string }) {
  const shown = projects.slice(0, LAYOUT.length)

  return (
    <section aria-labelledby="rooms-title" className="bg-ivory-soft py-16 sm:py-24 lg:py-32">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionLabel index={index}>Ruang yang dihuni</SectionLabel>
            <SplitHeading id="rooms-title" text="di rumah, bukan di katalog." className="type-display mt-6 max-w-[12ch]" />
          </div>
          <Reveal className="lg:col-span-3 lg:col-start-10">
            <p className="text-[0.9375rem] leading-relaxed text-muted">
              Apartemen 36 m² sampai loft berkelembapan tinggi: catatan akses pintu dan pilihan kain dari setiap
              pemasangan.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-x-6 gap-y-14 lg:grid-cols-12 lg:gap-y-20">
          {shown.map((project, i) => (
            <RoomCard key={project.id} project={project} slot={LAYOUT[i] ?? LAYOUT[1]!} />
          ))}
        </div>

        <Reveal className="mt-16 flex justify-center">
          <Button href="/portofolio" variant="outline" size="lg" arrow>
            Lihat semua proyek
          </Button>
        </Reveal>
      </div>
    </section>
  )
}
