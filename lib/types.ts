export interface GooglePlace {
  place_id: string
  name: string
  vicinity: string
  geometry: {
    location: {
      lat: number
      lng: number
    }
  }
  rating?: number
  user_ratings_total?: number
  price_level?: number
  types: string[]
  opening_hours?: {
    open_now: boolean
  }
  photos?: PlacePhoto[]
}

export interface PlacePhoto {
  photo_reference: string
  height: number
  width: number
}

export interface PlaceDetails extends GooglePlace {
  formatted_address: string
  opening_hours?: {
    open_now: boolean
    weekday_text: string[]
  }
  formatted_phone_number?: string
  website?: string
}

export interface Visit {
  id: string
  place_id: string
  photo_url: string | null
  note: string | null
  visited_date: string
  created_at: string
}

export interface NewVisit {
  place_id: string
  photo_url?: string | null
  note?: string | null
  visited_date: string
}

export interface Filters {
  halal: boolean
  vegetarian: boolean
  under15: boolean
  openNow: boolean
  visited: boolean
  wishlist: boolean
}

export const NEIGHBORHOODS = [
  { name: 'Downtown', lat: 43.6532, lng: -79.3832 },
  { name: 'Kensington/Chinatown', lat: 43.6544, lng: -79.4002 },
  { name: 'Danforth', lat: 43.6797, lng: -79.3394 },
  { name: 'Scarborough', lat: 43.7764, lng: -79.2318 },
  { name: 'North York', lat: 43.7615, lng: -79.4111 },
  { name: 'Little Portugal/Dundas W', lat: 43.6519, lng: -79.4316 },
] as const

export function getNearestNeighbourhood(lat: number, lng: number): string {
  let nearest: string = NEIGHBORHOODS[0].name
  let minDist = Infinity
  for (const n of NEIGHBORHOODS) {
    const dist = (lat - n.lat) ** 2 + (lng - n.lng) ** 2
    if (dist < minDist) {
      minDist = dist
      nearest = n.name
    }
  }
  return nearest
}

export function getPinColor(place: GooglePlace, visitedIds: Set<string>): string {
  if (visitedIds.has(place.place_id)) return '#f97316'
  if (place.types.some(t => ['vegetarian_restaurant', 'vegan_restaurant'].includes(t))) return '#22c55e'
  if (place.types.includes('halal_food')) return '#14b8a6'
  return '#6b7280'
}

export function getPriceSymbol(level?: number): string {
  if (level === undefined || level === null) return '—'
  return '$'.repeat(Math.max(1, level)) || '$'
}

export function getPlaceTags(types: string[]): string[] {
  const tagMap: Record<string, string> = {
    halal_food: 'Halal',
    vegetarian_restaurant: 'Vegetarian',
    vegan_restaurant: 'Vegan',
    bakery: 'Bakery',
    cafe: 'Café',
    bar: 'Bar',
    meal_takeaway: 'Takeaway',
    meal_delivery: 'Delivery',
    pizza: 'Pizza',
    japanese_restaurant: 'Japanese',
    chinese_restaurant: 'Chinese',
    indian_restaurant: 'Indian',
    italian_restaurant: 'Italian',
    thai_restaurant: 'Thai',
    korean_restaurant: 'Korean',
    vietnamese_restaurant: 'Vietnamese',
    mexican_restaurant: 'Mexican',
    middle_eastern_restaurant: 'Middle Eastern',
  }
  return types.flatMap(t => (tagMap[t] ? [tagMap[t]] : []))
}
