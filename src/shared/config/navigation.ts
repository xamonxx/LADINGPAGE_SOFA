export type NavItem = { href: string; label: string; description?: string }

/** Primary pill navigation (desktop). */
export const PRIMARY_NAV: readonly NavItem[] = [
  { href: '/', label: 'Beranda' },
  { href: '/#koleksi', label: 'Koleksi' },
  { href: '/kain-dimensi', label: 'Studio' },
  { href: '/portofolio', label: 'Proyek' },
]

/** Full menu overlay. */
export const MENU_NAV: readonly NavItem[] = [
  { href: '/', label: 'Beranda', description: 'Seri 01 dalam satu halaman' },
  { href: '/kain-dimensi', label: 'Studio 3D', description: 'Putar sofa, pilih kain, ukur ruang' },
  { href: '/anatomi', label: 'Anatomi', description: 'Empat lapisan di balik kain' },
  { href: '/portofolio', label: 'Proyek', description: 'Sofa di rumah nyata' },
  { href: '/faq', label: 'FAQ', description: 'Pengiriman, ukuran, garansi' },
  { href: '/konsultasi', label: 'Konsultasi gratis', description: 'Ukur ruang & pilih kain bersama spesialis' },
]
