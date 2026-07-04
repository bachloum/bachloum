"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function signIn(email: string, password: string): Promise<{ ok: boolean }> {
  if (!email.trim() || !password) return { ok: false };

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

  if (error || !data.user || data.user.email !== process.env.ADMIN_EMAIL) {
    if (data?.user) await supabase.auth.signOut();
    return { ok: false };
  }

  redirect("/admin/dashboard");
}
