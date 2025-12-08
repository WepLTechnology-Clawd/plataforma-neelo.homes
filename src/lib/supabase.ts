import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Cliente público (para frontend - acceso limitado por RLS)
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

// Cliente admin (para backend/API routes - acceso completo)
export const supabaseAdmin = createClient<Database>(supabaseUrl, supabaseServiceKey)

// Helper types for easier usage
export type PaymentWithReservation = Database['public']['Tables']['payments']['Row'] & {
  reservation?: Database['public']['Tables']['reservations']['Row']
}
