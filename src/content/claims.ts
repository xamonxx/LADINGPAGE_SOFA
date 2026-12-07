export type ClaimId =
  | 'frame-warranty'
  | 'foam-warranty'
  | 'kiln-dried-wood'
  | 'foam-density'
  | 'oeko-tex-certified'
  | 'liquid-repellent-60s'
  | 'home-trial-14d'

export type ClaimStatus = 'pending-verification' | 'verified'

export type Claim = {
  id: ClaimId
  text: string
  value: string
  source: string
  verifiedAt: string
  status: ClaimStatus
}

export const CLAIMS: Record<ClaimId, Claim> = {
  'frame-warranty': {
    id: 'frame-warranty',
    text: 'Garansi Struktur Rangka',
    value: '10 Tahun',
    source: 'PENDING_CLIENT_DOC: Dokumen Syarat Garansi Struktur Resmi SOVA',
    verifiedAt: '2026-12-07',
    status: 'pending-verification',
  },
  'foam-warranty': {
    id: 'foam-warranty',
    text: 'Garansi Ketahanan Busa',
    value: '5 Tahun',
    source: 'PENDING_CLIENT_DOC: Dokumen Syarat Garansi Busa Resmi SOVA',
    verifiedAt: '2026-12-07',
    status: 'pending-verification',
  },
  'kiln-dried-wood': {
    id: 'kiln-dried-wood',
    text: 'Rangka Kayu Jati/Mahoni Kiln-Dried',
    value: 'Kadar air < 12%',
    source: 'PENDING_CLIENT_DOC: Spesifikasi Pemasok & Sertifikat Kadar Air Kayu',
    verifiedAt: '2026-12-07',
    status: 'pending-verification',
  },
  'foam-density': {
    id: 'foam-density',
    text: 'Busa High-Density',
    value: '32 kg/m3',
    source: 'PENDING_CLIENT_DOC: Lembar Spesifikasi Pabrik Busa D32',
    verifiedAt: '2026-12-07',
    status: 'pending-verification',
  },
  'oeko-tex-certified': {
    id: 'oeko-tex-certified',
    text: 'Kain Anti-Noda Bersertifikat',
    value: 'OEKO-TEX Standard 100',
    source: 'PENDING_CLIENT_DOC: Nomor Sertifikat & Kelas Produk OEKO-TEX Tekstil',
    verifiedAt: '2026-12-07',
    status: 'pending-verification',
  },
  'liquid-repellent-60s': {
    id: 'liquid-repellent-60s',
    text: 'Ketahanan Serat terhadap Tumpahan Cairan',
    value: '60 detik',
    source: 'PENDING_CLIENT_DOC: Laporan Uji Ketahanan Cairan Lab/Internal',
    verifiedAt: '2026-12-07',
    status: 'pending-verification',
  },
  'home-trial-14d': {
    id: 'home-trial-14d',
    text: 'Uji Coba di Rumah',
    value: '14 Hari',
    source: 'PENDING_CLIENT_DOC: Syarat & Ketentuan Retur 14-Day Home Trial',
    verifiedAt: '2026-12-07',
    status: 'pending-verification',
  },
}

export function getClaim(id: ClaimId): Claim | null {
  const claim = CLAIMS[id]
  if (!claim || claim.source.trim().length === 0) {
    return null
  }
  return claim
}

export function getAllClaims(): readonly Claim[] {
  return Object.values(CLAIMS)
}
