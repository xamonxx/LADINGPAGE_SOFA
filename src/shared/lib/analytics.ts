export type AnalyticsEventName =
  | 'fabric_change'
  | 'dimension_toggle'
  | 'hotspot_open'
  | 'faq_open'
  | 'whatsapp_click'
  | 'consultation_request'

export type AnalyticsPayload = Record<string, string | number | boolean>

const CONSENT_STORAGE_KEY = 'sova_analytics_consent'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
}

export function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) === 'granted'
  } catch {
    return false
  }
}

export function setAnalyticsConsent(granted: boolean): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, granted ? 'granted' : 'denied')
  } catch {
    // Abaikan bila storage diblokir oleh kebijakan privasi browser
  }
}

export function track(event: AnalyticsEventName, payload: AnalyticsPayload = {}): void {
  if (typeof window === 'undefined') return
  if (!hasAnalyticsConsent()) return

  if (typeof window.gtag === 'function') {
    window.gtag('event', event, payload)
  }

  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event, ...payload })
  }
}
