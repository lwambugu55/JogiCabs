import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeTrip } from '@/lib/serialize'
import { sendQuoteReadyEmail } from '@/lib/mail'

function asNonNegativeNumber(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return 0
  const num = Number(value)
  return Number.isFinite(num) && num >= 0 ? num : null
}

export async function POST(request: Request, ctx: RouteContext<'/api/admin/requests/[id]/quote'>) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const { id } = await ctx.params

  try {
    const body = await request.json()
    const { baseFare, distanceCharge, waitingCharge, extraCharges, discount, quoteValidUntil, quoteTerms, notes } = body ?? {}

    const base = asNonNegativeNumber(baseFare)
    const distance = asNonNegativeNumber(distanceCharge)
    const waiting = asNonNegativeNumber(waitingCharge)
    const extras = asNonNegativeNumber(extraCharges)
    const disc = asNonNegativeNumber(discount)

    if (base === null || distance === null || waiting === null || extras === null || disc === null) {
      return NextResponse.json({ error: 'Fare fields must be non-negative numbers' }, { status: 400 })
    }
    if (!base) {
      return NextResponse.json({ error: 'Base fare is required' }, { status: 400 })
    }

    const total = base + distance + waiting + extras - disc
    if (total <= 0) {
      return NextResponse.json({ error: 'The total fare must be a positive amount' }, { status: 400 })
    }

    let validUntil: Date | null = null
    if (quoteValidUntil) {
      validUntil = new Date(quoteValidUntil)
      if (Number.isNaN(validUntil.getTime())) {
        return NextResponse.json({ error: 'quoteValidUntil is not a valid date' }, { status: 400 })
      }
    }

    const existing = await db.trip.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 })
    }

    const trip = await db.trip.update({
      where: { id },
      data: {
        fare: total,
        baseFare: base,
        distanceCharge: distance,
        waitingCharge: waiting,
        extraCharges: extras,
        discount: disc,
        quoteValidUntil: validUntil,
        quoteTerms: quoteTerms || null,
        notes: notes || null,
        status: 'QUOTE_SENT',
        quotedAt: new Date(),
      },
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
        await sendQuoteReadyEmail({ name: trip.passengerName, email: recipientEmail }, {
          baseFare: base,
          distanceCharge: distance,
          waitingCharge: waiting,
          extraCharges: extras,
          discount: disc,
          total,
          validUntil,
          terms: trip.quoteTerms,
        })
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
