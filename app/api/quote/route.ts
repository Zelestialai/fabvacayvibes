import { NextRequest, NextResponse } from 'next/server'
import { friendlyQuoteError } from '../../lib/booking-rules'

const PROPERTY_EXTERNAL_IDS: Record<string, string> = {
  'casa-grande':        'orp5b613a7x',
  'owl-and-hare':       'orp5b6e904x',
  'sierra-crest-haven': 'orp5b74fbax',
  'broadleaf':          'orp5b78bb1x',
}

// Hardcoded numeric IDs from OwnerRez API (verified 2026-05)
const PROPERTY_NUMERIC_IDS: Record<string, number> = {
  'casa-grande':        398247,
  'owl-and-hare':       452868,
  'sierra-crest-haven': 479162,
  'broadleaf':          494513,
}

// v2 API for properties/bookings/guests
const V2 = 'https://api.ownerrez.com/v2'
// Legacy API for quotes (not yet in v2)
const LEGACY = 'https://app.ownerrez.com/api'

function getCredentials() {
  const email = process.env.OWNERREZ_EMAIL
  const token = process.env.OWNERREZ_TOKEN
  if (!email || !token) throw new Error('API credentials not configured')
  return Buffer.from(`${email}:${token}`).toString('base64')
}

const getHeaders = (creds: string) => ({
  'Authorization': `Basic ${creds}`,
  'Content-Type': 'application/json',
  'User-Agent': 'FabVacayVibes/1.0',
})

async function getPropertyId(_creds: string, slug: string): Promise<number | null> {
  // Use hardcoded verified IDs — no API call needed
  return PROPERTY_NUMERIC_IDS[slug] || null
}

