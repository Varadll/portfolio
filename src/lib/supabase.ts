import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Browser client: keeps the auth session in cookies so server route handlers
// (which read cookies via @supabase/ssr) can see the logged-in admin.
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

// Server-side public reader: no session, no cookies, so pages stay static
// and are cached by ISR. Only sees what RLS allows the anon role to read.
let publicServerClient: SupabaseClient | null = null;
function getPublicServerClient(): SupabaseClient {
  publicServerClient ??= createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return publicServerClient;
}

/** The right anon client for where the code runs. */
export function getPublicClient(): SupabaseClient {
  return typeof window === "undefined" ? getPublicServerClient() : supabase;
}

// Server/admin client: only use in server-side code (API routes).
export function getSupabaseAdmin() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not available");
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
