'use client'

import type { Filters } from '@/lib/types'

interface Props {
  filters: Filters
  onToggle: (key: keyof Filters) => void
  loading: boolean
  total: number
  filtered: number
}

const PILLS: { key: keyof Filters; label: string; emoji: string }[] = [
  { key: 'halal', label: 'Halal', emoji: '🌙' },
  { key: 'vegetarian', label: 'Veg / Vegan', emoji: '🌿' },
  { key: 'under15', label: 'Under $15', emoji: '💸' },
  { key: 'openNow', label: 'Open Now', emoji: '🟢' },
  { key: 'visited', label: 'Visited', emoji: '✓' },
  { key: 'wishlist', label: 'Wishlist', emoji: '♥' },
]

export default function FilterBar({ filters, onToggle, loading, total, filtered }: Props) {
  return (
    <div className="absolute top-0 left-0 right-0 z-20 pt-3 pb-2 px-3">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {/* App title chip */}
        <div className="shrink-0 flex items-center gap-1.5 bg-zinc-900/95 border border-zinc-700 rounded-full px-3 py-1.5">
          <span className="text-sm font-semibold text-white whitespace-nowrap">Toronto Cheap Eats</span>
          {loading ? (
            <span className="w-3 h-3 rounded-full border-2 border-zinc-500 border-t-white animate-spin" />
          ) : (
            <span className="text-xs text-zinc-400">
              {filtered < total ? `${filtered}/` : ''}{total}
            </span>
          )}
        </div>

        {/* Filter pills */}
        {PILLS.map(({ key, label, emoji }) => {
          const active = filters[key]
          return (
            <button
              key={key}
              onClick={() => onToggle(key)}
              className={`
                shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium
                border transition-all duration-150 whitespace-nowrap
                ${active
                  ? 'bg-white text-zinc-900 border-white'
                  : 'bg-zinc-900/90 text-zinc-300 border-zinc-700 hover:border-zinc-500'
                }
              `}
            >
              <span>{emoji}</span>
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
