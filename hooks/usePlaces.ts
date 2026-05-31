'use client'

import { useState, useEffect } from 'react'
import type { GooglePlace } from '@/lib/types'
import { SEARCH_POINTS } from '@/lib/types'

async function fetchPage(params: URLSearchParams): Promise<{ results: GooglePlace[]; next_page_token?: string }> {
  const url = `/api/places/nearby?${params}`
  console.log('[usePlaces] GET', url)
  const res = await fetch(url)
  if (!res.ok) {
    console.error('[usePlaces] fetch failed', res.status, await res.text())
    return { results: [] }
  }
  return res.json()
}

async function fetchAllPagesForNeighbourhood(lat: number, lng: number): Promise<GooglePlace[]> {
  const places: GooglePlace[] = []

  // Page 1
  const first = await fetchPage(new URLSearchParams({ lat: String(lat), lng: String(lng) }))
  places.push(...(first.results || []))

  let token = first.next_page_token
  let page = 2

  while (token && page <= 3) {
    // Google requires ~2s delay before using next_page_token
    await new Promise(r => setTimeout(r, 2200))
    const next = await fetchPage(new URLSearchParams({ pagetoken: token }))
    places.push(...(next.results || []))
    token = next.next_page_token
    page++
  }

  return places
}

export function usePlaces() {
  const [places, setPlaces] = useState<GooglePlace[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('[usePlaces] hook fired — fetching', SEARCH_POINTS.length, 'search points')
    const map = new Map<string, GooglePlace>()

    const addBatch = (batch: GooglePlace[]) => {
      batch.forEach(p => map.set(p.place_id, p))
      setPlaces([...map.values()])
    }

    Promise.all(
      SEARCH_POINTS.map(async ({ lat, lng }) => {
        try {
          const results = await fetchAllPagesForNeighbourhood(lat, lng)
          addBatch(results.filter(p => p.rating !== undefined && p.rating >= 4.0))
        } catch (err) {
          console.error('Places fetch error', err)
        }
      })
    ).finally(() => setLoading(false))
  }, [])

  return { places, loading }
}
