import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

const control =
  'mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-base text-ink placeholder:text-muted/70 transition-[border-color,background-color] duration-200 hover:border-ink/40 focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta sm:text-[0.9375rem]'

type FieldShellProps = {
  id: string
  label: string
  error?: string
  hint?: string
  children: ReactNode
  className?: string
}

export function FieldShell({ id, label, error, hint, children, className }: FieldShellProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="type-label text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export function TextInput({ invalid, className, ...props }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.id}-error` : undefined}
      className={cn(control, 'min-h-12', invalid ? 'border-danger' : 'border-line-strong', className)}
    />
  )
}

export function TextArea({ invalid, className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.id}-error` : undefined}
      className={cn(control, invalid ? 'border-danger' : 'border-line-strong', className)}
    />
  )
}

type ChoiceOption<T extends string> = { value: T; label: string; swatchClass?: string }

/** Radio group rendered as pills (keyboard: native radio arrows). */
export function ChoiceGroup<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  error,
}: {
  name: string
  legend: string
  options: readonly ChoiceOption<T>[]
  value: T
  onChange: (value: T) => void
  error?: string
}) {
  return (
    <fieldset>
      <legend className="type-label text-ink">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = option.value === value
          return (
            <label
              key={option.value}
              className={cn(
                'relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-terracotta',
                checked ? 'border-ink bg-ink text-white' : 'border-line-strong bg-white/60 text-ink hover:border-ink',
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {option.swatchClass ? (
                <span aria-hidden="true" className={cn('h-4 w-4 rounded-full ring-1 ring-white/40', option.swatchClass)} />
              ) : null}
              {option.label}
            </label>
          )
        })}
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}

export function ConsentCheckbox({
  id,
  checked,
  onChange,
  label,
  error,
}: {
  id: string
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  error?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5 text-xs leading-relaxed text-muted">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-ink"
        />
        <span>{label}</span>
      </label>
      {error ? (
        <p role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
