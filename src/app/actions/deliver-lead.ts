import 'server-only'

type LeadPayload = { type: 'consultation_request'; referenceId: string } & Record<string, unknown>

export type DeliveryOutcome = { delivered: true } | { delivered: false; reason: 'not-configured' | 'failed' }

/**
 * Forwards a lead to the configured webhook (Google Sheets / CRM). Never pretends a lead
 * was saved: the caller turns a failed delivery into an error with a WhatsApp fallback.
 * Logs carry only the reference id and type, never personal data.
 */
export async function deliverLead(payload: LeadPayload): Promise<DeliveryOutcome> {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL

  if (!webhookUrl) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[lead] ${payload.type} ${payload.referenceId} (dev: GOOGLE_SHEETS_WEBHOOK_URL not set, not delivered)`)
      return { delivered: true }
    }
    console.error(`[lead] ${payload.type} ${payload.referenceId} NOT delivered: GOOGLE_SHEETS_WEBHOOK_URL missing`)
    return { delivered: false, reason: 'not-configured' }
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(6000),
    })
    if (!response.ok) {
      console.error(`[lead] ${payload.type} ${payload.referenceId} webhook HTTP ${response.status}`)
      return { delivered: false, reason: 'failed' }
    }
    return { delivered: true }
  } catch (error) {
    console.error(`[lead] ${payload.type} ${payload.referenceId} webhook error`, error instanceof Error ? error.name : 'unknown')
    return { delivered: false, reason: 'failed' }
  }
}

export const DELIVERY_FAILED_MESSAGE =
  'Maaf, permintaan belum terkirim ke sistem kami. Silakan kirim lewat tombol WhatsApp agar tetap kami proses.'
