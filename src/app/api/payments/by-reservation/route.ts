import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const reservationId = searchParams.get('reservationId')

    if (!reservationId) {
      return NextResponse.json({ error: 'reservationId is required' }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from('payments')
      .select('*')
      .eq('reservation_id', reservationId)
      .order('payment_number', { ascending: true })

    if (error) {
      console.error('Error fetching payments by reservation:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Error in payments by reservation API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const reservationId = searchParams.get('reservationId')

    if (!reservationId) {
      return NextResponse.json({ error: 'reservationId is required' }, { status: 400 })
    }

    const body = await request.json()

    const { error } = await supabaseAdmin
      .from('payments')
      .update(body)
      .eq('reservation_id', reservationId)

    if (error) {
      console.error('Error updating payments by reservation:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error in payments by reservation API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
