import { describe, expect, it } from 'vitest'
import { cn } from '@/shared/lib/cn'
import { duration, ease } from '@/shared/motion/tokens'

describe('cn utility', () => {
  it('merges custom semantic z-index utilities without keeping duplicates', () => {
    expect(cn('z-base', 'z-modal')).toBe('z-modal')
    expect(cn('z-raised', 'z-toast')).toBe('z-toast')
    expect(cn('z-sticky', 'z-nav')).toBe('z-nav')
  })

  it('merges standard Tailwind utilities cleanly', () => {
    expect(cn('px-4 py-2', 'px-6')).toBe('py-2 px-6')
  })
})

describe('motion tokens', () => {
  it('exposes GSAP ease names and ordered durations', () => {
    expect(ease.reveal).toBe('expo.out')
    expect(duration.fast).toBeLessThan(duration.base)
    expect(duration.base).toBeLessThan(duration.reveal)
  })
})
