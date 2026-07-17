import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeTrip } from '@/lib/serialize'

export async function PATCH(request: Request, ctx: RouteContext<'/api/admin/requests/[id]'>) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const { id } = await ctx.params

  try {
    const existing = await db.trip.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 })
    }
    if (existing.status !== 'QUOTE_REQUESTED') {
      return NextResponse.json({ error: 'Only pending requests can be edited' }, { status: 400 })
    }

    const body = await request.json()
    const { passengerName, passengerPhone, passengerEmail, pickup, pickupAt, stops, dropoff } = body ?? {}

    let pickupDate: Date | undefined
    if (pickupAt !== undefined) {
      pickupDate = new Date(pickupAt)
      if (Number.isNaN(pickupDate.getTime())) {
        return NextResponse.json({ error: 'pickupAt is not a valid date' }, { status: 400 })
      }
    }

    const trip = await db.trip.update({
      where: { id },
      data: {
        ...(passengerName !== undefined && { passengerName }),
        ...(passengerPhone !== undefined && { passengerPhone }),
        ...(passengerEmail !== undefined && { passengerEmail: passengerEmail || null }),
        ...(pickup !== undefined && { pickup }),
        ...(pickupDate !== undefined && { pickupAt: pickupDate }),
        ...(Array.isArray(stops) && { stops: stops.filter(Boolean) }),
        ...(dropoff !== undefined && { dropoff }),
      },
    })

    return NextResponse.json({ trip: serializeTrip(trip) })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}

export async function DELETE(request: Request, ctx: RouteContext<'/api/admin/requests/[id]'>) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const { id } = await ctx.params

  try {
    const existing = await db.trip.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 })
    }
    if (existing.status !== 'QUOTE_REQUESTED') {
      return NextResponse.json({ error: 'Only pending requests can be deleted' }, { status: 400 })
    }

    await db.trip.delete({ where: { id } })
    return new Response(null, { status: 204 })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
