'use client'

import { useCallback, useSyncExternalStore } from 'react'

/**
 * Tiny cross-section selection store (no dependency). Hero, collection, material library,
 * studio and the sample form share the active fabric through it, and it mirrors to a
 * URL query param so a selection can be shared or carried into another page.
 */
type Listener = () => void

const values = new Map<string, string>()
const listeners = new Map<string, Set<Listener>>()

function readUrl(param: string): string | null {
  if (typeof window === 'undefined') return null
  return new URLSearchParams(window.location.search).get(param)
}

function emit(key: string) {
  listeners.get(key)?.forEach((listener) => listener())
}

export function setSelection(key: string, value: string, options: { syncUrl?: boolean } = {}) {
  if (values.get(key) === value) return
  values.set(key, value)
  if (options.syncUrl !== false && typeof window !== 'undefined') {
    const url = new URL(window.location.href)
    url.searchParams.set(key, value)
    window.history.replaceState(window.history.state, '', url)
  }
  emit(key)
}

export function useSelection<T extends string>(
  key: string,
  fallback: T,
  isValid: (value: string) => value is T,
): [T, (value: T) => void] {
  const subscribe = useCallback(
    (listener: Listener) => {
      if (!listeners.has(key)) listeners.set(key, new Set())
      listeners.get(key)?.add(listener)
      if (!values.has(key)) {
        const fromUrl = readUrl(key)
        if (fromUrl && isValid(fromUrl)) {
          values.set(key, fromUrl)
          queueMicrotask(() => emit(key))
        }
      }
      return () => {
        listeners.get(key)?.delete(listener)
      }
    },
    [key, isValid],
  )

  const getSnapshot = useCallback(() => {
    const current = values.get(key)
    return current && isValid(current) ? current : fallback
  }, [key, fallback, isValid])

  const value = useSyncExternalStore(subscribe, getSnapshot, () => fallback)
  const set = useCallback((next: T) => setSelection(key, next), [key])
  return [value, set]
}
