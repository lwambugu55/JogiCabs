import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeTrip } from '@/lib/serialize'

const ACTIVE_STATUSES = ['QUOTE_SENT', 'ACCEPTED', 'PICKING_UP', 'EN_ROUTE', 'ARRIVING'] as const

export async function GET(request: Request) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const trips = await db.trip.findMany({
    where: { status: { in: [...ACTIVE_STATUSES] } },
    include: { driver: true },
    orderBy: { requestedAt: 'desc' },
  })

  return NextResponse.json({ trips: trips.map(serializeTrip) })
}
