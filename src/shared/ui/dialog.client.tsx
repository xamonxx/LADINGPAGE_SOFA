'use client'

import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { useScrollLock } from '@/shared/scroll'
import { CloseIcon } from './icons'

type DialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
  className?: string
}

/** Accessible modal (focus trap, Escape, labelled) built on Base UI. */
export function Dialog({ open, onOpenChange, title, description, children, className }: DialogProps) {
  useScrollLock(open)

  return (
    <BaseDialog.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-overlay bg-ink/55 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <BaseDialog.Viewport className="fixed inset-0 z-modal flex items-end justify-center p-3 sm:items-center sm:p-6">
          <BaseDialog.Popup
            data-lenis-prevent
            className={cn(
              'max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[var(--radius-panel)] bg-ivory-soft p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-ink shadow-[0_40px_120px_-40px_rgb(0_0_0/0.6)] transition-[transform,opacity] duration-400 ease-[var(--ease-out-expo)] data-ending-style:translate-y-6 data-ending-style:opacity-0 data-starting-style:translate-y-6 data-starting-style:opacity-0 sm:p-8',
              className,
            )}
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <BaseDialog.Title className="type-h3">{title}</BaseDialog.Title>
                {description ? (
                  <BaseDialog.Description className="mt-2 text-sm leading-relaxed text-muted">
                    {description}
                  </BaseDialog.Description>
                ) : null}
              </div>
              <BaseDialog.Close
                aria-label="Tutup"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-strong transition-colors hover:bg-ink hover:text-white"
              >
                <CloseIcon size={16} />
              </BaseDialog.Close>
            </div>
            {children}
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}
