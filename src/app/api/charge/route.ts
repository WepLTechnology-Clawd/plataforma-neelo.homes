import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const API_URL = 'https://payments.neelo.homes/api/charge'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { paymentId, reservationId } = body

    if (!paymentId || !reservationId) {
      return NextResponse.json(
        { error: 'Missing required fields: paymentId, reservationId' },
        { status: 400 }
      )
    }

    // Get customer_id from reservation
    console.log('🔍 Buscando reservación:', reservationId)

    const { data: reservation, error: reservationError } = await supabase
      .from('reservations')
      .select('customer_id')
      .eq('id', reservationId)
      .single()

    console.log('📦 Reservación encontrada:', reservation)
    console.log('❌ Error:', reservationError)

    if (reservationError || !reservation?.customer_id) {
      return NextResponse.json(
        { error: 'Could not find customer for reservation', details: reservationError?.message },
        { status: 404 }
      )
    }

    const customerId = reservation.customer_id
    console.log('👤 Customer ID obtenido:', customerId)

    const apiKey = process.env.MIT_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'MIT_API_KEY not configured' },
        { status: 500 }
      )
    }

    const requestBody = {
      customerId,
      paymentId,
      reservationId,
      apiKey
    }

    console.log('📤 Enviando a payments.neelo.homes:', JSON.stringify(requestBody, null, 2))

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json(
        { error: 'Charge failed', details: errorText },
        { status: response.status }
      )
    }

    const result = await response.json()
    return NextResponse.json(result)
  } catch (error) {
    console.error('Error calling charge API:', error)
    return NextResponse.json(
      { error: 'Failed to process charge', details: String(error) },
      { status: 500 }
    )
  }
}
