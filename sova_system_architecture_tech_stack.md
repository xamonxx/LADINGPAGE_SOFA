# SOVA — Arsitektur Sistem, Tech Stack & Optimasi Performa (v2)

Dokumen ini merinci spesifikasi teknis landing page SOVA: cepat (Core Web Vitals hijau), ramah SEO, kaya animasi tanpa membebani perangkat. Revisi v2 mengikuti `sova_audit_report.md`. Aturan struktur kode ada di `sova_modular_rules.md`.

---

## 1. Core Tech Stack

Versi di `package.json` di-pin exact (tanpa `^`). Upgrade lewat PR terpisah dengan cek changelog.

| Kategori | Teknologi | Versi target | Alasan |
| :--- | :--- | :--- | :--- |
| Runtime | Node.js | 20.9+ LTS (disarankan 22 LTS) | Minimum Next.js 16. |
| Framework | Next.js App Router | 16.4.x | RSC, SSG, `next/image`, `next/font`, Metadata API, Server Actions. |
| UI runtime | React | 19.x (ikut Next 16) | Server Components, Actions, `useActionState`. |
| Bahasa | TypeScript | 5.x, `strict: true` | Larangan `any`, `noUncheckedIndexedAccess: true`. |
| Styling | Tailwind CSS | 4.x + `@tailwindcss/postcss` | Konfigurasi CSS-first via `@theme`, OKLCH native. |
| Animasi | Motion (`motion`) | versi stabil terbaru, di-pin | `useScroll`, `useTransform`, `useSpring`, `LazyMotion`, ScrollTimeline akselerasi hardware. |
| Smooth scroll | Lenis (`lenis`) | 1.3.x | Inersia halus, menghormati `prefers-reduced-motion` secara default. |
| UI primitives | Base UI (`@base-ui/react`) | 1.9.x | Satu paket unstyled, WAI-ARIA, Portal ke `document.body`. Menggantikan Radix. |
| Ikon | Custom SVG / Phosphor (Light/Thin) | di-pin | Garis 1.25px konsisten. |
| Form | React Hook Form + Zod | di-pin | Validasi sama di client dan Server Action. |
| Utilitas class | `clsx` + `tailwind-merge` | di-pin | `cn()` dengan `extendTailwindMerge` untuk utilitas z-index kustom. |
| Testing | Playwright, `@axe-core/playwright`, Vitest, Lighthouse CI | di-pin | Lihat §9. |
| Lint | ESLint CLI (flat config) + `eslint-plugin-boundaries` | di-pin | `next lint` sudah dihapus di Next 16. Boundaries memaksa aturan modular. |

### 1.1 Referensi Library (Context7)

Setiap fakta API di dokumen ini diverifikasi terhadap dokumentasi Context7 berikut. Saat implementasi, cek ulang ID ini sebelum menulis kode yang memakai API library.

| Library | ID Context7 | Fakta yang dipakai |
| :--- | :--- | :--- |
| Next.js | `/vercel/next.js` (v16.4.5) | `priority` deprecated menjadi `preload`; `images.qualities` default `[75]`; `minimumCacheTTL` default 4 jam; `middleware` menjadi `proxy`; `next lint` dihapus. |
| Tailwind CSS | `/tailwindlabs/tailwindcss.com` (v4) | Namespace `@theme` (`--color-*`, `--font-*`, `--breakpoint-*`, `--animate-*`, `--spacing`); `@theme inline` untuk variabel yang merujuk variabel lain (font dari `next/font`); `@custom-variant`; `@utility`. |
| Motion | `/websites/motion_dev`, `/motiondivision/motion` | `motion/react`, `motion/react-client` (RSC), `motion/react-m` (`m` untuk LazyMotion); `domAnimation` tanpa layout/drag; `useScroll` offset; `useSpring` smoothing; `MotionConfig reducedMotion`. |
| Lenis | `/darkroomengineering/lenis` (v1.3.x) | `ReactLenis root`, `autoRaf: false` + `frame.update`, `stop()`/`start()`, `data-lenis-prevent`, CSS `lenis/dist/lenis.css`. |
| Base UI | `/mui/base-ui` (v1.9.0) | Paket `@base-ui/react`, import per subpath (`@base-ui/react/tooltip`), anatomi Dialog (Root, Trigger, Portal, Backdrop, Popup, Title, Description, Close), `Tooltip.Provider delay`, `data-starting-style`/`data-ending-style`. |

