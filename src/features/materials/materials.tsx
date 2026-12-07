import { Reveal, SplitHeading } from '@/shared/motion'
import { Button, SectionLabel } from '@/shared/ui'
import { MaterialLibrary } from './material-library.client'

export function Materials({ index }: { index?: string }) {
  return (
    <section id="material" aria-labelledby="materials-title" className="bg-ivory py-16 sm:py-24 lg:py-32">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel index={index}>Perpustakaan kain</SectionLabel>
            <SplitHeading id="materials-title" text="raba dengan mata dulu." className="type-display mt-6 max-w-[11ch]" />
          </div>
          <Reveal className="flex flex-col gap-6 lg:col-span-4 lg:col-start-9">
            <p className="type-lead text-muted">
              Lima tenun, semuanya water-repellent. Pilih satu di sini dan pilihan itu terbawa ke studio 3D dan jadwal
              konsultasi Anda.
            </p>
            <Button href="/kain-dimensi" variant="outline" arrow className="self-start">
              Coba di studio 3D
            </Button>
          </Reveal>
        </div>
        <div className="mt-16">
          <MaterialLibrary />
        </div>
      </div>
    </section>
  )
}
