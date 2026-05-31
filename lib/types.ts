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
  under25: boolean
  openNow: boolean
  visited: boolean
  wishlist: boolean
}

export const SEARCH_POINTS = [
  // Downtown Core
  { lat: 43.6534, lng: -79.3832, label: 'Downtown' },
  { lat: 43.6510, lng: -79.3780, label: 'Financial District' },
  { lat: 43.6481, lng: -79.3791, label: 'Bay Street' },
  { lat: 43.6544, lng: -79.3807, label: 'Eaton Centre' },
  { lat: 43.6487, lng: -79.3716, label: 'St Lawrence Market' },
  { lat: 43.6460, lng: -79.3900, label: 'Entertainment District' },
  { lat: 43.6502, lng: -79.3902, label: 'Queen West' },
  { lat: 43.6560, lng: -79.3900, label: 'Dundas West' },
  { lat: 43.6610, lng: -79.3800, label: 'College Street' },
  { lat: 43.6650, lng: -79.3950, label: 'Little Italy' },
  // Kensington / Chinatown / Annex
  { lat: 43.6544, lng: -79.4002, label: 'Kensington Market' },
  { lat: 43.6537, lng: -79.3986, label: 'Chinatown' },
  { lat: 43.6648, lng: -79.4636, label: 'Junction' },
  { lat: 43.6680, lng: -79.4100, label: 'Annex' },
  { lat: 43.6519, lng: -79.4316, label: 'Little Portugal' },
  // West End
  { lat: 43.6484, lng: -79.4471, label: 'Roncesvalles' },
  { lat: 43.6494, lng: -79.4745, label: 'Bloor West Village' },
  { lat: 43.6387, lng: -79.4204, label: 'Liberty Village' },
  { lat: 43.6440, lng: -79.4350, label: 'Parkdale' },
  { lat: 43.6550, lng: -79.4550, label: 'High Park' },
  // Midtown
  { lat: 43.6709, lng: -79.3926, label: 'Yorkville' },
  { lat: 43.6980, lng: -79.3980, label: 'Yonge and Eglinton' },
  { lat: 43.7050, lng: -79.3990, label: 'Davisville' },
  { lat: 43.6877, lng: -79.3990, label: 'Summerhill' },
  // East End
  { lat: 43.6629, lng: -79.3296, label: 'Leslieville' },
  { lat: 43.6784, lng: -79.3488, label: 'Greektown Danforth' },
  { lat: 43.6797, lng: -79.3394, label: 'Danforth East' },
  { lat: 43.6542, lng: -79.3625, label: 'Chinatown East' },
  { lat: 43.6659, lng: -79.3150, label: 'Beaches' },
  { lat: 43.6920, lng: -79.3050, label: 'Upper Beaches' },
  // North York
  { lat: 43.7615, lng: -79.4111, label: 'North York Centre' },
  { lat: 43.7800, lng: -79.4150, label: 'Willowdale' },
  { lat: 43.7320, lng: -79.4200, label: 'Lawrence Avenue' },
  { lat: 43.7500, lng: -79.3800, label: 'Don Mills' },
  // Scarborough
  { lat: 43.7764, lng: -79.2318, label: 'Scarborough Town Centre' },
  { lat: 43.7920, lng: -79.2650, label: 'Agincourt' },
  { lat: 43.7600, lng: -79.2500, label: 'Kennedy Road' },
  { lat: 43.7085, lng: -79.3392, label: 'Thorncliffe Park' },
  // Etobicoke
  { lat: 43.7134, lng: -79.5500, label: 'Rexdale' },
  { lat: 43.6350, lng: -79.5280, label: 'Mimico / Islington' },
] as const

export function getNearestNeighbourhood(lat: number, lng: number): string {
  let nearest: string = SEARCH_POINTS[0].label
  let minDist = Infinity
  for (const p of SEARCH_POINTS) {
    const dist = (lat - p.lat) ** 2 + (lng - p.lng) ** 2
    if (dist < minDist) {
      minDist = dist
      nearest = p.label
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
