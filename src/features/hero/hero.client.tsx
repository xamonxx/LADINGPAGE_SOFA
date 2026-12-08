'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { DEFAULT_FABRIC, FABRIC_IDS, FABRIC_PARAM, fabrics, getFabric, isFabricId, type FabricId } from '@/content/catalog'
import { track } from '@/shared/lib/analytics'
import { cn } from '@/shared/lib/cn'
import { useSelection, useSelectionShortcuts } from '@/shared/lib/selection-store'
import { gsap, motionQuery, useGSAP } from '@/shared/motion'
import { SofaViewer, useSaveData, useWebGLSupport } from '@/shared/three'
import { Button } from '@/shared/ui'
import { heroContent } from './content'

const WORDMARK = 'sova'

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [fabricId, setFabricId] = useSelection<FabricId>(FABRIC_PARAM, DEFAULT_FABRIC, isFabricId)
  useSelectionShortcuts(FABRIC_PARAM, FABRIC_IDS, DEFAULT_FABRIC, isFabricId, (next) => {
    track('fabric_change', { fabricId: next, origin: 'keyboard' })
  })
  const fabric = getFabric(fabricId)
  const webgl = useWebGLSupport()
  const saveData = useSaveData()
  const use3d = webgl === true && !saveData
  const [modelReady, setReady] = useState(false)
  const ready = modelReady || webgl === false || saveData
  const [visible, setVisible] = useState(true)

  // Pause the render loop while the hero is off-screen.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), { rootMargin: '80px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(motionQuery.ok, () => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
        tl.fromTo('[data-hero-bg]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: 'power2.out' })
          .fromTo('[data-hero-char]', { yPercent: 160 }, { yPercent: 0, duration: 1.5, stagger: 0.07 }, 0.1)
          .fromTo('[data-hero-wordmark]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0.1)
          .fromTo('[data-hero-ui]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.9)

        // Scroll: wordmark drifts up, the sofa settles forward. Scrubbed, never pinned, desktop+ only.
      })
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.to('[data-hero-wordmark]', {
          yPercent: -18,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
        gsap.to(stage.current, {
          yPercent: 8,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
      mm.add(motionQuery.reduce, () => {
        gsap.set('[data-hero-bg], [data-hero-wordmark], [data-hero-ui]', { autoAlpha: 1 })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  // Bring the stage in once the model (or the photo fallback) is ready.
  useGSAP(
    () => {
      if (!ready || !stage.current) return
      const reduce = window.matchMedia(motionQuery.reduce).matches
      gsap.fromTo(
        stage.current.querySelector('[data-stage-inner]'),
        { autoAlpha: 0, scale: reduce ? 1 : 0.9 },
        { autoAlpha: 1, scale: 1, duration: reduce ? 0.3 : 1.6, ease: 'expo.out', delay: reduce ? 0 : 0.35 },
      )
    },
    { dependencies: [ready], scope: root },
  )

  const handleReady = useCallback(() => setReady(true), [])

  const photo = (
    <Image
      src={fabric.cutoutSrc}
      alt={fabric.alt}
      fill
      preload
      sizes="(max-width: 768px) 100vw, 70vw"
      className="object-contain"
    />
  )

  return (
    <section
      ref={root}
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col justify-center gap-6 overflow-hidden bg-ivory pt-18 pb-8 sm:gap-8 sm:pt-20 sm:pb-10 lg:justify-start lg:gap-0 lg:pt-0 lg:pb-0"
    >
      <div data-hero-bg aria-hidden="true" className="reveal-init pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-ivory-deep/70 to-transparent" />
      </div>

      {/* Visual centerpiece: oversized "sova" wordmark behind a dominant 3D sofa */}
      <div
        data-hero-stage
        className="relative flex flex-col items-center lg:static lg:block"
      >
        {/* Oversized wordmark behind the product */}
        <div className="pointer-events-none relative z-base w-full px-2 sm:px-6 lg:shell lg:pt-24">
          <p
            data-hero-wordmark
            aria-hidden="true"
            className="type-mega reveal-init text-center text-ink select-none"
          >
            {WORDMARK.split('').map((char, index) => (
              <span key={`${char}-${index}`} className="mask-rise inline-block align-bottom">
                <span data-hero-char className="inline-block">
                  {char}
                </span>
              </span>
            ))}
          </p>
        </div>

        {/* Dominant 3D stage overlapping the lower half of the wordmark */}
        <div
          ref={stage}
          className="pointer-events-none relative z-raised -mt-[22vw] h-[31svh] min-h-52 max-h-72 w-full sm:-mt-[22vw] sm:h-[38svh] sm:max-h-[24rem] lg:absolute lg:inset-x-0 lg:top-[24%] lg:bottom-[10%] lg:mt-0 lg:h-auto lg:max-h-none"
        >
          <div data-stage-inner className="reveal-init absolute inset-0">
            {webgl === null ? null : use3d ? (
              <SofaViewer
                mode="hero"
                followPointer
                fabricHex={fabric.tintHex}
                paused={!visible}
                onReady={handleReady}
                onError={handleReady}
                fallback={photo}
                className="!absolute inset-0"
              />
            ) : (
              photo
            )}
          </div>
        </div>
      </div>

      {/* Bottom bar: CTA · statement · fabric swatches */}
      <div
        data-hero-bottom
        className="shell relative grid gap-5 text-center sm:gap-7 lg:mt-auto lg:grid-cols-[1fr_auto_1fr] lg:items-end lg:gap-10 lg:pb-10 lg:text-left"
      >
        <div data-hero-ui className="reveal-init order-2 flex flex-wrap items-center justify-center gap-3 lg:order-1 lg:justify-start">
          <Button href="/konsultasi" size="lg" arrow>
            {heroContent.primaryCta}
          </Button>
        </div>

        <div data-hero-ui className="reveal-init order-1 text-center lg:order-2">
          <h1 id="hero-title" className="font-display text-balance text-[clamp(1.125rem,4.6vw,1.75rem)] leading-tight font-semibold tracking-[-0.03em] sm:whitespace-nowrap lg:text-[clamp(1.25rem,1.75vw,1.75rem)]">
            {heroContent.title}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {heroContent.subtitleLead} <span className="font-semibold text-ink">{heroContent.subtitleStrong}</span>
          </p>
        </div>

        <div data-hero-ui className="reveal-init order-3 flex flex-col items-center gap-2 lg:items-end">
          <div role="group" aria-label="Pilih warna kain untuk pratinjau 3D" className="flex items-center gap-1.5 sm:gap-2">
            {fabrics.map((item) => {
              const active = item.id === fabricId
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={item.name}
                  onClick={() => {
                    setFabricId(item.id)
                    track('fabric_change', { fabricId: item.id, origin: 'hero' })
                  }}
                  className="group/swatch inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-8 w-8 rounded-full shadow-swatch ring-offset-[3px] ring-offset-ivory transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] group-hover/swatch:scale-115 group-hover/swatch:shadow-swatch-hover group-active/swatch:scale-95',
                      item.swatchClass,
                      active && 'ring-2 ring-ink',
                    )}
                  />
                </button>
              )
            })}
          </div>
          <p className="text-xs text-muted">
            <span className="font-semibold text-ink">{fabric.name}</span> · {use3d ? 'pratinjau 3D' : 'foto produk'}
            <span className="hidden text-muted/75 lg:inline"> · ← →</span>
          </p>
        </div>
      </div>
    </section>
  )
}
