'use client'

import { useRef, type ElementType } from 'react'
import { cn } from '@/shared/lib/cn'
import { gsap, motionQuery, useGSAP } from './gsap.client'

type SplitHeadingProps = {
  text: string
  as?: ElementType
  className?: string
  id?: string
  start?: string
  delay?: number
}

/**
 * Word-by-word rise for editorial headings. Words are wrapped in overflow masks; the
 * full text stays in the DOM as one readable string for assistive tech.
 */
export function SplitHeading({
  text,
  as: Tag = 'h2',
  className,
  id,
  start = 'top 85%',
  delay = 0,
}: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null)
  const words = text.split(' ')

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(motionQuery.ok, () => {
        gsap.from(el.querySelectorAll('[data-word]'), {
          yPercent: 160,
          duration: 1.0,
          stagger: 0.05,
          delay,
          ease: 'expo.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: el, start, once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          aria-hidden="true"
          className={cn('mask-rise inline-block align-bottom', index < words.length - 1 && 'mr-[0.22em]')}
        >
          <span data-word className="inline-block">
            {word}
          </span>
        </span>
      ))}
    </Tag>
  )
}
