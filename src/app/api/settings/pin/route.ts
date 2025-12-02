import { NextRequest, NextResponse } from 'next/server'
import { updatePin, getAppSettings, verifyPassword } from '@/lib/auth'

export async function PUT(request: NextRequest) {
  try {
    const { currentPassword, newPin } = await request.json()

    if (!currentPassword || !newPin) {
      return NextResponse.json(
        { error: 'Contraseña y nuevo PIN son requeridos' },
        { status: 400 }
      )
    }

    if (!/^\d{4}$/.test(newPin)) {
      return NextResponse.json(
        { error: 'El PIN debe ser de 4 digitos' },
        { status: 400 }
      )
    }

    // Verify current password
    const settings = await getAppSettings()
    if (!settings) {
      return NextResponse.json(
        { error: 'Configuracion no encontrada' },
        { status: 404 }
      )
    }

    const validPassword = await verifyPassword(currentPassword, settings.password_hash)
    if (!validPassword) {
      return NextResponse.json(
        { error: 'Contraseña incorrecta' },
        { status: 401 }
      )
    }

    await updatePin(newPin)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating PIN:', error)
    return NextResponse.json(
      { error: 'Error en el servidor' },
      { status: 500 }
    )
  }
}
