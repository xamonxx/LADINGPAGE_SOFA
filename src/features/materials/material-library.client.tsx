'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { getClaim } from '@/content/claims'
import { DEFAULT_FABRIC, FABRIC_PARAM, fabrics, isFabricId, type FabricId } from '@/content/catalog'
import { track } from '@/shared/lib/analytics'
import { cn } from '@/shared/lib/cn'
import { useSelection } from '@/shared/lib/selection-store'
import { Reveal } from '@/shared/motion'
import { CheckIcon, PauseIcon, PlayIcon } from '@/shared/ui'

/** Editorial material cards: macro crop of each fabric, specs, and a select action shared site-wide. */
export function MaterialLibrary() {
  const [fabricId, setFabricId] = useSelection<FabricId>(FABRIC_PARAM, DEFAULT_FABRIC, isFabricId)

  return (
    <Reveal stagger={0.08} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
      {fabrics.map((fabric, index) => {
        const active = fabric.id === fabricId
        // Asymmetric rhythm: two wide cards, three narrow.
        const span = index < 2 ? 'lg:col-span-3' : 'lg:col-span-2'
        return (
          <article
            key={fabric.id}
            className={cn(
              'group relative overflow-hidden rounded-[var(--radius-card)] bg-ivory-soft transition-shadow duration-500',
              span,
              active && 'shadow-[0_0_0_2px_var(--color-ink)]',
            )}
          >
            <div className={cn('relative overflow-hidden', index < 2 ? 'aspect-[16/10]' : 'aspect-[4/5] sm:aspect-[4/4.2]')}>
              <div
                className="absolute inset-0"
                style={{ transform: 'scale(2.6)', transformOrigin: fabric.macroFocus }}
              >
                <Image
                  src={fabric.photo}
                  alt={`Detail tekstur kain ${fabric.name}`}
                  fill
                  sizes="100vw"
                  quality={85}
                  placeholder="blur"
                  className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.12]"
                  style={{ objectPosition: fabric.macroFocus, transformOrigin: fabric.macroFocus }}
                />
              </div>
              <span className="absolute top-4 left-4 rounded-full bg-ivory-soft/90 px-3 py-1 text-[0.6875rem] font-medium tabular-nums backdrop-blur">
                {fabric.code}
              </span>
            </div>
            <div className="flex items-start justify-between gap-4 p-5">
              <div>
                <h3 className="font-display text-xl font-semibold tracking-[-0.03em]">{fabric.name}</h3>
                <p className="mt-1 text-sm text-muted">
                  {fabric.weave} · {fabric.weight}
                </p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {fabric.traits.map((trait) => (
                    <li key={trait} className="rounded-full border border-line px-2.5 py-1 text-[0.6875rem] text-muted">
                      {trait}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                aria-pressed={active}
                aria-label={active ? `${fabric.name} dipilih` : `Pilih ${fabric.name}`}
                onClick={() => {
                  setFabricId(fabric.id)
                  track('fabric_change', { fabricId: fabric.id, origin: 'materials' })
                }}
                className={cn(
                  'inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors duration-300',
                  active ? 'border-ink bg-ink text-white' : 'border-line-strong hover:bg-ink hover:text-white',
                )}
              >
                {active ? <CheckIcon size={16} /> : <span className={cn('h-4 w-4 rounded-full', fabric.swatchClass)} />}
              </button>
            </div>
          </article>
        )
      })}
      <StainProofCard />
    </Reveal>
  )
}

function StainProofCard() {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const liquid = getClaim('liquid-repellent-60s')

  useEffect(() => {
    const el = video.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) el.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
      else {
        el.pause()
        setPlaying(false)
      }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  function toggle() {
    const el = video.current
    if (!el) return
    if (el.paused) el.play().then(() => setPlaying(true)).catch(() => undefined)
    else {
      el.pause()
      setPlaying(false)
    }
  }

  return (
    <article className="relative overflow-hidden rounded-[var(--radius-card)] bg-ink text-white sm:col-span-2 lg:col-span-6">
      <div className="grid lg:grid-cols-12">
        <div className="relative aspect-video lg:col-span-7">
          <video
            ref={video}
            muted
            loop
            playsInline
            preload="none"
            poster="/videos/stain-demo-poster.jpg"
            className="absolute inset-0 h-full w-full object-cover"
            aria-label="Demonstrasi cairan yang tertahan di permukaan kain SOVA"
          >
            <source src="/videos/stain-demo.webm" type="video/webm" />
            <source src="/videos/stain-demo.mp4" type="video/mp4" />
          </video>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? 'Jeda video' : 'Putar video'}
            className="absolute bottom-4 left-4 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-ink"
          >
            {playing ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
          </button>
        </div>
        <div className="flex flex-col justify-center gap-4 p-6 sm:p-10 lg:col-span-5">
          <p className="type-label text-white/50">Uji tumpahan</p>
          <h3 className="type-h2">kopi tidak langsung meresap.</h3>
          <p className="max-w-md text-[0.9375rem] leading-relaxed text-white/70">
            Semua tenun Series 01 diberi perlakuan water-repellent. Tumpahan bertahan di permukaan
            {liquid ? ` hingga ${liquid.value}` : ''}, cukup ditepuk dengan tisu kering.
          </p>
          {liquid?.status === 'pending-verification' ? (
            <p className="text-xs text-white/45">Angka uji menunggu dokumen laporan resmi.</p>
          ) : null}
        </div>
      </div>
    </article>
  )
}
