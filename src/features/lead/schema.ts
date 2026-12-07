import { z } from 'zod'
import { FABRIC_IDS, FABRIC_NAMES } from '@/content/fabric-ids'

const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,11}$/

export const fabricPreferenceOptions = FABRIC_IDS.map((id) => ({
  value: id,
  label: FABRIC_NAMES[id],
}))

export const visitTypeOptions = [
  { value: 'showroom', label: 'Kunjungan Showroom Kemang' },
  { value: 'online', label: 'Konsultasi Video & Ukur Ruang Online' },
] as const

export const preferredDayOptions = [
  { value: 'selasa-jumat', label: 'Selasa – Jumat (10.00 – 19.00 WIB)' },
  { value: 'sabtu-minggu', label: 'Sabtu – Minggu (10.00 – 19.00 WIB)' },
] as const

export const consultationRequestSchema = z.object({
  name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(80),
  whatsapp: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .refine((v) => phoneRegex.test(v), 'Gunakan nomor WhatsApp Indonesia yang valid (08xx / +628xx)'),
  preferredFabric: z.enum(FABRIC_IDS).optional().default('terracotta'),
  visitType: z.enum(['showroom', 'online']),
  preferredDay: z.enum(['selasa-jumat', 'sabtu-minggu']),
  roomSize: z.string().trim().max(80).optional().default(''),
  privacyAccepted: z.literal(true, {
    error: 'Centang persetujuan penggunaan data sesuai ketentuan privasi',
  }),
  website: z.string().max(120).optional().default(''),
})

export type ConsultationRequestInput = z.input<typeof consultationRequestSchema>
export type ConsultationRequestValues = z.output<typeof consultationRequestSchema>
