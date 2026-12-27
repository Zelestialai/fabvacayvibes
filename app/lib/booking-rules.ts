// Booking limits per home, as OwnerRez enforces them (checked Dec 27, 2026).
// The booking form uses these so guests can't pick something OwnerRez will refuse.
// If a rule changes in OwnerRez, update it here too; OwnerRez's own message is still
// shown to the guest (in plain words) if anything slips through.

export interface BookingRules {
  maxGuests: number
  maxAdults: number
  maxChildren: number
  maxPets: number
  minNights: number
  /** IANA time zone of the home; OwnerRez requires check-in at least 1 day ahead there */
  timeZone: string
}

const DEFAULT_RULES: BookingRules = {
  maxGuests: 10, maxAdults: 10, maxChildren: 10, maxPets: 0, minNights: 2, timeZone: 'America/Los_Angeles',
}

export const BOOKING_RULES: Record<string, BookingRules> = {
  'owl-and-hare':       { maxGuests: 10, maxAdults: 10, maxChildren: 10, maxPets: 2, minNights: 2, timeZone: 'America/Los_Angeles' },
  'casa-grande':        { maxGuests: 16, maxAdults: 16, maxChildren: 16, maxPets: 2, minNights: 2, timeZone: 'America/New_York' },
  'sierra-crest-haven': { maxGuests: 16, maxAdults: 14, maxChildren: 14, maxPets: 0, minNights: 2, timeZone: 'America/Los_Angeles' },
  'broadleaf':          { maxGuests: 18, maxAdults: 18, maxChildren: 16, maxPets: 4, minNights: 2, timeZone: 'America/New_York' },
}

export const getBookingRules = (slug: string): BookingRules => BOOKING_RULES[slug] || DEFAULT_RULES

/** Today's date (YYYY-MM-DD) in the home's own time zone */
export function todayIn(timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}

export function addDays(date: string, days: number): string {
  const d = new Date(date + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().split('T')[0]
}

/** Turn OwnerRez's validation messages into plain words a guest can act on */
export function friendlyQuoteError(raw: unknown): string {
  const r = (raw || {}) as Record<string, unknown>
  const list = (Array.isArray(r.Messages) ? r.Messages : Array.isArray(r.messages) ? r.messages : [r.message || r.Message])
    .filter(Boolean).map(String)
    // OwnerRez can pack several reasons into one message
    .flatMap(m => m.split(/(?<=[.)])\s+(?=[A-Z])/))
  const out: string[] = []
  for (const m of list) {
    let s: string | null = null
    let x: RegExpMatchArray | null
    if (/conflict with existing bookings/i.test(m)) s = 'Some of those nights are already booked. Please pick dates that are all open on the calendar.'
    else if ((x = m.match(/minimum of (\d+) nights/i))) s = `This home has a ${x[1]}-night minimum stay.`
    else if ((x = m.match(/maximum of (\d+) guests/i))) s = `This home sleeps up to ${x[1]} guests (adults and children together).`
    else if ((x = m.match(/maximum of (\d+) adults/i))) s = `This home allows up to ${x[1]} adults.`
    else if ((x = m.match(/maximum of (\d+) children/i))) s = `This home allows up to ${x[1]} children.`
    else if (/does not allow pets/i.test(m)) s = 'Sorry, this home doesn’t allow pets.'
    else if ((x = m.match(/maximum of (\d+) pets/i))) s = `This home allows up to ${x[1]} pets.`
    else if (/arrival date cannot be in the past|minimum arrival date/i.test(m)) s = 'Check-in needs to be at least one day from today.'
    else if (/arrival is not allowed/i.test(m)) s = 'Check-in isn’t available on that day of the week. Please try a different check-in day.'
    else if (/departure is not allowed/i.test(m)) s = 'Check-out isn’t available on that day of the week. Please try a different check-out day.'
    else if (/coupon/i.test(m)) s = 'That promo code isn’t valid for these dates.'
    if (s && !out.includes(s)) out.push(s)
  }
  return out.length ? out.join(' ') : 'We couldn’t price those dates. Please try different dates, or send us a message and we’ll help.'
}
