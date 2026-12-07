# SOVA — Laporan Audit Plan v1

Tanggal audit: 7 Desember 2026
Objek audit: tiga dokumen plan v1 (diarsipkan di `_archive/v1/`)
Hasil: plan v2 (`sova_system_architecture_tech_stack.md`, `sova_engineering_design_rules.md`, `sova_modular_rules.md`, `sova_design_copywriting_blueprint.md`)

Sumber referensi library: dokumentasi Context7 (ID library dicantumkan per temuan). Server MCP Context7 tidak terpasang di sesi audit, sehingga dokumentasi diambil lewat API publik Context7 dengan isi yang sama.

---

## Ringkasan

| Severity | Jumlah | Dampak bila dibiarkan |
| :--- | :--- | :--- |
| Kritis | 7 | Kode usang, crash runtime, gagal aksesibilitas |
| Tinggi | 6 | Coupling antar seksi, bug overlay/scroll, form tanpa tujuan data |
| Sedang | 9 | Risiko SEO/legal, tidak ada pengukuran kualitas otomatis |

---

## Temuan Kritis

### K1. Next.js versi usang dan API `priority` sudah deprecated
- **Lokasi v1:** Arsitektur §1 (Next.js v15+), §2 poin 2 (`priority`).
- **Masalah:** Versi stabil terbaru Next.js adalah v16.4.x. Di v16, prop `priority` pada `next/image` deprecated dan diganti `preload`. Default `images.qualities` kini hanya `[75]`; kualitas lain ditolak bila tidak dideklarasikan. `minimumCacheTTL` default naik ke 4 jam. `middleware.ts` berganti nama menjadi `proxy.ts`. Perintah `next lint` dihapus.
- **Perbaikan:** Pin Next.js 16.4.x. Hero memakai `preload` + `sizes`. Deklarasikan `qualities: [60, 75, 85]`. Lint lewat ESLint CLI.
- **Sumber:** Context7 `/vercel/next.js` (v16.4.5, panduan upgrade v16).

### K2. Lenis dan Motion diklaim sinkron tanpa mekanisme
- **Lokasi v1:** Arsitektur §1 (Lenis).
- **Masalah:** Lenis default menjalankan loop `requestAnimationFrame` sendiri. Motion juga punya frame loop. Dua loop terpisah menyebabkan parallax bergetar (jitter) satu frame.
- **Perbaikan:** `<ReactLenis root options={{ autoRaf: false }} ref={lenisRef} />`, lalu jalankan `lenisRef.current?.lenis?.raf(timestamp)` dari `frame.update(update, true)` milik Motion, dan bersihkan dengan `cancelFrame(update)`.
- **Sumber:** Context7 `/darkroomengineering/lenis` (v1.3.x, integrasi Framer Motion).

### K3. `LazyMotion strict` akan melempar error bila komponen memakai `motion.*`
- **Lokasi v1:** Arsitektur §5 (LazyMotion strict).
- **Masalah:** Mode `strict` mewajibkan komponen `m`, bukan `motion`. Plan tidak menyebut aturan ini. Bundel `domAnimation` (sekitar +24kb, total sekitar 5kb awal dengan `m`) tidak berisi layout animation dan drag, padahal tabel stack v1 menyebut "layout animations".
- **Perbaikan:** Komponen client memakai `import * as m from "motion/react-m"`. Default fitur `domAnimation`. Layout animation atau drag hanya dimuat async (`domMax`) di modul yang membutuhkannya.
- **Sumber:** Context7 `/websites/motion_dev`, `/motiondivision/motion`.

