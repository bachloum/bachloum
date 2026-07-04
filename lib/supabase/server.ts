import "server-only";
import { cookies } from "next/headers";
import { createServerClient, type CookieOptionsWithName } from "@supabase/ssr";

type CookieToSet = { name: string; value: string; options: CookieOptionsWithName };

/**
 * Auth-aware client for Server Components / Server Actions — reads the
 * Supabase session from cookies. Respects RLS (anon key), used only to
 * check "who is logged in", never to read/write requests or programs
 * (that goes through lib/supabase/admin.ts).
 */
export function createSupabaseServerClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component render - safe to ignore,
            // middleware refreshes the session on navigation.
          }
        },
      },
    }
  );
}

export async function getAdminUser() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.email !== process.env.ADMIN_EMAIL) return null;
  return user;
}
