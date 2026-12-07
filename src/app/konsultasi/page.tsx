import type { Metadata } from 'next'
import { requestConsultationAction } from '@/app/actions/request-consultation'
import { FinalCta } from '@/features/lead'
import { Materials } from '@/features/materials'
import { PageIntro } from '@/shared/ui'

export const metadata: Metadata = {
  title: 'Konsultasi Gratis — Ukur Ruang & Pilih Kain SOVA',
  description:
    'Jadwalkan konsultasi gratis bersama spesialis interior SOVA di showroom Kemang atau sesi video online untuk mencocokkan ukuran ruang tamu dan warna kain Series 01.',
  alternates: { canonical: '/konsultasi' },
}

export default function KonsultasiPage() {
  return (
    <main>
      <PageIntro
        label="Konsultasi gratis"
        title="ukur ruang, pilih dengan tenang."
        description="Diskusikan ukuran ruang tamu, akses pintu, dan karakter kain Series 01 bersama spesialis interior kami — gratis di showroom Kemang atau sesi video online."
      />
      <FinalCta
        index="01"
        focusOnSelection
        submitConsultationAction={requestConsultationAction}
      />
      <Materials index="02" />
    </main>
  )
}
