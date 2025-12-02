import { NextResponse } from 'next/server'

const WEBHOOK_URL = 'https://n8n.srv1105800.hstgr.cloud/webhook/655e5401-4caf-4d55-92ef-a544f1971207'

export async function GET() {
  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const responseText = await response.text()

    // Si la respuesta indica que no hay nodo "Respond to Webhook",
    // el webhook igual se ejecutó correctamente
    if (responseText.includes('No Respond to Webhook node found')) {
      return NextResponse.json({ success: true, message: 'Sincronización completada' })
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Webhook error', details: responseText },
        { status: response.status }
      )
    }

    return NextResponse.json({ success: true, data: responseText })
  } catch (error) {
    console.error('Error calling sync webhook:', error)
    return NextResponse.json(
      { error: 'Failed to sync', details: String(error) },
      { status: 500 }
    )
  }
}

// Configurar timeout largo para esta ruta (5 minutos)
export const maxDuration = 300
