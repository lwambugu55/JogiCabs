import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { serializeDriver } from '@/lib/serialize'

const VALID_STATUSES = ['ONLINE', 'OFFLINE']

export async function PATCH(request: Request) {
  const auth = requireAuth(request, 'DRIVER')
  if (!auth) {
    return NextResponse.json({ error: 'Driver authentication required' }, { status: 401 })
  }

  try {
    const { status } = await request.json()
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'status must be ONLINE or OFFLINE' }, { status: 400 })
    }

    const driver = await db.driver.update({ where: { id: auth.sub }, data: { status } })
    return NextResponse.json({ driver: serializeDriver(driver) })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
