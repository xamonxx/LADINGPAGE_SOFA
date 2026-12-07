'use server'

import 'server-only'

import { headers } from 'next/headers'
import {
  consultationRequestSchema,
  type ActionResult,
  type ConsultationRequestValues,
} from '@/features/lead'
import { checkRateLimit } from '@/shared/lib/rate-limit'
import { DELIVERY_FAILED_MESSAGE, deliverLead } from './deliver-lead'

export async function requestConsultationAction(
  input: ConsultationRequestValues,
): Promise<ActionResult> {
  const headerStore = await headers()
  const forwarded = headerStore.get('x-forwarded-for')
  const ip = forwarded?.split(',')[0]?.trim() || headerStore.get('x-real-ip') || 'local'

  const rate = checkRateLimit(`consult:${ip}`, 5, 60_000)
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Terlalu banyak permintaan. Coba kembali dalam ${rate.retryAfterSeconds} detik.`,
    }
  }

  const parsed = consultationRequestSchema.safeParse(input)
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]
    return {
      ok: false,
      error: firstIssue?.message ?? 'Data jadwal konsultasi tidak valid.',
    }
  }

  if (parsed.data.website.trim().length > 0) {
    return {
      ok: false,
      error: 'Permintaan tidak dapat diproses.',
    }
  }

  const referenceId = `SOVA-CNS-${Date.now().toString(36).toUpperCase()}`

  const outcome = await deliverLead({ type: 'consultation_request', referenceId, ...parsed.data })
  if (!outcome.delivered) {
    return { ok: false, error: DELIVERY_FAILED_MESSAGE, fallbackToWhatsApp: true }
  }

  return { ok: true, referenceId }
}
