export type LatLng = [number, number]

export const NAIROBI_CENTER: LatLng = [-1.2864, 36.8172]

// Approximate public coordinates for landmarks referenced in the mock trip data.
const LANDMARKS: { match: string; coords: LatLng }[] = [
  { match: 'jkia', coords: [-1.3192, 36.9278] },
  { match: 'airport', coords: [-1.3192, 36.9278] },
  { match: 'sarit', coords: [-1.2601, 36.8038] },
  { match: 'westlands', coords: [-1.2634, 36.8047] },
  { match: 'two rivers', coords: [-1.221, 36.8219] },
  { match: 'kilimani', coords: [-1.2921, 36.7872] },
  { match: 'yaya', coords: [-1.2915, 36.7861] },
  { match: 'adams arcade', coords: [-1.3007, 36.7767] },
  { match: 'cbd', coords: [-1.2864, 36.8172] },
  { match: 'karen', coords: [-1.3197, 36.7076] },
  { match: 'thika road', coords: [-1.2192, 36.8896] },
  { match: 'trm', coords: [-1.2192, 36.8896] },
  { match: 'muthaiga', coords: [-1.2436, 36.8322] },
  { match: 'village market', coords: [-1.2313, 36.8064] },
  { match: 'lavington', coords: [-1.2805, 36.7681] },
  { match: 'junction', coords: [-1.3006, 36.7767] },
  { match: 'ngong', coords: [-1.3522, 36.6558] },
]

function hashJitter(label: string): LatLng {
  let hash = 0
  for (let i = 0; i < label.length; i++) hash = (hash * 31 + label.charCodeAt(i)) | 0
  const dLat = ((hash % 1000) / 1000 - 0.5) * 0.06
  const dLng = (((hash >> 8) % 1000) / 1000 - 0.5) * 0.06
  return [NAIROBI_CENTER[0] + dLat, NAIROBI_CENTER[1] + dLng]
}

export function geocodeApprox(label: string): LatLng {
  const lower = label.toLowerCase()
  const hit = LANDMARKS.find((l) => lower.includes(l.match))
  return hit ? hit.coords : hashJitter(label)
}
