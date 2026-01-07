import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const API_URL = 'https://payments.neelo.homes/api/charge'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  const requestId = `charge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

  console.log(`\n🔵 [${requestId}] ===== INICIO PETICIÓN DE COBRO =====`)

  try {
    const body = await request.json()
    const { paymentId, reservationId } = body

    console.log(`[${requestId}] 📥 Body recibido:`, JSON.stringify(body, null, 2))

    if (!paymentId || !reservationId) {
      console.error(`[${requestId}] ❌ FALTAN CAMPOS REQUERIDOS`)
      return NextResponse.json(
        { error: 'Missing required fields: paymentId, reservationId' },
        { status: 400 }
      )
    }

    // Get customer_id from reservation
    console.log(`[${requestId}] 🔍 Buscando reservación en Supabase:`, reservationId)

    const { data: reservation, error: reservationError } = await supabase
      .from('reservations')
      .select('customer_id')
      .eq('id', reservationId)
      .single()

    if (reservationError) {
      console.error(`[${requestId}] ❌ ERROR al buscar reservación:`, reservationError)
      return NextResponse.json(
        { error: 'Could not find customer for reservation', details: reservationError?.message },
        { status: 404 }
      )
    }

    if (!reservation?.customer_id) {
      console.error(`[${requestId}] ❌ Reservación sin customer_id:`, reservation)
      return NextResponse.json(
        { error: 'Reservation has no customer_id' },
        { status: 404 }
      )
    }

    const customerId = reservation.customer_id
    console.log(`[${requestId}] ✅ Customer ID obtenido:`, customerId)

    const apiKey = process.env.MIT_API_KEY
    if (!apiKey) {
      console.error(`[${requestId}] ❌ MIT_API_KEY NO CONFIGURADA`)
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

    console.log(`[${requestId}] 📤 ENVIANDO a ${API_URL}`)
    console.log(`[${requestId}] 📦 Payload completo:`, JSON.stringify(requestBody, null, 2))
    console.log(`[${requestId}] ⏱️  Timestamp: ${new Date().toISOString()}`)

    const fetchStartTime = Date.now()

    // Agregamos timeout de 30 segundos
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000)

    let response
    try {
      response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      })
      clearTimeout(timeoutId)
    } catch (fetchError: unknown) {
      clearTimeout(timeoutId)
      const error = fetchError as Error
      if (error.name === 'AbortError') {
        console.error(`[${requestId}] ⏱️ TIMEOUT después de 30s`)
        return NextResponse.json(
          { error: 'Request timeout', details: 'El servidor de cobros no respondió en 30 segundos' },
          { status: 504 }
        )
      }
      console.error(`[${requestId}] ❌ ERROR EN FETCH:`, error)
      throw error
    }

    const fetchDuration = Date.now() - fetchStartTime
    console.log(`[${requestId}] ⏱️  Respuesta recibida en ${fetchDuration}ms`)
    console.log(`[${requestId}] 📊 Status HTTP: ${response.status}`)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[${requestId}] ❌ RESPUESTA NO OK:`, errorText)
      console.error(`[${requestId}] ❌ Status: ${response.status}`)
      return NextResponse.json(
        {
          error: 'Charge failed',
          details: errorText,
          paymentId,
          reservationId,
          customerId
        },
        { status: response.status }
      )
    }

    const result = await response.json()
    const totalDuration = Date.now() - startTime

    console.log(`[${requestId}] ✅ COBRO EXITOSO`)
    console.log(`[${requestId}] 📊 Resultado:`, JSON.stringify(result, null, 2))
    console.log(`[${requestId}] ⏱️  Duración total: ${totalDuration}ms`)
    console.log(`[${requestId}] ===== FIN PETICIÓN DE COBRO =====\n`)

    return NextResponse.json(result)
  } catch (error) {
    const totalDuration = Date.now() - startTime
    console.error(`[${requestId}] 💥 EXCEPCIÓN NO CONTROLADA después de ${totalDuration}ms`)
    console.error(`[${requestId}] Error:`, error)
    console.error(`[${requestId}] Stack:`, error instanceof Error ? error.stack : 'No stack trace')
    console.log(`[${requestId}] ===== FIN PETICIÓN DE COBRO (ERROR) =====\n`)

    return NextResponse.json(
      {
        error: 'Failed to process charge',
        details: String(error),
        requestId
      },
      { status: 500 }
    )
  }
}
