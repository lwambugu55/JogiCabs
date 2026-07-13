// Creates a single real admin account. Run this after wipe-seed-data.ts.
//
// Usage (bash):
//   ADMIN_NAME="Your Name" ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="a strong password" \
//     npx tsx prisma/create-admin.ts
//
// Usage (PowerShell):
//   $env:ADMIN_NAME="Your Name"; $env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="a strong password"
//   npx tsx prisma/create-admin.ts
import 'dotenv/config'
import { db } from '../src/lib/db'
import { hashPassword } from '../src/lib/auth'

async function main() {
  const name = process.env.ADMIN_NAME
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD

  if (!name || !email || !password) {
    console.error('Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD environment variables before running this script.')
    process.exit(1)
  }
  if (password.length < 8) {
    console.error('ADMIN_PASSWORD should be at least 8 characters.')
    process.exit(1)
  }

  const existing = await db.user.findUnique({ where: { email } })
  if (existing) {
    console.error(`A user with email ${email} already exists.`)
    process.exit(1)
  }

  const admin = await db.user.create({
    data: {
      name,
      email,
      passwordHash: await hashPassword(password),
      role: 'ADMIN',
    },
  })

  console.log('Created admin account:', admin.id, admin.email)
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await db.$disconnect()
    process.exit(1)
  })
