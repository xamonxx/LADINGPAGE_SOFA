# SOVA — Aturan Kerja & Frontend Engineering Standards (v2)

Aturan ini **WAJIB** untuk seluruh desain, kode, dan copywriting. Revisi v2 mengikuti `sova_audit_report.md`. Aturan struktur folder dan dependency ada di `sova_modular_rules.md`.

---

## 1. Prinsip Eksekusi

- **Zero fluff:** kode langsung ke inti. Komentar hanya untuk alasan yang tidak terlihat dari kode.
- **Single Source of Truth:** warna, font, radius, easing, breakpoint di `@theme` (`src/styles/tokens.css`). Z-index di `@utility` (`src/styles/utilities.css`). Kurva Motion di `src/shared/motion/tokens.ts`. Dilarang hex, rgb, atau px warna di komponen, termasuk arbitrary value `bg-[#...]`, `outline-[#...]`.
- **Strict TypeScript:** `strict: true`, `noUncheckedIndexedAccess: true`. Dilarang `any` dan `as` untuk membungkam error. Props dan data spesifikasi bertipe eksplisit.
- **Server-first:** default React Server Component. `'use client'` hanya di leaf `*.client.tsx`.
- **Verifikasi API:** sebelum memakai API Next.js, Tailwind, Motion, Lenis, atau Base UI, cek dokumentasi Context7 (ID di `sova_system_architecture_tech_stack.md` §1.1). Jangan menulis API dari ingatan.

---

## 2. Token Desain (ringkas)

Definisi lengkap di `sova_design_copywriting_blueprint.md` §3. Contoh bentuk `tokens.css`:

```css
@theme {
  --color-surface: oklch(96.4% 0.007 88.6);      /* #F5F3EE Warm Alabaster */
  --color-surface-2: oklch(92.6% 0.010 81.8);    /* #EAE6DF Soft Stone */
  --color-ink: oklch(27.5% 0.022 161.0);         /* #1E2B24 Forest Charcoal */
  --color-ink-muted: oklch(49.2% 0.012 154.8);   /* #5C635E Warm Slate */
  --color-accent: oklch(62.4% 0.136 47.4);       /* #C86A36 Terracotta — non-teks, teks besar, focus ring */
  --color-accent-ink: oklch(50.7% 0.117 45.2);   /* #9A4C25 Terracotta teks — AA */
  --color-hairline: oklch(27.5% 0.022 161.0 / 0.12);
  --ease-out-soft: cubic-bezier(0.22, 1, 0.36, 1);
}

@theme inline {
  --font-sans: var(--font-jakarta);
  --font-mono: var(--font-geist-mono);
}
```

`@theme inline` wajib untuk font dari `next/font` karena nilainya merujuk variabel CSS lain.

---

## 3. Aturan Anti-Bug Overlay & Z-Index

### 3.1 Skala z-index semantik

Tailwind v4 tidak punya namespace tema untuk z-index. Skala didefinisikan sebagai utilitas di `src/styles/utilities.css`:

```css
@utility z-base    { z-index: 0; }   /* latar & konten dasar */
@utility z-raised  { z-index: 10; }  /* foreground & kartu melayang dalam section */
@utility z-sticky  { z-index: 20; }  /* sticky di dalam section */
@utility z-nav     { z-index: 30; }  /* navbar fixed */
@utility z-overlay { z-index: 40; }  /* backdrop modal/drawer */
@utility z-modal   { z-index: 50; }  /* modal, drawer, popup select/popover */
@utility z-toast   { z-index: 60; }  /* tooltip & toast */
```

- Komponen hanya memakai `z-base` sampai `z-toast`. Dilarang `z-10`, `z-[9999]`, atau `style={{ zIndex }}`.
- Utilitas ini didaftarkan ke `extendTailwindMerge` di `src/shared/lib/cn.ts` (grup `z-index`) agar `cn()` tidak menyimpan dua kelas z sekaligus.

### 3.2 Stacking context

- Wrapper konten root diberi `isolation: isolate` (`isolate`) agar Portal Base UI di `body` selalu di atas.
- Setiap `<section>` dengan parallax wajib `relative isolate overflow-x-clip`. Pakai `overflow-x-clip`, bukan `overflow-hidden`, agar `position: sticky` di dalamnya tetap bekerja.

### 3.3 Portal

Dialog, Drawer, Select popup, Popover, Tooltip, dan Toast wajib memakai `Portal` Base UI (render ke `document.body`). Dilarang merender overlay di dalam section.

### 3.4 Scroll lock

- Base UI Dialog mengunci scroll body. Lenis tetap harus dihentikan, lewat **satu** hook `useScrollLock(open)` di `src/shared/scroll/`: `lenis.stop()` saat buka, `lenis.start()` saat tutup.
- Area yang bisa di-scroll di dalam modal/drawer/popover wajib atribut `data-lenis-prevent`.
- Dilarang memanipulasi `document.body.style.overflow` secara manual.

---

## 4. Aturan Animasi

