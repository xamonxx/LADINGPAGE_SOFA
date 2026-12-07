import { getClaim, type ClaimId } from '@/content/claims'
import { fabrics, getSize } from '@/content/catalog'
import { CountUp, Reveal, SplitHeading } from '@/shared/motion'
import { SectionLabel } from '@/shared/ui'

type Spec = {
  id: string
  value: number
  unit: string
  label: string
  note: string
  pending: boolean
}

function fromClaim(id: ClaimId, label: string, note: string, unit: string): Spec | null {
  const claim = getClaim(id)
  if (!claim) return null
  const value = Number.parseFloat(claim.value)
  if (Number.isNaN(value)) return null
  return { id, value, unit, label, note, pending: claim.status !== 'verified' }
}

/**
 * Product specifications, not business claims: sizes and fabric count come from the
 * catalogue; foam density and trial length come from the claims registry and are
 * flagged until the client supplies the source documents.
 */
function buildSpecs(): Spec[] {
  const standard = getSize('3-seater')
  const specs: (Spec | null)[] = [
    {
      id: 'width',
      value: standard.widthCm,
      unit: 'cm',
      label: 'Lebar 3-Seater',
      note: 'Tersedia juga 175 cm dan 250 cm.',
      pending: false,
    },
    {
      id: 'fabrics',
      value: fabrics.length,
      unit: 'kain',
      label: 'Pilihan tenun',
      note: 'Semua water-repellent, konsultasi warna gratis.',
      pending: false,
    },
    fromClaim('foam-density', 'Kepadatan busa', 'Menahan bentuk dudukan harian.', 'kg/m³'),
    fromClaim('home-trial-14d', 'Uji coba di rumah', 'Tidak cocok, kami jemput kembali.', 'hari'),
  ]
  return specs.filter((spec): spec is Spec => spec !== null)
}

export function Stats({ index }: { index?: string }) {
  const specs = buildSpecs()
  const hasPending = specs.some((spec) => spec.pending)

  return (
    <section aria-labelledby="stats-title" data-header-tone="dark" className="bg-ink py-16 text-white sm:py-24 lg:py-32">
      <div className="shell">
        <SectionLabel index={index} tone="light">
          Dalam angka
        </SectionLabel>
        <SplitHeading id="stats-title" text="spesifikasi, bukan janji." className="type-h1 mt-6 max-w-[14ch]" />

        <Reveal as="dl" stagger={0.12} className="mt-16 grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-line-light sm:grid-cols-2 lg:grid-cols-4">
          {specs.map((spec) => (
            <div key={spec.id} className="flex flex-col justify-between gap-10 bg-ink p-6 sm:p-8">
              <dt className="type-label text-white/55">{spec.label}</dt>
              <dd>
                <p className="flex items-baseline gap-2">
                  <CountUp value={spec.value} className="font-display text-[clamp(3.5rem,7vw,6rem)] leading-none font-extrabold tracking-[-0.06em] tabular-nums" />
                  <span className="font-display text-xl font-semibold text-white/70">
                    {spec.unit}
                    {spec.pending ? <sup className="ml-0.5 text-terracotta-soft">*</sup> : null}
                  </span>
                </p>
                <p className="mt-4 text-sm leading-relaxed text-white/60">{spec.note}</p>
              </dd>
            </div>
          ))}
        </Reveal>

        {hasPending ? (
          <p className="mt-6 text-xs text-white/45">
            <span className="text-terracotta-soft">*</span> Nilai dari spesifikasi pemasok; dokumen verifikasi sedang
            dilengkapi.
          </p>
        ) : null}
      </div>
    </section>
  )
}
