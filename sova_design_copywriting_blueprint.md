# SOVA — Blueprint Desain UI/UX, Interaksi & Copywriting (v2)

Dokumen ini mendefinisikan arah visual, psikologi kepercayaan konsumen, fitur interaktif, referensi desain, dan strategi copywriting landing page **SOVA**. Revisi v2 mengikuti `sova_audit_report.md`: token OKLCH final dengan varian teks yang lolos AA, font diputuskan, hotspot berbasis Popover, dan registri klaim terverifikasi.

---

## 1. Tujuan Utama & Pemetaan Keresahan Konsumen

Membeli sofa online punya hambatan kepercayaan tinggi. Setiap seksi dirancang untuk mematikan satu keresahan spesifik. Kolom "Modul" merujuk folder di `src/features/` (lihat `sova_modular_rules.md`).

| Keresahan Konsumen | Solusi Fitur UI/UX | Bukti Kepercayaan | Modul |
| :--- | :--- | :--- | :--- |
| Busa cepat kempes setelah 6 bulan | **Anatomi Sofa Interaktif (X-Ray View)** — tap/klik titik pada sofa untuk melihat lapisan kayu solid, per baja, busa high-density. | Garansi rangka 10 tahun & busa 5 tahun tertulis. | `sofa-anatomy` |
| Warna & tekstur kain beda dengan foto | **Tactile Swatch & Macro Zoom** — ganti warna sofa real-time + zoom tekstur serat kain. | Kirim 5 sampel kain fisik gratis ke rumah. | `fabric-explorer` |
| Takut sofa tidak muat di ruangan / pintu | **Dimension & Scale Toggle** — overlay garis dimensi (cm) + perbandingan tinggi manusia & pintu standar. | Panduan ukur ruang + konsultasi gratis via WhatsApp. | `fabric-explorer` |
| Takut kain susah dibersihkan | **Stain-Resistant Micro-Demo** — video loop singkat tanpa audio, dimuat saat terlihat. | Sertifikasi OEKO-TEX & lapisan water-repellent (nomor sertifikat wajib di `claims.ts`). | `stain-demo` |
| Takut pengiriman rusak atau telat | **Transparent Delivery Timeline** — langkah produksi sampai perakitan di rumah oleh kurir internal. | 14-Day Home Trial. | `delivery-timeline` |

Setiap angka di kolom "Bukti Kepercayaan" wajib punya entri di `src/content/claims.ts` dengan `source` sebelum tayang.

---

## 2. Analisis Referensi Desain

### Referensi Utama (Dari Klien)
1. **Visual Hero (lampiran gambar):** komposisi organic-editorial. Sofa terracotta menjadi jangkar bawah yang memotong bingkai latar hutan gelap (layered depth). Kartu sertifikasi frosted glass tipis di kiri atas.
2. **Olga Design (`olgadesign.it/en`):** negative space lega, transisi halus, fokus penuh pada proporsi produk.
3. **Boca Room (`boca-room.com/cosmo`):** galeri imersif, presentasi material taktil, navigasi seksi bersih.
4. **Muuto Unofficial Redesign (Dribbble):** sans-serif besar (kinetic display type), grid asimetris, info teknis mudah dipindai.

### Referensi Tambahan (Awwwards & Industri)
1. **Furnistør:** palet hangat terracotta dan stone, minimalis Skandinavia, keseimbangan grid produk.
2. **ekomia:** UX konfigurator material, cerita craftsmanship, halaman detail yang tenang.
3. **CANCAN Furnishings:** pendekatan arsitektural, tipografi presisi, navigasi mobile ergonomis.
4. **InSofa — Ideas of Comfort:** transparansi produksi, kustomisasi modular, logistik jelas.

Referensi dipakai sebagai arah rasa (ritme, proporsi, sikap tipografi), bukan untuk disalin tata letaknya.

---

## 3. Sistem Desain (Design Tokens)

Semua token didefinisikan sekali di `src/styles/tokens.css` (`@theme`) dalam OKLCH. Hex hanya sebagai komentar referensi. Rasio kontras dihitung dengan rumus WCAG 2.2.

### 3.1 Palet Warna

| Token | OKLCH | Hex | Peran |
| :--- | :--- | :--- | :--- |
| `surface` | `oklch(96.4% 0.007 88.6)` | `#F5F3EE` | Latar utama (Warm Alabaster). |
| `surface-2` | `oklch(92.6% 0.010 81.8)` | `#EAE6DF` | Kartu fitur, kontainer swatch (Soft Stone). |
| `ink` | `oklch(27.5% 0.022 161.0)` | `#1E2B24` | Latar hero, teks utama, footer (Forest Charcoal). |
| `ink-muted` | `oklch(49.2% 0.012 154.8)` | `#5C635E` | Teks sekunder (Warm Slate). |
| `accent` | `oklch(62.4% 0.136 47.4)` | `#C86A36` | Terracotta: indikator aktif, aksen non-teks, focus ring, teks besar. |
| `accent-ink` | `oklch(50.7% 0.117 45.2)` | `#9A4C25` | Terracotta untuk teks normal, link, `::selection`. |
| `hairline` | `oklch(27.5% 0.022 161.0 / 0.12)` | `rgba(30,43,36,0.12)` | Garis pemisah 1px. |

