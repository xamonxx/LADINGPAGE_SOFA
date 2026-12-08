'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { DEFAULT_FABRIC, FABRIC_IDS, FABRIC_PARAM, fabrics, getFabric, isFabricId, productLine, type FabricId } from '@/content/catalog'
import { track } from '@/shared/lib/analytics'
import { cn } from '@/shared/lib/cn'
import { useSelection, useSelectionShortcuts } from '@/shared/lib/selection-store'
import { gsap, motionQuery, Reveal, useGSAP } from '@/shared/motion'

/**
 * Story render that follows the shared fabric selection (hero swatches, collection,
 * materials, studio). Only fabrics the visitor actually picks are mounted, and the
 * new render crossfades in once it has loaded so the swap never flashes a blur.
 */
export function StoryVisual() {
  const [fabricId, setFabricId] = useSelection<FabricId>(FABRIC_PARAM, DEFAULT_FABRIC, isFabricId)
  useSelectionShortcuts(FABRIC_PARAM, FABRIC_IDS, DEFAULT_FABRIC, isFabricId, (next) => {
    track('fabric_change', { fabricId: next, origin: 'keyboard' })
  })
  const [mounted, setMounted] = useState<FabricId[]>([fabricId])
  const [loaded, setLoaded] = useState<FabricId[]>([fabricId])
  const [shown, setShown] = useState<FabricId>(fabricId)

  if (!mounted.includes(fabricId)) setMounted((prev) => (prev.includes(fabricId) ? prev : [...prev, fabricId]))
  const target = loaded.includes(fabricId) ? fabricId : shown
  if (target !== shown) setShown(target)

  const fabric = getFabric(shown)
  const stack = useRef<HTMLDivElement>(null)
  const firstRun = useRef(true)

  useGSAP(
    () => {
      const root = stack.current
      if (!root) return
      const reduce = window.matchMedia(motionQuery.reduce).matches
      const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-fabric-layer]'))

      for (const layer of layers) {
        const on = layer.dataset.fabricLayer === shown
        if (firstRun.current || reduce) {
          gsap.set(layer, { autoAlpha: on ? 1 : 0, scale: 1 })
          continue
        }
        if (on) {
          if (Number(gsap.getProperty(layer, 'opacity')) === 0) gsap.set(layer, { scale: 1.025 })
          gsap.to(layer, { autoAlpha: 1, scale: 1, duration: 1.2, ease: 'power2.out', overwrite: true })
        } else {
          gsap.to(layer, { autoAlpha: 0, duration: 0.9, ease: 'power2.out', overwrite: true })
        }
      }
      firstRun.current = false
    },
    { scope: stack, dependencies: [shown] },
  )

  function markLoaded(id: FabricId) {
    setLoaded((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  return (
    <div className="relative min-w-0 lg:col-span-7" style={{ backgroundColor: fabric.renderBg }}>
      {/* Backdrop per fabric: the render's own top and bottom rows, continued above and below it, so the full-bleed render never shows a seam. */}
      {fabrics.map((item) => (
        <div
          key={item.id}
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 transition-opacity duration-1000 ease-out motion-reduce:transition-none',
            item.id === shown ? 'opacity-100' : 'opacity-0',
          )}
          style={{
            background: `linear-gradient(90deg, ${item.renderEdges.top.join(', ')}) top / 100% 50% no-repeat, linear-gradient(90deg, ${item.renderEdges.bottom.join(', ')}) bottom / 100% 50% no-repeat`,
          }}
        />
      ))}
      <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden pt-4 pb-24 sm:aspect-[16/9] sm:pt-6 sm:pb-20 lg:absolute lg:inset-0 lg:aspect-auto lg:h-auto lg:py-12">
        <Reveal
          y={24}
          duration={1.8}
          ease="power2.out"
          start="top 78%"
          className="relative aspect-[35/12] w-full [mask-image:linear-gradient(to_bottom,transparent_0%,black_16%,black_86%,transparent_100%)]"
        >
          <div ref={stack} className="absolute inset-0">
            {mounted.map((id) => {
              const item = getFabric(id)
              const on = id === shown
              return (
                <div
                  key={id}
                  data-fabric-layer={id}
                  aria-hidden={on ? undefined : true}
                  className={cn('absolute inset-0 will-change-[opacity,transform]', on ? 'opacity-100' : 'opacity-0')}
                >
                  <Image
                    src={item.render}
                    alt={on ? `Sofa lengkung SOVA Series 01 berlapis kain ${item.name} dengan rangka kayu walnut` : ''}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    placeholder="blur"
                    onLoad={() => markLoaded(id)}
                    className="object-cover"
                  />
                </div>
              )
            })}
          </div>
        </Reveal>
      </div>
      <Reveal
        y={12}
        delay={0.25}
        duration={1.1}
        ease="power2.out"
        start="top 96%"
        className="absolute inset-x-4 bottom-3 flex flex-wrap items-center justify-between gap-2 sm:inset-x-6 sm:bottom-5 lg:inset-x-8 lg:bottom-6"
      >
        <div
          aria-live="polite"
          className="rounded-full bg-ivory-soft/90 px-3.5 py-1.5 text-xs font-medium backdrop-blur sm:px-4 sm:py-2"
        >
          {productLine.fullName} · {fabric.name}
        </div>

        <div
          role="group"
          aria-label="Pilih warna kain pada pratinjau sofa"
          className="flex items-center gap-0.5 rounded-full bg-ivory-soft/80 px-1.5 py-0.5 backdrop-blur sm:gap-1 sm:px-2"
        >
          {fabrics.map((item) => {
            const active = item.id === fabricId
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                aria-label={item.name}
                onClick={() => {
                  if (item.id === fabricId) return
                  setFabricId(item.id)
                  track('fabric_change', { fabricId: item.id, origin: 'story' })
                }}
                className="group/swatch inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-7 w-7 rounded-full shadow-swatch ring-offset-[3px] ring-offset-ivory-soft transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] group-hover/swatch:scale-115 group-hover/swatch:shadow-swatch-hover group-active/swatch:scale-95 sm:h-8 sm:w-8',
                    item.swatchClass,
                    active && 'ring-2 ring-ink',
                  )}
                />
              </button>
            )
          })}
        </div>
      </Reveal>
    </div>
  )
}
