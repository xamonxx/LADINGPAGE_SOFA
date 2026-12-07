'use client'

import { useRef, type ElementType, type ReactNode } from 'react'
import { gsap, motionQuery, useGSAP } from './gsap.client'

type RevealProps = {
  children: ReactNode
  as?: ElementType
  className?: string
  /** Animate direct children one after another instead of the wrapper. */
  stagger?: number
  delay?: number
  duration?: number
  ease?: string
  y?: number
  scale?: number
  /** Scroll position where the reveal starts. */
  start?: string
  id?: string
}

/**
 * Scroll-triggered fade + rise. Uses gsap.matchMedia so reduced-motion users get the
 * content immediately without transforms. Runs once; never pins or hijacks scrolling.
 */
export function Reveal({
  children,
  as: Tag = 'div',
  className,
  stagger,
  delay = 0,
  duration = 0.9,
  ease = 'expo.out',
  y = 28,
  scale = 1,
  start = 'top 85%',
  id,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(motionQuery.ok, () => {
        const targets = stagger ? Array.from(el.children) : el
        gsap.from(targets, {
          autoAlpha: 0,
          y,
          ...(scale !== 1 ? { scale } : {}),
          duration,
          delay,
          stagger: stagger ?? 0,
          ease,
          clearProps: 'transform',
          scrollTrigger: { trigger: el, start, once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  )
}
