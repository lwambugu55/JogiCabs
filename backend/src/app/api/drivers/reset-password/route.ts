import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword, signToken } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json()
    if (!token || !password || password.length < 6) {
      return NextResponse.json({ error: 'A valid token and a password of at least 6 characters are required' }, { status: 400 })
    }

    const driver = await db.driver.findUnique({ where: { resetToken: token } })
    if (!driver || !driver.resetTokenExpiresAt || driver.resetTokenExpiresAt < new Date()) {
      return NextResponse.json({ error: 'This link is invalid or has expired' }, { status: 400 })
    }

    const updated = await db.driver.update({
      where: { id: driver.id },
      data: {
        passwordHash: await hashPassword(password),
        resetToken: null,
        resetTokenExpiresAt: null,
      },
    })

    const authToken = signToken({ sub: updated.id, role: 'DRIVER' })
    return NextResponse.json({
      token: authToken,
      user: { id: updated.id, name: updated.name, email: updated.email, role: 'DRIVER' },
    })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
