import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeDriver } from '@/lib/serialize'

export async function GET(request: Request) {
  const auth = requireAuth(request, 'DRIVER')
  if (!auth) {
    return NextResponse.json({ error: 'Driver authentication required' }, { status: 401 })
  }

  const driver = await db.driver.findUnique({ where: { id: auth.sub } })
  if (!driver) {
    return NextResponse.json({ error: 'Driver not found' }, { status: 404 })
  }

  return NextResponse.json({ driver: serializeDriver(driver) })
}
