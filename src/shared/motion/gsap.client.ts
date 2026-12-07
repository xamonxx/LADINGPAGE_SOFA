'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let registered = false

export function ensureGsap() {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger, useGSAP)
    gsap.defaults({ ease: 'expo.out', duration: 1 })
    registered = true
  }
  return gsap
}

ensureGsap()

export const motionQuery = {
  ok: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
} as const

export { gsap, ScrollTrigger, useGSAP }
