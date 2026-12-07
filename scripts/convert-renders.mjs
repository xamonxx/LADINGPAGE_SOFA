// Converts the studio product renders (assets-src/renders/*.jpg) into WebP for the site.
// Source images have slightly different aspect ratios (2.65–2.92 : 1); every render is
// normalized onto the same 35:12 canvas by extending its own (smooth) backdrop left/right,
// so switching fabrics never changes the frame and no part of the sofa is cropped.
import { mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const ROOT = process.cwd()
const SRC = join(ROOT, 'assets-src', 'renders')
const OUT = join(ROOT, 'src', 'content', 'assets', 'renders')

const HEIGHT = 1200
const WIDTH = Math.round((HEIGHT * 35) / 12) // 3500

const RENDERS = {
  'Gemini_Generated_Image_2wv0wm2wv0wm2wv0.jpg': 'terracotta',
  'Gemini_Generated_Image_a6vfiza6vfiza6vf.jpg': 'oat-linen',
  'Gemini_Generated_Image_v4u3njv4u3njv4u3.jpg': 'forest-moss',
  'Gemini_Generated_Image_m0gfddm0gfddm0gf.jpg': 'stone-slate',
  'Gemini_Generated_Image_21b2h021b2h021b2.jpg': 'umber-earth',
}

mkdirSync(OUT, { recursive: true })

for (const [file, fabric] of Object.entries(RENDERS)) {
  const resized = await sharp(join(SRC, file)).resize({ height: HEIGHT }).toBuffer()
  const { width } = await sharp(resized).metadata()
  const extra = WIDTH - width
  let pipeline = sharp(resized)
  if (extra > 0) {
    const left = Math.floor(extra / 2)
    pipeline = pipeline.extend({ left, right: extra - left, extendWith: 'copy' })
  } else if (extra < 0) {
    pipeline = pipeline.extract({ left: Math.floor(-extra / 2), top: 0, width: WIDTH, height: HEIGHT })
  }
  const normalized = await pipeline.toBuffer()

  // Backdrop colour (average of the corners) so letterboxing blends on narrow screens.
  const corners = await Promise.all(
    [
      [0, 0],
      [WIDTH - 40, 0],
      [0, HEIGHT - 40],
      [WIDTH - 40, HEIGHT - 40],
    ].map(([left, top]) =>
      sharp(normalized).extract({ left, top, width: 40, height: 40 }).resize(1, 1).raw().toBuffer(),
    ),
  )
  const avg = [0, 1, 2].map((c) => Math.round(corners.reduce((s, b) => s + (b[c] ?? 0), 0) / corners.length))
  const hex = `#${avg.map((v) => v.toString(16).padStart(2, '0')).join('')}`

  const out = join(OUT, `sofa-${fabric}.webp`)
  await sharp(normalized).webp({ quality: 82, effort: 6 }).toFile(out)
  console.log(`${fabric.padEnd(12)} ${width}px -> ${WIDTH}x${HEIGHT}  ${(statSync(out).size / 1024).toFixed(0)} KB  bg ${hex}`)
}
