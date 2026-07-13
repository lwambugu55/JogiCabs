import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { serializeTrip } from '@/lib/serialize'

const UPCOMING_STATUSES = ['QUOTE_REQUESTED', 'QUOTE_SENT', 'ACCEPTED', 'PICKING_UP', 'EN_ROUTE', 'ARRIVING'] as const
const PAST_STATUSES = ['COMPLETED', 'CANCELLED'] as const

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get('userId')
  const scope = request.nextUrl.searchParams.get('scope')

  if (!userId) {
    return NextResponse.json({ error: 'userId is required' }, { status: 400 })
  }

  const status =
    scope === 'past' ? { in: [...PAST_STATUSES] } : scope === 'upcoming' ? { in: [...UPCOMING_STATUSES] } : undefined

  const trips = await db.trip.findMany({
    where: { passengerId: userId, ...(status ? { status } : {}) },
    include: { driver: true },
    orderBy: { requestedAt: 'desc' },
  })

  return NextResponse.json({ trips: trips.map(serializeTrip) })
}
