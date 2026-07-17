import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeDriver } from '@/lib/serialize'
import { sendDriverSetupEmail } from '@/lib/mail'

export async function POST(request: Request, ctx: RouteContext<'/api/admin/users/[id]/make-driver'>) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const { id } = await ctx.params

  try {
    const user = await db.user.findUnique({ where: { id } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }
    if (!user.phone) {
      return NextResponse.json(
        { error: 'This user has no phone number on file. Ask them to add one to their profile first.' },
        { status: 400 }
      )
    }

    const existingDriver = await db.driver.findUnique({ where: { email: user.email } })
    if (existingDriver) {
      return NextResponse.json({ error: 'A driver with this email already exists' }, { status: 409 })
    }

    const setupToken = randomBytes(32).toString('hex')
    const setupTokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

    const driver = await db.driver.create({
      data: {
        name: user.name,
        phone: user.phone,
        email: user.email,
        vehicle: 'Unspecified',
        plate: '—',
        status: 'OFFLINE',
        setupToken,
        setupTokenExpiresAt,
        invitedAt: new Date(),
      },
    })

    let emailError: string | undefined
    try {
      await sendDriverSetupEmail({ name: driver.name, email: user.email }, setupToken)
    } catch {
      emailError = 'Driver profile created, but the invite email failed to send. Use Resend Invite from the drivers list.'
    }

    return NextResponse.json({ driver: serializeDriver(driver), ...(emailError ? { emailError } : {}) }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
