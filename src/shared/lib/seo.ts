import 'server-only'

import { siteConfig } from '@/shared/config/site'

export type FaqJsonLdItem = {
  question: string
  answer: string
}

export function buildProductJsonLd(materials: readonly string[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${siteConfig.brandName} Three-Seater Linen Sofa`,
    brand: {
      '@type': 'Brand',
      name: siteConfig.brandName,
    },
    description: siteConfig.description,
    material: materials,
    offers: {
      '@type': 'AggregateOffer',
      lowPrice: siteConfig.priceRange.lowPrice,
      highPrice: siteConfig.priceRange.highPrice,
      priceCurrency: siteConfig.priceRange.currency,
      offerCount: 5,
      availability: 'https://schema.org/InStock',
    },
  }
}

export function buildFaqJsonLd(items: readonly FaqJsonLdItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}

export function buildStoreJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FurnitureStore',
    name: siteConfig.showroom.name,
    url: siteConfig.url,
    telephone: `+${siteConfig.whatsappNumber}`,
    email: siteConfig.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteConfig.showroom.streetAddress,
      addressLocality: siteConfig.showroom.locality,
      addressRegion: siteConfig.showroom.region,
      postalCode: siteConfig.showroom.postalCode,
      addressCountry: siteConfig.showroom.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: siteConfig.showroom.geo.latitude,
      longitude: siteConfig.showroom.geo.longitude,
    },
    openingHoursSpecification: siteConfig.showroom.openingHoursSpec.map((spec) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: spec.dayOfWeek,
      opens: spec.opens,
      closes: spec.closes,
    })),
  }
}
