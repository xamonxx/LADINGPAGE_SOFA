'use client'

import Image from 'next/image'
import { useState } from 'react'
import { projectCategories, projects, type ProjectCategoryId } from '@/content/projects'
import { cn } from '@/shared/lib/cn'
import { Reveal } from '@/shared/motion'
import { Button, Dialog } from '@/shared/ui'

type Filter = ProjectCategoryId | 'semua'

export function PortfolioGrid() {
  const [filter, setFilter] = useState<Filter>('semua')
  const [openId, setOpenId] = useState<string | null>(null)
  const shown = filter === 'semua' ? projects : projects.filter((project) => project.category === filter)
  const open = projects.find((project) => project.id === openId) ?? null

  return (
    <>
      <div role="group" aria-label="Filter tipe hunian" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-7 sm:px-7 md:mx-0 md:px-0">
        {projectCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={filter === category.id}
            onClick={() => setFilter(category.id)}
            className={cn(
              'min-h-11 shrink-0 cursor-pointer rounded-full border px-5 text-sm transition-colors',
              filter === category.id ? 'border-ink bg-ink text-white' : 'border-line-strong hover:border-ink',
            )}
          >
            {category.label}
          </button>
        ))}
      </div>

      <Reveal key={filter} stagger={0.08} className="mt-10 grid gap-x-6 gap-y-14 md:grid-cols-2">
        {shown.map((project, i) => (
          <article key={project.id} className={cn('group', i % 2 === 1 && 'md:mt-24')}>
            <button
              type="button"
              onClick={() => setOpenId(project.id)}
              className="block w-full cursor-pointer text-left"
              aria-label={`Buka detail proyek ${project.title}`}
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)]">
                <Image
                  src={project.image}
                  alt={project.alt}
                  fill
                  placeholder="blur"
                  sizes="(max-width: 768px) 100vw, 46vw"
                  className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                />
                <span className="absolute top-4 left-4 rounded-full bg-ivory-soft/90 px-3 py-1 text-xs tabular-nums backdrop-blur">
                  {project.code}
                </span>
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl font-semibold tracking-[-0.03em]">{project.title}</h3>
                <span className="text-sm text-muted">{project.city}</span>
              </div>
              <p className="mt-2 max-w-md text-[0.9375rem] leading-relaxed text-muted">{project.summary}</p>
            </button>
          </article>
        ))}
      </Reveal>

      <Dialog
        open={open !== null}
        onOpenChange={(next) => !next && setOpenId(null)}
        title={open?.title ?? ''}
        description={open ? `${open.categoryLabel} · ${open.city} · ${open.year}` : undefined}
        className="max-w-2xl"
      >
        {open ? (
          <div className="space-y-6">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-card)]">
              <Image src={open.image} alt={open.alt} fill sizes="640px" className="object-cover" />
            </div>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">Model</dt>
                <dd className="mt-1 font-medium">{open.sofaModel}</dd>
              </div>
              <div>
                <dt className="text-muted">Kain</dt>
                <dd className="mt-1 flex items-center gap-2 font-medium">
                  <span aria-hidden="true" className={cn('h-3 w-3 rounded-full', open.swatchClass)} />
                  {open.fabricName} ({open.fabricCode})
                </dd>
              </div>
              <div>
                <dt className="text-muted">Ruang</dt>
                <dd className="mt-1 font-medium">{open.roomDimension}</dd>
              </div>
              <div>
                <dt className="text-muted">Akses masuk</dt>
                <dd className="mt-1 font-medium">{open.doorwayNote}</dd>
              </div>
            </dl>
            <div className="space-y-3 text-[0.9375rem] leading-relaxed">
              <p>
                <span className="font-semibold">Tantangan ruang. </span>
                <span className="text-muted">{open.spatialChallenge}</span>
              </p>
              <p>
                <span className="font-semibold">Hasil material. </span>
                <span className="text-muted">{open.materialOutcome}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href="/kain-dimensi" arrow>
                Coba di studio 3D
              </Button>
              <Button href="/konsultasi" variant="outline">
                Konsultasi gratis
              </Button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </>
  )
}
