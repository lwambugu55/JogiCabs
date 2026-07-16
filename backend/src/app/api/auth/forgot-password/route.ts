import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { sendPasswordResetEmail } from '@/lib/mail'

const GENERIC_RESPONSE = { message: 'If an account exists for that email, a reset link has been sent.' }

export async function POST(request: Request) {
  try {
    const { email } = await request.json()
    if (!email) {
      return NextResponse.json({ error: 'email is required' }, { status: 400 })
    }

    const user = await db.user.findUnique({ where: { email } })
    if (user) {
      const resetToken = randomBytes(32).toString('hex')
      const resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000)
      await db.user.update({ where: { id: user.id }, data: { resetToken, resetTokenExpiresAt } })
      try {
        await sendPasswordResetEmail({ name: user.name, email: user.email }, resetToken, 'passenger')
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
