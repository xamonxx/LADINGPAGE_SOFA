import Link from 'next/link'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { ArrowUpRightIcon } from './icons'

export type ButtonVariant = 'solid' | 'light' | 'outline' | 'outline-light' | 'terracotta'
type ButtonSize = 'md' | 'lg'

type SharedProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Adds the round arrow chip used across the site. */
  arrow?: boolean
  className?: string
  children: ReactNode
}

type AsButton = SharedProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { href?: undefined }
type AsLink = SharedProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & { href: string }

const VARIANTS: Record<ButtonVariant, { body: string; chip: string }> = {
  solid: {
    body: 'bg-ink text-white hover:bg-ink-3',
    chip: 'bg-white text-ink',
  },
  light: {
    body: 'bg-white text-ink hover:bg-ivory-soft',
    chip: 'bg-ink text-white',
  },
  outline: {
    body: 'border border-line-strong text-ink hover:border-ink hover:bg-ink/[0.04]',
    chip: 'bg-ink text-white',
  },
  'outline-light': {
    body: 'border border-white/30 text-white hover:border-white hover:bg-white/[0.06]',
    chip: 'bg-white text-ink',
  },
  terracotta: {
    body: 'bg-terracotta text-white hover:bg-terracotta/90',
    chip: 'bg-white text-terracotta',
  },
}

const SIZES: Record<ButtonSize, string> = {
  md: 'min-h-11 gap-3 pl-5 text-sm',
  lg: 'min-h-13 gap-4 pl-6 text-[0.9375rem]',
}

export function buttonClassName({
  variant = 'solid',
  size = 'md',
  arrow = false,
  className,
}: Pick<SharedProps, 'variant' | 'size' | 'arrow' | 'className'> = {}) {
  return cn(
    'group/button inline-flex cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-300 ease-[var(--ease-out-expo)] select-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant].body,
    SIZES[size],
    arrow ? (size === 'lg' ? 'pr-1.5' : 'pr-1') : size === 'lg' ? 'pr-6' : 'pr-5',
    className,
  )
}

function ArrowChip({ variant, size }: { variant: ButtonVariant; size: ButtonSize }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/button:rotate-45',
        VARIANTS[variant].chip,
        size === 'lg' ? 'h-10 w-10' : 'h-9 w-9',
      )}
    >
      <ArrowUpRightIcon size={size === 'lg' ? 17 : 15} />
    </span>
  )
}

export function Button({ variant = 'solid', size = 'md', arrow = false, className, children, ...props }: AsButton | AsLink) {
  const classes = buttonClassName({ variant, size, arrow, className })
  const content = (
    <>
      <span>{children}</span>
      {arrow ? <ArrowChip variant={variant} size={size} /> : null}
    </>
  )

  if ('href' in props && props.href !== undefined) {
    const { href, ...linkProps } = props
    const internal = href.startsWith('/') && !href.startsWith('//')
    return internal ? (
      <Link href={href} className={classes} {...linkProps}>
        {content}
      </Link>
    ) : (
      <a href={href} className={classes} {...linkProps}>
        {content}
      </a>
    )
  }

  const buttonProps = props as Omit<AsButton, keyof SharedProps>
  return (
    <button type={buttonProps.type ?? 'button'} className={classes} {...buttonProps}>
      {content}
    </button>
  )
}
