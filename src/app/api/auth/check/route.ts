import { NextResponse } from 'next/server'
import { isAuthenticated, getAppSettings } from '@/lib/auth'

export async function GET() {
  try {
    const authenticated = await isAuthenticated()
    const settings = await getAppSettings()
    const isFirstLogin = !settings

    return NextResponse.json({
      authenticated,
      isFirstLogin,
    })
  } catch (error) {
    console.error('Auth check error:', error)
    return NextResponse.json(
      { authenticated: false, isFirstLogin: true },
      { status: 200 }
    )
  }
}
