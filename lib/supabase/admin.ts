import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client: bypasses Row Level Security entirely.
 * Server-only (Server Actions / Route Handlers / Server Components) —
 * never import this from a Client Component, the key must not reach the browser.
 */
export function supabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
