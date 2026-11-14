import { NextRequest, NextResponse } from 'next/server'

const PROPERTY_NUMERIC_IDS: Record<string, number> = {
  'casa-grande':        398247,
  'owl-and-hare':       452868,
  'sierra-crest-haven': 479162,
  'broadleaf':          494513,
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const slug = searchParams.get('property')

  if (!slug || !PROPERTY_NUMERIC_IDS[slug]) {
    return NextResponse.json({ error: 'Invalid property' }, { status: 400 })
  }

  const email = process.env.OWNERREZ_EMAIL
  const token = process.env.OWNERREZ_TOKEN
  if (!email || !token) return NextResponse.json({ error: 'API credentials not configured' }, { status: 500 })

  const creds = Buffer.from(`${email}:${token}`).toString('base64')
  const headers = {
    'Authorization': `Basic ${creds}`,
    'Content-Type': 'application/json',
    'User-Agent': 'FabVacayVibes/1.0',
  }

  const formatDate = (d: Date) => d.toISOString().split('T')[0]
  const propertyId = PROPERTY_NUMERIC_IDS[slug]

  // Go back 2 years so we catch all future bookings regardless of when booked
  const since = new Date()
  since.setFullYear(since.getFullYear() - 2)

  try {
    let allPropertyBookings: Record<string, unknown>[] = []

    // OwnerRez v2 list pagination: request the first page WITHOUT offset, then follow
    // next_page_url exactly as returned until it is absent (offset>0 is rejected from Jan 5 2027).
    // Filters stay identical on every page; property_ids keeps this to the one property.
    let nextUrl: string | null =
      `https://api.ownerrez.com/v2/bookings?property_ids=${propertyId}&since_utc=${formatDate(since)}&limit=100`
    let pages = 0

    while (nextUrl && pages++ < 20) {
      const res: Response = await fetch(nextUrl, { headers, cache: 'no-store' })

      if (!res.ok) {
        const errText = await res.text()
        throw new Error(`OwnerRez API error: ${res.status} ${errText}`)
      }

      const data = await res.json()
      const items: Record<string, unknown>[] = data.items || []

      // Defensive client-side filter in case the API returns other properties
      allPropertyBookings = allPropertyBookings.concat(items.filter(b => b.property_id === propertyId))

      const next: string | null = data.next_page_url || null
      nextUrl = next ? new URL(next, 'https://api.ownerrez.com').toString() : null
    }

    const today = formatDate(new Date())
    const bookedDatesSet = new Set<string>()

    for (const booking of allPropertyBookings) {
      const status = String(booking.status || '').toLowerCase()

      // Skip cancelled bookings only
      if (status === 'cancelled' || status === 'canceled') continue

      const arrival = booking.arrival as string   // "YYYY-MM-DD"
      const departure = booking.departure as string

      if (!arrival || !departure) continue
      if (departure <= today) continue

      // Expand each night from arrival up to (not including) departure
      const cur = new Date(arrival + 'T12:00:00Z')
      const end = new Date(departure + 'T12:00:00Z')

      while (cur < end) {
        bookedDatesSet.add(formatDate(cur))
        cur.setUTCDate(cur.getUTCDate() + 1)
      }
    }

    const bookedDates = Array.from(bookedDatesSet).sort()

    return NextResponse.json(
      {
        propertySlug: slug,
        bookedDates,
        totalBookings: allPropertyBookings.length,
        fetchedAt: new Date().toISOString(),
      },
      // Short cache — 60s max so fresh data shows quickly
      { headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=120' } }
    )
  } catch (error) {
    console.error('Availability error:', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
