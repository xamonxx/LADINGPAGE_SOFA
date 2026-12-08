'use client'

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'

/**
 * Tiny cross-section selection store (no dependency). Hero, collection, material library,
 * studio and the sample form share the active fabric through it, and it mirrors to a
 * URL query param so a selection can be shared or carried into another page.
 */
type Listener = () => void

const values = new Map<string, string>()
const listeners = new Map<string, Set<Listener>>()
const shortcutOwners = new Set<symbol>()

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

/**
 * Enables global ArrowLeft / ArrowRight keyboard navigation to cycle through a selection list.
 * Uses a ref-counted singleton listener so multiple mounted sections never double-step.
 */
export function useSelectionShortcuts<T extends string>(
  key: string,
  items: readonly T[],
  fallback: T,
  isValid: (value: string) => value is T,
  onStep?: (next: T) => void,
) {
  const onStepRef = useRef(onStep)
  useEffect(() => {
    onStepRef.current = onStep
  }, [onStep])

  useEffect(() => {
    if (items.length < 2) return
    const token = Symbol()
    shortcutOwners.add(token)
    if (shortcutOwners.size > 1) {
      return () => {
        shortcutOwners.delete(token)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return

      const active = document.activeElement as HTMLElement | null
      if (active) {
        const tag = active.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable) return
        const role = active.getAttribute('role')
        if (role === 'slider' || role === 'radiogroup' || role === 'tablist' || role === 'menu') return
        if (active.closest('[role="dialog"]')) return
      }

      const raw = values.get(key)
      const current = raw && isValid(raw) ? raw : fallback
      const index = items.indexOf(current)
      const delta = event.key === 'ArrowRight' ? 1 : -1
      const next = items[((index === -1 ? 0 : index) + delta + items.length) % items.length]
      if (!next || next === current) return

      event.preventDefault()
      setSelection(key, next)
      onStepRef.current?.(next)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      shortcutOwners.delete(token)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [key, items, fallback, isValid])
}
