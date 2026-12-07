'use client'

import { useEffect, useId, useRef, type PointerEvent } from 'react'
import { gsap, usePrefersReducedMotion } from '@/shared/motion'

const SVG_WIDTH = 1000
const SVG_HEIGHT = 265
const PIXEL_STEP = 4
const PIXEL_SIZE = 2.5
const PIXEL_OFFSET = 0.75
const PIXEL_RADIUS = 0.4
const SPARK_POOL_SIZE = 64

const NEON_PALETTE = [
  'var(--color-neon-mid)',
  'var(--color-neon-bright)',
  'var(--color-neon-core)',
] as const

const SPARK_OFFSETS: readonly (readonly [number, number])[] = [
  [0, 0],
  [-1, 0],
  [1, -1],
  [0, 1],
  [-2, 1],
  [2, 0],
  [-1, -2],
  [1, 2],
]

const SHARED_TEXT_PROPS = {
  x: 500,
  y: 236,
  textAnchor: 'middle' as const,
  fontSize: 350,
  fontWeight: 800,
  letterSpacing: -4,
}

/** Interactive footer wordmark with mouse-tracking pixel neon lighting. */
export function FooterWordmark() {
  const uid = useId().replace(/:/g, '')
  const reducedMotion = usePrefersReducedMotion()

  const svgRef = useRef<SVGSVGElement>(null)
  const hoverLayerRef = useRef<SVGGElement>(null)
  const spotGradRef = useRef<SVGRadialGradientElement>(null)
  const coreGradRef = useRef<SVGRadialGradientElement>(null)
  const spectrumRef = useRef<SVGLinearGradientElement>(null)
  const sparkRefs = useRef<(SVGRectElement | null)[]>([])

  const pointerPosRef = useRef({ x: 500, y: 132 })
  const lastCellRef = useRef<{ col: number; row: number } | null>(null)
  const sparkCursorRef = useRef(0)
  const stepCountRef = useRef(0)
  const quickToRef = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null>(null)

  const syncGradients = () => {
    const { x, y } = pointerPosRef.current
    const cx = x.toFixed(1)
    const cy = y.toFixed(1)

    if (spotGradRef.current) {
      spotGradRef.current.setAttribute('cx', cx)
      spotGradRef.current.setAttribute('cy', cy)
    }
    if (coreGradRef.current) {
      coreGradRef.current.setAttribute('cx', cx)
      coreGradRef.current.setAttribute('cy', cy)
    }
    if (spectrumRef.current) {
      const shift = (((x / SVG_WIDTH) - 0.5) * 260).toFixed(1)
      spectrumRef.current.setAttribute('gradientTransform', `translate(${shift} 0)`)
    }
  }

  useEffect(() => {
    const pos = pointerPosRef.current
    const hoverLayer = hoverLayerRef.current
    const sparks = sparkRefs.current

    quickToRef.current = {
      x: gsap.quickTo(pos, 'x', { duration: 0.32, ease: 'power3.out', onUpdate: syncGradients }),
      y: gsap.quickTo(pos, 'y', { duration: 0.32, ease: 'power3.out', onUpdate: syncGradients }),
    }

    return () => {
      quickToRef.current = null
      gsap.killTweensOf(pos)
      if (hoverLayer) gsap.killTweensOf(hoverLayer)
      for (const spark of sparks) {
        if (spark) gsap.killTweensOf(spark)
      }
    }
  }, [])

  function toSvgCoords(e: PointerEvent<SVGSVGElement>): { x: number; y: number } | null {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null
    const x = Math.max(0, Math.min(SVG_WIDTH, ((e.clientX - rect.left) / rect.width) * SVG_WIDTH))
    const y = Math.max(0, Math.min(SVG_HEIGHT, ((e.clientY - rect.top) / rect.height) * SVG_HEIGHT))
    return { x, y }
  }

  function ignitePixel(col: number, row: number, color: string, peakOpacity: number) {
    if (col < 0 || row < 0 || col * PIXEL_STEP >= SVG_WIDTH || row * PIXEL_STEP >= SVG_HEIGHT) return
    const index = sparkCursorRef.current % SPARK_POOL_SIZE
    sparkCursorRef.current += 1
    const el = sparkRefs.current[index]
    if (!el) return

    el.setAttribute('x', String(col * PIXEL_STEP + PIXEL_OFFSET))
    el.setAttribute('y', String(row * PIXEL_STEP + PIXEL_OFFSET))
    el.setAttribute('fill', color)
    gsap.fromTo(el, { opacity: peakOpacity }, { opacity: 0, duration: 0.65, ease: 'power2.out', overwrite: 'auto' })
  }

  function handlePointerEnter(e: PointerEvent<SVGSVGElement>) {
    const coords = toSvgCoords(e)
    if (coords) {
      gsap.killTweensOf(pointerPosRef.current)
      pointerPosRef.current.x = coords.x
      pointerPosRef.current.y = coords.y
      syncGradients()
      lastCellRef.current = {
        col: Math.floor(coords.x / PIXEL_STEP),
        row: Math.floor(coords.y / PIXEL_STEP),
      }
    }
    if (hoverLayerRef.current) {
      gsap.to(hoverLayerRef.current, { opacity: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' })
    }
  }

  function handlePointerMove(e: PointerEvent<SVGSVGElement>) {
    const coords = toSvgCoords(e)
    if (!coords) return

    if (reducedMotion || !quickToRef.current) {
      pointerPosRef.current.x = coords.x
      pointerPosRef.current.y = coords.y
      syncGradients()
      return
    }

    quickToRef.current.x(coords.x)
    quickToRef.current.y(coords.y)

    const col = Math.floor(coords.x / PIXEL_STEP)
    const row = Math.floor(coords.y / PIXEL_STEP)
    const prev = lastCellRef.current
    if (prev && prev.col === col && prev.row === row) return

    lastCellRef.current = { col, row }
    const step = stepCountRef.current
    stepCountRef.current += 1

    const baseIdx = Math.floor((coords.x / SVG_WIDTH) * NEON_PALETTE.length)
    for (let i = 0; i < 4; i += 1) {
      const offsetPair = SPARK_OFFSETS[(step + i * 2) % SPARK_OFFSETS.length]
      const dx = offsetPair?.[0] ?? 0
      const dy = offsetPair?.[1] ?? 0
      const color = NEON_PALETTE[(baseIdx + i + (step % 2)) % NEON_PALETTE.length] ?? NEON_PALETTE[0]
      ignitePixel(col + dx, row + dy, color, i === 0 ? 0.95 : 0.65)
    }
  }

  function handlePointerLeave() {
    lastCellRef.current = null
    if (hoverLayerRef.current) {
      gsap.to(hoverLayerRef.current, { opacity: 0, duration: 0.45, ease: 'power2.out', overwrite: 'auto' })
    }
  }

  const textMaskId = `${uid}-text-mask`
  const pixelPatternId = `${uid}-pixel-pattern`
  const pixelMaskId = `${uid}-pixel-mask`
  const neonSpectrumId = `${uid}-neon-spectrum`
  const spotGradId = `${uid}-spot-grad`
  const spotMaskId = `${uid}-spot-mask`
  const coreGradId = `${uid}-core-grad`
  const neonGlowId = `${uid}-neon-glow`
  const ambientBloomId = `${uid}-ambient-bloom`

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="block w-full cursor-crosshair select-none"
      role="presentation"
    >
      <defs>
        <mask id={textMaskId}>
          <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill="black" />
          <text {...SHARED_TEXT_PROPS} className="font-display" fill="white">
            sova
          </text>
        </mask>

        <pattern id={pixelPatternId} width={PIXEL_STEP} height={PIXEL_STEP} patternUnits="userSpaceOnUse">
          <rect x={PIXEL_OFFSET} y={PIXEL_OFFSET} width={PIXEL_SIZE} height={PIXEL_SIZE} rx={PIXEL_RADIUS} fill="white" />
        </pattern>

        <mask id={pixelMaskId}>
          <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill={`url(#${pixelPatternId})`} />
        </mask>

        <linearGradient ref={spectrumRef} id={neonSpectrumId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-neon-deep)" />
          <stop offset="30%" stopColor="var(--color-neon-mid)" />
          <stop offset="50%" stopColor="var(--color-neon-bright)" />
          <stop offset="70%" stopColor="var(--color-neon-mid)" />
          <stop offset="100%" stopColor="var(--color-neon-deep)" />
        </linearGradient>

        <radialGradient ref={spotGradRef} id={spotGradId} gradientUnits="userSpaceOnUse" cx="500" cy="132" r="225">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="35%" stopColor="white" stopOpacity="0.88" />
          <stop offset="68%" stopColor="white" stopOpacity="0.32" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>

        <mask id={spotMaskId}>
          <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill={`url(#${spotGradId})`} />
        </mask>

        <radialGradient ref={coreGradRef} id={coreGradId} gradientUnits="userSpaceOnUse" cx="500" cy="132" r="85">
          <stop offset="0%" stopColor="var(--color-neon-core)" stopOpacity="0.75" />
          <stop offset="45%" stopColor="var(--color-neon-core)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--color-neon-core)" stopOpacity="0" />
        </radialGradient>

        <filter id={neonGlowId} x="-10%" y="-20%" width="120%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id={ambientBloomId} x="-15%" y="-25%" width="130%" height="150%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="14" />
        </filter>
      </defs>

      {/* Base resting wordmark */}
      <text {...SHARED_TEXT_PROPS} className="font-display fill-white/[0.07]">
        sova
      </text>

      {/* Mouse-follow neon pixel lighting */}
      <g ref={hoverLayerRef} opacity={0} className="pointer-events-none">
        <g mask={`url(#${textMaskId})`}>
          {/* Faint ambient pixel grid inside letterforms */}
          <rect width={SVG_WIDTH} height={SVG_HEIGHT} className="fill-white/[0.05]" mask={`url(#${pixelMaskId})`} />

          {/* Soft neon under-bloom */}
          <g mask={`url(#${spotMaskId})`}>
            <rect
              width={SVG_WIDTH}
              height={SVG_HEIGHT}
              fill={`url(#${neonSpectrumId})`}
              filter={`url(#${ambientBloomId})`}
              opacity={0.48}
            />
          </g>

          {/* Crisp glowing neon LED pixel matrix + white specular center */}
          <g mask={`url(#${spotMaskId})`} filter={`url(#${neonGlowId})`}>
            <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill={`url(#${neonSpectrumId})`} mask={`url(#${pixelMaskId})`} />
            <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill={`url(#${coreGradId})`} mask={`url(#${pixelMaskId})`} />
          </g>
        </g>

        {/* Neon rim-light outline along letter edges near cursor */}
        <g mask={`url(#${spotMaskId})`} filter={`url(#${neonGlowId})`}>
          <text
            {...SHARED_TEXT_PROPS}
            className="font-display fill-none"
            stroke={`url(#${neonSpectrumId})`}
            strokeWidth={1.4}
            strokeOpacity={0.85}
          >
            sova
          </text>
        </g>
      </g>

      {/* Trailing pixel sparks clipped to "sova" so they fade out even after pointer leaves */}
      <g mask={`url(#${textMaskId})`} filter={`url(#${neonGlowId})`} className="pointer-events-none">
        {Array.from({ length: SPARK_POOL_SIZE }, (_, i) => (
          <rect
            key={i}
            ref={(el) => {
              sparkRefs.current[i] = el
            }}
            width={PIXEL_SIZE}
            height={PIXEL_SIZE}
            rx={PIXEL_RADIUS}
            opacity={0}
          />
        ))}
      </g>
    </svg>
  )
}
