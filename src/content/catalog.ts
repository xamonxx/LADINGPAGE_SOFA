import type { StaticImageData } from 'next/image'
import sofaForestMoss from './assets/fabrics/sofa-forest-moss.jpg'
import sofaOatLinen from './assets/fabrics/sofa-oat-linen.jpg'
import sofaStoneSlate from './assets/fabrics/sofa-stone-slate.jpg'
import sofaTerracotta from './assets/fabrics/sofa-terracotta.jpg'
import sofaUmberEarth from './assets/fabrics/sofa-umber-earth.jpg'
import renderForestMoss from './assets/renders/sofa-forest-moss.webp'
import renderOatLinen from './assets/renders/sofa-oat-linen.webp'
import renderStoneSlate from './assets/renders/sofa-stone-slate.webp'
import renderTerracotta from './assets/renders/sofa-terracotta.webp'
import renderUmberEarth from './assets/renders/sofa-umber-earth.webp'
import { FABRIC_IDS, FABRIC_NAMES, isFabricId, type FabricId } from './fabric-ids'

/**
 * SOVA Series 01 catalogue. Prices, codes and weave specs come from the existing
 * configurator data (client-provided); colours are sampled from the product photos.
 */

export { FABRIC_IDS, FABRIC_NAMES, isFabricId, type FabricId }

/** All studio renders share this frame (see scripts/convert-renders.mjs). */
export const RENDER_ASPECT = '35 / 12'

export const DEFAULT_FABRIC: FabricId = 'terracotta'
export const FABRIC_PARAM = 'fabric'

export type Fabric = {
  id: FabricId
  code: string
  name: string
  tone: string
  /** Short editorial line for the collection showcase. */
  story: string
  weave: string
  weight: string
  traits: readonly string[]
  priceBaseIdr: number
  /** Tint applied to the neutral 3D fabric texture (sampled from photography). */
  tintHex: string
  /** Text colour that reads on top of the swatch. */
  onSwatch: 'light' | 'dark'
  swatchClass: string
  photo: StaticImageData
  /** Studio render of the curved walnut model (WebP, normalized to RENDER_ASPECT). */
  render: StaticImageData
  /** Render backdrop colour, used to letterbox the render seamlessly. */
  renderBg: string
  /**
   * The render's first and last pixel rows, sampled at 9 evenly spaced points
   * (studio vignette). A full-bleed panel paints these as horizontal gradients
   * above and below the render so its faded top/bottom edges continue seamlessly.
   */
  renderEdges: { top: readonly string[]; bottom: readonly string[] }
  cutoutSrc: string
  alt: string
  /** object-position used for macro texture crops of the product photo. */
  macroFocus: string
}

