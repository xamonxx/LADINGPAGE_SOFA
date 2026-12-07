'use client'

import { useSyncExternalStore } from 'react'

let cached: boolean | null = null

function detect(): boolean {
  if (cached !== null) return cached
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    cached = Boolean(gl)
  } catch {
    cached = false
  }
  return cached
}

const noop = () => () => {}

/** true / false on the client, null during SSR (render a fallback until known). */
export function useWebGLSupport(): boolean | null {
  return useSyncExternalStore(noop, detect, () => null)
}

type NavigatorWithConnection = Navigator & { connection?: { saveData?: boolean } }

/** Respect Data Saver: skip downloading the 3D model when the visitor asked for less data. */
export function prefersSaveData(): boolean {
  if (typeof navigator === 'undefined') return false
  return Boolean((navigator as NavigatorWithConnection).connection?.saveData)
}

export function useSaveData(): boolean {
  return useSyncExternalStore(noop, prefersSaveData, () => false)
}

function subscribeCoarse(callback: () => void) {
  const mq = window.matchMedia('(pointer: coarse)')
  mq.addEventListener('change', callback)
  return () => mq.removeEventListener('change', callback)
}

/** Touch-first device: 3D orbit must be opted into so it never traps page scrolling. */
export function useCoarsePointer(): boolean {
  return useSyncExternalStore(subscribeCoarse, () => window.matchMedia('(pointer: coarse)').matches, () => false)
}
