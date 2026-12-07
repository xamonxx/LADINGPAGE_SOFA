import { existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const ROOT = process.cwd()
const OUT_DIR = join(ROOT, 'public', 'images', 'cutouts')
mkdirSync(OUT_DIR, { recursive: true })

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)))
}

/**
 * Flood-fills background from image borders, cleans 1px speckles,
 * feathers alpha smoothly, and decontaminates boundary pixels.
 */
async function floodFillCutout({
  srcPath,
  outPath,
  isBackgroundPixel,
  extraPreservePixel,
  blurRadius = 1.2,
  defringeBgRgb = null,
}) {
  const { data, info } = await sharp(srcPath)
    .raw()
    .toBuffer({ resolveWithObject: true })
  const w = info.width
  const h = info.height
  const ch = info.channels

  const bgMask = new Uint8Array(w * h)
  const queue = new Int32Array(w * h)
  let head = 0
  let tail = 0

  function tryPush(idx) {
    if (bgMask[idx] !== 0) return
    const x = idx % w
    const y = (idx - x) / w
    const o = idx * ch
    const r = data[o]
    const g = data[o + 1]
    const b = data[o + 2]
    if (extraPreservePixel && extraPreservePixel(x, y, w, h, r, g, b, idx)) {
      return
    }
    if (isBackgroundPixel(x, y, w, h, r, g, b, idx)) {
      bgMask[idx] = 1
      queue[tail++] = idx
    }
  }

  for (let x = 0; x < w; x++) {
    tryPush(x)
    tryPush((h - 1) * w + x)
  }
  for (let y = 0; y < h; y++) {
    tryPush(y * w)
    tryPush(y * w + (w - 1))
  }

  while (head < tail) {
    const idx = queue[head++]
    const x = idx % w
    const y = (idx - x) / w
    if (x > 0) tryPush(idx - 1)
    if (x < w - 1) tryPush(idx + 1)
    if (y > 0) tryPush(idx - w)
    if (y < h - 1) tryPush(idx + w)
  }

  // Clear tiny isolated 1px foreground specks left outside the main silhouette
  const cleanedBg = Uint8Array.from(bgMask)
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x
      if (bgMask[idx] === 0) {
        const bgNeighbors =
          bgMask[idx - 1] +
          bgMask[idx + 1] +
          bgMask[idx - w] +
          bgMask[idx + w]
        if (bgNeighbors >= 3) {
          cleanedBg[idx] = 1
        }
      }
    }
  }

  // Raw alpha with subtle 1px inward edge softening before Gaussian blur
  const rawAlpha = Buffer.alloc(w * h)
  for (let i = 0; i < w * h; i++) {
    rawAlpha[i] = cleanedBg[i] === 1 ? 0 : 255
  }

  const eroded = Buffer.from(rawAlpha)
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x
      if (rawAlpha[idx] === 255) {
        if (
          rawAlpha[idx - 1] === 0 ||
          rawAlpha[idx + 1] === 0 ||
          rawAlpha[idx - w] === 0 ||
          rawAlpha[idx + w] === 0
        ) {
          eroded[idx] = 140
        }
      }
    }
  }

  const softAlpha = await sharp(eroded, { raw: { width: w, height: h, channels: 1 } })
    .toColourspace('b-w')
    .blur(blurRadius)
    .raw()
    .toBuffer({ resolveWithObject: true })
  const aCh = softAlpha.info.channels

  const rgba = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) {
    const o = i * ch
    const outO = i * 4
    let r = data[o]
    let g = data[o + 1]
    let b = data[o + 2]
    const alpha = softAlpha.data[i * aCh]

    if (defringeBgRgb && alpha > 10 && alpha < 235) {
      const aNorm = alpha / 255
      r = clampByte((r - (1 - aNorm) * defringeBgRgb[0]) / Math.max(0.35, aNorm))
      g = clampByte((g - (1 - aNorm) * defringeBgRgb[1]) / Math.max(0.35, aNorm))
      b = clampByte((b - (1 - aNorm) * defringeBgRgb[2]) / Math.max(0.35, aNorm))
    }

    rgba[outO] = r
    rgba[outO + 1] = g
    rgba[outO + 2] = b
    rgba[outO + 3] = alpha < 6 ? 0 : alpha > 248 ? 255 : alpha
  }

  await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
    .png({ compressionLevel: 9, palette: false })
    .toFile(outPath)
}

