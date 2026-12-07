'use client'

import { useEffect } from 'react'
import { useLenis } from './smooth-scroll-provider.client'

/** Pauses Lenis and locks native scrolling while an overlay is open. */
export function useScrollLock(locked: boolean) {
  const lenis = useLenis()

  useEffect(() => {
    if (!locked) return
    lenis?.stop()
    const previous = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      lenis?.start()
      document.documentElement.style.overflow = previous
    }
  }, [locked, lenis])
}