export const fabrics: readonly Fabric[] = [
  {
    id: 'terracotta',
    code: 'SV-TC01',
    name: 'Terracotta Clay',
    tone: 'Hangat mineral',
    story: 'Merah tanah liat yang menghangatkan lantai kayu muda dan cahaya pagi.',
    weave: 'Tenun basketweave',
    weight: '420 gsm',
    traits: ['Serat rapat', 'Water-repellent', 'Tahan pudar'],
    priceBaseIdr: 14500000,
    tintHex: '#b5693f',
    onSwatch: 'light',
    swatchClass: 'bg-swatch-terracotta',
    photo: sofaTerracotta,
    render: renderTerracotta,
    renderBg: '#c5bcb2',
    renderEdges: {
      top: ['#b5aca0', '#beb7ac', '#ccc3bb', '#d3c9c2', '#d7cdc7', '#d5cbc4', '#cfc6be', '#c4bbb2', '#bab0a6'],
      bottom: ['#c9bfb7', '#c9bfb7', '#cec6bd', '#d2cac4', '#d6cec7', '#d8d0c8', '#d9d1c9', '#d9d2c9', '#d9d1c9'],
    },
    cutoutSrc: '/images/cutouts/sofa-terracotta-cutout.png',
    alt: 'Sofa SOVA Series 01 tiga dudukan berlapis kain Terracotta Clay dengan rangka kaki kayu solid',
    macroFocus: '42% 58%',
  },
  {
    id: 'oat-linen',
    code: 'SV-OL02',
    name: 'Oat Linen',
    tone: 'Netral alabaster',
    story: 'Slub alami yang tenang, menyatu dengan dinding kapur dan travertine.',
    weave: 'Tenun slub alami',
    weight: '400 gsm',
    traits: ['Matte', 'Water-repellent', 'Mudah dirawat'],
    priceBaseIdr: 13900000,
    tintHex: '#d6ccb9',
    onSwatch: 'dark',
    swatchClass: 'bg-swatch-oat',
    photo: sofaOatLinen,
    render: renderOatLinen,
    renderBg: '#bcb4ac',
    renderEdges: {
      top: ['#a99e96', '#b6aba6', '#bfb4af', '#c1b7b1', '#c1b7b1', '#beb3ae', '#bab0aa', '#b3aba2', '#aca49b'],
      bottom: ['#ded7d3', '#dbd4cd', '#d7cfc8', '#d1cbc4', '#ccc6bf', '#cac2ba', '#c4bcb4', '#c0b7b1', '#bbb3ac'],
    },
    cutoutSrc: '/images/cutouts/sofa-oat-linen-cutout.png',
    alt: 'Sofa SOVA Series 01 tiga dudukan berlapis kain Oat Linen krem dengan rangka kaki kayu solid',
    macroFocus: '45% 55%',
  },
  {
    id: 'forest-moss',
    code: 'SV-FM03',
    name: 'Forest Moss',
    tone: 'Gelap organik',
    story: 'Hijau zaitun gelap untuk ruang yang menghadap pepohonan.',
    weave: 'Tenun melange',
    weight: '430 gsm',
    traits: ['Martindale 45.000', 'Tahan gesek', 'Water-repellent'],
    priceBaseIdr: 14500000,
    tintHex: '#5b5d47',
    onSwatch: 'light',
    swatchClass: 'bg-swatch-moss',
    photo: sofaForestMoss,
    render: renderForestMoss,
    renderBg: '#c2bab1',
    renderEdges: {
      top: ['#c0b6af', '#c9bfb6', '#d1c9c0', '#d1c9c1', '#cdc7bd', '#c8c0b5', '#c0b6af', '#b6aea5', '#aca49b'],
      bottom: ['#e1d9d3', '#dfd7d1', '#dbd3cc', '#d6cec7', '#d1c9c1', '#cac2ba', '#c4bab4', '#bbb3aa', '#bab2a9'],
    },
    cutoutSrc: '/images/cutouts/sofa-forest-moss-cutout.png',
    alt: 'Sofa SOVA Series 01 tiga dudukan berlapis kain Forest Moss hijau zaitun dengan rangka kaki kayu solid',
    macroFocus: '44% 56%',
  },
  {
    id: 'stone-slate',
    code: 'SV-SS04',
    name: 'Stone Slate',
    tone: 'Abu arsitektural',
    story: 'Abu hangat yang netral terhadap beton, kaca, dan baja.',
    weave: 'Tenun twill rapat',
    weight: '420 gsm',
    traits: ['Tahan sinar matahari', 'Water-repellent', 'Netral'],
    priceBaseIdr: 13900000,
    tintHex: '#8a857a',
    onSwatch: 'light',
    swatchClass: 'bg-swatch-slate',
    photo: sofaStoneSlate,
    render: renderStoneSlate,
    renderBg: '#c5baaf',
    renderEdges: {
      top: ['#b6a69a', '#c4b7ac', '#c9c0b6', '#ccc2b8', '#ccc2b8', '#c8bfb5', '#c7b8af', '#bfb4a7', '#b9ac9e'],
      bottom: ['#e8e2db', '#e5ddd6', '#dfd7d1', '#dad1cb', '#d5cbc4', '#d2c8c0', '#cdc5bc', '#c9bfb7', '#bfb6ae'],
    },
    cutoutSrc: '/images/cutouts/sofa-stone-slate-cutout.png',
    alt: 'Sofa SOVA Series 01 tiga dudukan berlapis kain Stone Slate abu hangat dengan rangka kaki kayu solid',
    macroFocus: '46% 57%',
  },
  {
    id: 'umber-earth',
    code: 'SV-UE05',
    name: 'Umber Earth',
    tone: 'Cokelat panggang',
    story: 'Cokelat panggang yang memaafkan bulu dan jejak keseharian.',
    weave: 'Tenun heavyweight',
    weight: '440 gsm',
    traits: ['Ramah hewan peliharaan', 'Water-repellent', 'Tebal'],
    priceBaseIdr: 14900000,
    tintHex: '#6a4835',
    onSwatch: 'light',
    swatchClass: 'bg-swatch-umber',
    photo: sofaUmberEarth,
    render: renderUmberEarth,
    renderBg: '#c6beb6',
    renderEdges: {
      top: ['#beb4ac', '#c9c0b9', '#d0c8c1', '#d0c8c1', '#ccc5bc', '#c9bfb7', '#c2b8b0', '#bbb3a9', '#b3aca0'],
      bottom: ['#e7dedb', '#e3dbd5', '#e0d8d2', '#dad2cc', '#d3cbc5', '#d0c8c1', '#c9c0b9', '#c5bbb3', '#c3b9b1'],
    },
    cutoutSrc: '/images/cutouts/sofa-umber-earth-cutout.png',
    alt: 'Sofa SOVA Series 01 tiga dudukan berlapis kain Umber Earth cokelat dengan rangka kaki kayu solid',
    macroFocus: '43% 57%',
  },
]

