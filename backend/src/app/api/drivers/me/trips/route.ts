import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeTrip } from '@/lib/serialize'

const ACTIVE_STATUSES = ['ACCEPTED', 'PICKING_UP', 'EN_ROUTE', 'ARRIVING'] as const
const HISTORY_STATUSES = ['COMPLETED', 'CANCELLED'] as const

export async function GET(request: NextRequest) {
  const auth = requireAuth(request, 'DRIVER')
  if (!auth) {
    return NextResponse.json({ error: 'Driver authentication required' }, { status: 401 })
  }

  const scope = request.nextUrl.searchParams.get('scope')
  const status = scope === 'active' ? { in: [...ACTIVE_STATUSES] } : { in: [...HISTORY_STATUSES] }

  const trips = await db.trip.findMany({
    where: { driverId: auth.sub, status },
    include: { driver: true },
    orderBy: { requestedAt: 'desc' },
  })

  return NextResponse.json({ trips: trips.map(serializeTrip) })
}
