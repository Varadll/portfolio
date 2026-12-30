import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * Checks that the request comes from the signed-in admin (ADMIN_EMAIL).
 * Returns null when allowed, or an error with its HTTP status.
 */
export async function requireAdmin(): Promise<{ error: string; status: number } | null> {
  const cookieStore = await cookies();
  const authClient = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll() {} } }
  );
  const {
    data: { user },
  } = await authClient.auth.getUser();
  if (!user) return { error: "Unauthenticated", status: 401 };

  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return { error: "Server misconfigured: ADMIN_EMAIL not set", status: 500 };
  if (user.email?.toLowerCase() !== adminEmail.toLowerCase()) {
    return { error: "Forbidden", status: 403 };
  }
  return null;
}
