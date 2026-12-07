import { getClaim } from './claims'

export type FaqItem = { id: string; question: string; answer: string }

function buildFaqItems(): readonly FaqItem[] {
  const frameWarranty = getClaim('frame-warranty')
  const foamWarranty = getClaim('foam-warranty')
  const homeTrial = getClaim('home-trial-14d')
  const liquid = getClaim('liquid-repellent-60s')

  return [
    {
      id: 'shipping-cost',
      question: 'Berapa biaya pengiriman dan apakah termasuk perakitan di rumah?',
      answer:
        'Pengiriman dan perakitan oleh kurir internal SOVA gratis untuk wilayah Jakarta, Bogor, Depok, Tangerang, dan Bekasi. Untuk Bandung, Semarang, Surabaya, dan Bali dikenakan biaya flat sesuai zona yang diinformasikan sebelum konfirmasi pesanan.',
    },
    {
      id: 'doorway-fit',
      question: 'Bagaimana jika lebar pintu rumah atau lift apartemen saya sempit?',
      answer:
        'Rangka SOVA Series 01 memiliki tinggi dasar 76 cm dan kaki kayu jati yang dikirim terlepas, sehingga dapat melewati pintu standar 80 cm dan mayoritas lift barang apartemen. Anda juga dapat memeriksa garis ukuran di bagian Kain & Dimensi atau berkonsultasi via WhatsApp dengan mengirim foto koridor Anda.',
    },
    {
      id: 'custom-dimension',
      question: 'Apakah ukuran panjang sofa bisa di-custom sesuai ruang tamu?',
      answer:
        'Ya. Selain ukuran standar 3-seater (220 cm), kami melayani penyesuaian panjang per kelipatan 15 cm antara 190 cm hingga 265 cm dengan estimasi produksi tambahan 4 hari kerja.',
    },
    {
      id: 'warranty-claim',
      question: 'Bagaimana prosedur klaim garansi rangka dan busa?',
      answer: `${frameWarranty ? `${frameWarranty.text} ${frameWarranty.value}` : 'Garansi rangka'} dan ${foamWarranty ? `${foamWarranty.text} ${foamWarranty.value}` : 'garansi busa'} berlaku untuk retak struktur kayu, pegas lepas, atau penurunan daya pantul busa melebihi 15%. Cukup kirim foto dan nomor pesanan melalui WhatsApp resmi untuk penjadwalan teknisi ke rumah dalam 3 hari kerja.`,
    },
    {
      id: 'home-trial',
      question: 'Apa syarat Uji Coba di Rumah selama 14 hari?',
      answer: `${homeTrial ? `Program ${homeTrial.text} ${homeTrial.value}` : 'Uji coba 14 hari'} memungkinkan Anda merasakan kenyamanan dan kesesuaian warna di pencahayaan rumah sendiri. Bila tidak cocok, armada kami menjemput unit dalam kondisi utuh tanpa noda permanen dengan pengembalian dana penuh ke rekening asal.`,
    },
    {
      id: 'fabric-care',
      question: 'Apakah kain anti-noda aman untuk anak dan hewan peliharaan?',
      answer: `Kain tenun rapat kami menahan tumpahan cairan hingga ${liquid ? liquid.value : 'beberapa detik'} agar mudah ditepuk kering dengan tisu, serta bebas bahan kimia pelapis beracun sehingga aman bersentuhan dengan kulit sensitif dan tidak mudah tertarik cakar hewan.`,
    },
    {
      id: 'installment',
      question: 'Apakah tersedia cicilan 0% atau pembayaran bertahap?',
      answer:
        'Tersedia pembayaran bertahap 50% uang muka saat produksi dimulai dan 50% pelunasan setelah sofa terpasang di rumah Anda, serta cicilan 0% tenor 3, 6, dan 12 bulan melalui kartu kredit bank rekanan.',
    },
  ]
}

export const faqItems: readonly FaqItem[] = buildFaqItems()
