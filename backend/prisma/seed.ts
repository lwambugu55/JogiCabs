import 'dotenv/config'
import { db } from '../src/lib/db'
import { hashPassword } from '../src/lib/auth'

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000)
const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 60 * 60_000)
const hoursFromNow = (h: number) => new Date(Date.now() + h * 60 * 60_000)

async function main() {
  await db.trip.deleteMany()
  await db.driver.deleteMany()
  await db.user.deleteMany()

  const wanjiku = await db.user.create({
    data: {
      name: 'Wanjiku Mwangi',
      email: 'wanjiku.m@gmail.com',
      phone: '712 345 678',
      passwordHash: await hashPassword('password123'),
      role: 'PASSENGER',
    },
  })

  await db.user.create({
    data: {
      name: 'Admin',
      email: 'admin@jogicabs.co.ke',
      phone: '700 000 000',
      passwordHash: await hashPassword('admin123'),
      role: 'ADMIN',
    },
  })

  const [peterKoech, sarahOtieno, _jamesMaina, samuelNjoroge, jamesMwangi] = await Promise.all(
    [
      { name: 'Peter Koech', phone: '+254 711 000 001', vehicle: 'Toyota Vitz', plate: 'KDA 456Y', status: 'ONLINE' as const, rating: 4.9 },
      { name: 'Sarah Otieno', phone: '+254 711 000 002', vehicle: 'Mazda Demio', plate: 'KCB 789Z', status: 'ONLINE' as const, rating: 4.8 },
      { name: 'James Maina', phone: '+254 711 000 003', vehicle: 'Nissan Note', plate: 'KCC 112A', status: 'OFFLINE' as const, rating: 4.7 },
      { name: 'Samuel Njoroge', phone: '+254 711 000 004', vehicle: 'Toyota Fielder', plate: 'KDD 331B', status: 'ONLINE' as const, rating: 4.9 },
      { name: 'James Mwangi', phone: '+254 711 000 005', vehicle: 'Honda Fit', plate: 'KDE 902C', status: 'OFFLINE' as const, rating: 4.6 },
    ].map((d) => db.driver.create({ data: d }))
  )

  // Pending quote requests (admin "Quotation" tab)
  await db.trip.createMany({
    data: [
      {
        passengerId: wanjiku.id,
        passengerName: 'Wanjiku Mwangi',
        passengerPhone: '+254 712 345 678',
        passengerEmail: 'wanjiku.m@gmail.com',
        pickup: 'JKIA International Airport, Terminal 1A',
        pickupAt: hoursFromNow(6),
        dropoff: 'Sarit Centre, Westlands, Nairobi',
        distanceKm: 18.5,
        status: 'QUOTE_REQUESTED',
        requestedAt: minutesAgo(4),
      },
      {
        passengerName: 'Brian Otieno',
        passengerPhone: '+254 722 981 004',
        passengerEmail: 'brian.otieno@yahoo.com',
        pickup: 'Kilimani',
        pickupAt: hoursFromNow(3),
        dropoff: 'Two Rivers Mall',
        distanceKm: 12.1,
        status: 'QUOTE_REQUESTED',
        requestedAt: minutesAgo(11),
      },
      {
        passengerName: 'Faith Chebet',
        passengerPhone: '+254 733 550 219',
        passengerEmail: 'faith.chebet@gmail.com',
        pickup: 'CBD, Nairobi',
        pickupAt: hoursFromNow(26),
        stops: ['Yaya Centre', 'Adams Arcade'],
        dropoff: 'Karen',
        distanceKm: 21.4,
        status: 'QUOTE_REQUESTED',
        requestedAt: minutesAgo(23),
      },
      {
        passengerName: 'Kevin Mutua',
        passengerPhone: '+254 700 112 233',
        passengerEmail: 'k.mutua@outlook.com',
        pickup: 'Thika Road Mall',
        pickupAt: hoursFromNow(2),
        dropoff: 'Muthaiga',
        distanceKm: 9.8,
        status: 'QUOTE_REQUESTED',
        requestedAt: minutesAgo(38),
      },
      {
        passengerName: 'Amina Hassan',
        passengerPhone: '+254 745 667 890',
        passengerEmail: 'amina.hassan@gmail.com',
        pickup: 'Lavington',
        pickupAt: hoursFromNow(48),
        stops: ['Junction Mall'],
        dropoff: 'Ngong Town',
        distanceKm: 15.6,
        status: 'QUOTE_REQUESTED',
        requestedAt: minutesAgo(52),
      },
    ],
  })

  // Wanjiku's own already-quoted upcoming trip (Trips page "Upcoming" tab)
  await db.trip.create({
    data: {
      passengerId: wanjiku.id,
      passengerName: 'Wanjiku Mwangi',
      passengerPhone: '+254 712 345 678',
      passengerEmail: 'wanjiku.m@gmail.com',
      pickup: 'JKIA International Airport, Terminal 1A',
      pickupAt: hoursFromNow(18),
      dropoff: 'Sarit Centre, Westlands, Nairobi',
      distanceKm: 18.5,
      fare: 2450,
      status: 'QUOTE_SENT',
      requestedAt: minutesAgo(90),
      quotedAt: minutesAgo(60),
    },
  })

  // Active trips (admin "Active Trips" tab)
  await db.trip.createMany({
    data: [
      {
        passengerName: 'Peter Koech',
        passengerPhone: '+254 700 000 010',
        driverId: samuelNjoroge.id,
        pickup: 'Westlands',
        dropoff: 'JKIA Airport',
        status: 'EN_ROUTE',
        fare: 2100,
        requestedAt: minutesAgo(30),
        quotedAt: minutesAgo(28),
      },
      {
        passengerName: 'Grace Wambui',
        passengerPhone: '+254 700 000 011',
        driverId: jamesMwangi.id,
        pickup: 'CBD',
        dropoff: 'Karen',
        status: 'PICKING_UP',
        fare: 1500,
        requestedAt: minutesAgo(20),
        quotedAt: minutesAgo(18),
      },
      {
        passengerName: 'Daniel Kiptoo',
        passengerPhone: '+254 700 000 012',
        driverId: sarahOtieno.id,
        pickup: 'Kilimani',
        dropoff: 'Two Rivers Mall',
        status: 'ARRIVING',
        fare: 950,
        requestedAt: minutesAgo(15),
        quotedAt: minutesAgo(13),
      },
      {
        passengerName: 'Lucy Nyambura',
        passengerPhone: '+254 700 000 013',
        driverId: peterKoech.id,
        pickup: 'Muthaiga',
        dropoff: 'Village Market',
        status: 'EN_ROUTE',
        fare: 1200,
        requestedAt: minutesAgo(40),
        quotedAt: minutesAgo(38),
      },
    ],
  })

  // Completed rides (admin "Completed Rides" tab + Wanjiku's own past trips)
  await db.trip.createMany({
    data: [
      {
        passengerName: 'John Wakimani',
        passengerPhone: '+254 700 000 020',
        driverId: sarahOtieno.id,
        pickup: 'Westlands',
        dropoff: 'JKIA Airport',
        status: 'COMPLETED',
        fare: 1850,
        rating: 4.9,
        requestedAt: daysAgo(2),
        completedAt: daysAgo(2),
      },
      {
        passengerName: 'Mary Njeri',
        passengerPhone: '+254 700 000 021',
        driverId: jamesMwangi.id,
        pickup: 'Kilimani',
        dropoff: 'Two Rivers Mall',
        status: 'COMPLETED',
        fare: 950,
        rating: 5.0,
        requestedAt: daysAgo(2),
        completedAt: daysAgo(2),
      },
      {
        passengerName: 'Samuel Musyoka',
        passengerPhone: '+254 700 000 022',
        driverId: peterKoech.id,
        pickup: 'CBD',
        dropoff: 'Karen',
        status: 'COMPLETED',
        fare: 2300,
        rating: 4.7,
        requestedAt: daysAgo(3),
        completedAt: daysAgo(3),
      },
      {
        passengerName: 'Grace Wambui',
        passengerPhone: '+254 700 000 023',
        driverId: samuelNjoroge.id,
        pickup: 'Muthaiga',
        dropoff: 'Village Market',
        status: 'COMPLETED',
        fare: 1200,
        rating: 4.8,
        requestedAt: daysAgo(3),
        completedAt: daysAgo(3),
      },
      {
        passengerName: 'Daniel Kiptoo',
        passengerPhone: '+254 700 000 024',
        driverId: sarahOtieno.id,
        pickup: 'Lavington',
        dropoff: 'Ngong Town',
        status: 'COMPLETED',
        fare: 1600,
        rating: 5.0,
        requestedAt: daysAgo(4),
        completedAt: daysAgo(4),
      },
      // Wanjiku's own ride history (Trips page "Past" tab)
      {
        passengerId: wanjiku.id,
        passengerName: 'Wanjiku Mwangi',
        passengerPhone: '+254 712 345 678',
        passengerEmail: 'wanjiku.m@gmail.com',
        driverId: sarahOtieno.id,
        pickup: 'Westlands',
        dropoff: 'JKIA Airport',
        status: 'COMPLETED',
        fare: 1850,
        rating: 4.9,
        requestedAt: daysAgo(2),
        completedAt: daysAgo(2),
      },
      {
        passengerId: wanjiku.id,
        passengerName: 'Wanjiku Mwangi',
        passengerPhone: '+254 712 345 678',
        passengerEmail: 'wanjiku.m@gmail.com',
        driverId: jamesMwangi.id,
        pickup: 'Kilimani',
        dropoff: 'Two Rivers Mall',
        status: 'COMPLETED',
        fare: 950,
        rating: 5.0,
        requestedAt: daysAgo(7),
        completedAt: daysAgo(7),
      },
      {
        passengerId: wanjiku.id,
        passengerName: 'Wanjiku Mwangi',
        passengerPhone: '+254 712 345 678',
        passengerEmail: 'wanjiku.m@gmail.com',
        driverId: peterKoech.id,
        pickup: 'CBD',
        dropoff: 'Karen',
        status: 'COMPLETED',
        fare: 2300,
        rating: 4.7,
        requestedAt: daysAgo(12),
        completedAt: daysAgo(12),
      },
      {
        passengerId: wanjiku.id,
        passengerName: 'Wanjiku Mwangi',
        passengerPhone: '+254 712 345 678',
        passengerEmail: 'wanjiku.m@gmail.com',
        driverId: samuelNjoroge.id,
        pickup: 'Muthaiga',
        dropoff: 'Village Market',
        status: 'COMPLETED',
        fare: 1200,
        rating: 4.8,
        requestedAt: daysAgo(20),
        completedAt: daysAgo(20),
      },
      {
        passengerId: wanjiku.id,
        passengerName: 'Wanjiku Mwangi',
        passengerPhone: '+254 712 345 678',
        passengerEmail: 'wanjiku.m@gmail.com',
        driverId: sarahOtieno.id,
        pickup: 'Lavington',
        dropoff: 'Ngong Town',
        status: 'COMPLETED',
        fare: 1600,
        rating: 5.0,
        requestedAt: daysAgo(28),
        completedAt: daysAgo(28),
      },
    ],
  })

  console.log('Seed complete.')
  console.log('Passenger login: wanjiku.m@gmail.com / password123')
  console.log('Admin login: admin@jogicabs.co.ke / admin123')
}

main()
  .then(() => db.$disconnect())
  .catch((e) => {
    console.error(e)
    return db.$disconnect().finally(() => process.exit(1))
  })
