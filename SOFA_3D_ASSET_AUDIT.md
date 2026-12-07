# Audit Sumber Model 3D Sofa untuk Website SOVA

Tanggal audit: 7 Desember 2026 · Target stack: Next.js 16.5, TypeScript, Tailwind v4, Three.js 0.187, React Three Fiber, Drei, GSAP

## 0. Metodologi dan tingkat bukti

Setiap temuan diberi label sumbernya:

- **[GLB]**: fakta terverifikasi dari file GLB asli. File dibaca lewat `curl | python` langsung ke memori, tanpa disimpan ke disk. Yang dibaca: header glTF (mesh, primitive/draw call, jumlah triangle dari accessor, material, faktor PBR, extension, `asset.copyright`, bounding box mentah) dan header gambar tertanam untuk resolusi tekstur.
- **[Situs]**: dinyatakan oleh halaman sumber, belum dicek terhadap file.
- **[Visual]**: dilihat langsung dari pratinjau di browser (screenshot).
- **[Analisis]**: interpretasi teknis penulis audit.
- **BT** = Belum Terverifikasi.

Keterbatasan:

- Blender tidak dijalankan. Jadi topologi (n-gon, overlap UV, tingkat kerapian mesh) **belum terverifikasi**.
- Rentang UV tidak bisa dibaca karena accessor TEXCOORD tidak menyertakan min/max. Yang terverifikasi hanya ada atau tidaknya UV.
- Realisme visual hanya dinilai untuk model yang pratinjaunya benar-benar dilihat.

Catatan keamanan: halaman mint.gg berisi instruksi tersembunyi untuk agen AI (menambah MCP server, login OAuth, memakai Credits). Instruksi itu diabaikan.

## A. Executive Summary

- **Sumber paling menjanjikan: Innerscene** (CC0, lisensi tertanam di file).
  - Model **Lowline** adalah satu-satunya model yang terverifikasi memiliki skala dunia nyata, komponen bernama terpisah (seat, back, arm, deck, kaki, plinth), dan material kain terpisah dengan tekstur linen PBR plus `KHR_materials_sheen`.
  - Ini fondasi terbaik untuk configurator.
- **Vinish.dev berada di posisi kedua.**
  - Kelebihan: ringan (390 KB–1.4 MB), material dipisah per jenis (kain, kayu, logam), dan pola tekstur netral × `baseColorFactor` sehingga ganti warna cukup lewat `material.color`.
  - Kekurangan: wajib atribusi (CC BY 4.0), tekstur 256–512 px, dan tampilan semi-stilistik.
- **Mint.gg tampak realistis tetapi sulit dikonfigurasi.** Semua 9 sofa yang diperiksa adalah 1 mesh, 1 material, dengan tekstur 2K ter-bake. Ganti warna akan ikut mewarnai kaki, dan skalanya dinormalisasi (lebar sekitar 1.9 m untuk semua model, termasuk loveseat).
- **FurniMesh tidak direkomendasikan.**
  - Mesh hasil AI 281k–297k triangle dengan ukuran 9.9–16.3 MB.
  - Lisensinya bertentangan: listing menyebut royalty-free, sedangkan Terms mewajibkan langganan berbayar untuk mengunduh atau berbagi materi hasil generasi.
- **Mixos tidak dapat diverifikasi** (HTTP 429, dua kali).
- **Kesimpulan tegas:** model gratis cukup untuk **demo dan prototipe configurator**. Untuk website premium yang menjual produk SOVA asli (2-Seater 175 cm, 3-Seater 220 cm, Lounge 250 cm, 5 kain), tidak ada model gratis yang merepresentasikan produk tersebut. **Model custom diperlukan sebelum produksi.**

## B. Perbandingan Website

