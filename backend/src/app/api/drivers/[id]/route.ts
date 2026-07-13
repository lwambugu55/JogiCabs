import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeDriver } from '@/lib/serialize'

export async function PATCH(request: Request, ctx: RouteContext<'/api/drivers/[id]'>) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const { id } = await ctx.params

  try {
    const body = await request.json()
    const { email, phone, vehicle, plate, license } = body ?? {}

    if (email !== undefined) {
      const existing = await db.driver.findUnique({ where: { email } })
      if (existing && existing.id !== id) {
        return NextResponse.json({ error: 'A driver with that email already exists' }, { status: 409 })
      }
    }

    const driver = await db.driver.update({
      where: { id },
      data: {
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone }),
        ...(vehicle !== undefined && { vehicle }),
        ...(plate !== undefined && { plate }),
        ...(license !== undefined && { license }),
      },
    })

    return NextResponse.json({ driver: serializeDriver(driver) })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
