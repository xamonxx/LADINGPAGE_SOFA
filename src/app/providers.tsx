'use client'

import { useEffect, type ReactNode } from 'react'
import { ensureGsap } from '@/shared/motion'
import { SmoothScrollProvider } from '@/shared/scroll'

declare global {
  interface Window {
    __sovaMotionReady?: boolean
  }
}

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    ensureGsap()
    window.__sovaMotionReady = true
  }, [])

  return <SmoothScrollProvider>{children}</SmoothScrollProvider>
}
