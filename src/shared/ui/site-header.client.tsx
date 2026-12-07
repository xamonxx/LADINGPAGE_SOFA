'use client'

import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { MENU_NAV, PRIMARY_NAV } from '@/shared/config/navigation'
import { buildWhatsAppHref, siteConfig } from '@/shared/config/site'
import { cn } from '@/shared/lib/cn'
import { useScrollLock } from '@/shared/scroll'
import { ArrowUpRightIcon, CloseIcon, MenuIcon } from './icons'
import { Logo } from './logo'

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  if (href.startsWith('/#')) return false
  return pathname.startsWith(href)
}

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [overDark, setOverDark] = useState(false)

  useScrollLock(open)

  useEffect(() => {
    const darkRegions = Array.from(document.querySelectorAll<HTMLElement>('[data-header-tone="dark"]'))
    const onScroll = () => {
      setScrolled(window.scrollY > 32)
      const probeY = 26
      setOverDark(
        darkRegions.some((el) => {
          const rect = el.getBoundingClientRect()
          return rect.top <= probeY && rect.bottom >= probeY
        }),
      )
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-nav">
      <div className="shell flex h-18 items-center justify-between gap-3 sm:h-20">
        <Link
          href="/"
          aria-label="SOVA — beranda"
          className={cn(
            'pointer-events-auto inline-flex h-12 items-center rounded-full pr-4 pl-2 transition-[background-color,box-shadow] duration-500',
            scrolled ? 'bg-ivory-soft/90 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.35)] backdrop-blur-md' : 'bg-transparent',
          )}
        >
          <Logo />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="pointer-events-auto relative hidden self-start md:block lg:absolute lg:top-0 lg:left-1/2 lg:-translate-x-1/2"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute top-0 -left-[15px] h-4 w-4"
          >
            <path
              d="M16 0H0A16 16 0 0 1 16 16Z"
              className={cn('transition-[fill] duration-300', overDark ? 'fill-ink-2' : 'fill-ink')}
            />
            <path
              d="M0 0.5A15.5 15.5 0 0 1 15.5 16"
              fill="none"
              strokeWidth={1}
              className={cn('stroke-white/15 transition-opacity duration-300', overDark ? 'opacity-100' : 'opacity-0')}
            />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute top-0 -right-[15px] h-4 w-4"
          >
            <path
              d="M0 0H16A16 16 0 0 0 0 16Z"
              className={cn('transition-[fill] duration-300', overDark ? 'fill-ink-2' : 'fill-ink')}
            />
            <path
              d="M16 0.5A15.5 15.5 0 0 0 0.5 16"
              fill="none"
              strokeWidth={1}
              className={cn('stroke-white/15 transition-opacity duration-300', overDark ? 'opacity-100' : 'opacity-0')}
            />
          </svg>
          <ul
            className={cn(
              'relative flex items-center gap-1 rounded-b-[1.375rem] border-x border-b px-2 pt-1.5 pb-2 transition-[background-color,border-color,box-shadow] duration-300',
              overDark
                ? 'border-white/15 bg-ink-2 shadow-notch-dark'
                : 'border-transparent bg-ink shadow-notch-light',
            )}
          >
            {PRIMARY_NAV.map((item) => {
              const active = isActive(pathname, item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-9 items-center rounded-full px-3.5 text-[0.6875rem] font-semibold tracking-[0.14em] uppercase transition-colors duration-300 lg:px-4',
                      active ? 'bg-ivory text-ink' : 'text-white/70 hover:text-white',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="pointer-events-auto flex items-center gap-2">
          <Link
            href="/konsultasi"
            className="hidden min-h-11 items-center rounded-full bg-terracotta px-5 text-sm font-medium text-white transition-colors hover:bg-terracotta/90 sm:inline-flex"
          >
            Konsultasi gratis
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka menu"
            aria-expanded={open}
            className={cn(
              'inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-white transition-[background-color,box-shadow,transform] duration-300 active:scale-95',
              overDark ? 'bg-ink-2 ring-1 ring-white/15 shadow-notch-dark' : 'bg-ink shadow-notch-light',
            )}
          >
            <MenuIcon size={18} />
          </button>
        </div>
      </div>

      <BaseDialog.Root open={open} onOpenChange={setOpen}>
        <BaseDialog.Portal>
          <BaseDialog.Popup
            data-lenis-prevent
            className="fixed inset-0 z-modal flex flex-col overflow-y-auto bg-ink text-white transition-[clip-path] duration-700 ease-[var(--ease-out-expo)] [clip-path:inset(0_0_0_0)] data-ending-style:[clip-path:inset(0_0_100%_0)] data-starting-style:[clip-path:inset(0_0_100%_0)]"
          >
            <BaseDialog.Title className="sr-only">Menu situs</BaseDialog.Title>
            <div className="shell flex h-18 items-center justify-between sm:h-20">
              <Link href="/" onClick={() => setOpen(false)} className="pl-2" aria-label="SOVA — beranda">
                <Logo tone="light" />
              </Link>
              <BaseDialog.Close
                aria-label="Tutup menu"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-ink"
              >
                <CloseIcon size={18} />
              </BaseDialog.Close>
            </div>

            <div className="shell grid flex-1 gap-12 pt-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] lg:grid-cols-12 lg:pt-12">
              <nav aria-label="Menu lengkap" className="lg:col-span-8">
                <ol className="border-t border-line-light">
                  {MENU_NAV.map((item, index) => {
                    const active = isActive(pathname, item.href)
                    return (
                      <li key={item.href} className="border-b border-line-light">
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? 'page' : undefined}
                          className="group flex items-baseline gap-4 py-4 sm:gap-8 sm:py-5"
                        >
                          <span className="w-8 shrink-0 text-xs text-muted-light tabular-nums">
                            0{index + 1}
                          </span>
                          <span
                            className={cn(
                              'font-display text-[clamp(2rem,6vw,4.5rem)] leading-[0.95] font-bold tracking-[-0.05em] transition-colors duration-300',
                              active ? 'text-terracotta-soft' : 'group-hover:text-terracotta-soft',
                            )}
                          >
                            {item.label.toLowerCase()}
                          </span>
                          {item.description ? (
                            <span className="ml-auto hidden max-w-56 text-right text-sm text-muted-light md:block">
                              {item.description}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    )
                  })}
                </ol>
              </nav>

              <aside className="flex flex-col justify-end gap-8 text-sm lg:col-span-4">
                <div>
                  <p className="text-muted-light">Showroom</p>
                  <p className="mt-2 leading-relaxed">
                    {siteConfig.showroom.name}
                    <br />
                    {siteConfig.showroom.streetAddress}, {siteConfig.showroom.locality}
                  </p>
                  <p className="mt-2 text-muted-light">{siteConfig.showroom.hoursDisplay}</p>
                </div>
                <div>
                  <p className="text-muted-light">Kontak</p>
                  <a
                    href={buildWhatsAppHref('Halo SOVA, saya ingin berkonsultasi soal sofa Series 01.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-2 text-lg font-medium hover:text-terracotta-soft"
                  >
                    WhatsApp {siteConfig.whatsappDisplay}
                    <ArrowUpRightIcon size={16} />
                  </a>
                  <p className="mt-1">
                    <a href={`mailto:${siteConfig.email}`} className="hover:text-terracotta-soft">
                      {siteConfig.email}
                    </a>
                  </p>
                </div>
              </aside>
            </div>
          </BaseDialog.Popup>
        </BaseDialog.Portal>
      </BaseDialog.Root>
    </header>
  )
}
