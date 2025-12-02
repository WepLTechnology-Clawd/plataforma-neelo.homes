import { NextResponse } from 'next/server'
import { getAppSettings } from '@/lib/auth'

export async function GET() {
  try {
    const settings = await getAppSettings()

    if (!settings) {
      return NextResponse.json(
        { error: 'Settings not found' },
        { status: 404 }
      )
    }

    // Return settings without password hash
    return NextResponse.json({
      username: settings.username,
      charge_pin: settings.charge_pin,
    })
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { error: 'Error en el servidor' },
      { status: 500 }
    )
  }
}