async function generateStudio3QuarterCutouts() {
  const dir = join(ROOT, 'src', 'content', 'assets', 'fabrics')
  const oatPath = join(dir, 'sofa-oat-linen.jpg')
  const terraPath = join(dir, 'sofa-terracotta.jpg')
  const mossPath = join(dir, 'sofa-forest-moss.jpg')
  const slatePath = join(dir, 'sofa-stone-slate.jpg')
  const umberPath = join(dir, 'sofa-umber-earth.jpg')

  const oat = await sharp(oatPath).raw().toBuffer({ resolveWithObject: true })
  const w = oat.info.width
  const h = oat.info.height
  const ch = oat.info.channels

  const terra = await sharp(terraPath).resize(w, h).raw().toBuffer()
  const moss = await sharp(mossPath).resize(w, h).raw().toBuffer()
  const slate = await sharp(slatePath).resize(w, h).raw().toBuffer()

  const diffScores = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const o = i * ch
    const br = oat.data[o]
    const bg = oat.data[o + 1]
    const bb = oat.data[o + 2]
    const tr = terra[o]
    const tb = terra[o + 2]
    const mr = moss[o]
    const mg = moss[o + 1]
    const sr = slate[o]
    const sg = slate[o + 1]
    const sb = slate[o + 2]

    const dTerra =
      Math.abs(tr - tb - (br - bb)) +
      Math.abs(tr - br) * 0.45 +
      Math.abs(tb - bb) * 0.45
    const dMoss = Math.abs(mg - mr - (bg - br)) + Math.abs(br - mr) * 0.45
    const dSlate = Math.abs(br - sr) + Math.abs(bg - sg) + Math.abs(bb - sb)
    diffScores[i] = dTerra * 0.45 + dMoss * 0.45 + dSlate * 0.4
  }

  // Distinguish rich amber-brown teak wood from neutral grey/beige floor cast shadow
  function isTeakWood(r, g, b, lum) {
    const rbDiff = r - b
    const rgDiff = r - g
    const rbRatio = r / Math.max(1, b)
    return lum < 176 && rbDiff >= 22 && rgDiff >= 11 && rbRatio >= 1.46
  }

  // Stricter amber-wood check strictly below the rail so warm floor shadow flecks beside legs are removed
  function isTeakLegWood(r, g, b, lum) {
    const rbDiff = r - b
    const rgDiff = r - g
    const rbRatio = r / Math.max(1, b)
    return lum < 168 && rbDiff >= 28 && rgDiff >= 15 && rbRatio >= 1.65
  }

  // Exact bottom edge of the 3/4 sofa's horizontal teak wood rail (normalized to image dims)
  function railBottomY(x, width, height) {
    const nx = x / width
    const cornerX = 412 / 1440
    if (nx <= cornerX) {
      const t = Math.max(0, (nx - 186 / 1440) / (cornerX - 186 / 1440))
      return height * ((572 + t * (630 - 572)) / 804)
    }
    const t = Math.min(1, (nx - cornerX) / (1268 / 1440 - cornerX))
    return height * ((630 - t * (630 - 530)) / 804)
  }

  // Exact tapered bounds [topLeftX, topRightX, botLeftX, botRightX, topY, botY] for the 4 teak legs
  const legZones3Q = [
    [188 / 1440, 222 / 1440, 192 / 1440, 210 / 1440, 572 / 804, 648 / 804],
    [394 / 1440, 434 / 1440, 401 / 1440, 424 / 1440, 626 / 804, 722 / 804],
    [872 / 1440, 905 / 1440, 880 / 1440, 899 / 1440, 570 / 804, 656 / 804],
    [1242 / 1440, 1272 / 1440, 1252 / 1440, 1268 / 1440, 528 / 804, 606 / 804],
  ]

  function isInside3QLegZone(x, y, width, height) {
    const nx = x / width
    const ny = y / height
    for (const [tl, tr, bl, br, topY, botY] of legZones3Q) {
      if (ny < topY - 0.01 || ny > botY) continue
      const t = Math.max(0, Math.min(1, (ny - topY) / Math.max(0.01, botY - topY)))
      const minX = tl + (bl - tl) * t
      const maxX = tr + (br - tr) * t
      if (nx >= minX && nx <= maxX) return true
    }
    return false
  }

  const isBg = (x, y, width, height, _r, _g, _b, idx) => {
    const o = idx * ch
    const r = oat.data[o]
    const g = oat.data[o + 1]
    const b = oat.data[o + 2]
    const lum = 0.299 * r + 0.587 * g + 0.114 * b

    // Hard outer studio wall margins
    if (x < width * 0.105 || x > width * 0.892 || y < height * 0.19 || y > height * 0.905) {
      return true
    }

    // Left-side floor shadow below back-left armrest edge is always background
    if (x < width * (184 / 1440) && y > height * (535 / 804)) {
      return true
    }

    const rBot = railBottomY(x, width, height)

    // Below the horizontal teak rail: ONLY the 4 tapered teak wooden legs exist — never floor shadow!
    if (y > rBot) {
      if (isInside3QLegZone(x, y, width, height) && isTeakLegWood(r, g, b, lum)) {
        return false
      }
      return true
    }

    // Above/along the teak rail: upholstery diff or teak wood rail
    if (diffScores[idx] > 26) {
      return false
    }
    if (y > height * 0.54 && isTeakWood(r, g, b, lum)) {
      return false
    }
    return true
  }

  const preserveUpholstery = (x, y, width, height, _r, _g, _b, idx) => {
    const rBot = railBottomY(x, width, height)
    const o = idx * ch
    const r = oat.data[o]
    const g = oat.data[o + 1]
    const b = oat.data[o + 2]
    const lum = 0.299 * r + 0.587 * g + 0.114 * b

    // Strictly protect upholstery ONLY above the wooden rail bottom edge
    if (
      x > width * 0.11 &&
      x < width * 0.89 &&
      y > height * 0.21 &&
      y <= rBot &&
      !(x < width * (184 / 1440) && y > height * (535 / 804)) &&
      diffScores[idx] > 30
    ) {
      return true
    }

    // Protect teak rail cleanly
    if (
      x > width * (184 / 1440) &&
      x < width * (1274 / 1440) &&
      y > height * 0.54 &&
      y <= rBot + 1 &&
      isTeakWood(r, g, b, lum)
    ) {
      return true
    }

    // Protect the 4 tapered teak legs cleanly without floor shadow specks
    if (y > rBot && isInside3QLegZone(x, y, width, height) && isTeakLegWood(r, g, b, lum)) {
      return true
    }

    return false
  }

  const jobs = [
    [terraPath, join(OUT_DIR, 'sofa-terracotta-cutout.png')],
    [oatPath, join(OUT_DIR, 'sofa-oat-linen-cutout.png')],
    [mossPath, join(OUT_DIR, 'sofa-forest-moss-cutout.png')],
    [slatePath, join(OUT_DIR, 'sofa-stone-slate-cutout.png')],
    [umberPath, join(OUT_DIR, 'sofa-umber-earth-cutout.png')],
    [
      join(ROOT, 'src', 'content', 'assets', 'craft', 'sofa-anatomy.jpg'),
      join(OUT_DIR, 'sofa-anatomy-cutout.png'),
    ],
  ]

  for (const [srcPath, outPath] of jobs) {
    if (!existsSync(srcPath)) continue
    await floodFillCutout({
      srcPath,
      outPath,
      isBackgroundPixel: isBg,
      extraPreservePixel: preserveUpholstery,
      blurRadius: 1.2,
      defringeBgRgb: [232, 228, 220],
    })
  }
}

