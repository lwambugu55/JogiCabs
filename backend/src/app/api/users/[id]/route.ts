import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

function serializeUser(user: {
  id: string
  name: string
  email: string
  phone: string | null
  role: string
  notifSms: boolean
  notifEmail: boolean
  createdAt: Date
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    notifSms: user.notifSms,
    notifEmail: user.notifEmail,
    createdAt: user.createdAt.toISOString(),
  }
}

export async function GET(request: Request, ctx: RouteContext<'/api/users/[id]'>) {
  const auth = requireAuth(request)
  const { id } = await ctx.params

  if (!auth || auth.sub !== id) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }

  const user = await db.user.findUnique({ where: { id } })
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  return NextResponse.json({ user: serializeUser(user) })
}

export async function PATCH(request: Request, ctx: RouteContext<'/api/users/[id]'>) {
  const auth = requireAuth(request)
  const { id } = await ctx.params

  if (!auth || auth.sub !== id) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { name, phone, notifSms, notifEmail } = body ?? {}

    const user = await db.user.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(phone !== undefined && { phone }),
        ...(notifSms !== undefined && { notifSms }),
        ...(notifEmail !== undefined && { notifEmail }),
      },
    })

    return NextResponse.json({ user: serializeUser(user) })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}

export async function DELETE(request: Request, ctx: RouteContext<'/api/users/[id]'>) {
  const auth = requireAuth(request)
  const { id } = await ctx.params

  if (!auth || auth.sub !== id) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }

  try {
    await db.user.delete({ where: { id } })
    return new Response(null, { status: 204 })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
