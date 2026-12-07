'use client'

import { useRef, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { gsap, motionQuery, useGSAP } from './gsap.client'

type MaskRevealProps = {
  children: ReactNode
  className?: string
  /** Edge the mask opens from. */
  from?: 'bottom' | 'left' | 'right'
  start?: string
}

const CLIP_FROM: Record<NonNullable<MaskRevealProps['from']>, string> = {
  bottom: 'inset(100% 0% 0% 0%)',
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
}

/** Image mask reveal: clip-path opens while the inner media settles from a slight zoom. */
export function MaskReveal({ children, className, from = 'bottom', start = 'top 80%' }: MaskRevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(motionQuery.ok, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start, once: true } })
        tl.fromTo(
          el,
          { clipPath: CLIP_FROM[from] },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.05, ease: 'expo.inOut', clearProps: 'clipPath' },
        )
        const media = el.querySelector('[data-mask-media]')
        if (media) {
          tl.fromTo(media, { scale: 1.18 }, { scale: 1, duration: 1.35, ease: 'expo.out', clearProps: 'transform' }, 0)
        }
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <div ref={ref} className={cn('overflow-hidden', className)}>
      {children}
    </div>
  )
}
