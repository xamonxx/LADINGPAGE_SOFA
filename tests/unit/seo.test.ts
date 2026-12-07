import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { faqItems } from '@/content/faq'
import { buildFaqJsonLd, buildProductJsonLd, buildStoreJsonLd } from '@/shared/lib/seo'

describe('SEO JSON-LD generators', () => {
  it('builds Product JSON-LD with AggregateOffer in IDR and no fabricated aggregateRating', () => {
    const product = buildProductJsonLd(['Kayu Jati Kiln-Dried', 'Busa D32'])
    expect(product['@type']).toBe('Product')
    expect(product.offers['@type']).toBe('AggregateOffer')
    expect(product.offers.priceCurrency).toBe('IDR')
    expect('aggregateRating' in product).toBe(false)
  })

  it('builds FAQPage JSON-LD matching the UI faqItems source', () => {
    const faq = buildFaqJsonLd(faqItems)
    expect(faq['@type']).toBe('FAQPage')
    expect(faq.mainEntity).toHaveLength(faqItems.length)
    expect(faq.mainEntity[0]?.name).toBe(faqItems[0]?.question)
  })

  it('builds FurnitureStore JSON-LD with showroom coordinates and hours', () => {
    const store = buildStoreJsonLd()
    expect(store['@type']).toBe('FurnitureStore')
    expect(store.address.addressLocality).toBe('Jakarta Selatan')
    expect(store.openingHoursSpecification.length).toBeGreaterThan(0)
  })
})
