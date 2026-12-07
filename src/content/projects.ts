import type { StaticImageData } from 'next/image'
import homeApartmentJaksel from './assets/rooms/home-apartment-jaksel.jpg'
import homeLoftBandung from './assets/rooms/home-loft-bandung.jpg'
import homeTownhouseBsd from './assets/rooms/home-townhouse-bsd.jpg'
import homeTropicalKemang from './assets/rooms/home-tropical-kemang.jpg'

export type ProjectCategoryId = 'apartemen' | 'rumah-tropis' | 'townhouse' | 'studio-loft'

export type Project = {
  id: string
  code: string
  category: ProjectCategoryId
  categoryLabel: string
  title: string
  roomDimension: string
  city: string
  year: string
  sofaModel: string
  fabricName: string
  fabricCode: string
  swatchClass: string
  doorwayNote: string
  summary: string
  spatialChallenge: string
  materialOutcome: string
  image: StaticImageData
  alt: string
}

export const projectCategories: readonly { id: ProjectCategoryId | 'semua'; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'apartemen', label: 'Apartemen' },
  { id: 'rumah-tropis', label: 'Rumah tropis' },
  { id: 'townhouse', label: 'Townhouse' },
  { id: 'studio-loft', label: 'Studio loft' },
]

export const projects: readonly Project[] = [
  {
    id: 'jaksel-apt',
    code: 'PRJ-JKT-01',
    category: 'apartemen',
    categoryLabel: 'Apartemen',
    title: 'Apartemen Sudut 36 m²',
    roomDimension: 'Apartemen · Ruang 2.8×3.6m',
    city: 'Jakarta Selatan',
    year: '2026',
    sofaModel: 'SOVA Series 01 — 2-Seater (175 × 92 × 78 cm)',
    fabricName: 'Terracotta Clay Linen',
    fabricCode: 'SV-TC01',
    swatchClass: 'bg-swatch-terracotta',
    doorwayNote: 'Masuk lift barang 85 × 205 cm dengan modul kaki lepas',
    summary:
      'Masuk melalui lift barang standar berkat modul kaki lepas-pasang dan proporsi sandaran yang menjaga jalur sirkulasi ruang keluarga tetap lega.',
    spatialChallenge:
      'Koridor menuju unit berbelok 90° dengan lebar bersih 82 cm dan pencahayaan pagi dominan dari sisi jendela timur.',
    materialOutcome:
      'Warna Terracotta Clay menghangatkan lantai kayu muda sekaligus menahan pantulan cahaya pagi agar tidak tampak silau, dengan sisa sirkulasi 95 cm di depan meja kopi.',
    image: homeApartmentJaksel,
    alt: 'Sofa SOVA Terracotta Clay di sudut ruang tamu apartemen 36 meter persegi Jakarta Selatan dengan jendela cahaya pagi',
  },
  {
    id: 'kemang-house',
    code: 'PRJ-KMG-02',
    category: 'rumah-tropis',
    categoryLabel: 'Rumah Tropis',
    title: 'Rumah Tropis Kisi Jati',
    roomDimension: 'Rumah Tropis · Ruang 4.5×5.5m',
    city: 'Kemang, Jakarta',
    year: '2026',
    sofaModel: 'SOVA Series 01 — 3-Seater Lounge (250 × 96 × 78 cm)',
    fabricName: 'Oat Linen Alabaster',
    fabricCode: 'SV-OL02',
    swatchClass: 'bg-swatch-oat',
    doorwayNote: 'Pintu geser taman 140 cm, perakitan selesai dalam 20 menit',
    summary:
      'Kisi kayu jati vertikal dan lantai travertine berpadu dengan tenun Oat Linen matte yang mudah dirawat dari debu udara terbuka.',
    spatialChallenge:
      'Ruang keluarga semi-terbuka menghadap taman sehingga membutuhkan kain terang yang tidak cepat kusam oleh debu maupun cipratan hujan tipis.',
    materialOutcome:
      'Lapisan water-repellent 400 gsm menjaga permukaan Oat Linen tetap bersih cukup dengan penyedotan rutin mingguan dan lap tisu saat ada tumpahan minuman.',
    image: homeTropicalKemang,
    alt: 'Sofa SOVA Oat Linen di ruang tamu rumah tropis Kemang dengan kisi kayu jati dan lantai batu travertine',
  },
  {
    id: 'bsd-townhouse',
    code: 'PRJ-BSD-03',
    category: 'townhouse',
    categoryLabel: 'Townhouse',
    title: 'Townhouse Keluarga Muda',
    roomDimension: 'Townhouse · Ruang 3.5×4.2m',
    city: 'BSD City, Tangerang',
    year: '2026',
    sofaModel: 'SOVA Series 01 — 3-Seater Standar (220 × 92 × 78 cm)',
    fabricName: 'Terracotta Clay Linen',
    fabricCode: 'SV-TC01',
    swatchClass: 'bg-swatch-terracotta',
    doorwayNote: 'Pintu utama 80 × 205 cm, dirakit langsung di lantai satu',
    summary:
      'Dudukan busa kepadatan tinggi 32 kg/m³ menopang aktivitas rutin keluarga dan anak kecil dengan perlindungan serat anti-tumpahan 60 detik.',
    spatialChallenge:
      'Pemakaian intensif lebih dari 6 jam per hari oleh orang tua dan dua balita — membutuhkan dudukan anti-amblas serta kain bebas bahan kimia keras.',
    materialOutcome:
      'Kombinasi per baja sinuous jarak 10 cm dan kain bersertifikat OEKO-TEX Standard 100 memberi rasa aman untuk kulit anak sekaligus mudah dibersihkan tanpa bekas lingkaran.',
    image: homeTownhouseBsd,
    alt: 'Sofa SOVA Terracotta Clay di ruang keluarga townhouse minimalis BSD dengan karpet serat alami',
  },
  {
    id: 'bandung-loft',
    code: 'PRJ-BDG-04',
    category: 'studio-loft',
    categoryLabel: 'Studio Loft',
    title: 'Studio Loft Dataran Tinggi',
    roomDimension: 'Studio Loft · Ruang 4×6m',
    city: 'Bandung Utara',
    year: '2026',
    sofaModel: 'SOVA Series 01 — 3-Seater Standar (220 × 92 × 78 cm)',
    fabricName: 'Forest Moss Linen',
    fabricCode: 'SV-FM03',
    swatchClass: 'bg-swatch-moss',
    doorwayNote: 'Tangga mezzanine lebar 95 cm, diangkat berdua oleh armada SOVA',
    summary:
      'Rangka kayu solid kiln-dried dengan kadar air di bawah 12% tetap stabil di kelembapan dataran tinggi Bandung tanpa melengkung atau berjamur.',
    spatialChallenge:
      'Kelembapan udara malam hari mencapai 85% dengan dinding kaca tinggi menghadap pepohonan pinus yang kerap membuat kayu lunak cepat memuai.',
    materialOutcome:
      'Rangka jati & mahoni kiln-dried dengan sambungan tenon-mortise menjaga struktur tetap kokoh tanpa berderit, dipadukan tenun Forest Moss yang menyatu dengan lanskap luar.',
    image: homeLoftBandung,
    alt: 'Sofa SOVA nuansa Forest Charcoal di studio loft Bandung berjendela tinggi menghadap pepohonan pinus',
  },
]
