import { DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, RGBAFormat } from 'three'

/**
 * Procedural, tileable micro-detail normal map for upholstery (velvet pile + fine weave).
 * Generated once on the client (≈256 KB in memory, no download) and tiled across the
 * fabric UVs so close-ups show fibre instead of a flat painted surface.
 */
const SIZE = 256

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Periodic value noise on a `period`-cell lattice so the texture tiles seamlessly. */
function periodicNoise(rand: () => number, period: number) {
  const lattice = new Float32Array(period * period).map(() => rand())
  const at = (x: number, y: number) => lattice[((y % period) + period) % period * period + (((x % period) + period) % period)] ?? 0
  return (u: number, v: number) => {
    const x = u * period
    const y = v * period
    const x0 = Math.floor(x)
    const y0 = Math.floor(y)
    const fx = x - x0
    const fy = y - y0
    const sx = fx * fx * (3 - 2 * fx)
    const sy = fy * fy * (3 - 2 * fy)
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx
    return a + (b - a) * sy
  }
}

let cached: DataTexture | null = null

export function getFabricDetailNormal(): DataTexture {
  if (cached) return cached
  const rand = mulberry32(20261208)
  const pile = periodicNoise(rand, 64) // fine pile grain
  const mottle = periodicNoise(rand, 8) // soft crush / brushing marks
  const height = new Float32Array(SIZE * SIZE)

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const u = x / SIZE
      const v = y / SIZE
      // Tight plain weave: two orthogonal periodic ridges.
      const weave = 0.5 + 0.25 * Math.sin(u * Math.PI * 2 * 48) * Math.sin(v * Math.PI * 2 * 48)
      height[y * SIZE + x] = weave * 0.35 + pile(u, v) * 0.45 + mottle(u, v) * 0.2
    }
  }

  const data = new Uint8Array(SIZE * SIZE * 4)
  const strength = 2.2
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const h = (xx: number, yy: number) => height[((yy + SIZE) % SIZE) * SIZE + ((xx + SIZE) % SIZE)] ?? 0
      const dx = (h(x + 1, y) - h(x - 1, y)) * strength
      const dy = (h(x, y + 1) - h(x, y - 1)) * strength
      const len = Math.hypot(dx, dy, 1)
      const i = (y * SIZE + x) * 4
      data[i] = Math.round(((-dx / len) * 0.5 + 0.5) * 255)
      data[i + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255)
      data[i + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255)
      data[i + 3] = 255
    }
  }

  const texture = new DataTexture(data, SIZE, SIZE, RGBAFormat)
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.colorSpace = NoColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  cached = texture
  return texture
}