### K4. "Radix UI / Base UI" tidak diputuskan
- **Lokasi v1:** Arsitektur §1, Rules §2–§3.
- **Masalah:** Dua library primitive dengan API berbeda. Ambiguitas menghasilkan dua pola di codebase.
- **Perbaikan:** Pilih **Base UI** (`@base-ui/react` v1.9.x, stabil). Satu paket mencakup Dialog, Select, Popover, Tooltip, Accordion, Switch, Toast. Portal render ke `document.body`. Animasi lewat atribut `data-starting-style` dan `data-ending-style`. Root aplikasi diberi `isolation: isolate` agar portal selalu di atas konten.
- **Sumber:** Context7 `/mui/base-ui` (v1.9.0).

### K5. Aturan Single Source of Truth dilanggar oleh dokumen aturan itu sendiri
- **Lokasi v1:** Rules §3 (`outline-[#C86A36]`, thumb `#1E2B24`, selection `#C86A36`), Blueprint §3 (klaim OKLCH tetapi ditulis hex).
- **Perbaikan:** Semua warna didefinisikan sekali di `@theme` dalam OKLCH (hex sebagai komentar). Komponen dan CSS dasar hanya memakai utilitas token (`outline-accent`, `bg-accent-ink`) atau `var(--color-*)`.

### K6. Kontras Terracotta gagal WCAG AA untuk teks
- **Lokasi v1:** Blueprint §3, Rules §3 (`::selection`).
- **Masalah:** `#C86A36` di atas `#F5F3EE` = 3.40:1. Teks normal butuh 4.5:1. Seleksi teks Alabaster di atas Terracotta juga 3.40:1.
- **Perbaikan:** Token baru `accent-ink` `#9A4C25` (`oklch(50.7% 0.117 45.2)`): 5.51:1 di Alabaster, 4.92:1 di Stone. `accent` (`#C86A36`) hanya untuk elemen non-teks, teks besar (24px ke atas atau 18.66px tebal), dan focus ring (syarat 3:1 terpenuhi).

### K7. Hotspot anatomi memakai pola hover/tooltip
- **Lokasi v1:** Blueprint §1 dan §4 poin 3.
- **Masalah:** Tooltip tidak bisa dipicu di layar sentuh. Lingkaran 1px tidak memenuhi target sentuh minimum.
- **Perbaikan:** Hotspot adalah `Popover` Base UI (klik/tap, keyboard). Visual titik tetap kecil, area sentuh minimal 44x44px.

---

## Temuan Tinggi

### T1. Skala z-index tidak berada di `@theme`
Tailwind v4 tidak punya namespace tema untuk z-index. `z-60` valid sebagai bare value, tetapi angka mentah tersebar di komponen. **Perbaikan:** utilitas semantik via `@utility` (`z-base`, `z-raised`, `z-sticky`, `z-nav`, `z-overlay`, `z-modal`, `z-toast`), didaftarkan ke `extendTailwindMerge` di `cn.ts` agar tidak saling menimpa.

### T2. Scroll lock ganda dan scroll di dalam modal
Base UI Dialog sudah mengunci scroll body, sementara plan juga mem-pause Lenis tanpa titik kontrol tunggal. **Perbaikan:** satu hook `useScrollLock(open)` di `shared/scroll` yang memanggil `lenis.stop()` dan `lenis.start()`. Area scroll di dalam modal/drawer diberi atribut `data-lenis-prevent`.

### T3. Form tanpa tujuan data dan tanpa perlindungan
React Hook Form + Zod ada, tetapi tidak ada backend, anti-spam, atau notice privasi. **Perbaikan:** Server Action dengan validasi Zod ulang di server, honeypot, rate limit per IP, fallback deep-link WhatsApp, dan notice privasi sesuai UU PDP No. 27 Tahun 2022 (form mengumpulkan nama, telepon, alamat).

### T4. Struktur direktori tidak modular
`components/sections/` datar dan `data/` global membuat setiap seksi saling bergantung lewat folder bersama. **Perbaikan:** feature module per seksi dengan public API tunggal. Lihat `sova_modular_rules.md`.

