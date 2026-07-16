import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { sendPasswordResetEmail } from '@/lib/mail'

const GENERIC_RESPONSE = { message: 'If a driver account exists for that email, a reset link has been sent.' }

export async function POST(request: Request) {
  try {
    const { email } = await request.json()
    if (!email) {
      return NextResponse.json({ error: 'email is required' }, { status: 400 })
    }

    const driver = await db.driver.findUnique({ where: { email } })
    if (driver && driver.passwordHash) {
      const resetToken = randomBytes(32).toString('hex')
      const resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000)
      await db.driver.update({ where: { id: driver.id }, data: { resetToken, resetTokenExpiresAt } })
      try {
        await sendPasswordResetEmail({ name: driver.name, email: driver.email! }, resetToken, 'driver')
      } catch (err) {
        // Don't reveal delivery failures to the caller -- avoids leaking whether the email exists.
        console.error('sendPasswordResetEmail failed:', err)
      }
    }

    return NextResponse.json(GENERIC_RESPONSE)
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
