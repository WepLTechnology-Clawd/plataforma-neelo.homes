import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const customerType = searchParams.get('customer_type')
    const ids = searchParams.get('ids')

    let query = supabaseAdmin.from('customers').select('*')

    if (customerType) {
      query = query.eq('customer_type', customerType)
    }

    if (ids) {
      const idArray = ids.split(',')
      query = query.in('id', idArray)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching customers:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Error in customers API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
