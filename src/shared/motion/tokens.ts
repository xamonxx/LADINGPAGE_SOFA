/** Motion tokens shared by GSAP timelines and CSS transitions. */
export const ease = {
  reveal: 'expo.out',
  inOut: 'expo.inOut',
  soft: 'power3.out',
} as const

export const duration = {
  fast: 0.35,
  base: 0.8,
  reveal: 1.1,
  slow: 1.6,
} as const

export const stagger = {
  tight: 0.06,
  base: 0.1,
  loose: 0.16,
} as const
