/**
 * Meta (Facebook + Instagram) Pixel helpers.
 *
 * The base code and pixel ID live in app/layout.tsx. Same rules as analytics.ts:
 * - Never send PII (names, emails, phone numbers, payment details)
 * - Purchase fires only when OwnerRez supplies a booking ID
 * - Calls are no-ops when the pixel is missing or blocked
 *
 * Funnel: ViewContent → AddToCart (quote shown) → InitiateCheckout (Book Now) → Purchase
 * AddToCart stands in for "got a quote" because Meta can optimise ads for
 * standard events directly.
 */

export const META_PIXEL_ID = '29976896795256883'

type MetaEvent = 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Lead' | 'Purchase'

export function trackMeta(
  event: MetaEvent,
  params: { slug?: string; name?: string; value?: number; currency?: string } = {},
  eventId?: string,
) {
  if (typeof window === 'undefined') return
  const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq
  if (typeof fbq !== 'function') return

  const hasValue = typeof params.value === 'number' && Number.isFinite(params.value)
  fbq(
    'track',
    event,
    {
      content_category: 'vacation_rental',
      ...(params.slug ? { content_ids: [params.slug], content_type: 'product' } : {}),
      ...(params.name ? { content_name: params.name } : {}),
      ...(hasValue ? { value: params.value, currency: params.currency || 'USD' } : {}),
    },
    ...(eventId ? [{ eventID: eventId }] : []),
  )
}
