import { NextRequest, NextResponse } from 'next/server'

const WEBHOOK_URL = 'https://n8n.srv1105800.hstgr.cloud/webhook/60547ddc-8173-44da-80db-3b0016fe6e76'
const WEBHOOK_API_KEY = process.env.N8N_WEBHOOK_API_KEY // ← En .env.local

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': WEBHOOK_API_KEY!, // ← Añadir header de autenticación
      },
      body: JSON.stringify(body),
    })

    const responseText = await response.text()

    if (responseText.includes('No Respond to Webhook node found')) {
      return NextResponse.json({ success: true, message: 'Webhook ejecutado correctamente' })
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Webhook error', details: responseText },
        { status: response.status }
      )
    }

    return NextResponse.json({ success: true, data: responseText })
  } catch (error) {
    console.error('Error calling webhook:', error)
    return NextResponse.json(
      { error: 'Failed to call webhook', details: String(error) },
      { status: 500 }
    )
  }
}