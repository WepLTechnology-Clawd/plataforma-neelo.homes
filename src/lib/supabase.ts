import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Validate environment variables
if (!supabaseUrl) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable')
}
if (!supabaseAnonKey) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable')
}

// Cliente público (para frontend - acceso limitado por RLS)
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

// Cliente admin (para backend/API routes - acceso completo)
// Only create if service key is available (server-side only)
const supabaseAdminClient = supabaseServiceKey
  ? createClient<Database>(supabaseUrl, supabaseServiceKey)
  : null

// Export with type assertion for API routes (they run server-side where the key exists)
export const supabaseAdmin = supabaseAdminClient!

// Helper to check if admin client is available
export function getSupabaseAdmin() {
  if (!supabaseAdminClient) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable')
  }
  return supabaseAdminClient
}

// Helper types for easier usage
export type PaymentWithReservation = Database['public']['Tables']['payments']['Row'] & {
  reservation?: Database['public']['Tables']['reservations']['Row']
}
