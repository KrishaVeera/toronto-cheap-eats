'use client'

import { useState, useMemo } from 'react'
import dynamic from 'next/dynamic'
import type { GooglePlace, Filters, NewVisit } from '@/lib/types'
import { usePlaces } from '@/hooks/usePlaces'
import { useVisits } from '@/hooks/useVisits'
import { useWishlist } from '@/hooks/useWishlist'
import FilterBar from './FilterBar'
import SpotDetailPanel from './SpotDetailPanel'
import VisitLogModal from './VisitLogModal'

const MapView = dynamic(() => import('./MapView'), { ssr: false })

export default function ClientApp() {
  const { places, loading: placesLoading } = usePlaces()
  const { visits, visitedIds, addVisit } = useVisits()
  const { wishlist, toggleWishlist } = useWishlist()

  const [selectedPlace, setSelectedPlace] = useState<GooglePlace | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [filters, setFilters] = useState<Filters>({
    halal: false,
    vegetarian: false,
    under15: false,
    openNow: false,
    visited: false,
    wishlist: false,
  })

  const toggleFilter = (key: keyof Filters) => {
    setFilters(f => ({ ...f, [key]: !f[key] }))
  }

  const filteredPlaces = useMemo(() => {
    return places.filter(place => {
      if (filters.halal && !place.types.includes('halal_food')) return false
      if (filters.vegetarian && !place.types.some(t => ['vegetarian_restaurant', 'vegan_restaurant'].includes(t))) return false
      if (filters.under15 && (place.price_level === undefined || place.price_level > 2)) return false
      if (filters.openNow && !place.opening_hours?.open_now) return false
      if (filters.visited && !visitedIds.has(place.place_id)) return false
      if (filters.wishlist && !wishlist.includes(place.place_id)) return false
      return true
    })
  }, [places, filters, visitedIds, wishlist])

  const handlePlaceSelect = (place: GooglePlace) => {
    setSelectedPlace(place)
  }

  const handleClose = () => {
    setSelectedPlace(null)
    setShowModal(false)
  }

  const handleLogVisit = () => {
    setShowModal(true)
  }

  const handleSaveVisit = async (visit: NewVisit) => {
    await addVisit(visit)
  }

  return (
    <div className="relative w-full h-full">
      {/* Full-screen map */}
      <MapView
        places={filteredPlaces}
        visitedIds={visitedIds}
        onPlaceSelect={handlePlaceSelect}
      />

      {/* Filter bar overlaid at top */}
      <FilterBar
        filters={filters}
        onToggle={toggleFilter}
        loading={placesLoading}
        total={places.length}
        filtered={filteredPlaces.length}
      />

      {/* Loading overlay (initial load only) */}
      {placesLoading && places.length === 0 && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 pointer-events-none">
          <div className="bg-zinc-900/90 backdrop-blur-sm border border-zinc-700 rounded-2xl px-8 py-6 flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-3 border-zinc-600 border-t-white animate-spin" style={{ borderWidth: 3 }} />
            <p className="text-sm font-medium text-zinc-300">Finding Toronto cheap eats…</p>
            <p className="text-xs text-zinc-500">Searching 6 neighbourhoods</p>
          </div>
        </div>
      )}

      {/* Spot detail panel */}
      <SpotDetailPanel
        place={selectedPlace}
        visits={visits}
        wishlist={wishlist}
        onToggleWishlist={toggleWishlist}
        onLogVisit={handleLogVisit}
        onClose={handleClose}
      />

      {/* Visit log modal */}
      {showModal && (
        <VisitLogModal
          place={selectedPlace}
          onSave={handleSaveVisit}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}
