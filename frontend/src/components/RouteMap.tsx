import { useEffect, useRef, useState } from 'react'
import { CircleMarker, MapContainer, Polyline, TileLayer, useMap } from 'react-leaflet'
import { geocodeApprox, type LatLng } from '../lib/nairobiPlaces'

type RoadRoute = { coords: LatLng[]; distanceKm: number }

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN

async function fetchRoadRoute(from: LatLng, to: LatLng): Promise<RoadRoute | null> {
  if (!MAPBOX_TOKEN) return null
  const coords = `${from[1]},${from[0]};${to[1]},${to[0]}`
  const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coords}?geometries=geojson&access_token=${MAPBOX_TOKEN}`
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    const route = data?.routes?.[0]
    if (!route) return null
    const routeCoords: LatLng[] = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]])
    return { coords: routeCoords, distanceKm: route.distance / 1000 }
  } catch {
    return null
  }
}

function FitBounds({ points }: { points: LatLng[] }) {
  const map = useMap()
  const key = points.map((p) => p.join(',')).join('|')
  const prevKey = useRef<string>('')

  useEffect(() => {
    if (!points.length || prevKey.current === key) return
    prevKey.current = key
    map.fitBounds(points, { padding: [28, 28] })
  }, [key, map, points])

  return null
}

export default function RouteMap({
  pickup,
  dropoff,
  fallbackDistanceLabel,
}: {
  pickup: string
  dropoff: string
  fallbackDistanceLabel?: string
}) {
  const from = geocodeApprox(pickup)
  const to = geocodeApprox(dropoff)
  const [route, setRoute] = useState<RoadRoute | null>(null)
  const [status, setStatus] = useState<'loading' | 'ok' | 'failed'>('loading')

  useEffect(() => {
    let cancelled = false
    setRoute(null)
    setStatus('loading')
    fetchRoadRoute(from, to).then((r) => {
      if (cancelled) return
      if (r) {
        setRoute(r)
        setStatus('ok')
      } else {
        setStatus('failed')
      }
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickup, dropoff])

  const linePath = route?.coords ?? [from, to]
  const distanceLabel =
    status === 'ok' && route ? `${route.distanceKm.toFixed(1)} KM` : status === 'loading' ? 'Calculating…' : fallbackDistanceLabel ?? '—'

  return (
    <>
      <MapContainer
        center={from}
        zoom={12}
        scrollWheelZoom={false}
        dragging={false}
        style={{ position: 'absolute', inset: 0 }}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <Polyline
          positions={linePath}
          pathOptions={
            status === 'ok'
              ? { color: '#145C30', weight: 4, opacity: 0.9 }
              : { color: '#145C30', weight: 3, opacity: 0.6, dashArray: '6 6' }
          }
        />
        <CircleMarker center={from} radius={7} pathOptions={{ color: '#145C30', fillColor: '#145C30', fillOpacity: 1, weight: 2 }} />
        <CircleMarker center={to} radius={7} pathOptions={{ color: '#ba1a1a', fillColor: '#ba1a1a', fillOpacity: 1, weight: 2 }} />
        <FitBounds points={linePath} />
      </MapContainer>
      <div
        style={{
          position: 'absolute',
          zIndex: 1000,
          bottom: 8,
          left: 8,
          background: 'rgba(255,255,255,0.9)',
          padding: '4px 8px',
          borderRadius: 6,
          fontSize: 10,
          fontWeight: 700,
          color: '#1b1c1c',
        }}
      >
        EST. DISTANCE: {distanceLabel}
      </div>
    </>
  )
}
