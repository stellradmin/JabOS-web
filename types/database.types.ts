/**
 * Database Type Definitions
 *
 * These types will be auto-generated from your Supabase database schema.
 *
 * To generate types after setting up Supabase:
 * 1. Install Supabase CLI: npm install -g supabase
 * 2. Login: supabase login
 * 3. Link project: supabase link --project-ref YOUR_PROJECT_REF
 * 4. Generate types: supabase gen types typescript --linked > types/database.types.ts
 *
 * For now, this file provides the basic structure.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          slug: string
          logo_url: string | null
          timezone: string
          subscription_tier: string
          subscription_status: string
          trial_ends_at: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          email: string | null
          phone: string | null
          address: string | null
          city: string | null
          state: string | null
          zip_code: string | null
          country: string
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          logo_url?: string | null
          timezone?: string
          subscription_tier?: string
          subscription_status?: string
          trial_ends_at?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          city?: string | null
          state?: string | null
          zip_code?: string | null
          country?: string
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          logo_url?: string | null
          timezone?: string
          subscription_tier?: string
          subscription_status?: string
          trial_ends_at?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          city?: string | null
          state?: string | null
          zip_code?: string | null
          country?: string
          settings?: Json
          created_at?: string
          updated_at?: string
        }
      }
      // Add other table types here after generating from Supabase
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_org_member: {
        Args: { p_user_id: string; p_organization_id: string }
        Returns: boolean
      }
      has_role: {
        Args: { p_user_id: string; p_organization_id: string; p_role: string }
        Returns: boolean
      }
      is_staff: {
        Args: { p_user_id: string; p_organization_id: string }
        Returns: boolean
      }
      get_user_organization: {
        Args: { p_user_id: string }
        Returns: string
      }
      has_available_capacity: {
        Args: { p_class_instance_id: string }
        Returns: boolean
      }
      get_user_booking_status: {
        Args: { p_user_id: string; p_class_instance_id: string }
        Returns: string
      }
      generate_slug: {
        Args: { p_name: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
}
