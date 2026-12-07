import type { Metadata } from 'next'
import { requestConsultationAction } from '@/app/actions/request-consultation'
import { AnatomySection } from '@/features/anatomy'
import { FinalCta } from '@/features/lead'
import { ProcessTimeline } from '@/features/process'
import { Button, PageIntro } from '@/shared/ui'

export const metadata: Metadata = {
  title: 'Anatomi Sofa — SOVA Series 01',
  description:
    'Bedah empat lapisan konstruksi SOVA Series 01: rangka kayu solid kiln-dried, suspensi per baja sinuous, busa kepadatan tinggi, dan kain tenun water-repellent.',
  alternates: { canonical: '/anatomi' },
}

export default function AnatomiPage() {
  return (
    <main>
      <PageIntro
        label="Anatomi"
        title="empat lapisan di balik kain."
        description="Ketuk angka pada foto atau pilih lapisan di daftar untuk melihat material, ukuran, dan catatan sumbernya."
        actions={
          <Button href="/kain-dimensi" arrow>
            Buka studio 3D
          </Button>
        }
      />
      <AnatomySection />
      <ProcessTimeline index="02" />
      <FinalCta index="03" submitConsultationAction={requestConsultationAction} />
    </main>
  )
}
