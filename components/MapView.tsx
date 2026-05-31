'use client'

import { useEffect, useRef, useCallback } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { GooglePlace } from '@/lib/types'
import { getPinColor } from '@/lib/types'
import MapLegend from './MapLegend'

interface Props {
  places: GooglePlace[]
  visitedIds: Set<string>
  onPlaceSelect: (place: GooglePlace) => void
}

const TORONTO: [number, number] = [-79.3832, 43.6532]

export default function MapView({ places, visitedIds, onPlaceSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const initialized = useRef(false)

  // Keep latest refs to avoid stale closures in map event handlers
  const placesRef = useRef(places)
  const onSelectRef = useRef(onPlaceSelect)
  const visitedRef = useRef(visitedIds)

  useEffect(() => { placesRef.current = places }, [places])
  useEffect(() => { onSelectRef.current = onPlaceSelect }, [onPlaceSelect])
  useEffect(() => { visitedRef.current = visitedIds }, [visitedIds])

  const buildGeoJSON = useCallback(
    (ps: GooglePlace[], vids: Set<string>): GeoJSON.FeatureCollection => ({
      type: 'FeatureCollection',
      features: ps.map(p => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [p.geometry.location.lng, p.geometry.location.lat],
        },
        properties: {
          place_id: p.place_id,
          name: p.name,
          color: getPinColor(p, vids),
        },
      })),
    }),
    []
  )

  // Initialize map once
  useEffect(() => {
    if (initialized.current || !containerRef.current) return
    initialized.current = true

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: TORONTO,
      zoom: 12,
    })

    map.addControl(new mapboxgl.NavigationControl(), 'top-right')

    const popup = new mapboxgl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 12,
    })

    map.on('load', () => {
      map.addSource('places', {
        type: 'geojson',
        data: buildGeoJSON(placesRef.current, visitedRef.current),
      })

      // Shadow / glow layer
      map.addLayer({
        id: 'places-glow',
        type: 'circle',
        source: 'places',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 10, 14, 16],
          'circle-color': ['get', 'color'],
          'circle-opacity': 0.15,
          'circle-blur': 1,
        },
      })

      map.addLayer({
        id: 'places-circles',
        type: 'circle',
        source: 'places',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 5, 14, 9],
          'circle-color': ['get', 'color'],
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#ffffff',
          'circle-opacity': 0.92,
        },
      })

      map.on('click', 'places-circles', e => {
        const feature = e.features?.[0]
        if (!feature) return
        const placeId = feature.properties?.place_id
        const place = placesRef.current.find(p => p.place_id === placeId)
        if (place) onSelectRef.current(place)
      })

      map.on('mouseenter', 'places-circles', e => {
        map.getCanvas().style.cursor = 'pointer'
        const feature = e.features?.[0]
        if (!feature) return
        const coords = (feature.geometry as GeoJSON.Point).coordinates as [number, number]
        popup.setLngLat(coords).setHTML(feature.properties?.name).addTo(map)
      })

      map.on('mouseleave', 'places-circles', () => {
        map.getCanvas().style.cursor = ''
        popup.remove()
      })
    })

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      initialized.current = false
    }
  }, [buildGeoJSON])

  // Update source data when places or visited set changes
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const update = () => {
      const source = map.getSource('places') as mapboxgl.GeoJSONSource | undefined
      if (source) source.setData(buildGeoJSON(places, visitedIds))
    }

    if (map.isStyleLoaded()) {
      update()
    } else {
      map.once('load', update)
    }
  }, [places, visitedIds, buildGeoJSON])

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
      <MapLegend />
    </div>
  )
}
