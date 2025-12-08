import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Get filter parameters
    const status = searchParams.get('status')
    const year = searchParams.get('year')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')

    let query = supabaseAdmin
      .from('payments')
      .select('*')
      .order('payment_date', { ascending: true })

    // Get current month boundaries for status filtering
    const today = new Date()
    const currentYear = today.getFullYear()
    const currentMonth = today.getMonth()
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).toISOString().split('T')[0]
    const firstDayOfNextMonth = new Date(currentYear, currentMonth + 1, 1).toISOString().split('T')[0]

    // Apply status filter
    if (status === 'pending') {
      query = query.eq('status', 'pending').gte('payment_date', firstDayOfMonth).lt('payment_date', firstDayOfNextMonth)
    } else if (status === 'overdue') {
      query = query.eq('status', 'pending').lt('payment_date', firstDayOfMonth)
    } else if (status === 'future') {
      query = query.eq('status', 'pending').gte('payment_date', firstDayOfNextMonth)
    } else if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    // Apply year filter
    if (year && year !== 'all') {
      query = query.eq('payment_year', parseInt(year))
    }

    // Apply date range filters
    if (dateFrom) {
      query = query.gte('payment_date', dateFrom)
    }
    if (dateTo) {
      query = query.lte('payment_date', dateTo)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching payments:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Error in payments API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { data, error } = await supabaseAdmin
      .from('payments')
      .insert(body)
      .select()
      .single()

    if (error) {
      console.error('Error creating payment:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error in payments API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
