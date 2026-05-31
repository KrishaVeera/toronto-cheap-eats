import { NextRequest, NextResponse } from 'next/server'

const PLACES_URL = 'https://maps.googleapis.com/maps/api/place/nearbysearch/json'
const API_KEY = process.env.GOOGLE_PLACES_KEY!

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat')
  const lng = searchParams.get('lng')
  const pagetoken = searchParams.get('pagetoken')

  if (!pagetoken && (!lat || !lng)) {
    return NextResponse.json({ error: 'Missing lat/lng' }, { status: 400 })
  }

  // When paginating, only pass pagetoken + key (Google requirement)
  const params = pagetoken
    ? new URLSearchParams({ pagetoken, key: API_KEY })
    : new URLSearchParams({
        location: `${lat},${lng}`,
        radius: '800',
        type: 'restaurant',
        keyword: 'cheap eats',
        key: API_KEY,
      })

  try {
    const res = await fetch(`${PLACES_URL}?${params}`, { next: { revalidate: 3600 } })
    const data = await res.json()
    // Don't let Next.js cache error responses from Google
    if (data.status === 'REQUEST_DENIED' || data.status === 'INVALID_REQUEST') {
      return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } })
    }
    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch places' }, { status: 500 })
  }
}