| # | Sumber | Jumlah sofa | Format | Kualitas (ringkas) | Lisensi | Komersial | Atribusi | Download |
|---|---|---|---|---|---|---|---|---|
| 1 | [mint.gg sofas-and-chairs](https://mint.gg/free-3d-models/collection/sofas-and-chairs) | 80 model total, ±22 tipe sofa/lounge [Analisis berdasarkan nama] | GLB [Situs][GLB] | Realistis [Visual], tapi 1 mesh/1 material [GLB] | CC0 1.0 [Situs]; tidak tertanam di file [GLB] | Ya [Situs] | Tidak [Situs] | Tanpa akun, link langsung |
| 2 | [vinish.dev sofas](https://vinish.dev/free-3d-models/sofas) | 12 | GLB (+glTF/OBJ/STL hasil konversi) [Situs] | Semi-stilistik [Visual], material per jenis [GLB] | CC BY 4.0, tertanam di `asset.copyright` [GLB] | Ya [Situs] | **Wajib** [Situs][GLB] | Tanpa login; zip 5 MB |
| 3 | [Innerscene Lowline](https://www.innerscene.com/tools/library/3d-parts/lowline-low-three-seat-sofa-4bb27e8c) | 1 (halaman model) | GLB; format lain via export viewer [Situs] | Bersih, komponen bernama [GLB][Visual] | CC0, tertanam di file [GLB] | Ya | Tidak | Tombol langsung, tanpa akun [Situs] |
| 4 | [Innerscene Link Modular](https://www.innerscene.com/tools/library/3d-parts/link-armless-modular-sofa-c0827105) | 1 | GLB | Modular, 35 mesh [GLB] | CC0, tertanam [GLB] | Ya | Tidak | Langsung |
| 5 | [FurniMesh GLB sofa](https://furnimesh.com/library/format/glb/sofa/) | 60 di halaman 1; header menyebut 2.067 [Situs] | GLB, OBJ gratis; SKP/BLEND perlu daftar [Situs] | Mesh AI 281k–297k tris [GLB] | Listing: "perpetual, royalty-free… without requiring attribution"; [Terms](https://furnimesh.com/terms/) §2.2: "A paid subscription is required to download or share generated materials" | **Tidak jelas (kontradiktif)** | Tidak (listing) | Link GCS langsung |
| 6 | [mixos.io furniture](https://www.mixos.io/free-models/furniture) | **BT** | **BT** | **BT** | **BT** | **BT** | **BT** | HTTP 429, tidak dapat diverifikasi |
| 7 | [mint.gg realistic/furniture](https://mint.gg/free-3d-models/style/realistic/furniture) | 12 dari 149 model [Situs] | GLB | Sama dengan #1 | CC0 [Situs] | Ya | Tidak | Tanpa akun |
| 8 | [mint.gg Modern Gray Sofa](https://mint.gg/free-3d-models/modern-gray-sofa) | 1 | GLB | Realistis [Visual] | CC0 [Situs] | Ya | Tidak | Langsung |
| 9 | [Innerscene Victorian](https://www.innerscene.com/tools/library/3d-parts/victorian-leather-sofa-3a3ebd7e) | 1 | GLB | Sangat realistis [Visual]; sumber Poly Haven (Fran Calvente) [Situs] | CC0 [Situs]; tidak tertanam [GLB] | Ya | Tidak | Langsung |
| 10 | [Render a House](https://www.renderahouse.com/blog/free-sofa-3d-model) | 1 sofa + 1 L-shape (lisensi L-shape tidak dinyatakan) [Situs] | GLB, FBX, OBJ [Situs] | Low-poly tanpa tekstur dan tanpa UV [GLB] | Lisensi custom: komersial boleh, tanpa atribusi, **dilarang redistribusi sebagai pack/library** [Situs] | Ya | Tidak | Langsung |

Daftar indeks Innerscene (`/tools/library/3d-parts?q=sofa`) mengembalikan HTTP 403. Akibatnya hanya 3 halaman Innerscene yang diberikan yang bisa diaudit; sofa lain di library itu **BT**.

## C. Perbandingan Model (data terverifikasi)

Kolom "Draw call" = jumlah primitive sebelum optimasi [GLB]. Ukuran file = byte aktual yang diunduh [GLB].

| Model | Sumber | Ukuran | Tris | Mesh / draw call | Material | Tekstur | PBR | UV | Skala (bbox mentah, m) | Lisensi |
|---|---|---|---|---|---|---|---|---|---|---|
| **Lowline Low Three-Seat** | Innerscene | 3.93 MB | 24,204 | 18 / 18, bernama | 4: Textile (sheen), Upholstery cord, Charcoal (kaki), Ash wood (clearcoat) | 6× PNG 1024² (linen base/normal/rough, wood base/normal/rough) | Base, Rough, Normal; MR via texture; sheen, clearcoat | Ada | 2.49×0.70×0.93; nyata (situs: 260×95×84 cm) | CC0, tertanam |
| **Link Armless Modular** | Innerscene | 3.29 MB | 41,320 | 35 / 35 | 4: Satin metal, Textile (sheen), Charcoal, Cord | 3× PNG 1024² (linen) | Base, Rough, Normal; sheen | Ada | 2.47×1.19×0.90 [GLB]; situs: 252×90×97 cm | CC0, tertanam |
| Victorian Leather Sofa | Innerscene / Poly Haven | 2.29 MB | 8,004 | 1 / 2 | 2: sofa_03, fringe | 4× JPG 2048² (diff, nor, rough, opacity) | Base, Rough, Normal | Ada | 2.73×1.12×0.93 | CC0 [Situs] |
| Modern Gray Sofa | mint | 2.36 MB | 19,360 | 1 / 1 | 1, tanpa nama | 3× JPG 2048² (diffuse, ORM, normal) | Base, ORM, Normal | Ada | 1.89×0.78×0.85 (dinormalisasi) | CC0 [Situs] |
| White Modern Sofa | mint | 1.44 MB | 19,454 | 1 / 1 | 1 | 3× 2048² | B/ORM/N | Ada | 1.92×0.71×0.86 | CC0 |
| Beige Three-Seat Sofa | mint | 1.80 MB | 19,572 | 1 / 1 | 1 | 3× 2048² | B/ORM/N | Ada | 1.90×0.86×0.86 | CC0 |
| L-Shaped Sectional | mint | 1.77 MB | 19,884 | 1 / 1 | 1 | 3× 2048² | B/ORM/N | Ada | 1.90×0.65×1.14 | CC0 |
| Mid-Century Modern Sofa | mint | 2.09 MB | 19,464 | 1 / 1 | 1 | 3× 2048² | B/ORM/N | Ada | 1.90×1.03×0.93 | CC0 |
| Velvet Chaise Lounge | mint | 1.30 MB | 19,544 | 1 / 1 | 1 | 3× 2048² | B/ORM/N | Ada | 1.90×0.96×0.87 | CC0 |
| Fabric Loveseat | mint | 1.28 MB | 19,322 | 1 / 1 | 1 | 3× 2048² | B/ORM/N | Ada | 1.90×1.14×1.15 (loveseat selebar 3-seater: bukti skala dinormalisasi) | CC0 |
| Two Seat Sofa | vinish | 0.65 MB | 8,514 | 1 / 3 | Fabric_Slate, Linen_Mustard (bantal), Walnut | 6× JPG 512² (tweed, linen, walnut + normal) | Base × factor, Normal; tanpa roughness map | Ada | 1.60×0.90×0.86, nyata | CC BY 4.0 |
| Corner Sofa | vinish | 0.99 MB | 20,085 | 1 / 4 | Fabric_Beige, Linen_Terracotta, Linen_White, Black_Plastic | 4× 512² | Base × factor, Normal | Ada | 2.80×0.90×2.12 | CC BY 4.0 |
| Curved Velvet Sofa | vinish | 0.80 MB | 22,040 | 1 / 2 | Velvet_Green, Brass | 2× JPG **256²** | Base × factor, Normal | Ada | 2.77×0.86×1.20 | CC BY 4.0 |
| Mid-Century Sofa | vinish | 0.57 MB | 9,552 | 1 / 2 | Fabric_Mustard, Walnut | 4× 512² | Base, Normal | Ada | 1.92×0.77×0.82 | CC BY 4.0 |
| Modular Floor Sofa | vinish | 0.66 MB | 12,736 | 1 / 2 | Linen_Sage, Boucle_Cream | 512² linen, 256² bouclé | Base, Normal | Ada | 2.77×0.85×2.01 | CC BY 4.0 |
| Chaise Longue | vinish | 0.53 MB | 15,127 | 1 / 3 | Velvet_Pink, Brass, Gold_Cord | 2× 256² | Base, Normal | Ada | 1.89×0.87×0.72 | CC BY 4.0 |
| Buttoned Leather Sofa | vinish | 1.39 MB | 38,624 | 1 / 3 | Leather_Brown (clearcoat), Walnut, Brass | 256² leather, 512² walnut | Base, Normal, clearcoat | Ada | 2.06×0.84×0.94 | CC BY 4.0 |
| Sofa Bed | vinish | 0.89 MB | 13,974 | 1 / 6 | 6 (fabric, linen, mattress, knit, steel, plastic) | 6× 512² | Base, Normal | Ada | 1.90×0.96×2.20 | CC BY 4.0 |
| Recliner Sofa | vinish | 0.40 MB | 10,200 | 1 / 4 | Leather_Black (clearcoat), Chrome, Steel, Plastic | 2× 256² | Base, Normal | Ada | 1.83×1.06×1.62 | CC BY 4.0 |
| Camelback Sofa | vinish | 0.99 MB | 30,653 | 1 / 3 | Linen_Gold, Damask_Red, Walnut | 5× 512² | Base, Normal | Ada | 2.11×0.99×0.91 | CC BY 4.0 |
| Futon Sofa | vinish | 0.40 MB | 4,628 | 1 / 3 | Canvas_Navy, Canvas_Tuft, Pine | 4× 512² | Base, Normal | Ada | 2.10×0.99×1.07 | CC BY 4.0 |
| Rattan Outdoor Sofa | vinish | 0.54 MB | 12,140 | 1 / 5 | Canvas ×2, Piping, Rattan, Aluminium | 512², 256² | Base, Normal | Ada | 1.90×0.91×0.86 | CC BY 4.0 |
| Sofa (3 cuerpos) | Render a House | **0.045 MB** | 2,440 | 14 / 14, bernama (arm, back×3, seat×3, leg×4, base, backframe) | 2: fabric, wood (warna solid) | Tidak ada | Factor saja | **Tidak ada UV** | 2.1×0.92×0.94 [Situs] | Custom, komersial boleh |
| Modern Gray Fabric Sofa | FurniMesh | 9.89 MB | 281,150 | 1 / 1 | 1 | 2× PNG 2048² (base, MR), tanpa normal | Base, MR | Ada [Situs] | 1.00×0.48×0.44 (dinormalisasi) | Tidak jelas |
| Organic Velvet Walnut Sofa | FurniMesh | 16.28 MB | 297,062 | 1 / 1 | 1 | 2× PNG 2048² | Base, MR | Ada [Situs] | 1.00×0.25×0.42 | Tidak jelas |

Indikasi asal model [Analisis]:

- Model mint menunjukkan pola **generatif/AI**: generator `pygltflib`, satu mesh, tekstur ter-bake, dan bbox dinormalisasi ke sekitar 1.9 m. Situs menawarkan "Customize it with AI". Situs tidak menyatakan cara pembuatan secara eksplisit.
- FurniMesh **dinyatakan AI** ("Generated by FurniMesh v2 from a source photo") [Situs].
- Vinish memakai material tileable bersama (`tweed`, `linen`, `velvet`) yang dipakai ulang lintas model. Ini mengindikasikan model prosedural atau buatan tangan.

## D. Top 5 Model (skor berbobot)

Bobot: Realisme 20%, Geometri 15%, Material/Tekstur 15%, Konfigurasi 20%, Performa 10%, Integrasi 10%, Lisensi 10%. Skor realisme hanya diberikan untuk model yang pratinjaunya dilihat.

| Peringkat | Model | Real. | Geom. | Mat. | Konf. | Perf. | Integ. | Lis. | **Skor** |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Innerscene Lowline | 6 | 7 | 7 | 9 | 6 | 9 | 10 | **7.6** |
| 2 | Innerscene Link Modular | 5 | 7 | 7 | 9 | 6 | 8 | 10 | **7.3** |
| 3 | Innerscene Victorian (Poly Haven) | 9 | 7 | 8 | 3 | 6 | 7 | 10 | **7.0** |
| 4 | vinish Two Seat Sofa | 5 | 6 | 5 | 7 | 9 | 9 | 7 | **6.5** |
| 4 | vinish Corner Sofa | 5 | 6 | 5 | 7 | 9 | 9 | 7 | **6.5** |
| — | mint Modern Gray Sofa | 7 | 6 | 6 | 3 | 7 | 7 | 9 | 6.0 |
| — | Render a House Sofa | 3 | 5 | 3 | 8 | 10 | 9 | 7 | 6.0 |
| — | FurniMesh Organic Velvet Walnut | 6 | 3 | 4 | 2 | 2 | 5 | 3 | 3.7 |

Model lain berstatus realisme **BT**, sehingga skornya tidak dihitung: mint White/Beige/L-Shaped/Mid-Century/Chaise/Loveseat dan vinish selain Two Seat, Corner, Buttoned Leather, dan Sofa Bed. Strukturnya identik dengan model sekelompoknya [GLB], jadi skor non-realismenya setara.

Alasan pemilihan:

1. **Lowline**
   - Komponen bernama terpisah: `Loose seat` ×3, `Low wrap arm` ×2, `Low | full width back`, `Low | upholstered deck`, 4 kaki, dan `Walnut | floating plinth`.
   - Material kain terpisah dari kayu dan kaki, ditambah sheen untuk efek kain.
   - Skala nyata; lisensi CC0 tertanam di file.
   - Kelemahan: bentuk cukup sederhana (CAD-like) [Visual], tekstur PNG berat (sekitar 3.2 MB dari 3.9 MB), dan 18 draw call.
2. **Link Modular**: satu-satunya model dengan section independen (3 deck, 3 seat, konektor baja) [GLB]. Ideal untuk prototipe modular, tetapi tanpa armrest dan bentuknya boxy [Visual].
3. **Victorian**: realisme tertinggi (scan-grade Poly Haven) [Visual]. Gaya klasik tidak cocok untuk SOVA, dan kulit, kain, serta kayu ada dalam satu atlas tekstur, jadi hampir tidak bisa dikonfigurasi.
4. **Vinish Two Seat / Corner**:
   - Paling ringan.
   - Ganti warna cukup lewat `material.color`. Buktinya: tekstur `linen` yang sama dipakai di `Linen_Mustard`, `Linen_Terracotta`, dan `Linen_White` dengan `baseColorFactor` berbeda [GLB], sehingga teksturnya berfungsi sebagai detail netral.
   - Kekurangan: atribusi wajib, tekstur 512 px, dan bagian sofa tidak dipisah per komponen (hanya per material).

## E. Rekomendasi Berdasarkan Penggunaan

| Fitur | Model | Catatan |
|---|---|---|
| Hero 3D | **Lowline** (konsisten dengan configurator). Alternatif visual: mint Modern Gray (statis, tanpa ganti warna) | Rotasi 360°, kamera sinematik, dan studio light cocok untuk keduanya. Butuh preset kain warm-ivory agar sesuai brand |
| Product Viewer | **Lowline** | Orbit, zoom, reset, dan preset sudut. Skala nyata memudahkan batas kamera |
| Sofa Configurator | **Lowline**; fallback **vinish Two Seat** | Lowline: per komponen. Vinish: ganti warna paling sederhana |
| Modular Sofa | **Link Modular** (prototipe saja) | Hanya model ini yang punya section terpisah. Chaise longue tidak tersedia dalam gaya yang sama; vinish Corner/Chaise berbeda gaya. Modular produksi butuh model custom |
| Product Storytelling | **Lowline** (explode per komponen: seat, back, arm, deck, plinth) + foto makro kain asli SOVA | Detail konstruksi internal (rangka, per, busa) **tidak ada** di model mana pun. Anatomi 4 lapisan tetap memakai ilustrasi atau foto yang sudah ada |

## F. Evaluasi Lisensi

- **Aman untuk komersial (lisensi terverifikasi di file):**
  - Innerscene Lowline dan Link Modular. CC0 tertanam di `asset.copyright` [GLB] dan sejalan dengan [Terms Innerscene](https://www.innerscene.com/tools/library/terms).
  - Terms tersebut menyatakan CC0 tidak memberi hak merek atau paten yang mungkin tergambar pada part.
- **Aman menurut pernyataan situs (tidak tertanam di file):** semua model mint.gg (CC0 [Situs]) dan Innerscene Victorian (CC0, sumber Poly Haven [Situs]). Simpan screenshot halaman lisensi sebagai arsip.
- **Boleh dengan kewajiban atribusi:**
  - Semua model vinish.dev (CC BY 4.0).
  - Kredit harus tampil di situs, misalnya di halaman kredit atau footer. Teks kreditnya tersedia di `asset.copyright` setiap file.
- **Boleh, tetapi dengan batasan custom:** Render a House Sofa (komersial, tanpa atribusi, dilarang redistribusi file sebagai pack atau library). Lisensi L-Shaped Sofa **tidak dinyatakan**.
- **Belum jelas, perlu pemeriksaan:** Mixos (tidak dapat diakses).
- **Tidak direkomendasikan:**
  - FurniMesh. Listing dan Terms bertentangan, tidak ada lisensi per model, dan Terms §6.1 menyatakan tidak menjamin "commercial viability".

## G. Kesiapan Configurator

| Kategori | Model | Penjelasan |
|---|---|---|
| **Langsung dapat dikonfigurasi (warna)** | vinish (semua) | `material.color` mengalikan tekstur detail netral. Beige, cream, white, black, brown, grey, olive, dan color picker bisa langsung. Untuk putih atau cream, mungkin perlu menaikkan exposure karena factor × tekstur cenderung lebih gelap [Analisis] |
| **Perlu penyesuaian material** | Lowline, Link | `Textile` memakai `baseColorTexture` berwarna (linen). Agar `material.color` menghasilkan warna akurat, base color perlu di-*desaturate* menjadi grayscale (Blender atau saat load). Per komponen: material `Textile` dipakai bersama oleh seat, arm, back, dan deck, jadi di runtime perlu clone material per mesh (mesh sudah terpisah, **tidak perlu** pemisahan mesh) |
| **Perlu pemisahan mesh di Blender** | semua model mint (1 mesh, 1 material) | Kaki dan kain menyatu. Shader mask berbasis saturasi hanya pendekatan dan berisiko artefak. Pemisahan yang benar: pilih poligon kaki atau bantal di Blender, lalu pisahkan ke material sendiri dan re-bake |
| **Perlu penggantian tekstur atau UV** | Render a House | Bagian sudah terpisah dan warna solid bisa diganti, tetapi **tidak ada UV**. Jenis material (linen, velvet, bouclé) butuh UV unwrap di Blender atau shader triplanar |
| **Tidak cocok** | Victorian, FurniMesh | Atlas tunggal atau mesh AI ratusan ribu triangle |

Penggantian **jenis material** (linen, velvet, bouclé, polyester, cotton, leather) **tidak bisa** dilakukan hanya dengan `material.color`. Setiap jenis butuh set PBR sendiri:

- **Linen / cotton / polyester:** normal + roughness tileable, roughness sekitar 0.9.
- **Velvet:** `sheen` 1, `sheenRoughness` sekitar 0.3, `sheenColor`.
- **Bouclé:** normal map loop tebal, roughness 1.
- **Leather:** roughness 0.4–0.5 + clearcoat ringan + normal grain.

Prasyarat teknisnya UV yang layak, yang terverifikasi ada di Lowline, Link, dan vinish. Sumber tekstur tileable:

- Tekstur internal vinish (CC BY).
- Pustaka tekstur CC0 eksternal, yang **belum diaudit** di laporan ini.

## H. Rekomendasi Arsitektur Teknis

Struktur mengikuti konvensi repo (`src/features/*`, `src/shared/*`, dan aturan ESLint boundaries yang mewajibkan three diakses lewat wrapper `@/shared/three`).

```
assets-src/models/            # GLB asli + LICENSE/CREDITS (tidak di-serve)
public/models/                # GLB teroptimasi (meshopt + WebP/KTX2)
public/textures/fabrics/      # set PBR tileable per jenis kain
src/shared/three/
  canvas.client.tsx           # <Canvas> dpr adaptif, frameloop demand
  use-sofa-model.ts           # useGLTF + clone material per slot
  fabric-materials.ts         # preset: linen | velvet | boucle | leather …
  studio-lighting.tsx         # Environment lokal + ContactShadows
  webgl-support.ts            # deteksi + fallback foto
src/features/configurator/
  model-registry.ts           # id model -> url, pemetaan nama mesh -> slot (seat|back|arm|deck|legs|plinth)
  config-store.ts             # useSyncExternalStore: {modelId, slots: {seat:{material,color}}, view}
  product-viewer.client.tsx   # OrbitControls, reset, preset sudut
  configurator-panel.client.tsx
```

- **Aset GLB.** Optimasi dengan `@gltf-transform/cli optimize` memakai meshopt, tekstur WebP 1024 (desktop) dan 512 (mobile). Lowline juga perlu `join` untuk menggabungkan 6 welt dan 4 kaki per material, dari 18 menjadi sekitar 6 draw call.
  - Decoder: **MeshoptDecoder** sudah dibundel di three dan tidak butuh CDN. Perlu dicek CSP `script-src 'wasm-unsafe-eval'` di `next.config.ts`.
  - **DRACOLoader tidak perlu**, karena meshopt cukup dan Draco butuh file decoder yang di-hosting.
  - **KTX2** opsional, hanya bila memori GPU mobile bermasalah. Transcoder Basis harus di-hosting lokal karena CSP.
  - **`@react-three/postprocessing` tidak perlu** di fase awal. Biayanya tinggi di mobile, dan ContactShadows plus environment sudah cukup.
- **Material.** Registry preset dipisah dari model. Slot dipetakan lewat nama mesh, misalnya `/seat|deck/i` ke slot `seat`. Clone material saat load supaya perubahan per slot tidak saling mempengaruhi.
- **State konfigurasi.** Store `useSyncExternalStore` tanpa dependensi baru, disinkronkan ke query `?fabric=&color=` agar bisa dibagikan dan diteruskan ke form sampel yang sudah ada.
- **Loading.** `next/dynamic` dengan `ssr:false` dari client component (aturan Next 16). Foto cutout produk dipakai sebagai poster LCP, lalu canvas muncul setelah GLB siap. `useGLTF.preload` dijalankan saat idle atau ketika hover CTA. Tidak dimuat bila `saveData` aktif atau WebGL tidak tersedia.

## I. Rencana Implementasi

1. **Kurasi.** Unduh Lowline, Link (dan vinish Two Seat sebagai fallback) ke `assets-src/models/` beserta file lisensi. *Butuh persetujuan.*
2. **Audit di Blender.** Periksa topologi, UV (overlap, texel density), normal, skala, dan pivot di lantai.
3. **Optimasi.** Gabungkan mesh per material, kompres meshopt, ubah tekstur ke WebP, buat varian 512 untuk mobile.
   - Target: ≤ 1 MB per model, ≤ 30k tris, ≤ 8 draw call.
   - Ini **target**, bukan hasil ukur. Hasil ukur saat ini: Lowline 3.93 MB, 24k tris, 18 draw call.
4. **Validasi material.** Desaturasi base color linen, uji `material.color` pada 7 warna, buat preset velvet, bouclé, dan leather.
5. **Integrasi R3F.** Pasang `@react-three/fiber` dan `@react-three/drei` (versi kompatibel React 19.3 dan three 0.187, dicek saat instalasi), lalu tambahkan wrapper di `shared/three`.
6. **Kamera.** OrbitControls dengan batas polar dan zoom, tombol reset, preset sudut (depan, ¾, samping, atas), dan intro kamera dengan GSAP.
7. **Ganti warna.** Per slot, ditambah color picker.
8. **Ganti material.** Swap set tekstur plus parameter sheen dan clearcoat.
9. **Performa.** DPR adaptif (`PerformanceMonitor`), `frameloop="demand"`, lazy load, fallback foto, uji di perangkat mobile kelas menengah.
10. **QA.** Visual di 1440/1280/768/390, console bersih termasuk CSP, axe, build, dan pengukuran FPS serta memori GPU.

## J. Keputusan Akhir

- **Sumber prioritas:** Innerscene (CC0 tertanam, komponen terpisah, skala nyata), lalu vinish.dev sebagai cadangan ringan (dengan atribusi).
- **Demo awal:** **Innerscene Lowline.**
- **Configurator:** **Innerscene Lowline** untuk per komponen dan jenis material. Vinish Two Seat bila hanya perlu ganti warna cepat.
- **Apakah model gratis cukup?**
  - Untuk demo, pitching, dan prototipe UX: **ya**.
  - Untuk website premium produksi: **tidak**. Tidak ada model yang merepresentasikan produk SOVA asli; menampilkan sofa generik sebagai produk yang dijual berisiko menyesatkan. Realisme Lowline juga sedang, dan tidak ada chaise atau modul yang bergaya sama.
- **Kapan perlu model custom:**
  - Begitu desain produk SOVA Series 01 final (dimensi 175/220/250 cm, bentuk lengan, kaki).
  - Spesifikasi custom yang disarankan: komponen terpisah (seat, back, arm, deck, kaki, plinth, modul chaise), UV unwrap untuk kain tileable, tekstur PBR 1–2K, target ≤ 40k tris, format GLB, lisensi atau kepemilikan penuh SOVA.
  - Sumber custom: 3D artist (model dari gambar kerja produsen) atau photogrammetry produk fisik.
