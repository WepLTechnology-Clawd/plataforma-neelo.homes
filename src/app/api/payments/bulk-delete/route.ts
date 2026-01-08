import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { paymentIds } = await request.json()

    if (!paymentIds || !Array.isArray(paymentIds) || paymentIds.length === 0) {
      return NextResponse.json(
        { error: 'Se requiere un array de IDs de pagos' },
        { status: 400 }
      )
    }

    console.log(`🗑️  [BULK DELETE] Attempting to delete ${paymentIds.length} payments`)

    // Delete all payments
    const { error: deleteError } = await supabaseAdmin
      .from('payments')
      .delete()
      .in('id', paymentIds)

    if (deleteError) {
      console.error(`❌ [BULK DELETE] Error deleting payments:`, {
        message: deleteError.message,
        code: deleteError.code,
        details: deleteError.details,
        hint: deleteError.hint
      })

      return NextResponse.json({
        error: deleteError.message,
        code: deleteError.code,
        details: deleteError.details,
        hint: deleteError.hint
      }, { status: 500 })
    }

    console.log(`✅ [BULK DELETE] Successfully deleted ${paymentIds.length} payments`)
    return NextResponse.json({
      success: true,
      deletedCount: paymentIds.length
    })
  } catch (error) {
    console.error(`❌ [BULK DELETE] Unexpected error:`, error)
    return NextResponse.json({
      error: 'Internal server error',
      details: String(error)
    }, { status: 500 })
  }
}
