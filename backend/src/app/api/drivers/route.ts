import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeDriver } from '@/lib/serialize'
import { sendDriverSetupEmail } from '@/lib/mail'

export async function GET() {
  const drivers = await db.driver.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ drivers: drivers.map(serializeDriver) })
}

export async function POST(request: Request) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { name, phone, email, license, vehicle, plate } = body ?? {}

    if (!name || !phone) {
      return NextResponse.json({ error: 'name and phone are required' }, { status: 400 })
    }
    if (!email) {
      return NextResponse.json({ error: 'email is required so the driver can be invited to set a password' }, { status: 400 })
    }

    const existing = await db.driver.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'A driver with that email already exists' }, { status: 409 })
    }

    const setupToken = randomBytes(32).toString('hex')
    const setupTokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

    const driver = await db.driver.create({
      data: {
        name,
        phone,
        email,
        license: license || null,
        vehicle: vehicle || 'Unspecified',
        plate: plate || '—',
        status: 'OFFLINE',
        setupToken,
        setupTokenExpiresAt,
        invitedAt: new Date(),
      },
    })

    let emailError: string | undefined
    try {
      await sendDriverSetupEmail({ name: driver.name, email }, setupToken)
    } catch {
      emailError = 'Driver added, but the invite email failed to send. Use Resend Invite from the drivers list.'
    }

    return NextResponse.json({ driver: serializeDriver(driver), ...(emailError ? { emailError } : {}) }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
