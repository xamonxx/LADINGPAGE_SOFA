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
    <Reveal stagger={0.08} duration={1.3} ease="power2.out" y={20} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
      {fabrics.map((fabric, index) => {
        const active = fabric.id === fabricId
        // Asymmetric rhythm: two wide cards, three narrow.
        const span = index < 2 ? 'lg:col-span-3' : 'lg:col-span-2'
        return (
          <article
            key={fabric.id}
            className={cn(
              'group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border transition-[transform,box-shadow,border-color,background-color] duration-700 ease-[var(--ease-out-soft)] hover:-translate-y-1',
              span,
              active
                ? 'border-ink/40 bg-white shadow-[0px_0px_0px_1px_rgba(17,17,17,0.14),0px_4px_8px_-2px_rgba(17,17,17,0.08),0px_16px_32px_-8px_rgba(17,17,17,0.14)]'
                : 'border-line bg-ivory-soft shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.06),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.04)] hover:border-line-strong hover:shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_1px_1px_-0.5px_rgba(0,0,0,0.06),0px_3px_3px_-1.5px_rgba(0,0,0,0.06),0px_6px_6px_-3px_rgba(0,0,0,0.06),0px_12px_12px_-6px_rgba(0,0,0,0.06),0px_24px_24px_-12px_rgba(0,0,0,0.06)]',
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
                  className="object-cover will-change-transform transition-transform duration-[1.8s] ease-[var(--ease-out-soft)] group-hover:scale-[1.06]"
                  style={{ objectPosition: fabric.macroFocus, transformOrigin: fabric.macroFocus }}
                />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-ink/25 via-transparent to-transparent opacity-0 transition-opacity duration-700 ease-[var(--ease-out-soft)] group-hover:opacity-100"
              />
              <span className="absolute top-4 left-4 rounded-full border border-white/40 bg-ivory-soft/85 px-3 py-1 text-[0.6875rem] font-medium text-ink tabular-nums shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1)] backdrop-blur-md">
                {fabric.code}
              </span>
              <span
                aria-hidden={active ? undefined : true}
                className={cn(
                  'pointer-events-none absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-[0.6875rem] font-medium text-white shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.2)] transition-[opacity,transform] duration-500 ease-[var(--ease-out-soft)]',
                  active ? 'scale-100 opacity-100' : 'scale-95 opacity-0',
                )}
              >
                <CheckIcon size={12} />
                Dipilih
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[0.6875rem] font-medium tracking-[0.08em] text-muted uppercase">{fabric.tone}</p>
                  <h3 className="mt-1 font-display text-xl font-semibold tracking-[-0.03em] text-ink">{fabric.name}</h3>
                  <p className="mt-1 text-sm text-muted tabular-nums">
                    {fabric.weave} · {fabric.weight}
                  </p>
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
                    'inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-[transform,background-color,border-color,color,box-shadow] duration-500 ease-[var(--ease-out-soft)] after:absolute after:inset-0 group-hover:scale-105 group-active:scale-95',
                    active
                      ? 'border-ink bg-ink text-white shadow-swatch'
                      : 'border-line bg-ivory/70 hover:border-ink hover:bg-ink hover:text-white',
                  )}
                >
                  {active ? (
                    <CheckIcon size={16} />
                  ) : (
                    <span className={cn('h-5 w-5 rounded-full shadow-swatch', fabric.swatchClass)} />
                  )}
                </button>
              </div>
              <ul className="mt-4 flex flex-wrap gap-1.5 border-t border-line/70 pt-3.5">
                {fabric.traits.map((trait) => (
                  <li
                    key={trait}
                    className="rounded-full border border-line/60 bg-ivory/70 px-2.5 py-1 text-[0.6875rem] font-medium text-ink/80"
                  >
                    {trait}
                  </li>
                ))}
              </ul>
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
  const hasAutoPlayed = useRef(false)
  const [playing, setPlaying] = useState(false)
  const liquid = getClaim('liquid-repellent-60s')

  useEffect(() => {
    const el = video.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hoverCapable = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          if (!hoverCapable && !reduce && !hasAutoPlayed.current) {
            hasAutoPlayed.current = true
            el.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
          }
        } else if (!el.paused) {
          el.pause()
          setPlaying(false)
        }
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  function handleMouseEnter() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = video.current
    if (!el) return
    if (el.ended) el.currentTime = 0
    el.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
  }

  function handleMouseLeave() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = video.current
    if (!el) return
    el.pause()
    setPlaying(false)
  }

  function toggle() {
    const el = video.current
    if (!el) return
    if (el.paused || el.ended) {
      if (el.ended) el.currentTime = 0
      el.play().then(() => setPlaying(true)).catch(() => undefined)
    } else {
      el.pause()
      setPlaying(false)
    }
  }

  return (
    <article
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-ink text-white shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_1px_1px_-0.5px_rgba(0,0,0,0.06),0px_3px_3px_-1.5px_rgba(0,0,0,0.06),_0px_6px_6px_-3px_rgba(0,0,0,0.06),0px_12px_12px_-6px_rgba(0,0,0,0.06),0px_24px_24px_-12px_rgba(0,0,0,0.06)] sm:col-span-2 lg:col-span-6"
    >
      <div className="grid lg:grid-cols-12">
        <div className="relative aspect-video lg:col-span-7">
          <video
            ref={video}
            muted
            playsInline
            preload="none"
            poster="/videos/stain-demo-poster.jpg"
            onEnded={() => setPlaying(false)}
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
