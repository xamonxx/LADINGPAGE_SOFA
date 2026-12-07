import { buildWhatsAppHref } from '@/shared/config/site'

export const leadContent = {
  privacyNotice:
    'Saya setuju data ini (nama, nomor WhatsApp, dan detail ruang) dipakai hanya untuk menjadwalkan konsultasi, disimpan maksimal 90 hari, dan tidak dibagikan ke pihak ketiga (UU PDP No. 27/2022).',
  consultationTitle: 'Konsultasi ruang & kain, gratis.',
  consultationBody:
    'Ceritakan ukuran ruang tamu, akses pintu, atau warna kain incaran Anda. Spesialis interior kami membantu di showroom Kemang atau lewat sesi video online.',
} as const

export function specialistWhatsAppHref() {
  return buildWhatsAppHref(
    'Halo spesialis interior SOVA, saya ingin menanyakan kesesuaian ukuran dan warna sofa Series 01.',
  )
}
