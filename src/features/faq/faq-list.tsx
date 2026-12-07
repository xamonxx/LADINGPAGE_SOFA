import { faqItems } from '@/content/faq'
import { buildWhatsAppHref } from '@/shared/config/site'
import { Reveal } from '@/shared/motion'
import { ArrowUpRightIcon, PlusIcon } from '@/shared/ui'

/** Native <details> accordion: accessible, works without JavaScript. */
export function FaqList() {
  return (
    <section aria-label="Pertanyaan umum" className="bg-ivory pb-16 sm:pb-24 lg:pb-32">
      <div className="shell grid gap-12 lg:grid-cols-12">
        <Reveal as="div" stagger={0.06} className="border-t border-line lg:col-span-8">
          {faqItems.map((item) => (
            <details key={item.id} className="group border-b border-line">
              <summary className="flex cursor-pointer items-start justify-between gap-6 py-6">
                <span className="font-display text-xl font-semibold tracking-[-0.03em] sm:text-2xl">{item.question}</span>
                <span className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-strong transition-transform duration-300 group-open:rotate-45 group-open:bg-ink group-open:text-white">
                  <PlusIcon size={16} />
                </span>
              </summary>
              <p className="max-w-2xl pb-7 text-[0.9375rem] leading-relaxed text-muted">{item.answer}</p>
            </details>
          ))}
        </Reveal>
        <aside className="lg:col-span-3 lg:col-start-10">
          <div className="rounded-[var(--radius-card)] bg-ink p-6 text-white lg:sticky lg:top-28">
            <p className="font-display text-xl font-semibold tracking-[-0.03em]">Ruang Anda tidak standar?</p>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              Kirim foto koridor, pintu, atau denah. Spesialis interior kami membalas dengan saran ukuran.
            </p>
            <a
              href={buildWhatsAppHref('Halo SOVA, saya punya pertanyaan soal pengiriman dan ukuran sofa.')}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium hover:text-terracotta-soft"
            >
              Chat tim desain <ArrowUpRightIcon size={15} />
            </a>
          </div>
        </aside>
      </div>
    </section>
  )
}
