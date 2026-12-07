export const siteConfig = {
  brandName: 'SOVA',
  tagline: 'Sofa Berangka Kayu Solid & Kain Anti-Noda Bersertifikat',
  description:
    'Sofa berangka kayu jati dan mahoni kiln-dried dengan busa kepadatan tinggi 32 kg/m3, kain tenun water-repellent bersertifikat, dan uji coba 14 hari di rumah Anda.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sova.id',
  locale: 'id_ID',
  themeColor: '#e9e3da',
  whatsappNumber: '6281180007420',
  whatsappDisplay: '+62 811-8000-7420',
  email: 'halo@sova.id',
  showroom: {
    name: 'SOVA Living Studio — Kemang',
    streetAddress: 'Jl. Kemang Timur No. 48, Bangka, Mampang Prapatan',
    locality: 'Jakarta Selatan',
    region: 'DKI Jakarta',
    postalCode: '12730',
    country: 'ID',
    hoursDisplay: 'Selasa – Minggu, 10.00 – 19.00 WIB (Senin tutup)',
    openingHoursSpec: [
      {
        dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '10:00',
        closes: '19:00',
      },
    ],
    geo: {
      latitude: -6.2654,
      longitude: 106.8204,
    },
  },
  /** Matches the configurator range (2-Seater Oat Linen → Lounge Umber Earth). */
  priceRange: {
    lowPrice: 11900000,
    highPrice: 17300000,
    currency: 'IDR',
  },
  /** Fill in real profile URLs; empty entries are hidden from the footer. */
  socials: [
    { label: 'Instagram', href: '' },
    { label: 'TikTok', href: '' },
  ],
} as const

export function buildWhatsAppHref(message: string): string {
  const encoded = encodeURIComponent(message)
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encoded}`
}
