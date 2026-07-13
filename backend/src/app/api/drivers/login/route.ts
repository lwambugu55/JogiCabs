import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { signToken, verifyPassword } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()
    if (!email || !password) {
      return NextResponse.json({ error: 'email and password are required' }, { status: 400 })
    }

    const driver = await db.driver.findUnique({ where: { email } })
    if (!driver) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }
    if (!driver.passwordHash) {
      return NextResponse.json(
        { error: "This driver account hasn't set a password yet. Check your email for the setup link." },
        { status: 400 }
      )
    }
    if (!(await verifyPassword(password, driver.passwordHash))) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    const token = signToken({ sub: driver.id, role: 'DRIVER' })
    return NextResponse.json({
      token,
      user: { id: driver.id, name: driver.name, email: driver.email, role: 'DRIVER' },
    })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
