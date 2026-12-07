import type { Metadata } from 'next'
import { requestConsultationAction } from '@/app/actions/request-consultation'
import { FinalCta } from '@/features/lead'
import { ProcessTimeline } from '@/features/process'
import { StudioSection } from '@/features/studio'
import { PageIntro } from '@/shared/ui'

export const metadata: Metadata = {
  title: 'Studio 3D — Pilih Kain & Ukuran Sofa SOVA',
  description:
    'Putar sofa SOVA Series 01 dalam 3D, bandingkan lima kain water-repellent, pilih 2-Seater sampai Lounge 250 cm, dan cek kecocokan dengan lebar ruang Anda.',
  alternates: { canonical: '/kain-dimensi' },
}

export default function StudioPage() {
  return (
    <main>
      <PageIntro
        label="Studio"
        title="atur sofa Anda sendiri."
        description="Pilih kain dan ukuran, putar dari sudut mana pun, lalu cocokkan dengan lebar dinding ruang tamu Anda sebelum konsultasi gratis."
      />
      <StudioSection showHeading={false} />
      <ProcessTimeline index="01" />
      <FinalCta index="02" submitConsultationAction={requestConsultationAction} />
    </main>
  )
}