### 3.2 Matriks Kontras (WCAG 2.2)

| Pasangan | Rasio | Boleh untuk |
| :--- | :--- | :--- |
| `ink` di `surface` | 13.28:1 | Semua teks |
| `ink-muted` di `surface` | 5.57:1 | Teks normal |
| `ink-muted` di `surface-2` | 4.96:1 | Teks normal |
| `accent-ink` di `surface` | 5.51:1 | Teks normal, link |
| `accent-ink` di `surface-2` | 4.92:1 | Teks normal, link |
| `surface` di `accent-ink` | 5.51:1 | `::selection`, teks tombol solid |
| `accent` di `surface` | 3.40:1 | Hanya teks besar (24px+ atau 18.66px tebal), ikon, focus ring |
| `accent` di `ink` | 3.91:1 | Hanya teks besar, indikator, garis dimensi di atas foto gelap |

Larangan: `accent` (`#C86A36`) untuk teks body, label form, atau link kecil.

### 3.3 Tipografi

Dua family, keduanya via `next/font` (self-host otomatis, subset latin, `display: swap`).

| Peran | Font | Aturan |
| :--- | :--- | :--- |
| Display & heading | **Plus Jakarta Sans** (variable) | Tracking `-0.03em`, line-height `1.05`, berat 500–700. Dipakai untuk kinetic type (mask reveal per baris saat scroll). |
| Body & UI | **Plus Jakarta Sans** (variable) | Regular 400 / Medium 500, line-height `1.6`, maksimal 65 karakter per baris. |
| Spesifikasi & dimensi | **Geist Mono** | Khusus angka teknis (`240 cm`, `32 kg/m3`, kode kain). Fitur `tabular-nums`. |

Alasan: Plus Jakarta Sans dirancang desainer Indonesia, cocok untuk brand lokal, dan satu family variable menekan berat font. Switzer, Inter, dan JetBrains Mono tidak dipakai.

### 3.4 Gerak

| Token | Nilai | Dipakai untuk |
| :--- | :--- | :--- |
| `spring.interactive` | spring, stiffness 120, damping 20 | Klik, toggle dimensi, ganti swatch, buka panel hotspot |
| `ease.reveal` / `--ease-out-soft` | `cubic-bezier(0.22, 1, 0.36, 1)` | Reveal saat scroll, fade-up lencana, crossfade foto |

---

## 4. Arsitektur Seksi & Efek Motion

Urutan seksi di `page.tsx` mengikuti daftar ini. Semua efek mematuhi `sova_engineering_design_rules.md` §4 (hanya transform/opacity/filter/clip-path, nonaktif saat reduced motion, parallax berat nonaktif di bawah `md`).

1. **Hero — Layered Parallax** (`hero`)
   - Latar hutan/ruang bergerak lebih lambat (`y: [0, 80]`) dibanding sofa foreground (`y: [0, -30]`).
   - Dua lencana kepercayaan frosted glass (`backdrop-blur-md`) muncul staggered fade-up.
   - Gambar sofa = elemen LCP: `preload`, tanpa lazy, tanpa animasi masuk yang menunda render.
   - CTA primer `Jelajahi Koleksi` (solid `surface` di atas `ink`). CTA sekunder `Pesan Sampel Kain Gratis` (ghost border `surface`).
2. **Trust Strip — Anti-Slop** (`trust-strip`)
   - Satu baris, 4 fakta tanpa ikon generik: `Rangka Kayu Jati/Mahoni Kiln-Dried` — `Garansi Struktur 10 Tahun` — `Uji Coba 14 Hari di Rumah` — `Kain Anti-Noda Bersertifikat`. Setiap fakta dirender dari `claims.ts`.
3. **Interactive Sofa Anatomy — Split View** (`sofa-anatomy`)
   - Foto sofa resolusi tinggi dengan 4 hotspot. Visual titik kecil berdenyut halus, **area sentuh 44x44px**.
   - Hotspot = `Popover` Base UI (tap, klik, keyboard). Panel detail teknis tampil di sisi gambar pada desktop dan sebagai panel bawah pada mobile, tidak menutup gambar.
   - Navigasi keyboard: Tab antar hotspot, Enter/Space buka, Escape tutup.
4. **Live Fabric & Dimension Explorer** (`fabric-explorer`)
   - 5 warna kain sebagai radio group kustom (Base UI). Foto berganti crossfade; foto warna lain di-prefetch saat swatch di-hover/focus.
   - Macro zoom tekstur dengan `scale` + `clip-path`, bukan resize gambar.
   - Sakelar `Tampilkan Dimensi` (Switch Base UI) memunculkan garis ukur arsitektural (SVG di atas foto) dengan angka Geist Mono.