export function getFabric(id: FabricId): Fabric {
  return fabrics.find((fabric) => fabric.id === id) ?? (fabrics[0] as Fabric)
}

export const SIZE_IDS = ['2-seater', '3-seater', '3-seater-plus'] as const
export type SizeId = (typeof SIZE_IDS)[number]

export function isSizeId(value: string): value is SizeId {
  return (SIZE_IDS as readonly string[]).includes(value)
}

export const DEFAULT_SIZE: SizeId = '3-seater'
export const SIZE_PARAM = 'ukuran'

export type SofaSize = {
  id: SizeId
  label: string
  widthCm: number
  depthCm: number
  heightCm: number
  seatHeightCm: number
  minDoorCm: number
  priceDeltaIdr: number
}

export const sofaSizes: readonly SofaSize[] = [
  {
    id: '2-seater',
    label: '2-Seater',
    widthCm: 175,
    depthCm: 92,
    heightCm: 78,
    seatHeightCm: 43,
    minDoorCm: 72,
    priceDeltaIdr: -2000000,
  },
  {
    id: '3-seater',
    label: '3-Seater',
    widthCm: 220,
    depthCm: 92,
    heightCm: 78,
    seatHeightCm: 43,
    minDoorCm: 72,
    priceDeltaIdr: 0,
  },
  {
    id: '3-seater-plus',
    label: 'Lounge',
    widthCm: 250,
    depthCm: 96,
    heightCm: 78,
    seatHeightCm: 43,
    minDoorCm: 76,
    priceDeltaIdr: 2400000,
  },
]

export function getSize(id: SizeId): SofaSize {
  return sofaSizes.find((size) => size.id === id) ?? (sofaSizes[1] as SofaSize)
}

export function priceFor(fabricId: FabricId, sizeId: SizeId): number {
  return getFabric(fabricId).priceBaseIdr + getSize(sizeId).priceDeltaIdr
}

export function formatIdr(amount: number): string {
  return `Rp ${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`
}

export const priceRange = (() => {
  const all = fabrics.flatMap((fabric) => sofaSizes.map((size) => priceFor(fabric.id, size.id)))
  return { low: Math.min(...all), high: Math.max(...all) }
})()

export const productLine = {
  name: 'Series 01',
  fullName: 'SOVA Series 01',
  description:
    'Sofa berangka kayu solid kiln-dried dengan busa kepadatan tinggi dan kain tenun water-repellent, dalam tiga ukuran dan lima warna kain.',
} as const
