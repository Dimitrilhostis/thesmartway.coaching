export const COACH_WHATSAPP = '33768704364'

// "06 12 34 56 78" → "33612345678" (format attendu par wa.me : sans + ni 0 initial)
export function normalizePhone(raw?: string | null): string | null {
  if (!raw) return null
  let digits = raw.replace(/\D/g, '')
  if (!digits) return null
  if (digits.startsWith('00')) digits = digits.slice(2)
  else if (digits.startsWith('0') && digits.length === 10) digits = '33' + digits.slice(1)
  return digits.length >= 8 ? digits : null
}

export function whatsappUrl(phone?: string | null, text?: string): string | null {
  const n = normalizePhone(phone)
  if (!n) return null
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