// GET: Test quote — pricing preview
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const slug = searchParams.get('property')
  const arrival = searchParams.get('arrival')
  const departure = searchParams.get('departure')
  const adults = parseInt(searchParams.get('adults') || '2')
  const children = parseInt(searchParams.get('children') || '0')
  const pets = parseInt(searchParams.get('pets') || '0')
  const poolHeating = searchParams.get('poolHeating') === '1'

  if (!slug || !arrival || !departure || !PROPERTY_EXTERNAL_IDS[slug]) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  try {
    const creds = getCredentials()
    const propertyId = await getPropertyId(creds, slug)
    if (!propertyId) return NextResponse.json({ error: 'Property not found' }, { status: 404 })

    console.log('Test quote for propertyId:', propertyId, arrival, '->', departure)

    // Pool heating surcharge (Owl & Hare ONLY) — ID 102655608
    // Pass as OptionalSurchargeIds — OwnerRez rejects inline Charges on quote creation
    const POOL_HEATING_SURCHARGE_ID = 102655608
    const includePoolHeating = poolHeating && slug === 'owl-and-hare'

    const payload: Record<string, unknown> = {
      PropertyId: propertyId, Arrival: arrival, Departure: departure,
      Adults: adults, Children: children, Pets: pets,
      ...(includePoolHeating ? { OptionalSurchargeIds: [POOL_HEATING_SURCHARGE_ID] } : {}),
    }

    // Use TEST HTTP verb on legacy quotes endpoint
    const quoteRes = await fetch(`${LEGACY}/quotes`, {
      method: 'TEST',
      headers: getHeaders(creds),
      body: JSON.stringify(payload),
    })

    console.log('Test quote status:', quoteRes.status)
    const quoteText = await quoteRes.text()
    console.log('Test quote response:', quoteText.substring(0, 500))

    if (!quoteRes.ok) {
      let err
      try { err = JSON.parse(quoteText) } catch { err = { message: quoteText.substring(0, 300) } }
      return NextResponse.json({ error: friendlyQuoteError(err), details: err }, { status: 400 })
    }

    const q = JSON.parse(quoteText)
    const charges: Array<{type?: string; Type?: string; name?: string; Name?: string; amount?: number; Amount?: number}> =
      q.charges || q.Charges || []

    const gt = (c: typeof charges[0]) => { const t = c.type || c.Type; if (typeof t === "string") return t.toLowerCase(); if (t === 1) return "rent"; if (t === 2) return "surcharge"; if (t === 3) return "tax"; return String(t || "").toLowerCase() }
    const ga = (c: typeof charges[0]) => c.amount || c.Amount || 0
    const gn = (c: typeof charges[0]) => { const raw = c as Record<string,unknown>; return String(raw.Description || raw.description || c.name || c.Name || '') }

    const rent = charges.find(c => gt(c) === 'rent')
    const INTERNAL_SURCHARGE_IDS = [102592547] // Management fee — internal, hide from guests
    const allFees = charges.filter(c => gt(c) === 'surcharge')
    const fees = allFees.filter(c => { const raw = c as Record<string,unknown>; return !INTERNAL_SURCHARGE_IDS.includes(Number(raw.SurchargeId || 0)) })
    const taxes = charges.filter(c => gt(c) === 'tax')
    const nights = Math.round((new Date(departure).getTime() - new Date(arrival).getTime()) / 86400000)
    let baseTotal = charges.reduce((s, c) => s + ga(c), 0)

    // Pool heating: TEST quote endpoint ignores OptionalSurchargeIds — fetch rate from v2 API and add manually
    let poolHeatingFee: { name: string; amount: number } | null = null
    if (includePoolHeating) {
      try {
        const surchargeRes = await fetch(`${V2}/surcharges?property_ids=${propertyId}`, { headers: getHeaders(creds) })
        if (surchargeRes.ok) {
          const surchargeData = await surchargeRes.json()
          const POOL_SURCHARGE_ID = 102655608
          const poolSurcharge = surchargeData.items?.find((s: { id: number }) => s.id === POOL_SURCHARGE_ID)
          if (poolSurcharge) {
            const ratePerNight = poolSurcharge.amount as number
            const poolAmount = Math.round(ratePerNight * nights * 100) / 100
            poolHeatingFee = { name: poolSurcharge.description || 'Pool Heating', amount: poolAmount }
            baseTotal += poolAmount
          }
        }
      } catch (e) {
        console.error('Failed to fetch pool heating surcharge rate:', e)
        // Silently omit — don't block the quote
      }
    }

    const displayFees = poolHeatingFee
      ? [...fees.map(f => ({ name: gn(f), amount: ga(f) })), poolHeatingFee]
      : fees.map(f => ({ name: gn(f), amount: ga(f) }))

    return NextResponse.json({
      propertyId, propertySlug: slug, arrival, departure, nights, adults, children, pets,
      pricing: {
        rentTotal: rent ? ga(rent) : 0,
        rentPerNight: rent ? Math.round((ga(rent) / nights) * 100) / 100 : 0,
        rentLabel: 'Nightly Rate',
        fees: displayFees,
        taxes: taxes.map(t => ({ name: gn(t), amount: ga(t) })),
        total: baseTotal, currency: 'USD',
      },
    }, { headers: { 'Cache-Control': 'no-store' } })

  } catch (error) {
    console.error('Quote GET error:', error)
    return NextResponse.json({ error: 'Failed to calculate quote', details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
}

// POST: Create real quote with guest → return payment URL
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { slug, arrival, departure, adults, children, pets, guest, couponCode, poolHeating } = body

    if (!slug || !arrival || !departure || !guest?.email || !PROPERTY_EXTERNAL_IDS[slug]) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const creds = getCredentials()
    const propertyId = await getPropertyId(creds, slug)
    if (!propertyId) return NextResponse.json({ error: 'Property not found' }, { status: 404 })

    // Create guest via legacy API (v1.1) - v2 guests endpoint uses different field names
    const guestRes = await fetch(`${LEGACY}/guests`, {
      method: 'POST',
      headers: getHeaders(creds),
      body: JSON.stringify({ FirstName: guest.firstName, LastName: guest.lastName, Email: guest.email, Phone: guest.phone || '' }),
    })
    const guestText = await guestRes.text()
    console.log('Guest:', guestRes.status, guestText.substring(0, 200))
    if (!guestRes.ok) {
      let err; try { err = JSON.parse(guestText) } catch { err = { message: guestText } }
      return NextResponse.json({ error: 'Failed to create guest', details: err }, { status: 400 })
    }
    const guestData = JSON.parse(guestText)

    // Pool heating surcharge (Owl & Hare ONLY) — ID 102655608
    // Pass as OptionalSurchargeIds — OwnerRez rejects inline Charges array on POST
    const POOL_HEATING_SURCHARGE_ID = 102655608
    const includePoolHeating = poolHeating && slug === 'owl-and-hare'

    // Create quote via legacy API
    const origin = request.headers.get('origin') || 'https://fabvacayvibes.com'
    const quoteRes = await fetch(`${LEGACY}/quotes`, {
      method: 'POST',
      headers: getHeaders(creds),
      body: JSON.stringify({
        GuestId: guestData.Id || guestData.id,
        PropertyId: propertyId,
        Arrival: arrival, Departure: departure,
        Adults: adults || 2, Children: children || 0, Pets: pets || 0,
        SendQuoteEmail: false,
        RedirectAfterBookingUrl: `${origin}/booking-confirmed`,
        ...(couponCode ? { CouponCode: couponCode } : {}),
        ...(includePoolHeating ? { OptionalSurchargeIds: [POOL_HEATING_SURCHARGE_ID] } : {}),
      }),
    })
    const quoteText = await quoteRes.text()
    console.log('Quote POST status:', quoteRes.status)
    console.log('Quote POST full response:', quoteText.substring(0, 1000))
    console.log('GuestId used:', guestData.Id || guestData.id)
    if (!quoteRes.ok) {
      let err; try { err = JSON.parse(quoteText) } catch { err = { message: quoteText.substring(0, 300) } }
      return NextResponse.json({ error: friendlyQuoteError(err), details: err }, { status: 400 })
    }
    const quoteData = JSON.parse(quoteText)
    const paymentUrl = quoteData.PaymentForm || quoteData.payment_form_url || quoteData.PaymentFormUrl || quoteData.paymentFormUrl

    return NextResponse.json({ quoteId: quoteData.id || quoteData.Id, paymentUrl, total: quoteData.total_amount || quoteData.TotalAmount })

  } catch (error) {
    console.error('Quote POST error:', error)
    return NextResponse.json({ error: 'Failed to create booking', details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
}
