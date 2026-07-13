import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeTrip } from '@/lib/serialize'

const NEXT_STATUS: Partial<Record<string, string>> = {
  ACCEPTED: 'PICKING_UP',
  PICKING_UP: 'EN_ROUTE',
  EN_ROUTE: 'ARRIVING',
  ARRIVING: 'COMPLETED',
}

export async function POST(request: Request, ctx: RouteContext<'/api/drivers/me/trips/[id]/advance'>) {
  const auth = requireAuth(request, 'DRIVER')
  if (!auth) {
    return NextResponse.json({ error: 'Driver authentication required' }, { status: 401 })
  }

  const { id } = await ctx.params

  const trip = await db.trip.findUnique({ where: { id } })
  if (!trip) {
    return NextResponse.json({ error: 'Trip not found' }, { status: 404 })
  }
  if (trip.driverId !== auth.sub) {
    return NextResponse.json({ error: 'This trip is not assigned to you' }, { status: 403 })
  }

  const nextStatus = NEXT_STATUS[trip.status]
  if (!nextStatus) {
    return NextResponse.json({ error: 'This trip cannot be advanced from its current status' }, { status: 400 })
  }

  const updated = await db.trip.update({
    where: { id },
    data: {
      status: nextStatus as typeof trip.status,
      ...(nextStatus === 'COMPLETED' ? { completedAt: new Date() } : {}),
    },
    include: { driver: true },
  })

  return NextResponse.json({ trip: serializeTrip(updated) })
}
