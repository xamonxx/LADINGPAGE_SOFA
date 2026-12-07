'use client'

import { useRef } from 'react'
import { gsap, motionQuery, useGSAP } from './gsap.client'

type CountUpProps = {
  value: number
  decimals?: number
  className?: string
  delay?: number
}

const formatter = (decimals: number) =>
  new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

/** Counts from 0 to `value` when it enters the viewport. Server HTML already holds the final value. */
export function CountUp({ value, decimals = 0, className, delay = 0 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const format = formatter(decimals)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(motionQuery.ok, () => {
        const state = { n: 0 }
        el.textContent = format.format(0)
        gsap.to(state, {
          n: value,
          duration: 2,
          delay,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => {
            el.textContent = format.format(state.n)
          },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <span ref={ref} className={className}>
      {format.format(value)}
    </span>
  )
}
