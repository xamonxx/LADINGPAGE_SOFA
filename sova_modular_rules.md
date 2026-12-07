# SOVA — Aturan Arsitektur Modular

Aturan ini **WAJIB**. Tujuannya: setiap seksi landing page bisa ditambah, diubah, dihapus, atau diuji tanpa menyentuh seksi lain, dan vendor library bisa diganti dengan mengubah satu folder.

Pola: **modular monolith berbasis feature module** (satu aplikasi Next.js, satu deploy, batas modul dipaksa oleh lint). Struktur folder lengkap di `sova_system_architecture_tech_stack.md` §11.

---

## 1. Lapisan dan Arah Dependency

```text
app  ──►  features  ──►  shared  ──►  styles (token)
 │                         ▲
 └────────► content ───────┘   (content boleh dipakai features dan app)
```

| Lapisan | Isi | Boleh import |
| :--- | :--- | :--- |
| `app/` | Route, layout, providers, Server Actions, SEO file | `features`, `shared`, `content` |
| `features/<nama>/` | Satu seksi landing page | `shared`, `content`, file di modulnya sendiri |
| `shared/` | UI primitive, motion, scroll, lib, config | `shared` lain, `styles` |
| `content/` | Klaim faktual lintas seksi | tidak ada (data murni) |
| `styles/` | Token dan CSS dasar | tidak ada |

Larangan:
1. Feature **dilarang** import feature lain. Data yang dipakai dua seksi pindah ke `content/` atau `shared/config/`.
2. `shared/` **dilarang** import `features/` atau `app/`.
3. Tidak ada import melingkar (circular).

---

## 2. Anatomi Feature Module

```text
src/features/fabric-explorer/
├── index.ts                         # Public API tunggal
├── fabric-explorer.tsx              # Server Component seksi (entry)
├── components/
│   ├── swatch-list.client.tsx       # Leaf client
│   ├── dimension-overlay.client.tsx
│   └── fabric-photo.tsx
├── content.ts                       # Semua copy seksi
├── data.ts                          # Varian kain, dimensi
├── types.ts                         # Tipe publik modul
├── schema.ts                        # (opsional) Zod untuk form milik modul
└── fabric-explorer.test.ts          # (opsional) unit test modul
```

`index.ts` hanya mengekspor yang dibutuhkan luar:

```ts
export { FabricExplorer } from './fabric-explorer'
export type { FabricVariant } from './types'
```

---

## 3. Aturan Modular

### M1. Satu seksi = satu feature module
Hero, TrustStrip, SofaAnatomy, FabricExplorer, StainDemo, DeliveryTimeline, RealHomeProof, FAQ, ConversionFooter masing-masing punya folder di `src/features/`.

### M2. Public API saja
Dari luar modul, impor hanya `@/features/<nama>`. Deep import (`@/features/hero/components/...`) dilarang. Di dalam modul pakai path relatif.

### M3. Adapter vendor
| Vendor | Satu-satunya lokasi yang boleh import |
| :--- | :--- |
| `@base-ui/react` | `src/shared/ui/*` |
| `lenis`, `lenis/react` | `src/shared/scroll/*` |
| `motion/react` (provider, `frame`, hook) | `src/shared/motion/*` |
| `motion/react-m`, `motion/react-client` | `src/shared/motion/*` dan leaf `*.client.tsx` / RSC di features |
| SDK analytics | `src/shared/lib/analytics.ts` |

Feature memakai wrapper (`<Dialog>`, `<Popover>`, `useScrollLock`, `track()`), bukan vendor langsung. Ganti vendor berarti mengubah satu folder.

### M4. Konten terpisah dari markup
- Semua teks seksi di `content.ts` modul. JSX tidak berisi string copy.
- Klaim faktual (garansi, sertifikat, density, hasil uji) di `src/content/claims.ts`:
  ```ts
  export type Claim = {
    id: string
    text: string
    value: string
    source: string        // nomor sertifikat / laporan uji / dokumen garansi
    verifiedAt: string    // ISO date
  }
  ```
  Komponen merender klaim lewat `id`; klaim tanpa `source` gagal di unit test.
- FAQ: satu `data.ts` di `features/faq/` dipakai UI dan JSON-LD. `app/layout.tsx` mengambilnya lewat public API `@/features/faq`.

### M5. Pemisahan server dan client
- File client wajib suffix `*.client.tsx` dan diawali `'use client'`.
- Entry seksi (`<nama>.tsx`) adalah Server Component dan meneruskan data serializable ke leaf client.
- Modul yang hanya boleh jalan di server (`shared/lib/seo.ts`, `shared/lib/rate-limit.ts`, Server Actions) diawali `import 'server-only'`.

