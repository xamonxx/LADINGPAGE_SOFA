import type { MetadataRoute } from 'next'
import { siteConfig } from '@/shared/config/site'

const ROUTES = [
  { path: '', priority: 1 },
  { path: '/portofolio', priority: 0.9 },
  { path: '/anatomi', priority: 0.85 },
  { path: '/kain-dimensi', priority: 0.85 },
  { path: '/faq', priority: 0.75 },
  { path: '/konsultasi', priority: 0.9 },
] as const

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: `${siteConfig.url}${route.path}`,
    lastModified: new Date('2026-12-07T00:00:00.000Z'),
    changeFrequency: 'weekly',
    priority: route.priority,
  }))
}
