import { NextRequest, NextResponse } from 'next/server'
import { updateCredentials, getAppSettings, verifyPassword } from '@/lib/auth'

export async function PUT(request: NextRequest) {
  try {
    const { currentPassword, newUsername, newPassword } = await request.json()

    if (!currentPassword || !newUsername || !newPassword) {
      return NextResponse.json(
        { error: 'Todos los campos son requeridos' },
        { status: 400 }
      )
    }

    if (newPassword.length < 4) {
      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 4 caracteres' },
        { status: 400 }
      )
    }

    // Verify current password
    const settings = await getAppSettings()
    if (!settings) {
      return NextResponse.json(
        { error: 'Configuración no encontrada' },
        { status: 404 }
      )
    }

    const validPassword = await verifyPassword(currentPassword, settings.password_hash)
    if (!validPassword) {
      return NextResponse.json(
        { error: 'Contraseña actual incorrecta' },
        { status: 401 }
      )
    }

    await updateCredentials(newUsername, newPassword)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating credentials:', error)
    return NextResponse.json(
      { error: 'Error en el servidor' },
      { status: 500 }
    )
  }
}
