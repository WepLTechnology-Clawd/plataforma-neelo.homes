import { NextRequest, NextResponse } from 'next/server'
import { getAppSettings, verifyPassword, createSession, setSessionCookie, initializeAppSettings } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Usuario y contraseña requeridos' },
        { status: 400 }
      )
    }

    let settings = await getAppSettings()

    // If no settings exist, create with provided credentials (first login)
    if (!settings) {
      settings = await initializeAppSettings(username, password)
    }

    // Verify credentials
    if (settings.username !== username) {
      return NextResponse.json(
        { error: 'Credenciales incorrectas' },
        { status: 401 }
      )
    }

    const validPassword = await verifyPassword(password, settings.password_hash)
    if (!validPassword) {
      return NextResponse.json(
        { error: 'Credenciales incorrectas' },
        { status: 401 }
      )
    }

    // Create session
    const token = await createSession()
    await setSessionCookie(token)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Error en el servidor' },
      { status: 500 }
    )
  }
}
