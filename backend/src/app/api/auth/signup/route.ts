import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword, signToken } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, phone, password } = body ?? {}

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'name, email and password are required' }, { status: 400 })
    }

    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'An account with that email already exists' }, { status: 409 })
    }

    const user = await db.user.create({
      data: {
        name,
        email,
        phone: phone ?? null,
        passwordHash: await hashPassword(password),
        role: 'PASSENGER',
      },
    })

    const token = signToken({ sub: user.id, role: user.role })
    return NextResponse.json(
      { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } },
      { status: 201 }
    )
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
