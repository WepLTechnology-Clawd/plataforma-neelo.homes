export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      app_settings: {
        Row: {
          id: string
          username: string
          password_hash: string
          charge_pin: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          username: string
          password_hash: string
          charge_pin?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          password_hash?: string
          charge_pin?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      colaboradores: {
        Row: {
          created_at: string
          descripcion: string | null
          email_contacto: string | null
          id: string
          nombre: string
          telefono_contacto: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          descripcion?: string | null
          email_contacto?: string | null
          id?: string
          nombre: string
          telefono_contacto?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          email_contacto?: string | null
          id?: string
          nombre?: string
          telefono_contacto?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          created_at: string | null
          customer_type: string
          email: string | null
          external_id: string | null
          id: string
          name: string | null
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          customer_type?: string
          email?: string | null
          external_id?: string | null
          id?: string
          name?: string | null
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          customer_type?: string
          email?: string | null
          external_id?: string | null
          id?: string
          name?: string | null
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      payment_tokens: {
        Row: {
          id: string
          customer_id: string
          token: string
          is_active: boolean
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          customer_id: string
          token: string
          is_active?: boolean
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          customer_id?: string
          token?: string
          is_active?: boolean
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_tokens_customer_id_fkey"
            columns: ["customer_id"]
            referencedRelation: "customers"
            referencedColumns: ["id"]
          }
        ]
      }
      payments: {
        Row: {
          booking_type: string | null
          cleaning_fee: number | null
          created_at: string | null
          cumulative_total: number | null
          error: string | null
          external_guest_id: string | null
          external_listing_id: string | null
          external_reservation_id: string | null
          guest_name: string | null
          id: string
          is_first_payment: boolean | null
          is_manual_entry: boolean | null
          is_manually_edited: boolean | null
          listing_nickname: string | null
          management_fee: number | null
          month_factor: number | null
          monthly_amount: number | null
          monthly_rate: number | null
          payment_date: string
          payment_month: string | null
          payment_month_num: number | null
          payment_number: number | null
          payment_total: number | null
          payment_year: number | null
          remaining_total: number | null
          reservation_base_price: number | null
          reservation_id: string
          reservation_total: number | null
          security_deposit: number | null
          source: string | null
          status: string | null
          total_days: number | null
          total_payments: number | null
          updated_at: string | null
        }
        Insert: {
          booking_type?: string | null
          cleaning_fee?: number | null
          created_at?: string | null
          cumulative_total?: number | null
          error?: string | null
          external_guest_id?: string | null
          external_listing_id?: string | null
          external_reservation_id?: string | null
          guest_name?: string | null
          id?: string
          is_first_payment?: boolean | null
          is_manual_entry?: boolean | null
          is_manually_edited?: boolean | null
          listing_nickname?: string | null
          management_fee?: number | null
          month_factor?: number | null
          monthly_amount?: number | null
          monthly_rate?: number | null
          payment_date: string
          payment_month?: string | null
          payment_month_num?: number | null
          payment_number?: number | null
          payment_total?: number | null
          payment_year?: number | null
          remaining_total?: number | null
          reservation_base_price?: number | null
          reservation_id: string
          reservation_total?: number | null
          security_deposit?: number | null
          source?: string | null
          status?: string | null
          total_days?: number | null
          total_payments?: number | null
          updated_at?: string | null
        }
        Update: {
          booking_type?: string | null
          cleaning_fee?: number | null
          created_at?: string | null
          cumulative_total?: number | null
          error?: string | null
          external_guest_id?: string | null
          external_listing_id?: string | null
          external_reservation_id?: string | null
          guest_name?: string | null
          id?: string
          is_first_payment?: boolean | null
          is_manual_entry?: boolean | null
          is_manually_edited?: boolean | null
          listing_nickname?: string | null
          management_fee?: number | null
          month_factor?: number | null
          monthly_amount?: number | null
          monthly_rate?: number | null
          payment_date?: string
          payment_month?: string | null
          payment_month_num?: number | null
          payment_number?: number | null
          payment_total?: number | null
          payment_year?: number | null
          remaining_total?: number | null
          reservation_base_price?: number | null
          reservation_id?: string
          reservation_total?: number | null
          security_deposit?: number | null
          source?: string | null
          status?: string | null
          total_days?: number | null
          total_payments?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      properties: {
        Row: {
          id: string
          external_id: string
          name: string
          nickname: string | null
          thumbnail_url: string | null
          city: string | null
          country: string | null
          property_type: string | null
          bedrooms: number | null
          bathrooms: number | null
          max_guests: number | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          external_id: string
          name: string
          nickname?: string | null
          thumbnail_url?: string | null
          city?: string | null
          country?: string | null
          property_type?: string | null
          bedrooms?: number | null
          bathrooms?: number | null
          max_guests?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          external_id?: string
          name?: string
          nickname?: string | null
          thumbnail_url?: string | null
          city?: string | null
          country?: string | null
          property_type?: string | null
          bedrooms?: number | null
          bathrooms?: number | null
          max_guests?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      reservations: {
        Row: {
          id: string
          external_id: string | null
          customer_id: string | null
          property_id: string | null
          property_name: string | null
          listing_id: string | null
          guest_name: string | null
          start_date: string
          end_date: string
          nights: number | null
          base_price: number | null
          cleaning_fee: number | null
          security_deposit: number | null
          management_fee: number | null
          tax_amount: number | null
          payout_price: number | null
          currency: string | null
          status: string | null
          source: string | null
          adults: number | null
          is_colaborador: boolean | null
          requires_review: boolean | null
          review_reason: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          external_id?: string | null
          customer_id?: string | null
          property_id?: string | null
          property_name?: string | null
          listing_id?: string | null
          guest_name?: string | null
          start_date: string
          end_date: string
          nights?: number | null
          base_price?: number | null
          cleaning_fee?: number | null
          security_deposit?: number | null
          management_fee?: number | null
          tax_amount?: number | null
          payout_price?: number | null
          currency?: string | null
          status?: string | null
          source?: string | null
          adults?: number | null
          is_colaborador?: boolean | null
          requires_review?: boolean | null
          review_reason?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          external_id?: string | null
          customer_id?: string | null
          property_id?: string | null
          property_name?: string | null
          listing_id?: string | null
          guest_name?: string | null
          start_date?: string
          end_date?: string
          nights?: number | null
          base_price?: number | null
          cleaning_fee?: number | null
          security_deposit?: number | null
          management_fee?: number | null
          tax_amount?: number | null
          payout_price?: number | null
          currency?: string | null
          status?: string | null
          source?: string | null
          adults?: number | null
          is_colaborador?: boolean | null
          requires_review?: boolean | null
          review_reason?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_reservation_payments: {
        Args: { p_reservation_id: string }
        Returns: number
      }
    }
    Enums: {
      payment_status: 'pending' | 'paid' | 'overdue' | 'cancelled' | 'partial'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

export type Payment = Tables<'payments'>
export type Reservation = Tables<'reservations'>
export type Property = Tables<'properties'>
export type Customer = Tables<'customers'>
export type AppSettings = Tables<'app_settings'>
