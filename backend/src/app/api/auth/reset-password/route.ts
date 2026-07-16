import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword, signToken } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json()
    if (!token || !password || password.length < 6) {
      return NextResponse.json({ error: 'A valid token and a password of at least 6 characters are required' }, { status: 400 })
    }

    const user = await db.user.findUnique({ where: { resetToken: token } })
    if (!user || !user.resetTokenExpiresAt || user.resetTokenExpiresAt < new Date()) {
      return NextResponse.json({ error: 'This link is invalid or has expired' }, { status: 400 })
    }

    const updated = await db.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await hashPassword(password),
        resetToken: null,
        resetTokenExpiresAt: null,
      },
    })

    const authToken = signToken({ sub: updated.id, role: updated.role })
    return NextResponse.json({
      token: authToken,
      user: { id: updated.id, name: updated.name, email: updated.email, role: updated.role },
    })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
