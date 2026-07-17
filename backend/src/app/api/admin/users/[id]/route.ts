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

export async function PATCH(request: Request, ctx: RouteContext<'/api/admin/users/[id]'>) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const { id } = await ctx.params

  try {
    const body = await request.json()
    const { role } = body ?? {}

    if (role !== 'ADMIN' && role !== 'PASSENGER') {
      return NextResponse.json({ error: 'role must be ADMIN or PASSENGER' }, { status: 400 })
    }

    if (id === auth.sub) {
      return NextResponse.json({ error: 'You cannot change your own role' }, { status: 400 })
    }

    const existing = await db.user.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const user = await db.user.update({ where: { id }, data: { role } })
    return NextResponse.json({ user: serializeUser(user) })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
