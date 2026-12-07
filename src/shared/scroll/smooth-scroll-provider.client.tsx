'use client'

import 'lenis/dist/lenis.css'
import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { gsap, ScrollTrigger } from '@/shared/motion'

/** Module-level Lenis instance exposed through useSyncExternalStore (one per page). */
let instance: Lenis | null = null
const listeners = new Set<() => void>()

function setInstance(next: Lenis | null) {
  instance = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useLenis(): Lenis | null {
  return useSyncExternalStore(subscribe, () => instance, () => null)
}

/**
 * Lenis smooth scrolling driven by the GSAP ticker so ScrollTrigger and Lenis share one
 * frame loop. Disabled for reduced motion and coarse pointers (native touch scrolling).
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const lenis = useLenis()

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduce || coarse) return

    const created = new Lenis({ autoRaf: false, lerp: 0.11, anchors: { offset: -80 } })
    const update = (time: number) => created.raf(time * 1000)
    created.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)
    setInstance(created)

    return () => {
      gsap.ticker.remove(update)
      created.destroy()
      setInstance(null)
    }
  }, [])

  useEffect(() => {
    if (!window.location.hash) lenis?.scrollTo(0, { immediate: true })
    ScrollTrigger.refresh()
  }, [pathname, lenis])

  return <>{children}</>
}