---

## 2. Model Rendering

- **Halaman 100% statis (SSG).** `page.tsx` tidak memakai data dinamis, cookie, atau header. Build menghasilkan HTML statis.
- **Satu-satunya jalur dinamis:** Server Action untuk form permintaan sampel dan konsultasi (`src/app/actions/`).
- **Server-first:** semua komponen default React Server Component. `'use client'` hanya di leaf component (`*.client.tsx`) yang butuh state, event, atau animasi interaktif.
- **Animasi sederhana di RSC** (fade-in tanpa state): `import * as motion from "motion/react-client"`. Animasi interaktif: komponen `m` di file client.

---

## 3. Provider Layer

Satu file client `src/app/providers.tsx` membungkus aplikasi. Tidak ada provider lain di luar file ini. File ini hanya merangkai wrapper dari `shared` (sesuai aturan adapter vendor M3), tidak mengimpor vendor langsung.

```text
<Providers>                      'use client'  (src/app/providers.tsx)
  <MotionProvider>               @/shared/motion — LazyMotion features={domAnimation} strict + MotionConfig reducedMotion="user"
    <SmoothScrollProvider>       @/shared/scroll — ReactLenis root, autoRaf: false, raf digerakkan frame loop Motion
      <UIProvider>               @/shared/ui — Tooltip.Provider delay={150} + Toast.Provider Base UI
        {children}
```

Sinkronisasi Lenis dengan Motion (wajib, sumber: Context7 `/darkroomengineering/lenis`):

```tsx
'use client'
import { ReactLenis, type LenisRef } from 'lenis/react'
import { cancelFrame, frame } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import 'lenis/dist/lenis.css'

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null)

  useEffect(() => {
    function update(data: { timestamp: number }) {
      lenisRef.current?.lenis?.raf(data.timestamp)
    }
    frame.update(update, true)
    return () => cancelFrame(update)
  }, [])

  return (
    <ReactLenis root options={{ autoRaf: false }} ref={lenisRef}>
      {children}
    </ReactLenis>
  )
}
```

Root layout memberi `isolation: isolate` pada wrapper konten agar Portal Base UI selalu berada di atas (stacking context terpisah dari `body`).

---

## 4. Arsitektur Gambar & Media

1. **Konfigurasi Next 16** (`next.config.ts`):
   ```ts
   images: {
     formats: ['image/avif', 'image/webp'],
     qualities: [60, 75, 85],
     deviceSizes: [375, 640, 768, 1024, 1280, 1536, 1920],
   }
   ```
   `sharp` dipasang otomatis oleh Next 15+; tidak perlu instalasi manual.
2. **Hero LCP:** gambar sofa utama memakai `preload` (pengganti `priority` di Next 16) dan `sizes` akurat. Tidak di-lazy-load. Target berat 180kb AVIF ke bawah.
3. **Below-the-fold:** default lazy dari `next/image` + `placeholder="blur"`. Gambar lokal statis (`import hero from './hero.jpg'`) menghasilkan `blurDataURL` otomatis saat build; `plaiceholder` hanya bila gambar remote.
4. **`sizes` wajib** di setiap `<Image />` (contoh: `sizes="(max-width: 768px) 100vw, 50vw"`).
5. **Varian warna kain (5 foto):** hanya warna aktif yang dimuat. Warna lain di-prefetch saat swatch di-hover/focus (intent), bukan saat load halaman.
6. **Video micro-demo:** `.webm` (VP9/AV1) + fallback `.mp4` (H.264), tanpa audio, di bawah 6 detik, maksimal 800kb. Atribut `muted playsInline loop preload="none" poster`. Sumber dipasang saat masuk viewport (`IntersectionObserver`), video di-pause saat keluar viewport.

