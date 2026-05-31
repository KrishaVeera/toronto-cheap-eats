'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import type { GooglePlace, PlaceDetails, Visit } from '@/lib/types'
import { getPriceSymbol, getPlaceTags, getNearestNeighbourhood } from '@/lib/types'

interface Props {
  place: GooglePlace | null
  visits: Visit[]
  wishlist: string[]
  onToggleWishlist: (placeId: string) => void
  onLogVisit: () => void
  onClose: () => void
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} className={`w-3.5 h-3.5 ${i <= Math.round(rating) ? 'text-amber-400' : 'text-zinc-600'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  )
}

export default function SpotDetailPanel({ place, visits, wishlist, onToggleWishlist, onLogVisit, onClose }: Props) {
  const [details, setDetails] = useState<PlaceDetails | null>(null)
  const [loadingDetails, setLoadingDetails] = useState(false)

  useEffect(() => {
    if (!place) {
      setDetails(null)
      return
    }
    setLoadingDetails(true)
    fetch(`/api/places/details?placeId=${place.place_id}`)
      .then(r => r.json())
      .then(d => {
        if (d.result) setDetails(d.result as PlaceDetails)
      })
      .catch(console.error)
      .finally(() => setLoadingDetails(false))
  }, [place?.place_id])

  const isOpen = !!place
  const myVisit = place ? visits.find(v => v.place_id === place.place_id) : null
  const inWishlist = place ? wishlist.includes(place.place_id) : false
  const todayIndex = new Date().getDay()
  const todayName = DAYS[todayIndex]

  const data = details ?? place

  const photos = details?.photos ?? place?.photos ?? []
  const tags = data ? getPlaceTags(data.types) : []

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`
          fixed bottom-0 left-0 right-0 z-40 bg-zinc-900 rounded-t-2xl
          transition-transform duration-300 ease-out
          ${isOpen ? 'translate-y-0' : 'translate-y-full'}
          md:left-auto md:right-4 md:bottom-4 md:top-auto md:rounded-2xl md:w-[420px] md:translate-y-0
          ${isOpen ? 'md:opacity-100' : 'md:opacity-0 md:pointer-events-none'}
          shadow-2xl border border-zinc-800
        `}
      >
        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-3 pb-1 md:hidden">
          <div className="w-10 h-1 bg-zinc-600 rounded-full" />
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Scrollable content */}
        <div className="overflow-y-auto max-h-[75vh] md:max-h-[80vh]">
          {data && (
            <>
              {/* Photos */}
              {photos.length > 0 && (
                <div className="flex gap-2 px-4 pt-4 overflow-x-auto no-scrollbar">
                  {photos.slice(0, 3).map((photo, i) => (
                    <div key={i} className="relative shrink-0 w-36 h-28 rounded-xl overflow-hidden bg-zinc-800">
                      <Image
                        src={`/api/places/photo?ref=${photo.photo_reference}&maxwidth=400`}
                        alt={`${data.name} photo ${i + 1}`}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="px-4 pt-4 pb-6 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-3 pr-8">
                  <div>
                    <h2 className="text-lg font-semibold leading-tight">{data.name}</h2>
                    <p className="text-sm text-zinc-400 mt-0.5">
                      {getNearestNeighbourhood(data.geometry.location.lat, data.geometry.location.lng)}
                    </p>
                    <p className="text-sm text-zinc-500 mt-0.5">{data.vicinity}</p>
                  </div>

                  {/* Wishlist heart */}
                  <button
                    onClick={() => onToggleWishlist(data.place_id)}
                    className="shrink-0 mt-0.5 transition-transform active:scale-90"
                  >
                    <svg
                      className={`w-6 h-6 ${inWishlist ? 'text-rose-500 fill-current' : 'text-zinc-500 hover:text-rose-400'}`}
                      fill={inWishlist ? 'currentColor' : 'none'}
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>

                {/* Rating + price row */}
                <div className="flex items-center gap-3 flex-wrap">
                  {data.rating !== undefined && (
                    <div className="flex items-center gap-1.5">
                      <StarRating rating={data.rating} />
                      <span className="text-sm font-medium">{data.rating.toFixed(1)}</span>
                      {data.user_ratings_total !== undefined && (
                        <span className="text-xs text-zinc-500">({data.user_ratings_total.toLocaleString()})</span>
                      )}
                    </div>
                  )}
                  <span className="text-sm font-medium text-emerald-400">
                    {getPriceSymbol(data.price_level)}
                  </span>
                  {data.opening_hours?.open_now !== undefined && (
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${data.opening_hours.open_now ? 'bg-emerald-900/50 text-emerald-400' : 'bg-red-900/50 text-red-400'}`}>
                      {data.opening_hours.open_now ? 'Open now' : 'Closed'}
                    </span>
                  )}
                </div>

                {/* Tags */}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map(tag => (
                      <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Opening hours */}
                {details?.opening_hours?.weekday_text && (
                  <div className="bg-zinc-800 rounded-xl p-3 space-y-1">
                    <p className="text-xs font-medium text-zinc-400 mb-2">Hours</p>
                    {details.opening_hours.weekday_text.map((line, i) => {
                      const isToday = line.startsWith(todayName)
                      return (
                        <p key={i} className={`text-xs ${isToday ? 'text-white font-medium' : 'text-zinc-400'}`}>
                          {line}
                        </p>
                      )
                    })}
                  </div>
                )}

                {loadingDetails && (
                  <div className="flex items-center gap-2 text-zinc-500 text-xs">
                    <div className="w-3 h-3 rounded-full border border-zinc-600 border-t-zinc-300 animate-spin" />
                    Loading details…
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-2">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.name)}&query_place_id=${data.place_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium py-2.5 rounded-xl transition-colors border border-zinc-700"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Directions
                  </a>
                  <button
                    onClick={onLogVisit}
                    className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-zinc-100 text-zinc-900 text-sm font-semibold py-2.5 rounded-xl transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Log visit
                  </button>
                </div>

                {/* My visit record */}
                {myVisit && (
                  <div className="bg-zinc-800 rounded-xl p-4 space-y-3 border border-zinc-700">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-zinc-300">My visit</p>
                      <p className="text-xs text-zinc-500">{myVisit.visited_date}</p>
                    </div>
                    {myVisit.photo_url && (
                      <div className="relative w-full h-40 rounded-lg overflow-hidden bg-zinc-700">
                        <Image src={myVisit.photo_url} alt="My visit photo" fill className="object-cover" />
                      </div>
                    )}
                    {myVisit.note && (
                      <p className="text-sm text-zinc-300 leading-relaxed">{myVisit.note}</p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
