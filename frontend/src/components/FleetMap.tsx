import { CircleMarker, MapContainer, TileLayer } from 'react-leaflet'
import { NAIROBI_CENTER } from '../lib/nairobiPlaces'

const FLEET_POINTS: { coords: [number, number]; label: string }[] = [
  { coords: [-1.2634, 36.8047], label: 'Westlands' },
  { coords: [-1.2921, 36.7872], label: 'Kilimani' },
  { coords: [-1.3192, 36.9278], label: 'JKIA' },
  { coords: [-1.2864, 36.8172], label: 'CBD' },
  { coords: [-1.3197, 36.7076], label: 'Karen' },
  { coords: [-1.221, 36.8219], label: 'Two Rivers' },
  { coords: [-1.2436, 36.8322], label: 'Muthaiga' },
  { coords: [-1.2805, 36.7681], label: 'Lavington' },
  { coords: [-1.3522, 36.6558], label: 'Ngong' },
  { coords: [-1.2192, 36.8896], label: 'Thika Road' },
]

export default function FleetMap() {
  return (
    <MapContainer
      center={NAIROBI_CENTER}
      zoom={11.5}
      scrollWheelZoom={false}
      style={{ position: 'absolute', inset: 0 }}
      attributionControl={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {FLEET_POINTS.map((p) => (
        <CircleMarker
          key={p.label}
          center={p.coords}
          radius={8}
          pathOptions={{ color: '#145C30', fillColor: '#145C30', fillOpacity: 0.55, weight: 2 }}
        />
      ))}
    </MapContainer>
  )
}
