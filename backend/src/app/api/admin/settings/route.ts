import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

const SETTINGS_ID = 'singleton'

function serializeSettings(settings: {
  companyName: string
  supportPhone: string
  supportEmail: string
  notifSms: boolean
  notifEmail: boolean
  notifPush: boolean
}) {
  return {
    companyName: settings.companyName,
    supportPhone: settings.supportPhone,
    supportEmail: settings.supportEmail,
    notifSms: settings.notifSms,
    notifEmail: settings.notifEmail,
    notifPush: settings.notifPush,
  }
}

async function getOrCreateSettings() {
  return db.businessSettings.upsert({
    where: { id: SETTINGS_ID },
    update: {},
    create: { id: SETTINGS_ID },
  })
}

export async function GET(request: Request) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  const settings = await getOrCreateSettings()
  return NextResponse.json({ settings: serializeSettings(settings) })
}

export async function PATCH(request: Request) {
  const auth = requireAuth(request, 'ADMIN')
  if (!auth) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { companyName, supportPhone, supportEmail, notifSms, notifEmail, notifPush } = body ?? {}

    await getOrCreateSettings()

    const settings = await db.businessSettings.update({
      where: { id: SETTINGS_ID },
      data: {
        ...(companyName !== undefined && { companyName }),
        ...(supportPhone !== undefined && { supportPhone }),
        ...(supportEmail !== undefined && { supportEmail }),
        ...(notifSms !== undefined && { notifSms }),
        ...(notifEmail !== undefined && { notifEmail }),
        ...(notifPush !== undefined && { notifPush }),
      },
    })

    return NextResponse.json({ settings: serializeSettings(settings) })
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
