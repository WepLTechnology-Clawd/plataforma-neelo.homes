import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const ids = searchParams.get('ids')

    if (!ids) {
      return NextResponse.json({ error: 'ids parameter is required' }, { status: 400 })
    }

    const idArray = ids.split(',')

    const { data, error } = await supabaseAdmin
      .from('reservations')
      .select('id, start_date, end_date, customer_id')
      .in('id', idArray)

    if (error) {
      console.error('Error fetching reservations:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Error in reservations API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