### M6. Batas ukuran dan tanggung jawab
- Satu komponen per file, maksimal sekitar 150 baris.
- Lebih dari 3 prop boolean berarti pecah komponen atau pakai prop `variant` bertipe union.
- Hook kustom satu tanggung jawab, nama `use<Verb><Noun>`.

### M7. `page.tsx` hanya komposisi
```tsx
import { Hero } from '@/features/hero'
import { TrustStrip } from '@/features/trust-strip'
// ...

export default function Page() {
  return (
    <main>
      <Hero />
      <TrustStrip />
      {/* urutan seksi saja, tanpa markup atau logika lain */}
    </main>
  )
}
```

### M8. Penamaan
- File dan folder: `kebab-case`. Komponen: `PascalCase`. Hook: `useCamelCase`. Konstanta token: `camelCase` dalam objek bertipe `as const`.
- Tanpa barrel `export *`. Ekspor eksplisit agar tree-shaking dan pencarian jelas.

### M9. Kontrak data antar lapisan
- Tipe publik modul hanya di `types.ts` dan diekspor lewat `index.ts`.
- `shared/config/site.ts` menyimpan data situs (nama, URL, telepon, alamat showroom, jam buka). Dipakai footer, JSON-LD, dan metadata. Tidak ada duplikasi alamat/telepon di modul.

---

## 4. Penegakan Otomatis (ESLint)

Dua lapis: `eslint-plugin-boundaries` untuk arah lapisan, `no-restricted-imports` untuk deep import dan adapter vendor.

```js
// eslint.config.mjs (ringkas)
import boundaries from 'eslint-plugin-boundaries'

export default [
  {
    plugins: { boundaries },
    settings: {
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app/**' },
        { type: 'feature', pattern: 'src/features/*', capture: ['featureName'] },
        { type: 'shared', pattern: 'src/shared/**' },
        { type: 'content', pattern: 'src/content/**' },
        { type: 'styles', pattern: 'src/styles/**' },
      ],
    },
    rules: {
      'boundaries/dependencies': [2, {
        default: 'disallow',
        policies: [
          { from: { element: { type: 'app' } }, allow: { to: { element: { types: ['feature', 'shared', 'content', 'styles'] } } } },
          { from: { element: { type: 'feature' } }, allow: { to: { element: { types: ['shared', 'content'] } } } },
          { from: { element: { type: 'shared' } }, allow: { to: { element: { types: ['shared', 'styles'] } } } },
        ],
      }],
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['@/features/*/*'], message: 'Impor feature hanya lewat public API: @/features/<nama>' },
        ],
      }],
    },
  },
  {
    files: ['src/features/**', 'src/app/**'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['@/features/*/*'], message: 'Impor feature hanya lewat public API: @/features/<nama>' },
          { group: ['@base-ui/react', '@base-ui/react/*'], message: 'Pakai wrapper @/shared/ui' },
          { group: ['lenis', 'lenis/*'], message: 'Pakai @/shared/scroll' },
        ],
      }],
    },
  },
]
```

Sintaks `boundaries/dependencies` (policies) adalah API terbaru plugin; rule lama `boundaries/element-types` dan `boundaries/entry-point` sudah digantikan. Cek ulang lewat Context7 `/javierbrea/eslint-plugin-boundaries` saat setup, karena plugin ini sedang bermigrasi API.

---

## 5. Checklist Menambah Seksi Baru

1. Buat `src/features/<nama>/` dengan `index.ts`, `<nama>.tsx`, `content.ts`, `types.ts`.
2. Copy ditulis di `content.ts`; klaim baru didaftarkan di `src/content/claims.ts` dengan `source`.
3. Interaksi di leaf `*.client.tsx`; animasi memakai `m` dan token `src/shared/motion/tokens.ts`.
4. Overlay memakai wrapper `src/shared/ui/`; scroll di dalam overlay diberi `data-lenis-prevent`.
5. Tambahkan seksi ke `page.tsx` (satu baris impor + satu baris JSX).
6. Tambahkan test Playwright seksi (render, interaksi utama, axe).
7. `lint` lolos tanpa pelanggaran boundaries.

## 6. Checklist Menghapus Seksi

1. Hapus baris di `page.tsx`.
2. Hapus folder `src/features/<nama>/`.
3. `typecheck` dan `lint` harus lolos tanpa perubahan lain. Bila tidak lolos, ada pelanggaran M1–M3 yang harus diperbaiki.
