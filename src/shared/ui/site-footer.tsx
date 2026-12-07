import Link from 'next/link'
import { MENU_NAV, type NavItem } from '@/shared/config/navigation'
import { buildWhatsAppHref, siteConfig } from '@/shared/config/site'
import { ACTIVE_SOFA_MODEL } from '@/shared/three/config'
import { ArrowUpRightIcon } from './icons'
import { FooterWordmark } from './footer-wordmark.client'
import { Logo } from './logo'

type SiteFooterProps = {
  /** Collection links (fabric colourways), passed in by the app layer. */
  collection: readonly NavItem[]
}

export function SiteFooter({ collection }: SiteFooterProps) {
  const year = new Date().getFullYear()
  const socials = siteConfig.socials.filter((social) => social.href.length > 0)

  return (
    <footer data-header-tone="dark" className="relative overflow-hidden bg-ink text-white" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">
        Informasi SOVA
      </h2>
      <div className="shell grid gap-12 pt-20 pb-10 sm:pt-24 md:grid-cols-12">
        <div className="md:col-span-5">
          <Link href="/" aria-label="SOVA — beranda" className="inline-flex">
            <Logo tone="light" className="[&_svg]:h-9 [&>span:last-child]:text-[1.7rem]" />
          </Link>
          <p className="mt-6 max-w-sm font-display text-2xl leading-tight font-semibold tracking-[-0.03em]">
            Sofa berangka kayu solid, dibuat di Jakarta untuk ruang yang benar-benar ditinggali.
          </p>
          <a
            href={buildWhatsAppHref('Halo SOVA, saya ingin bertanya tentang sofa Series 01.')}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm transition-colors hover:border-white hover:bg-white hover:text-ink"
          >
            WhatsApp {siteConfig.whatsappDisplay}
            <ArrowUpRightIcon size={15} />
          </a>
        </div>

        <nav aria-label="Jelajahi" className="md:col-span-2">
          <p className="type-label text-muted-light">Jelajahi</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {MENU_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/85 transition-colors hover:text-terracotta-soft">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Koleksi kain" className="md:col-span-2">
          <p className="type-label text-muted-light">Koleksi</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {collection.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/85 transition-colors hover:text-terracotta-soft">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-sm md:col-span-3">
          <p className="type-label text-muted-light">Showroom</p>
          <address className="mt-4 leading-relaxed text-white/85 not-italic">
            {siteConfig.showroom.name}
            <br />
            {siteConfig.showroom.streetAddress}
            <br />
            {siteConfig.showroom.locality}, {siteConfig.showroom.postalCode}
          </address>
          <p className="mt-3 text-white/60">{siteConfig.showroom.hoursDisplay}</p>
          <p className="mt-3">
            <a href={`mailto:${siteConfig.email}`} className="text-white/85 hover:text-terracotta-soft">
              {siteConfig.email}
            </a>
          </p>
          {socials.length > 0 ? (
            <ul className="mt-4 flex gap-4">
              {socials.map((social) => (
                <li key={social.label}>
                  <a href={social.href} target="_blank" rel="noopener noreferrer" className="text-white/85 hover:text-terracotta-soft">
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <div aria-hidden="true" className="shell pt-4 pb-6 select-none sm:pt-6 sm:pb-8">
        <FooterWordmark />
      </div>

      <div className="shell">
        <div className="flex flex-col gap-3 border-t border-line-light py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between sm:py-7">
          <p>© {year} SOVA Living Studio. Hak cipta dilindungi.</p>
          <p>{ACTIVE_SOFA_MODEL.credit}</p>
        </div>
      </div>
    </footer>
  )
}
