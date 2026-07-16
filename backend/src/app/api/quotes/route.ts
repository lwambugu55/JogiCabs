import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeTrip } from '@/lib/serialize'
import { sendNewQuoteRequestEmail } from '@/lib/mail'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { pickup, pickupAt, dropoff, stops, name, phone, email } = body ?? {}

    if (!pickup || !dropoff || !phone) {
      return NextResponse.json({ error: 'pickup, dropoff and phone are required' }, { status: 400 })
    }

    if (!pickupAt) {
      return NextResponse.json({ error: 'Pickup date and time are required' }, { status: 400 })
    }
    const pickupDate = new Date(pickupAt)
    if (Number.isNaN(pickupDate.getTime())) {
      return NextResponse.json({ error: 'Pickup date and time are invalid' }, { status: 400 })
    }
    if (pickupDate.getTime() < Date.now() - 5 * 60_000) {
      return NextResponse.json({ error: 'Pickup date and time must be in the future' }, { status: 400 })
    }

    // Auth is optional here (guests can request a quote), but if the
    // requester is logged in, link the trip to their account so it shows
    // up on their Trips page once it's quoted.
    const auth = requireAuth(request)

    const trip = await db.trip.create({
      data: {
        passengerId: auth?.sub,
        passengerName: name?.trim() || 'Guest',
        passengerPhone: phone,
        passengerEmail: email || null,
        pickup,
        pickupAt: pickupDate,
        dropoff,
        stops: Array.isArray(stops) ? stops.filter(Boolean) : [],
        status: 'QUOTE_REQUESTED',
      },
    })

    const referenceId = `JG-${trip.id.slice(-4).toUpperCase()}`

    const settings = await db.businessSettings.findUnique({ where: { id: 'singleton' } })
    if (settings?.notifEmail && settings.supportEmail) {
      try {
        await sendNewQuoteRequestEmail(settings.supportEmail, {
          referenceId,
          passengerName: trip.passengerName,
          passengerPhone: trip.passengerPhone,
          pickup: trip.pickup,
          dropoff: trip.dropoff,
          pickupAt: pickupDate,
        })
      } catch (err) {
        // The request is saved regardless of whether the admin notification email sends.
        console.error('sendNewQuoteRequestEmail failed:', err)
      }
    }

    return NextResponse.json({ trip: serializeTrip(trip), referenceId }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
