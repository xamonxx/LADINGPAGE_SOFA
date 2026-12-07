import { requestConsultationAction } from '@/app/actions/request-consultation'
import { Collection } from '@/features/collection'
import { Hero } from '@/features/hero'
import { FinalCta } from '@/features/lead'
import { Materials } from '@/features/materials'
import { Rooms } from '@/features/rooms'
import { Stats } from '@/features/stats'
import { Story } from '@/features/story'
import { Testimonials } from '@/features/testimonials'
import { testimonials } from '@/content/testimonials'

export default function HomePage() {
  const finalIndex = testimonials.length > 0 ? '07' : '06'
  return (
    <main>
      <Hero />
      <Collection index="01" />
      <Story index="02" />
      <Materials index="03" />
      <Stats index="04" />
      <Rooms index="05" />
      <Testimonials index="06" />
      <FinalCta
        index={finalIndex}
        submitConsultationAction={requestConsultationAction}
      />
    </main>
  )
}