5. **Stain-Resistant Micro-Demo** (`stain-demo`)
   - Video loop di bawah 6 detik tanpa audio, `preload="none"`, poster statis, mulai saat terlihat dan berhenti saat keluar viewport. Reduced motion: hanya poster + tombol putar manual.
6. **Transparent Delivery Timeline** (`delivery-timeline`)
   - 5 langkah: potong rangka, pasang per & busa, jahit kain, QC, antar & rakit. Garis progres mengisi via `scaleX` mengikuti scroll. Setiap langkah punya estimasi hari.
7. **Real-Home Proof — Galeri Konsumen** (`real-home-proof`)
   - Horizontal scroll ter-pin (sticky + `x` dari `useScroll`) berisi foto sofa di rumah pelanggan asli, dengan label ruangan (contoh: *Apartemen 36 m2 — Jakarta Selatan*).
   - Mobile dan reduced motion: scroll horizontal native dengan `scroll-snap`.
   - Foto hanya dengan izin tertulis pelanggan.
8. **FAQ — Accordion Presisi** (`faq`)
   - Accordion Base UI. Menjawab ongkir, cicilan, custom ukuran, klaim garansi. Data sama untuk JSON-LD `FAQPage`.
9. **Conversion Footer** (`conversion-footer`)
   - Konsultasi dengan spesialis interior (manusia, bukan bot) via WhatsApp, alamat showroom + jam buka dari `shared/config/site.ts`, form permintaan sampel kain (Server Action) dengan notice privasi.

### 4.1 Pengukuran

| Interaksi | Event analytics |
| :--- | :--- |
| Ganti warna kain | `fabric_change` |
| Toggle dimensi | `dimension_toggle` |
| Buka hotspot | `hotspot_open` |
| Buka FAQ | `faq_open` |
| Klik WhatsApp | `whatsapp_click` |
| Kirim form sampel / konsultasi | `sample_request` / `consultation_request` |

---

## 5. Strategi Copywriting (Anti-Generik AI)

Prinsip: **spesifik, taktil, jujur, langsung ke akar masalah.** Semua copy tinggal di `content.ts` modul masing-masing.

### 5.1 Larangan
- Kalimat klise: *"Tingkatkan kenyamanan ruang tamu Anda"*, *"Solusi furnitur terbaik"*, *"Selamat datang di..."*, *"Desain yang memukau"*.
- Kata sifat tanpa angka: "super empuk", "sangat awet", "premium". Ganti dengan ukuran: `Busa density 32 kg/m3`.
- Klaim tanpa entri `source` di `claims.ts`.

### 5.2 Copy Siap Pakai

- **Hero headline:** `Dibentuk untuk Bertahan. Dirancang untuk Ditinggali.`
- **Hero subheadline:** `Sofa berangka kayu solid dan busa kepadatan tinggi yang tidak kempes setelah setahun. Uji langsung di ruang tamu Anda selama 14 hari.`
- **Anatomi:** `Jangan beli sofa hanya dari foto luarnya. Lihat apa yang menopang punggung Anda setiap malam.`
- **Kain:** `Tumpahan kopi bukan lagi bencana. Serat tenun rapat kami menahan cairan hingga 60 detik agar cukup waktu untuk dilap kering.` (Angka 60 detik wajib punya laporan uji di `claims.ts`.)
- **Dimensi:** `Ukur dulu, beli kemudian. Nyalakan garis dimensi dan bandingkan dengan lebar pintu rumah Anda.`
- **Timeline pengiriman:** `Dari potongan kayu pertama sampai sofa terpasang di rumah Anda: lima langkah, satu tim, tanpa pihak ketiga.`
- **Garansi:** `Garansi rangka 10 tahun tanpa syarat tersembunyi. Jika kayu melengkung atau patah, kami perbaiki atau ganti unit baru.`
- **Form sampel:** `Raba dulu sebelum memilih. Lima potongan kain kami kirim gratis ke alamat Anda.`
- **Notice privasi form:** `Nama, nomor WhatsApp, dan alamat hanya dipakai untuk mengirim sampel dan menghubungi Anda soal pesanan ini.`

### 5.3 Klaim yang Harus Diverifikasi Sebelum Tayang

| Klaim | Bukti yang dibutuhkan |
| :--- | :--- |
| Garansi rangka 10 tahun, busa 5 tahun | Dokumen syarat garansi resmi |
| Kayu jati/mahoni kiln-dried | Spesifikasi pemasok / sertifikat kadar air |
| Busa density 32 kg/m3 | Lembar spesifikasi pabrik busa |
| Sertifikasi OEKO-TEX | Nomor sertifikat dan kelas produk |
| Tahan cairan 60 detik | Laporan uji internal atau lab |
| 14-Day Home Trial | Syarat & ketentuan retur tertulis |
