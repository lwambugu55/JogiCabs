// Removes ALL demo/seed data (trips, drivers, users) — run this once before
// launch, against your real database, then follow it with create-admin.ts.
//
// Usage: npx tsx prisma/wipe-seed-data.ts
import 'dotenv/config'
import { db } from '../src/lib/db'

async function main() {
  const trips = await db.trip.deleteMany()
  const drivers = await db.driver.deleteMany()
  const users = await db.user.deleteMany()
  const settings = await db.businessSettings.deleteMany()

  console.log('Deleted:')
  console.log('  trips:', trips.count)
  console.log('  drivers:', drivers.count)
  console.log('  users:', users.count)
  console.log('  business settings:', settings.count)
  console.log('\nDatabase is now empty. Run create-admin.ts next.')
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await db.$disconnect()
    process.exit(1)
  })
