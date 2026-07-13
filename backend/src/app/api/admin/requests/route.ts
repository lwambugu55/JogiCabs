import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeTrip } from '@/lib/serialize'

export async function GET(request: Request) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const trips = await db.trip.findMany({
    where: { status: 'QUOTE_REQUESTED' },
    orderBy: { requestedAt: 'desc' },
  })

  return NextResponse.json({ requests: trips.map(serializeTrip) })
}
