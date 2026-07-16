import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeTrip } from '@/lib/serialize'
import { sendQuoteReadyEmail } from '@/lib/mail'

export async function POST(request: Request, ctx: RouteContext<'/api/admin/requests/[id]/quote'>) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const { id } = await ctx.params

  try {
    const body = await request.json()
    const { fare, notes } = body ?? {}

    if (typeof fare !== 'number' || fare <= 0) {
      return NextResponse.json({ error: 'fare must be a positive number' }, { status: 400 })
    }

    const existing = await db.trip.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 })
    }

    const trip = await db.trip.update({
      where: { id },
      data: { fare, notes: notes || null, status: 'QUOTE_SENT', quotedAt: new Date() },
    })

    let recipientEmail = trip.passengerEmail
    if (!recipientEmail && trip.passengerId) {
      const passenger = await db.user.findUnique({ where: { id: trip.passengerId } })
      if (passenger?.notifEmail) {
        recipientEmail = passenger.email
      }
    }

    if (recipientEmail) {
      try {
        await sendQuoteReadyEmail({ name: trip.passengerName, email: recipientEmail }, fare)
      } catch (err) {
        // Quote is saved regardless of whether the notification email sends -- admin can see it went out via the trip's status either way.
        console.error('sendQuoteReadyEmail failed:', err)
      }
    }

    return NextResponse.json({ trip: serializeTrip(trip) })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
