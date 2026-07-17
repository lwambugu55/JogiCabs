import type { Driver, Trip } from '../generated/prisma/client'

export function serializeDriver(driver: Driver) {
  return {
    id: driver.id,
    name: driver.name,
    phone: driver.phone,
    email: driver.email,
    license: driver.license,
    vehicle: driver.vehicle,
    plate: driver.plate,
    status: driver.status,
    rating: driver.rating,
    hasPassword: !!driver.passwordHash,
    invitedAt: driver.invitedAt?.toISOString() ?? null,
  }
}

export function serializeTrip(trip: Trip & { driver?: Driver | null }) {
  return {
    id: trip.id,
    passengerId: trip.passengerId,
    passengerName: trip.passengerName,
    passengerPhone: trip.passengerPhone,
    passengerEmail: trip.passengerEmail,
    pickup: trip.pickup,
    pickupAt: trip.pickupAt?.toISOString() ?? null,
    stops: trip.stops,
    dropoff: trip.dropoff,
    distanceKm: trip.distanceKm,
    fare: trip.fare,
    baseFare: trip.baseFare,
    distanceCharge: trip.distanceCharge,
    waitingCharge: trip.waitingCharge,
    extraCharges: trip.extraCharges,
    discount: trip.discount,
    quoteValidUntil: trip.quoteValidUntil?.toISOString() ?? null,
    quoteTerms: trip.quoteTerms,
    notes: trip.notes,
    status: trip.status,
    driverId: trip.driverId,
    driver: trip.driver ? serializeDriver(trip.driver) : null,
    rating: trip.rating,
    requestedAt: trip.requestedAt.toISOString(),
    quotedAt: trip.quotedAt?.toISOString() ?? null,
    completedAt: trip.completedAt?.toISOString() ?? null,
  }
}
