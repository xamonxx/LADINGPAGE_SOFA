import type { Metadata } from 'next'
import { requestConsultationAction } from '@/app/actions/request-consultation'
import { FaqList } from '@/features/faq'
import { FinalCta } from '@/features/lead'
import { PageIntro } from '@/shared/ui'

export const metadata: Metadata = {
  title: 'FAQ — Pengiriman, Ukuran & Garansi SOVA',
  description:
    'Jawaban tentang biaya kirim, akses pintu sempit, ukuran custom, klaim garansi, uji coba di rumah, perawatan kain, dan cicilan sofa SOVA.',
  alternates: { canonical: '/faq' },
}

export default function FaqPage() {
  return (
    <main>
      <PageIntro
        label="FAQ"
        title="tanpa catatan kaki."
        description="Pengiriman, ukuran, garansi, dan pembayaran, dijawab langsung. Ruangan Anda butuh pengukuran khusus? Tim kami siap membantu lewat WhatsApp."
      />
      <FaqList />
      <FinalCta index="02" submitConsultationAction={requestConsultationAction} />
    </main>
  )
}