### T5. Dua definisi kurva animasi
Spring `120/20` atau cubic-bezier `[0.22, 1, 0.36, 1]` tanpa aturan kapan dipakai. **Perbaikan:** `shared/motion/tokens.ts` sebagai satu sumber. Spring untuk interaksi (klik, toggle, hover), bezier untuk reveal saat scroll. CSS memakai `--ease-out-soft` yang nilainya sama.

### T6. Font tidak diputuskan
"Plus Jakarta Sans atau Switzer", "Inter atau Plus Jakarta Sans", "JetBrains Mono atau Geist Mono". **Perbaikan:** `Plus Jakarta Sans` variable (display + body) dan `Geist Mono` (angka spesifikasi), keduanya via `next/font` (self-host otomatis). Folder `public/fonts/` dihapus.

---

## Temuan Sedang

| Kode | Temuan | Perbaikan |
| :--- | :--- | :--- |
| S1 | Schema `Product` menyebut rating ulasan | Rating hanya dari ulasan nyata. Rentang harga memakai `AggregateOffer`. |
| S2 | Klaim faktual tanpa sumber (OEKO-TEX, tahan cairan 60 detik, density 32 kg/m3, garansi) | Registri `src/content/claims.ts` dengan field `source` (nomor sertifikat, laporan uji). Klaim tanpa sumber tidak boleh tayang. |
| S3 | Quality gate tanpa Core Web Vitals dan anggaran ukuran | LCP 2.0s ke bawah, INP di bawah 200ms, CLS di bawah 0.05, JS first-load 130kb gzip ke bawah, hero AVIF 180kb ke bawah. |
| S4 | Tidak ada testing dan CI | Playwright (smoke + screenshot 375/768/1280/1920), `@axe-core/playwright`, Lighthouse CI, Vitest untuk JSON-LD dan skema Zod. |
| S5 | Tidak ada security headers | CSP, `Referrer-Policy`, `X-Content-Type-Options`, `Permissions-Policy`, `Strict-Transport-Security` di `next.config.ts`. |
| S6 | Scrollbar hanya `::-webkit-scrollbar` | Chrome 121+ mengabaikan pseudo-element webkit bila `scrollbar-color`/`scrollbar-width` diset. Pakai properti standar, webkit sebagai fallback Safari. |
| S7 | Video demo tanpa atribut hemat data | `preload="none"`, `playsInline`, `muted`, `loop`, `poster`, pause saat keluar viewport. |
| S8 | Parallax aktif di semua ukuran layar | Parallax berat nonaktif di bawah breakpoint `md`. Galeri horizontal kembali ke scroll-snap native saat reduced motion. |
| S9 | Tidak ada pengukuran konversi; instruksi instal `sharp` manual | Event `sample_request`, `whatsapp_click`, `fabric_change`, `dimension_toggle`, dimuat setelah consent. Next 15+ memasang `sharp` otomatis; Node minimum mengikuti Next 16 (20.9+). |

---

## Temuan yang Sudah Benar (dipertahankan)

- Server-first dengan `'use client'` hanya di leaf component.
- `overflow-x-clip` (bukan `overflow-hidden`) agar `position: sticky` tetap bekerja.
- Animasi hanya `transform` dan `opacity` (v2 menambah `filter` dan `clip-path`, keduanya dipercepat GPU menurut dokumentasi Motion).
- FAQ satu sumber data untuk UI dan JSON-LD.
- Larangan `title=""`, `alert()`, `confirm()`, native `<select>`.
- Peta keresahan konsumen ke fitur dan bukti kepercayaan.

---

## Keputusan Terbuka

1. **Target deploy:** Vercel atau Hostinger Node.js. Memengaruhi `output: 'standalone'`, analytics bawaan, dan caching gambar.
2. **Tujuan data form:** email transaksional (Resend), Google Sheets, atau CRM.
3. **Data klaim:** nomor sertifikat OEKO-TEX, hasil uji ketahanan cairan, density busa aktual dari pabrik.
