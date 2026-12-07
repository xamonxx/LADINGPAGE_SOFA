export type ActionResult =
  | { ok: true; referenceId: string }
  | { ok: false; error: string; fallbackToWhatsApp?: boolean }