- Di bawah `LazyMotion strict`: wajib `import * as m from 'motion/react-m'`. Dilarang `motion.div` di file client.
- RSC tanpa state: `import * as motion from 'motion/react-client'`.
- Hanya animasikan `transform`, `opacity`, `filter`, `clip-path`.
- Kurva dari `src/shared/motion/tokens.ts`: `spring.interactive` untuk interaksi, `ease.reveal` untuk reveal scroll. Dilarang angka stiffness/damping/bezier inline.
- Layout animation dan drag hanya di modul yang memuat `domMax` secara async.
- Reduced motion: parallax, kinetic type, dan horizontal-scroll pin diganti fade statis atau scroll-snap native.
- Parallax berat nonaktif di bawah breakpoint `md`.

---

## 5. Aturan Redesign Elemen Native Browser

Tidak boleh ada elemen bawaan browser yang tampil polos.

- **Scrollbar** (`src/styles/base.css`): properti standar lebih dulu, webkit sebagai fallback Safari.
  ```css
  html {
    scrollbar-width: thin;
    scrollbar-color: var(--color-ink) transparent;
  }
  @supports not (scrollbar-color: auto) {
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: var(--color-ink); border-radius: 9999px; }
  }
  ```
- **`::selection`:** latar `var(--color-accent-ink)`, teks `var(--color-surface)` (5.51:1, lolos AA).
- **`:focus-visible`:** `outline-2 outline-offset-2 outline-accent`. Dilarang `outline-none` tanpa pengganti.
- **Form control:** dilarang native `<select>`, checkbox, radio. Pakai `Select`, `Checkbox`, `Radio`, `Switch` Base UI lewat wrapper `src/shared/ui/`.
- **Tooltip:** dilarang atribut `title=""`. Pakai `Tooltip` Base UI, `delay={150}` di `Tooltip.Provider`, gaya dark glass. Tooltip hanya untuk info tambahan di perangkat pointer.
- **Info yang harus terbaca di layar sentuh** (hotspot anatomi, detail kain): pakai `Popover`, bukan Tooltip. Target sentuh minimal 44x44px.
- **Alert/confirm:** dilarang `window.alert()`, `window.confirm()`. Pakai Toast atau `AlertDialog` Base UI.
- **Animasi masuk/keluar primitive:** lewat atribut `data-starting-style` dan `data-ending-style` dari Base UI.

---

## 6. Aturan Anti-Generik AI (Visual & Copy)

Situs harus terlihat seperti karya studio interior Eropa/Jepang kelas atas, bukan template AI.

- **Zero emoji** di UI, kode, tombol, list, dan dokumen.
- **Zero ikon generik AI:** tanpa sparkles, roket, bohlam, ikon kotak warna-warni. Ikon geometris garis 1.25px atau tipografi saja.
- **Anti gradient murahan:** tanpa gradasi ungu-biru neon atau glow. Warna solid organik, subtle noise, frosted glass tipis hanya pada lencana di atas foto.
- **Anti centered-everything:** variasi grid asimetris (contoh 5/7 kolom) dan whitespace yang disengaja.
- **Copy jujur:** setiap klaim punya angka atau fakta konkret dan entri di `src/content/claims.ts` dengan `source`. Klaim tanpa sumber tidak boleh dirender.

---

## 7. Aturan Form & Data Pengguna

- Skema Zod satu file per form di modul pemiliknya; dipakai client (React Hook Form) dan Server Action.
- Server Action wajib: validasi Zod ulang, honeypot, rate limit, respons bertipe `{ ok: true } | { ok: false; error: string }`.
- Dilarang menyimpan kredensial atau token di kode atau `.env` yang di-commit.
- Notice privasi (UU PDP No. 27 Tahun 2022) tampil di setiap form yang mengumpulkan data pribadi.

---

## 8. Quality Gate Sebelum Deploy

1. `typecheck`, `lint` (termasuk boundaries), `test:unit`, `build`, `test:e2e` lolos di CI.
2. Tidak ada horizontal scroll pada lebar 375, 768, 1280, 1920 (Playwright).
3. Nol pelanggaran axe WCAG 2.2 A/AA.
4. Lighthouse mobile: Performance 90+, Accessibility 95+, Best Practices 100, SEO 100.
5. Core Web Vitals lab: LCP 2.0s ke bawah, INP di bawah 200ms, CLS di bawah 0.05.
6. JS first-load 130kb gzip ke bawah; hero AVIF 180kb ke bawah.
7. Semua elemen interaktif punya state `hover`, `active`, `focus-visible`, `disabled`.
8. Parallax tanpa jitter (Lenis disinkronkan ke frame loop Motion) dan nonaktif saat reduced motion.
9. Grep codebase bersih dari: `priority` pada `<Image`, `#[0-9A-Fa-f]{3,6}` di luar `src/styles/tokens.css`, `z-[`, `motion.div` di file `*.client.tsx`, `title=`, `alert(`, `confirm(`.
10. Semua klaim yang dirender punya `source` di `claims.ts`.
