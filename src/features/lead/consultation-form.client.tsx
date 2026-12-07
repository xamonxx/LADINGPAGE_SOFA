'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState, useTransition } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { DEFAULT_FABRIC, FABRIC_PARAM, fabrics, getFabric, isFabricId, type FabricId } from '@/content/catalog'
import { buildWhatsAppHref } from '@/shared/config/site'
import { track } from '@/shared/lib/analytics'
import { useSelection } from '@/shared/lib/selection-store'
import { useLenis } from '@/shared/scroll'
import { ArrowUpRightIcon, Button } from '@/shared/ui'
import { leadContent } from './content'
import { ChoiceGroup, ConsentCheckbox, FieldShell, TextInput } from './fields'
import {
  consultationRequestSchema,
  preferredDayOptions,
  visitTypeOptions,
  type ConsultationRequestInput,
  type ConsultationRequestValues,
} from './schema'
import type { ActionResult } from './types'

type ConsultationFormProps = {
  submitAction: (input: ConsultationRequestValues) => Promise<ActionResult>
  /** Scroll the form into view when the page was opened with ?fabric= (e.g. /konsultasi). */
  focusOnSelection?: boolean
}

const FABRIC_OPTIONS = fabrics.map((fabric) => ({
  value: fabric.id,
  label: fabric.name,
  swatchClass: fabric.swatchClass,
}))

export function ConsultationForm({ submitAction, focusOnSelection = false }: ConsultationFormProps) {
  const [selectedFabric, setSelectedFabric] = useSelection<FabricId>(FABRIC_PARAM, DEFAULT_FABRIC, isFabricId)
  const [pending, startTransition] = useTransition()
  const [result, setResult] = useState<ActionResult | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const lenis = useLenis()

  const {
    register,
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ConsultationRequestInput, unknown, ConsultationRequestValues>({
    resolver: zodResolver(consultationRequestSchema),
    defaultValues: {
      name: '',
      whatsapp: '',
      preferredFabric: selectedFabric,
      visitType: 'showroom',
      preferredDay: 'selasa-jumat',
      roomSize: '',
      // Consent must be an explicit opt-in (UU PDP): never pre-checked.
      privacyAccepted: false as unknown as true,
      website: '',
    },
  })

  // Keep the form in sync with the fabric chosen anywhere else on the page.
  useEffect(() => {
    setValue('preferredFabric', selectedFabric)
  }, [selectedFabric, setValue])

  useEffect(() => {
    if (!focusOnSelection) return
    if (!new URLSearchParams(window.location.search).has(FABRIC_PARAM)) return
    const form = formRef.current
    if (!form) return
    const id = window.setTimeout(() => {
      if (lenis) lenis.scrollTo(form, { offset: -96 })
      else form.scrollIntoView({ behavior: 'smooth', block: 'start' })
      form.querySelector<HTMLInputElement>('#consult-name')?.focus({ preventScroll: true })
    }, 400)
    return () => window.clearTimeout(id)
  }, [focusOnSelection, lenis])

  const fabricValue = useWatch({ control, name: 'preferredFabric' }) as FabricId
  const nameValue = useWatch({ control, name: 'name' })
  const whatsappHref = buildWhatsAppHref(
    `Halo SOVA, saya ${nameValue || 'calon pelanggan'} ingin menjadwalkan konsultasi gratis sofa Series 01 (prioritas kain: ${getFabric(fabricValue ?? DEFAULT_FABRIC).name}).`,
  )

  function onSubmit(values: ConsultationRequestValues) {
    setResult(null)
    startTransition(async () => {
      const response = await submitAction(values)
      setResult(response)
      if (response.ok) {
        track('consultation_request', {
          visitType: values.visitType,
          fabric: values.preferredFabric,
        })
        reset({
          name: '',
          whatsapp: '',
          preferredFabric: selectedFabric,
          visitType: values.visitType,
          preferredDay: values.preferredDay,
          roomSize: '',
          privacyAccepted: false as unknown as true,
          website: '',
        })
      }
    })
  }

  return (
    <form
      ref={formRef}
      id="consultation-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="scroll-mt-28 rounded-[var(--radius-panel)] bg-ivory-soft p-6 sm:p-10"
      aria-labelledby="consultation-form-title"
    >
      <h3 id="consultation-form-title" className="type-h3 max-w-md">
        {leadContent.consultationTitle}
      </h3>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">{leadContent.consultationBody}</p>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="consult-website">Situs web</label>
        <input id="consult-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="mt-8">
        <Controller
          control={control}
          name="preferredFabric"
          render={({ field }) => (
            <ChoiceGroup
              name="preferredFabric"
              legend="Warna kain yang ingin Anda konsultasikan"
              options={FABRIC_OPTIONS}
              value={(field.value ?? DEFAULT_FABRIC) as FabricId}
              onChange={(next) => {
                field.onChange(next)
                setSelectedFabric(next)
              }}
            />
          )}
        />
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <FieldShell id="consult-name" label="Nama lengkap" error={errors.name?.message}>
          <TextInput id="consult-name" autoComplete="name" invalid={Boolean(errors.name)} {...register('name')} />
        </FieldShell>
        <FieldShell id="consult-whatsapp" label="Nomor WhatsApp" error={errors.whatsapp?.message} hint="Contoh: 0812 3456 7890">
          <TextInput
            id="consult-whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            invalid={Boolean(errors.whatsapp)}
            {...register('whatsapp')}
          />
        </FieldShell>
      </div>

      <div className="mt-5 space-y-5">
        <Controller
          control={control}
          name="visitType"
          render={({ field }) => (
            <ChoiceGroup
              name="visitType"
              legend="Jenis konsultasi"
              options={visitTypeOptions}
              value={field.value ?? 'showroom'}
              onChange={field.onChange}
            />
          )}
        />

        <Controller
          control={control}
          name="preferredDay"
          render={({ field }) => (
            <ChoiceGroup
              name="preferredDay"
              legend="Hari yang Anda pilih"
              options={preferredDayOptions}
              value={field.value ?? 'selasa-jumat'}
              onChange={field.onChange}
            />
          )}
        />

        <FieldShell id="consult-room" label="Ukuran ruang (opsional)" hint="Contoh: 3,5 × 4 m">
          <TextInput id="consult-room" {...register('roomSize')} />
        </FieldShell>
      </div>

      <div className="mt-6">
        <Controller
          control={control}
          name="privacyAccepted"
          render={({ field }) => (
            <ConsentCheckbox
              id="consult-consent"
              checked={field.value === true}
              onChange={(checked) => field.onChange(checked)}
              label={leadContent.privacyNotice}
              error={errors.privacyAccepted?.message}
            />
          )}
        />
      </div>

      <div aria-live="polite">
        {result && !result.ok ? (
          <p role="alert" className="mt-5 rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">
            {result.error}
          </p>
        ) : null}
        {result?.ok ? (
          <p role="status" className="mt-5 rounded-2xl bg-olive/15 px-4 py-3 text-sm text-ink">
            Jadwal konsultasi tercatat dengan kode <span className="font-semibold tabular-nums">{result.referenceId}</span>.
            Spesialis interior kami menghubungi Anda lewat WhatsApp untuk konfirmasi waktu.
          </p>
        ) : null}
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" arrow disabled={pending}>
          {pending ? 'Mengirim…' : 'Konsultasi gratis'}
        </Button>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('whatsapp_click', { origin: 'consultation_form' })}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-ink underline-offset-4 hover:underline"
        >
          atau chat langsung lewat WhatsApp
          <ArrowUpRightIcon size={15} />
        </a>
      </div>
    </form>
  )
}
