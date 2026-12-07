// Optimizes source models in assets-src/models into web-ready GLBs in public/models.
//
// lowline (Innerscene, CC0): separate fabric material → neutralize linen base colour so
//   runtime `material.color` reproduces the chosen fabric.
// velvet (FurniMesh): single baked atlas → split fabric/wood by hue, store the INVERTED fabric
//   mask in the base-colour ALPHA channel, neutralize fabric pixels, zero the (wrong) metalness,
//   decimate the 297k-tri AI mesh and normalize it to a 2.2 m wide sofa.
//
// All outputs: WebP textures (EXT_texture_webp) + quantized geometry (no WASM decoder, CSP-safe).
import { mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import {
  dedup,
  getBounds,
  prune,
  quantize,
  simplify,
  textureCompress,
  weld,
} from '@gltf-transform/functions'
import { MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'

const ROOT = process.cwd()
const SRC = join(ROOT, 'assets-src', 'models')
const OUT = join(ROOT, 'public', 'models')
const TARGET_MEAN = 214 // bright neutral so tint colour ≈ final colour

/** Lowline: whole texture is fabric → grayscale, lifted to TARGET_MEAN. */
async function neutralizeWhole(texture) {
  const input = Buffer.from(texture.getImage())
  const gray = sharp(input).grayscale()
  const { channels } = await gray.clone().stats()
  const mean = channels[0]?.mean ?? 128
  const out = await gray
    .linear((TARGET_MEAN / mean) * 0.55, TARGET_MEAN * 0.45)
    .toColourspace('srgb')
    .png()
    .toBuffer()
  texture.setImage(new Uint8Array(out)).setMimeType('image/png')
}

function smoothstep(e0, e1, x) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

function hsl(r, g, b) {
  const mx = Math.max(r, g, b)
  const mn = Math.min(r, g, b)
  const l = (mx + mn) / 2
  const d = mx - mn
  if (d === 0) return { h: 0, s: 0, l }
  let h
  if (mx === r) h = ((g - b) / d) % 6
  else if (mx === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  h *= 60
  if (h < 0) h += 360
  return { h, s: d / (1 - Math.abs(2 * l - 1)), l }
}

/**
 * Velvet atlas: fabric is olive/green (hue ≈ 45–100°), walnut is orange-brown (≈ 10–35°).
 * Fabric pixels → neutral grayscale (shading preserved), alpha = 1 (mask = 1).
 * Wood pixels keep their colour, alpha = 255 (mask = 0).
 */
async function splitFabricByHue(texture, targetMean = 192) {
  const { data, info } = await sharp(Buffer.from(texture.getImage()))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const n = info.width * info.height
  const mask = new Float32Array(n)
  const lum = new Float32Array(n)
  let sum = 0
  let weight = 0
  for (let i = 0; i < n; i++) {
    const r = data[i * 4] / 255
    const g = data[i * 4 + 1] / 255
    const b = data[i * 4 + 2] / 255
    const { h, s, l } = hsl(r, g, b)
    const hueIn = smoothstep(36, 46, h) * (1 - smoothstep(110, 130, h))
    const greenish = hueIn * smoothstep(0.06, 0.16, s) * smoothstep(0.03, 0.07, l)
    // Pale low-saturation texels (baked highlights / seam piping) read as white specks on the
    // walnut lip if left untinted: treat them as fabric.
    const paleSpeck = (1 - smoothstep(0.08, 0.18, s)) * smoothstep(0.32, 0.46, l)
    const m = Math.max(greenish, paleSpeck)
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    mask[i] = m
    lum[i] = y
    sum += y * m
    weight += m
  }
  const fabricMean = weight > 0 ? sum / weight : 0.25
  const gain = targetMean / 255 / fabricMean

  const out = Buffer.alloc(n * 4)
  for (let i = 0; i < n; i++) {
    const m = mask[i]
    // Keep weave/shading contrast: scale around the mean, lift to the target.
    const neutral = Math.min(1, Math.max(0, (lum[i] - fabricMean) * gain * 1.05 + targetMean / 255)) * 255
    for (let c = 0; c < 3; c++) {
      const original = data[i * 4 + c]
      out[i * 4 + c] = Math.round(original * (1 - m) + neutral * m)
    }
    // Inverted, never fully transparent: WebP encoders discard RGB under alpha = 0.
    // Shader reads fabric mask as (1 - alpha) * 255 / 254.
    out[i * 4 + 3] = Math.round(255 - 254 * m)
  }
  const png = await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer()
  texture.setImage(new Uint8Array(png)).setMimeType('image/png')
  console.log(`  fabric coverage ${((weight / n) * 100).toFixed(1)}%, fabric mean lum ${fabricMean.toFixed(3)}`)
}

/** glTF MR texture: G = roughness, B = metalness. The AI export marks everything metallic. */
async function zeroMetalness(texture) {
  const { data, info } = await sharp(Buffer.from(texture.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 0; i < info.width * info.height; i++) data[i * 4 + 2] = 0
  const png = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer()
  texture.setImage(new Uint8Array(png)).setMimeType('image/png')
}

/** Scale the scene so the sofa is `widthM` wide on X and stands on y = 0. */
function normalizeScale(widthM) {
  return (document) => {
    const scene = document.getRoot().getDefaultScene() ?? document.getRoot().listScenes()[0]
    const bbox = getBounds(scene)
    const width = bbox.max[0] - bbox.min[0]
    const s = widthM / width
    for (const node of scene.listChildren()) {
      const [x, y, z] = node.getScale()
      node.setScale([x * s, y * s, z * s])
      const [tx, ty, tz] = node.getTranslation()
      node.setTranslation([tx * s, ty * s - bbox.min[1] * s, tz * s])
    }
  }
}

const JOBS = [
  {
    input: 'lowline-three-seat-sofa.glb',
    output: 'sofa-lowline.glb',
    prepare: async (document) => {
      for (const texture of document.getRoot().listTextures()) {
        if (texture.getName() === 'linen_basecolor') await neutralizeWhole(texture)
      }
    },
    transforms: [],
    resize: [1024, 1024],
  },
  {
    input: 'velvet-walnut-sofa.glb',
    output: 'sofa-velvet-walnut.glb',
    prepare: async (document) => {
      for (const material of document.getRoot().listMaterials()) {
        material.setName('Velvet | fabric + walnut atlas')
        material.setMetallicFactor(0)
        const base = material.getBaseColorTexture()
        const mr = material.getMetallicRoughnessTexture()
        if (base) await splitFabricByHue(base)
        if (mr) await zeroMetalness(mr)
        // Mask lives in alpha; keep the material opaque.
        material.setAlphaMode('OPAQUE')
      }
    },
    transforms: [
      weld(),
      simplify({ simplifier: MeshoptSimplifier, ratio: 0.24, error: 0.0006 }),
      normalizeScale(2.2),
    ],
    resize: [2048, 2048],
  },
]

const only = process.argv[2]
mkdirSync(OUT, { recursive: true })
await MeshoptSimplifier.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)

for (const job of JOBS) {
  if (only && !job.output.includes(only)) continue
  const src = join(SRC, job.input)
  const dst = join(OUT, job.output)
  console.log(`${job.input}`)
  const document = await io.read(src)
  await job.prepare(document)
  await document.transform(
    ...job.transforms,
    dedup(),
    prune(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: job.resize, quality: 86 }),
    quantize(),
  )
  await io.write(dst, document)
  const tris = document
    .getRoot()
    .listMeshes()
    .flatMap((mesh) => mesh.listPrimitives())
    .reduce((total, prim) => total + (prim.getIndices()?.getCount() ?? 0) / 3, 0)
  console.log(
    `  -> ${job.output}: ${(statSync(src).size / 1048576).toFixed(2)} MB -> ${(statSync(dst).size / 1048576).toFixed(2)} MB, ${Math.round(tris)} tris`,
  )
}
