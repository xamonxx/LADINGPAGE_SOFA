import { describe, expect, it } from 'vitest'
import { CLAIMS, getAllClaims, getClaim } from '@/content/claims'

describe('claims registry', () => {
  it('ensures every claim has a non-empty source and valid ISO date', () => {
    const claims = getAllClaims()
    expect(claims.length).toBeGreaterThanOrEqual(6)

    for (const claim of claims) {
      expect(claim.id.trim().length).toBeGreaterThan(0)
      expect(claim.text.trim().length).toBeGreaterThan(0)
      expect(claim.value.trim().length).toBeGreaterThan(0)
      expect(claim.source.trim().length).toBeGreaterThan(0)
      expect(/^\d{4}-\d{2}-\d{2}$/.test(claim.verifiedAt)).toBe(true)
    }
  })

  it('retrieves registered claims by id', () => {
    expect(getClaim('frame-warranty')?.value).toBe('10 Tahun')
    expect(getClaim('foam-density')?.value).toBe('32 kg/m3')
    expect(Object.keys(CLAIMS)).toContain('oeko-tex-certified')
  })
})
