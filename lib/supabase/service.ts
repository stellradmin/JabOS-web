/**
 * Supabase Service Role Client
 * For admin operations - bypasses RLS policies
 * NEVER use in client-side code
 */

import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import { env } from "@/lib/env";

let serviceClient: ReturnType<typeof createClient<Database>> | null = null;

export function createServiceClient() {
  // Singleton pattern to avoid creating multiple clients
  if (serviceClient) {
    return serviceClient;
  }

  serviceClient = createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  return serviceClient;
}
