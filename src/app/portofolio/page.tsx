import type { Metadata } from 'next'
import { requestConsultationAction } from '@/app/actions/request-consultation'
import { FinalCta } from '@/features/lead'
import { PortfolioGrid } from '@/features/portfolio'
import { PageIntro } from '@/shared/ui'

export const metadata: Metadata = {
  title: 'Proyek Hunian — SOVA Series 01 di Rumah Nyata',
  description:
    'Dokumentasi penempatan SOVA Series 01 di apartemen, rumah tropis, townhouse, dan studio loft lengkap dengan catatan akses pintu dan pilihan kain.',
  alternates: { canonical: '/portofolio' },
}

export default function PortofolioPage() {
  return (
    <main>
      <PageIntro
        label="Proyek"
        title="proporsi nyata, ruang nyata."
        description="Setiap proyek mencatat ukuran ruang, akses masuk, dan alasan pemilihan kain, agar Anda bisa membandingkan dengan rumah sendiri."
      />
      <section aria-label="Daftar proyek" className="bg-ivory pb-24 sm:pb-32">
        <div className="shell">
          <PortfolioGrid />
        </div>
      </section>
      <FinalCta index="02" submitConsultationAction={requestConsultationAction} />
    </main>
  )
}
