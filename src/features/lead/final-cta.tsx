import { siteConfig } from '@/shared/config/site'
import { Reveal, SplitHeading } from '@/shared/motion'
import { ArrowUpRightIcon, MapPinIcon, SectionLabel } from '@/shared/ui'
import { ConsultationForm } from './consultation-form.client'
import { specialistWhatsAppHref } from './content'
import type { ConsultationRequestValues } from './schema'
import type { ActionResult } from './types'

type FinalCtaProps = {
  submitConsultationAction: (input: ConsultationRequestValues) => Promise<ActionResult>
  index?: string
  focusOnSelection?: boolean
}

/**
 * Closing conversion block. One primary action (free interior & fabric consultation);
 * direct WhatsApp and showroom address sit beside it as immediate contact paths.
 */
export function FinalCta({ submitConsultationAction, index, focusOnSelection }: FinalCtaProps) {
  return (
    <section id="bawa-pulang" aria-labelledby="final-cta-title" className="bg-ivory py-16 sm:py-24 lg:py-32">
      <div className="shell">
        <SectionLabel index={index}>Konsultasi gratis</SectionLabel>
        <SplitHeading
          id="final-cta-title"
          text="konsultasi sekarang."
          className="mt-6 -ml-[0.04em] font-display text-[clamp(2.375rem,10vw,9.5rem)] leading-[0.86] font-extrabold tracking-[-0.06em]"
        />

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4" stagger={0.1}>
            <p className="type-lead text-muted">
              Diskusikan ukuran ruang tamu, akses pintu, dan pilihan kain Series 01 bersama spesialis interior kami —
              gratis di showroom Kemang atau sesi video online.
            </p>

            <div className="mt-8 flex flex-col items-start gap-3">
              <a
                href={specialistWhatsAppHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-13 items-center gap-3 rounded-full bg-ink py-1.5 pr-1.5 pl-6 text-[0.9375rem] font-medium text-white transition-colors hover:bg-ink-3"
              >
                Chat spesialis interior
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-terracotta">
                  <ArrowUpRightIcon size={17} />
                </span>
              </a>
            </div>

            <div className="mt-10 border-t border-line pt-6 text-sm">
              <p className="flex items-center gap-2 font-medium">
                <MapPinIcon size={16} /> {siteConfig.showroom.name}
              </p>
              <p className="mt-2 leading-relaxed text-muted">
                {siteConfig.showroom.streetAddress}, {siteConfig.showroom.locality}
                <br />
                {siteConfig.showroom.hoursDisplay}
              </p>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-8" delay={0.1}>
            <ConsultationForm submitAction={submitConsultationAction} focusOnSelection={focusOnSelection} />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
