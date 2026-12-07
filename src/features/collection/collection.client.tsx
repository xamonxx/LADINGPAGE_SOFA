'use client'

import Image from 'next/image'
import { useRef } from 'react'
import {
  DEFAULT_FABRIC,
  DEFAULT_SIZE,
  FABRIC_PARAM,
  fabrics,
  formatIdr,
  getFabric,
  isFabricId,
  priceFor,
  productLine,
  sofaSizes,
  type FabricId,
} from '@/content/catalog'
import { track } from '@/shared/lib/analytics'
import { cn } from '@/shared/lib/cn'
import { useSelection } from '@/shared/lib/selection-store'
import { gsap, motionQuery, Reveal, SplitHeading, useGSAP } from '@/shared/motion'
import { Button, SectionLabel } from '@/shared/ui'

export function Collection({ index }: { index?: string }) {
  const [fabricId, setFabricId] = useSelection<FabricId>(FABRIC_PARAM, DEFAULT_FABRIC, isFabricId)
  const active = getFabric(fabricId)
  const stage = useRef<HTMLDivElement>(null)
  const lowest = Math.min(...sofaSizes.map((size) => priceFor(active.id, size.id)))

  // Crossfade + slight lift whenever the active product changes.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(motionQuery.ok, () => {
        gsap.fromTo('[data-swap]', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.05, ease: 'expo.out' })
        gsap.fromTo('[data-swap-image]', { autoAlpha: 0, scale: 0.94, xPercent: -3 }, { autoAlpha: 1, scale: 1, xPercent: 0, duration: 1.2, ease: 'expo.out' })
      })
      return () => mm.revert()
    },
    { scope: stage, dependencies: [fabricId], revertOnUpdate: true },
  )

  function select(id: FabricId) {
    if (id === fabricId) return
    setFabricId(id)
    track('fabric_change', { fabricId: id, origin: 'collection' })
  }

  return (
    <section id="koleksi" aria-labelledby="collection-title" data-header-tone="dark" className="scroll-mt-20 bg-ink py-16 text-white sm:py-24 lg:py-32">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel index={index} tone="light">
              Koleksi baru
            </SectionLabel>
            <SplitHeading id="collection-title" text="satu bentuk, lima karakter." className="type-display mt-6 max-w-[12ch]" />
          </div>
          <Reveal className="lg:col-span-4 lg:col-start-9">
            <p className="type-lead text-white/70">
              {productLine.fullName} memakai rangka, busa, dan siluet yang sama. Yang berubah adalah kain: lima tenun
              water-repellent, masing-masing dengan karakter ruangnya sendiri.
            </p>
          </Reveal>
        </div>

        <div ref={stage} className="mt-10 grid gap-6 lg:mt-16 lg:grid-cols-12 lg:items-start lg:gap-x-12 lg:gap-y-8">
          {/* Slot 1: Featured product image */}
          <div className="order-1 min-w-0 lg:col-span-8 lg:col-start-1 lg:row-start-1">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] bg-ink-2 sm:aspect-[16/10]">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_62%,rgb(255_255_255/0.09),transparent_70%)]"
              />
              <span data-swap className="absolute top-5 left-6 text-xs text-white/50 tabular-nums">
                {active.code}
              </span>
              <div data-swap-image className="absolute inset-[6%_4%_10%]">
                <Image
                  key={active.id}
                  src={active.cutoutSrc}
                  alt={active.alt}
                  fill
                  sizes="(max-width: 1024px) 92vw, 60vw"
                  className="object-contain drop-shadow-[0_40px_40px_rgb(0_0_0/0.45)]"
                />
              </div>
            </div>
          </div>

          {/* Slot 2: Fabric picker — right below image on mobile, right column on lg+ */}
          <div className="order-2 min-w-0 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1">
            <p className="type-label mb-3 text-white/50 lg:mb-4" id="collection-picker-label">
              Pilih kain · {fabrics.length} warna
            </p>
            <div
              role="group"
              aria-labelledby="collection-picker-label"
              className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:flex lg:flex-col lg:gap-3"
            >
              {fabrics.map((item, i) => {
                const isActive = item.id === active.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => select(item.id)}
                    className={cn(
                      'group relative flex min-h-14 cursor-pointer items-center gap-3 overflow-hidden rounded-[var(--radius-card)] border px-3.5 py-2.5 text-left transition-[background-color,border-color] duration-500 lg:w-full lg:gap-4 lg:p-3',
                      i === fabrics.length - 1 && 'col-span-2 sm:col-span-1',
                      isActive ? 'border-white/40 bg-white/[0.08]' : 'border-line-light hover:border-white/30 hover:bg-white/[0.04]',
                    )}
                  >
                    <span className="hidden lg:relative lg:block lg:h-16 lg:w-24 lg:shrink-0 lg:overflow-hidden lg:rounded-xl lg:bg-ink-3">
                      <Image src={item.cutoutSrc} alt="" fill sizes="96px" className="object-contain p-1" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="hidden text-xs text-white/65 tabular-nums lg:block">0{i + 1}</span>
                      <span className="block font-display text-[0.9375rem] leading-tight font-semibold tracking-[-0.02em] lg:truncate lg:text-lg lg:tracking-[-0.03em]">
                        {item.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[0.6875rem] text-white/55 lg:mt-0 lg:text-xs">{item.tone}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'order-first h-5 w-5 shrink-0 rounded-full ring-2 ring-white/25 transition-transform lg:order-last lg:h-3 lg:w-3 lg:ring-white/20',
                        item.swatchClass,
                        isActive && 'scale-115 ring-white/70 lg:scale-150 lg:ring-white/20',
                      )}
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute inset-y-3 left-0 hidden w-0.5 rounded-full bg-terracotta-soft transition-transform duration-500 lg:block',
                        isActive ? 'scale-y-100' : 'scale-y-0',
                      )}
                    />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Slot 3: Active fabric details + Price/CTA */}
          <div className="order-3 min-w-0 lg:col-span-8 lg:col-start-1 lg:row-start-2" aria-live="polite">
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p data-swap className="type-label text-white/50">
                  {active.tone}
                </p>
                <h3 data-swap className="type-h2 mt-2">
                  {active.name.toLowerCase()}
                </h3>
                <p data-swap className="mt-3 max-w-lg text-[0.9375rem] leading-relaxed text-white/70">
                  {active.story} {active.weave}, {active.weight}.
                </p>
              </div>
              <div
                data-swap
                className="flex flex-col gap-4 rounded-2xl border border-line-light bg-white/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-end lg:gap-3 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0"
              >
                <p className="text-sm text-white/60">
                  mulai <span className="font-display text-2xl font-bold text-white tabular-nums">{formatIdr(lowest)}</span>
                </p>
                <Button
                  href={`/kain-dimensi?${FABRIC_PARAM}=${active.id}&ukuran=${DEFAULT_SIZE}`}
                  variant="light"
                  arrow
                  className="w-full justify-between sm:w-auto"
                >
                  Atur di studio 3D
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
