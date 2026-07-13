import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeTrip } from '@/lib/serialize'

export async function PATCH(request: Request, ctx: RouteContext<'/api/admin/trips/[id]/assign'>) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const { id } = await ctx.params

  try {
    const { driverId } = await request.json()
    if (!driverId) {
      return NextResponse.json({ error: 'driverId is required' }, { status: 400 })
    }

    const trip = await db.trip.findUnique({ where: { id } })
    if (!trip) {
      return NextResponse.json({ error: 'Trip not found' }, { status: 404 })
    }

    const driver = await db.driver.findUnique({ where: { id: driverId } })
    if (!driver) {
      return NextResponse.json({ error: 'Driver not found' }, { status: 400 })
    }

    const updated = await db.trip.update({
      where: { id },
      data: {
        driverId,
        ...(trip.status === 'QUOTE_SENT' ? { status: 'ACCEPTED' } : {}),
      },
      include: { driver: true },
    })

    return NextResponse.json({ trip: serializeTrip(updated) })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
