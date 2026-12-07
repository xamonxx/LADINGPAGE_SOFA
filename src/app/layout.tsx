import type { Metadata, Viewport } from 'next'
import { DM_Sans, Manrope } from 'next/font/google'
import type { ReactNode } from 'react'
import { FABRIC_PARAM, fabrics } from '@/content/catalog'
import { getClaim } from '@/content/claims'
import { faqItems } from '@/content/faq'
import { siteConfig } from '@/shared/config/site'
import { buildFaqJsonLd, buildProductJsonLd, buildStoreJsonLd } from '@/shared/lib/seo'
import { SiteFooter, SiteHeader } from '@/shared/ui'
import './globals.css'
import { Providers } from './providers'

const manrope = Manrope({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-manrope',
  weight: ['500', '600', '700', '800'],
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-dm-sans',
})

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: `${siteConfig.brandName} — ${siteConfig.tagline}`,
  description: siteConfig.description,
  alternates: { canonical: '/' },
  openGraph: {
    title: `${siteConfig.brandName} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: '/',
    siteName: siteConfig.brandName,
    locale: siteConfig.locale,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteConfig.brandName} — ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
}

/**
 * Hides reveal targets before first paint only when motion is allowed, so content is
 * never hidden for reduced-motion users or if scripts fail (failsafe after 3.5s).
 */
const MOTION_BOOT = `(function(){try{if(matchMedia('(prefers-reduced-motion: no-preference)').matches){var d=document.documentElement;d.classList.add('js-motion');setTimeout(function(){if(!window.__sovaMotionReady)d.classList.remove('js-motion')},3500)}}catch(e){}})();`

export default function RootLayout({ children }: { children: ReactNode }) {
  const foam = getClaim('foam-density')
  const productJsonLd = buildProductJsonLd([
    'Rangka kayu solid kiln-dried',
    foam ? `Busa ${foam.value}` : 'Busa high-density',
    'Kain tenun water-repellent',
  ])
  const collectionLinks = fabrics.map((fabric) => ({
    href: `/kain-dimensi?${FABRIC_PARAM}=${fabric.id}`,
    label: fabric.name,
  }))

  return (
    <html lang="id" className={`${manrope.variable} ${dmSans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT }} />
      </head>
      <body className="bg-ivory text-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-toast focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-white"
        >
          Lewati ke konten
        </a>
        <Providers>
          <SiteHeader />
          <div id="main">{children}</div>
          <SiteFooter collection={collectionLinks} />
        </Providers>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([productJsonLd, buildFaqJsonLd(faqItems), buildStoreJsonLd()]),
          }}
        />
      </body>
    </html>
  )
}