---

## 5. Arsitektur Animasi (Motion)

- **Komponen:** di bawah `LazyMotion strict`, wajib `import * as m from 'motion/react-m'`. Pemakaian `motion.div` di file client akan melempar error.
- **Bundel fitur:** default `domAnimation` (animasi, variants, exit, gesture hover/tap/focus). Layout animation atau drag dimuat async khusus di modul yang membutuhkan:
  ```tsx
  <LazyMotion features={() => import('@/shared/motion/features-max').then((mod) => mod.default)} strict>
  ```
- **Properti yang boleh dianimasikan:** `transform` (`x`, `y`, `scale`, `rotate`), `opacity`, `filter`, `clip-path`. Dilarang `top`, `left`, `width`, `height`, `margin`, `box-shadow`, `border-radius` saat scroll.
- **Parallax:** `useScroll({ target, offset: ['start end', 'end start'] })` + `useTransform`. Smoothing opsional `useSpring(value, { stiffness: 100, damping: 30, restDelta: 0.001 })`.
- **Token kurva:** `src/shared/motion/tokens.ts` adalah satu sumber.
  - `spring.interactive = { type: 'spring', stiffness: 120, damping: 20 }` untuk klik, toggle, hover.
  - `ease.reveal = [0.22, 1, 0.36, 1]` untuk reveal saat scroll. Nilai sama di CSS `--ease-out-soft`.
- **Reduced motion:** `MotionConfig reducedMotion="user"` di provider. Lenis menghormati preferensi secara default. Parallax dan kinetic type diganti fade statis.
- **Mobile:** parallax berat nonaktif di bawah breakpoint `md`.

---

## 6. Arsitektur SEO & Metadata

1. **Metadata API** di `layout.tsx`: `title`, `description`, `openGraph`, `twitter`, `alternates.canonical`, `metadataBase`. `<html lang="id">`.
2. **JSON-LD** dari `src/shared/lib/seo.ts` (server-only):
   - `Product` dengan `offers` bertipe `AggregateOffer` (`lowPrice`, `highPrice`, `priceCurrency: "IDR"`). `aggregateRating` hanya bila ulasan nyata tersedia.
   - `FAQPage` dari data yang sama dengan UI FAQ.
   - `FurnitureStore` (turunan `LocalBusiness`): alamat showroom, jam operasional, koordinat.
3. **HTML semantik:** satu `<h1>`, `<h2>`/`<h3>` berurutan, `<main>`, `<section aria-labelledby>`, `<nav>`.
4. **`robots.ts` dan `sitemap.ts`** di `app/`. Gambar OG via `opengraph-image.tsx` statis.

---

## 7. Form & Server Actions

- Lokasi: `src/app/actions/request-sample.ts`, `src/app/actions/request-consultation.ts` (`'use server'`).
- Alur: React Hook Form (client) memvalidasi dengan skema Zod yang sama, lalu memanggil Server Action. Server Action memvalidasi ulang dengan Zod, mengecek honeypot, menerapkan rate limit per IP, lalu meneruskan ke tujuan data (keputusan terbuka: Resend / Google Sheets / CRM).
- Status UI via `useActionState`; hasil ditampilkan lewat Toast Base UI, bukan `alert()`.
- Fallback: tombol deep-link WhatsApp dengan pesan terisi (nama produk + warna kain terpilih).
- Privasi: notice singkat di bawah form sesuai UU PDP No. 27 Tahun 2022 (data apa yang dikumpulkan, untuk apa, berapa lama disimpan).

---

## 8. Security Headers & Analytics

**Headers** (`next.config.ts` `headers()`):
- `Content-Security-Policy` (script-src self + nonce/hash, img-src self data blob, media-src self, frame-ancestors none)
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

**Analytics** (`src/shared/lib/analytics.ts`, dimuat setelah consent):
- Event konversi: `sample_request`, `consultation_request`, `whatsapp_click`.
- Event engagement: `fabric_change`, `dimension_toggle`, `hotspot_open`, `faq_open`.
- Fungsi `track(event, payload)` bertipe ketat (union nama event). Feature module memanggil `track`, tidak memanggil SDK vendor langsung.

