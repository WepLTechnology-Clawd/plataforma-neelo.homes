import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function GET() {
  try {
    // Query payment_tokens with active tokens and join with customers to get external_id
    const { data, error } = await supabase
      .from('payment_tokens')
      .select('customer_id, customers!inner(external_id)')
      .eq('is_active', true)

    if (error) {
      console.error('Error fetching customers with tokens:', error)
      return NextResponse.json(
        { error: 'Failed to fetch customers with tokens', details: error.message },
        { status: 500 }
      )
    }

    // Extract external_ids into a simple array
    const externalIds = data
      ?.map((item: any) => item.customers?.external_id)
      .filter(Boolean) || []

    return NextResponse.json(externalIds)
  } catch (error) {
    console.error('Error in customers/with-token endpoint:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: String(error) },
      { status: 500 }
    )
  }
}
