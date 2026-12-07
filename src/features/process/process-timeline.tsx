import { getTrialNote, processSteps } from '@/content/process'
import { Reveal, SplitHeading } from '@/shared/motion'
import { SectionLabel } from '@/shared/ui'

export function ProcessTimeline({ index }: { index?: string }) {
  const trial = getTrialNote()

  return (
    <section aria-labelledby="process-title" data-header-tone="dark" className="bg-ink py-16 text-white sm:py-24 lg:py-32">
      <div className="shell">
        <SectionLabel index={index} tone="light">
          Produksi & pengiriman
        </SectionLabel>
        <SplitHeading id="process-title" text="empat belas hari, satu tim." className="type-h1 mt-6 max-w-[14ch]" />
        <Reveal as="ol" stagger={0.1} className="mt-16 grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-line-light md:grid-cols-5">
          {processSteps.map((step) => (
            <li key={step.stepNumber} className="flex flex-col gap-6 bg-ink p-6">
              <span className="font-display text-4xl font-extrabold tracking-[-0.05em] text-white/55 tabular-nums">
                {step.stepNumber}
              </span>
              <div>
                <p className="text-xs text-terracotta-soft">{step.dayRange}</p>
                <h3 className="mt-2 font-display text-lg leading-snug font-semibold tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{step.detail}</p>
              </div>
            </li>
          ))}
        </Reveal>
        {trial ? <p className="mt-6 max-w-2xl text-sm text-white/60">{trial}</p> : null}
      </div>
    </section>
  )
}