async function generateHeroCutout() {
  const heroSrc = join(ROOT, 'assets-src', 'images', 'hero-sofa.jpg')
  const heroOut = join(OUT_DIR, 'hero-sofa-cutout.png')
  if (!existsSync(heroSrc)) return

  // Exact tapered bounds for all 5 wooden legs so top joints stay solidly attached to the rail
  // Format: [topLeftX, topRightX, botLeftX, botRightX, bottomY] in 1440x804 coordinates
  const heroLegs = [
    [228 / 1440, 255 / 1440, 232 / 1440, 250 / 1440, 695 / 804], // front-left
    [291 / 1440, 312 / 1440, 294 / 1440, 309 / 1440, 646 / 804], // back-left
    [708 / 1440, 733 / 1440, 711 / 1440, 730 / 1440, 695 / 804], // center
    [1128 / 1440, 1149 / 1440, 1131 / 1440, 1146 / 1440, 646 / 804], // back-right
    [1187 / 1440, 1213 / 1440, 1191 / 1440, 1209 / 1440, 695 / 804], // front-right
  ]

  const railTopFrac = 562 / 804
  const railBottomFrac = 593 / 804

  function isInsideHeroLeg(x, y, width, height) {
    const nx = x / width
    const ny = y / height
    if (ny < railBottomFrac - 0.015) return false
    for (const [tl, tr, bl, br, botY] of heroLegs) {
      if (ny > botY) continue
      const t = Math.max(0, Math.min(1, (ny - railBottomFrac) / Math.max(0.01, botY - railBottomFrac)))
      const minX = tl + (bl - tl) * t
      const maxX = tr + (br - tr) * t
      if (nx >= minX && nx <= maxX) return true
    }
    return false
  }

  await floodFillCutout({
    srcPath: heroSrc,
    outPath: heroOut,
    isBackgroundPixel: (x, y, width, height, r, g, b) => {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b
      const warmWood = r - b

      if (x < width * 0.095 || x > width * 0.905 || y < height * 0.32 || y > height * 0.875) {
        return true
      }

      // Above rail: cool dark forest studio backdrop
      if (y < height * railTopFrac) {
        return warmWood < 16 && lum < 120
      }

      // Along the wooden rail & its shaded underside bevel (y = 562..593)
      if (y <= height * railBottomFrac) {
        const nx = x / width
        // Outside left/right ends of the tapered teak rail
        if (nx < 160 / 1440 || nx > 1280 / 1440) return true
        // Cool greenish studio background peeking beside the tapered bevel corners
        if (g > r + 4 && lum > 35) return true
        return false
      }

      // Below rail (y > 593): ONLY the 5 tapered wooden legs are foreground
      if (isInsideHeroLeg(x, y, width, height)) {
        // Trim any cool-green floor pixel at the very bottom rounded tip
        if (g > r + 4 && lum > 36) return true
        return false
      }

      return true
    },
    extraPreservePixel: (x, y, width, height, r, g, b) => {
      const warmWood = r - b
      // Protect terracotta fabric
      if (y > height * 0.34 && y < height * railTopFrac && warmWood > 24 && r > g + 8) {
        return true
      }
      // Solidly protect entire wooden rail + shaded underside bevel so leg joints NEVER detach
      const nx = x / width
      if (
        y >= height * railTopFrac &&
        y <= height * railBottomFrac &&
        nx >= 166 / 1440 &&
        nx <= 1274 / 1440 &&
        !(g > r + 4 && (r + g + b) / 3 > 38)
      ) {
        return true
      }
      // Solidly protect all 5 tapered wooden leg shafts right from the rail underside
      if (y >= height * (railBottomFrac - 0.01) && isInsideHeroLeg(x, y, width, height)) {
        if (!(g > r + 4 && (r + g + b) / 3 > 38)) {
          return true
        }
      }
      return false
    },
    blurRadius: 0.9,
    defringeBgRgb: [28, 38, 33],
  })
}

async function exportPublicBackgrounds() {
  const forestSrc = join(ROOT, 'assets-src', 'images', 'hero-forest-bg.jpg')
  const forestOut = join(ROOT, 'public', 'images', 'hero-forest-bg.jpg')
  if (!existsSync(forestSrc)) return

  await sharp(forestSrc)
    .resize({ width: 1920, withoutEnlargement: false })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(forestOut)
}

async function main() {
  await exportPublicBackgrounds()
  await generateStudio3QuarterCutouts()
  await generateHeroCutout()
  console.log('Generated public hero background and transparent PNG cutouts in public/images/')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
