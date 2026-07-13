import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeDriver } from '@/lib/serialize'
import { sendDriverSetupEmail } from '@/lib/mail'

export async function POST(request: Request, ctx: RouteContext<'/api/drivers/[id]/invite'>) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const { id } = await ctx.params

  const existing = await db.driver.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: 'Driver not found' }, { status: 404 })
  }
  if (!existing.email) {
    return NextResponse.json({ error: 'Driver has no email on file' }, { status: 400 })
  }

  try {
    const setupToken = randomBytes(32).toString('hex')
    const setupTokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

    const driver = await db.driver.update({
      where: { id },
      data: { setupToken, setupTokenExpiresAt, invitedAt: new Date() },
    })

    await sendDriverSetupEmail({ name: driver.name, email: existing.email }, setupToken)

    return NextResponse.json({ driver: serializeDriver(driver) })
  } catch {
    return NextResponse.json({ error: 'Could not send the invite email' }, { status: 500 })
  }
}
