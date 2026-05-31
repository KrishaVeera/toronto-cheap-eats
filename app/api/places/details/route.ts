import { NextRequest, NextResponse } from 'next/server'

const DETAILS_URL = 'https://maps.googleapis.com/maps/api/place/details/json'
const API_KEY = process.env.GOOGLE_PLACES_KEY!

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const placeId = searchParams.get('placeId')

  if (!placeId) {
    return NextResponse.json({ error: 'Missing placeId' }, { status: 400 })
  }

  const params = new URLSearchParams({
    place_id: placeId,
    fields: [
      'place_id', 'name', 'formatted_address', 'geometry',
      'rating', 'user_ratings_total', 'price_level',
      'opening_hours', 'photos', 'types', 'vicinity',
      'formatted_phone_number', 'website',
    ].join(','),
    key: API_KEY,
  })

  try {
    const res = await fetch(`${DETAILS_URL}?${params}`, { next: { revalidate: 3600 } })
    const data = await res.json()
    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch place details' }, { status: 500 })
  }
}