---

## 9. Testing & CI

| Lapisan | Alat | Cakupan |
| :--- | :--- | :--- |
| Unit | Vitest | Generator JSON-LD, skema Zod, util `cn`, token motion. |
| E2E smoke | Playwright | Halaman render, setiap seksi terlihat, form sukses/gagal, modal buka/tutup + scroll lock. |
| Visual | Playwright screenshot | Lebar 375, 768, 1280, 1920. Cek tidak ada horizontal scroll. |
| Aksesibilitas | `@axe-core/playwright` | Nol pelanggaran WCAG 2.2 A/AA. |
| Performa | Lighthouse CI | Ambang di §10. |
| Arsitektur | ESLint `eslint-plugin-boundaries` | Aturan modular (`sova_modular_rules.md`). |

Pipeline CI: `typecheck` lalu `lint` lalu `test:unit` lalu `build` lalu `test:e2e` lalu `lighthouse`. Gagal di satu langkah menghentikan merge.

---

## 10. Anggaran Performa

| Metrik | Target (mobile, 4G lambat) |
| :--- | :--- |
| LCP | 2.0s ke bawah |
| INP | di bawah 200ms |
| CLS | di bawah 0.05 |
| JS first-load | 130kb gzip ke bawah |
| Hero image | 180kb AVIF ke bawah |
| Total font | 2 family, subset latin, `display: swap` |

---

## 11. Struktur Direktori (Modular)

Aturan lengkap ada di `sova_modular_rules.md`.

```text
sova-landing/
├── public/
│   └── videos/                       # Micro-demo .webm/.mp4 + poster
├── src/
│   ├── app/
│   │   ├── layout.tsx                # html lang="id", font, Providers, JSON-LD, metadata
│   │   ├── page.tsx                  # Hanya komposisi urutan seksi
│   │   ├── providers.tsx             # 'use client' — Motion, Lenis, Tooltip, Toast
│   │   ├── globals.css               # @import tailwindcss + styles/*
│   │   ├── actions/                  # Server Actions form
│   │   ├── opengraph-image.tsx
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── features/                     # Satu modul per seksi
│   │   ├── hero/
│   │   ├── trust-strip/
│   │   ├── sofa-anatomy/
│   │   ├── fabric-explorer/
│   │   ├── stain-demo/
│   │   ├── delivery-timeline/
│   │   ├── real-home-proof/
│   │   ├── faq/
│   │   └── conversion-footer/
│   ├── shared/
│   │   ├── ui/                       # Wrapper Base UI: button, dialog, drawer, select, popover, tooltip, accordion, switch, toast
│   │   ├── motion/                   # tokens.ts, MotionProvider, ParallaxLayer, TextReveal, FadeInView, features-max.ts
│   │   ├── scroll/                   # SmoothScrollProvider, useScrollLock
│   │   ├── lib/                      # cn.ts, seo.ts, analytics.ts, rate-limit.ts
│   │   └── config/                   # site.ts (nama, URL, kontak, alamat showroom)
│   ├── content/
│   │   └── claims.ts                 # Registri klaim faktual + sumber
│   └── styles/
│       ├── tokens.css                # @theme: warna OKLCH, font, radius, ease, breakpoint
│       ├── utilities.css             # @utility z-* semantik, @custom-variant
│       └── base.css                  # ::selection, scrollbar, :focus-visible
├── tests/
│   ├── e2e/
│   └── unit/
├── eslint.config.mjs
├── next.config.ts                    # images, headers
├── postcss.config.mjs                # @tailwindcss/postcss
└── package.json
```

---

## 12. Keputusan Terbuka

1. Target deploy: Vercel atau Hostinger Node.js (`output: 'standalone'` bila Hostinger).
2. Tujuan data form: Resend, Google Sheets, atau CRM.
3. Penyedia analytics: GA4 atau Vercel Analytics.
