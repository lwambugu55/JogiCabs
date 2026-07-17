import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

function serializeUser(user: {
  id: string
  name: string
  email: string
  phone: string | null
  role: string
  createdAt: Date
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  }
}

export async function GET(request: Request) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const users = await db.user.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ users: users.map(serializeUser) })
}
