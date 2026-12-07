'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import type { AnatomyLayer } from '@/content/anatomy'
import craftPhoto from '@/content/assets/craft/sofa-anatomy.jpg'
import { track } from '@/shared/lib/analytics'
import { cn } from '@/shared/lib/cn'
import { gsap, motionQuery, useGSAP } from '@/shared/motion'

export function AnatomyExplorer({ layers }: { layers: readonly AnatomyLayer[] }) {
  const [activeId, setActiveId] = useState<AnatomyLayer['id']>(layers[0]?.id ?? 'frame')
  const active = layers.find((layer) => layer.id === activeId) ?? layers[0]
  const panel = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(motionQuery.ok, () => {
        gsap.fromTo('[data-detail]', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05 })
      })
      return () => mm.revert()
    },
    { scope: panel, dependencies: [activeId], revertOnUpdate: true },
  )

  function select(id: AnatomyLayer['id']) {
    setActiveId(id)
    track('hotspot_open', { hotspot: id })
  }

  if (!active) return null

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="relative lg:col-span-7">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] bg-ivory-deep sm:aspect-[16/10]">
          <Image
            src={craftPhoto}
            alt="Sofa SOVA Series 01 dengan titik penanda empat lapisan konstruksi"
            fill
            placeholder="blur"
            sizes="(max-width: 1024px) 100vw, 58vw"
            className={cn(
              'object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)]',
            )}
            style={{ transformOrigin: `${active.xPercent}% ${active.yPercent}%`, transform: 'scale(1.18)' }}
          />
          {layers.map((layer, index) => {
            const isActive = layer.id === activeId
            return (
              <button
                key={layer.id}
                type="button"
                aria-pressed={isActive}
                aria-label={`${layer.layerName}: ${layer.title}`}
                onClick={() => select(layer.id)}
                className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer p-2"
                style={{ left: `${layer.xPercent}%`, top: `${layer.yPercent}%` }}
              >
                <span
                  className={cn(
                    'relative flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-[transform,background-color,color] duration-300',
                    isActive ? 'scale-110 bg-terracotta text-white' : 'bg-white text-ink group-hover:scale-110',
                  )}
                >
                  {index + 1}
                  {isActive ? <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-terracotta/40" /> : null}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="lg:col-span-5">
        <ol className="border-t border-line">
          {layers.map((layer) => {
            const isActive = layer.id === activeId
            return (
              <li key={layer.id} className="border-b border-line">
                <button
                  type="button"
                  aria-expanded={isActive}
                  onClick={() => select(layer.id)}
                  className="flex w-full cursor-pointer flex-wrap items-baseline gap-x-3 gap-y-1 py-4 text-left sm:flex-nowrap sm:gap-4"
                >
                  <span className="w-auto shrink-0 text-xs text-muted sm:w-16">{layer.number}</span>
                  <span className={cn('flex-1 font-display text-xl font-semibold tracking-[-0.03em]', !isActive && 'text-muted')}>
                    {layer.layerName}
                  </span>
                  <span className="text-sm tabular-nums">{layer.metric}</span>
                </button>
                {isActive ? (
                  <div ref={panel} className="pb-6 pl-0 sm:pl-20">
                    <p data-detail className="font-semibold">
                      {layer.title}
                    </p>
                    <p data-detail className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
                      {layer.summary}
                    </p>
                    <p data-detail className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
                      {layer.detail}
                    </p>
                    <p data-detail className="mt-3 text-sm text-terracotta">
                      {layer.sourceNote}
                    </p>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ol>
        <p className="mt-4 text-xs text-muted">
          Klaim garansi dan angka material menunggu dokumen resmi dari pemasok sebelum dinyatakan terverifikasi.
        </p>
      </div>
    </div>
  )
}
