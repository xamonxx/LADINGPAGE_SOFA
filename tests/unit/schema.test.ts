import { describe, expect, it } from 'vitest'
import { consultationRequestSchema } from '@/features/lead/schema'

describe('consultationRequestSchema', () => {
  it('validates showroom and online consultations with Indonesian phone normalization', () => {
    const result = consultationRequestSchema.safeParse({
      name: 'Bima Santoso',
      whatsapp: '+62811-9876-543',
      preferredFabric: 'oat-linen',
      visitType: 'showroom',
      preferredDay: 'sabtu-minggu',
      roomSize: '3.5 x 4 m',
      privacyAccepted: true,
      website: '',
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.whatsapp).toBe('+628119876543')
      expect(result.data.preferredFabric).toBe('oat-linen')
    }
  })

  it('defaults preferredFabric to terracotta when omitted', () => {
    const result = consultationRequestSchema.safeParse({
      name: 'Nadya Pratama',
      whatsapp: '0812-3456-7890',
      visitType: 'online',
      preferredDay: 'selasa-jumat',
      privacyAccepted: true,
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.preferredFabric).toBe('terracotta')
    }
  })

  it('rejects invalid phone numbers and unchecked privacy', () => {
    const result = consultationRequestSchema.safeParse({
      name: 'Nadya',
      whatsapp: '12345',
      preferredFabric: 'oat-linen',
      visitType: 'showroom',
      preferredDay: 'selasa-jumat',
      privacyAccepted: false,
    })

    expect(result.success).toBe(false)
  })
})
