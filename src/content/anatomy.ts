import { getClaim } from './claims'

export type AnatomyLayer = {
  id: 'frame' | 'springs' | 'foam' | 'upholstery'
  number: string
  title: string
  layerName: string
  metric: string
  summary: string
  detail: string
  sourceNote: string
  /** Hotspot position on the craft photo (percent). */
  xPercent: number
  yPercent: number
}

export function getAnatomyLayers(): readonly AnatomyLayer[] {
  const wood = getClaim('kiln-dried-wood')
  const frameWarranty = getClaim('frame-warranty')
  const foamDensity = getClaim('foam-density')
  const foamWarranty = getClaim('foam-warranty')
  const oekoTex = getClaim('oeko-tex-certified')
  const liquid = getClaim('liquid-repellent-60s')

  return [
    {
      id: 'frame',
      number: 'Lapisan 01',
      title: 'Rangka Kayu Jati & Mahoni Kiln-Dried',
      layerName: 'Rangka Utama',
      metric: wood ? wood.value : 'Kiln-Dried',
      summary:
        'Kayu solid dikeringkan dalam oven kiln hingga kadar air di bawah 12% agar tidak melengkung, retak, atau diserang rayap.',
      detail:
        'Sambungan tenon-mortise diperkuat blok sudut dan sekrup baja. Bukan particle board atau kayu sengon lunak.',
      sourceNote: frameWarranty
        ? `${frameWarranty.text} ${frameWarranty.value} tanpa syarat tersembunyi.`
        : 'Struktur rangka solid bergaransi resmi.',
      xPercent: 34,
      yPercent: 74,
    },
    {
      id: 'springs',
      number: 'Lapisan 02',
      title: 'Per Baja Sinuous & Webbing Elastis',
      layerName: 'Suspensi Dudukan',
      metric: 'Baja karbon 3.8 mm',
      summary:
        'Pegas zigzag baja karbon tinggi dipasang dengan jarak rapat tiap 10 cm dan dikunci klip nilon peredam suara.',
      detail:
        'Menjaga daya lenting seimbang tanpa amblas ke tengah meski diduduki tiga orang dewasa setiap hari.',
      sourceNote: 'Klip peredam mencegah bunyi berderit saat berubah posisi duduk.',
      xPercent: 61,
      yPercent: 65,
    },
    {
      id: 'foam',
      number: 'Lapisan 03',
      title: 'Busa High-Density Multi-Layer',
      layerName: 'Inti Dudukan',
      metric: foamDensity ? foamDensity.value : 'High-Density',
      summary:
        'Kombinasi busa inti kepadatan tinggi 32 kg/m3 dengan lapisan dacron silikon lembut di permukaan atas.',
      detail:
        'Menahan bentuk dudukan agar tidak meninggalkan cekungan permanen setelah enam bulan pemakaian harian.',
      sourceNote: foamWarranty
        ? `${foamWarranty.text} ${foamWarranty.value} untuk penurunan daya pantul.`
        : 'Diuji untuk beban duduk jangka panjang.',
      xPercent: 49,
      yPercent: 54,
    },
    {
      id: 'upholstery',
      number: 'Lapisan 04',
      title: 'Kain Tenun Rapat Water-Repellent',
      layerName: 'Pelapis Luar',
      metric: liquid ? `Tahan cairan ${liquid.value}` : 'Water-Repellent',
      summary:
        'Tenun bertekstur linen dengan perlakuan penolak cairan sehingga tumpahan kopi tidak langsung meresap.',
      detail:
        'Cukup ditepuk perlahan memakai tisu kering atau kain mikrofiber tanpa meninggalkan bekas lingkaran.',
      sourceNote: oekoTex
        ? `${oekoTex.value} — aman untuk kulit anak dan hewan peliharaan.`
        : 'Bebas zat berbahaya untuk kontak kulit harian.',
      xPercent: 24,
      yPercent: 49,
    },
  ]
}
