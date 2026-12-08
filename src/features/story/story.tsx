import { getAnatomyLayers } from '@/content/anatomy'
import { Reveal, SplitHeading } from '@/shared/motion'
import { Button, SectionLabel } from '@/shared/ui'
import { StoryVisual } from './story-visual.client'

/** Split-screen craftsmanship story: render of the selected fabric left, terracotta panel right. */
export function Story({ index }: { index?: string }) {
  const layers = getAnatomyLayers()

  return (
    <section aria-labelledby="story-title" className="relative z-raised bg-ivory shadow-section">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-raised h-10 bg-linear-to-b from-ink/14 via-ink/4 to-transparent"
      />
      <div className="grid lg:h-[100svh] lg:min-h-[640px] lg:grid-cols-12">
        <StoryVisual />

        <div className="relative min-w-0 bg-terracotta text-white lg:col-span-5">
          <div className="flex h-full flex-col justify-between gap-10 px-5 py-12 sm:gap-14 sm:px-10 sm:py-20 lg:gap-4 lg:px-10 lg:pt-18 lg:pb-6 xl:gap-6 xl:px-14 xl:pt-20 xl:pb-8">
            <div>
              <SectionLabel index={index} tone="accent">
                Dibangun dari dalam
              </SectionLabel>
              <SplitHeading
                id="story-title"
                text="yang tidak terlihat, justru yang bertahan."
                className="type-h1 mt-6 lg:mt-3 lg:text-[clamp(1.85rem,3.1vw,3rem)] lg:leading-[1.03]"
              />
              <Reveal>
                <p className="type-lead mt-8 max-w-md text-white/90 lg:mt-3 lg:text-[0.9375rem] lg:leading-relaxed xl:mt-4 xl:text-base">
                  Kain hanya permukaan. Umur sofa ditentukan rangka kayu, suspensi baja, dan busa yang menahan bentuk
                  dudukan setiap hari.
                </p>
              </Reveal>
            </div>

            <Reveal as="ol" stagger={0.08} className="border-t border-white/25">
              {layers.map((layer) => (
                <li key={layer.id} className="flex items-baseline gap-4 border-b border-white/25 py-4 lg:py-2.5 xl:py-3">
                  <span className="w-6 text-xs text-white/90 tabular-nums">{layer.number.replace('Lapisan ', '')}</span>
                  <span className="flex-1 font-display text-lg font-semibold tracking-[-0.02em] lg:text-base xl:text-lg">{layer.layerName}</span>
                  <span className="text-right text-sm text-white">{layer.metric}</span>
                </li>
              ))}
            </Reveal>

            <Reveal start="top 96%">
              <Button href="/anatomi" variant="light" arrow size="lg">
                Bedah empat lapisan
              </Button>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
