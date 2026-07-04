"use server";

import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { routeFor, groupKey, categoryLabel } from "@/lib/constants";
import { sendThresholdEmail } from "@/lib/email";

const schema = z.object({
  name: z.string().trim().min(1).max(200),
  contact: z.string().trim().min(1).max(200),
  tier: z.enum(["L1", "L2", "L3", "L4", "L5", "L6"]),
  category: z.string().trim().min(1).max(60),
  detail: z.string().trim().max(2000).optional().default(""),
  country: z.string().trim().max(100).optional().default(""),
  source: z.enum(["online", "inperson", "whatsapp", "phone"]),
  sessionLang: z.string().trim().min(1).max(20),
  consent: z.literal(true, {
    errorMap: () => ({ message: "consent is required" }),
  }),
});

export type SubmitResult = { ok: true } | { ok: false; error: "missing" | "db" };

/** Public server action backing the request-intake form. Insert-only: the
 * client never reads back other people's requests through this path. */
export async function submitRequest(raw: unknown): Promise<SubmitResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "missing" };
  const data = parsed.data;

  const route = routeFor(data.tier, data.category);
  if (!route) return { ok: false, error: "missing" };
  const key = groupKey(data.category, data.detail);

  const supabase = supabaseAdmin();
  const { error } = await supabase.from("requests").insert({
    name: data.name,
    contact: data.contact,
    tier: data.tier,
    category: data.category,
    detail: data.detail,
    country: data.country,
    source: data.source,
    session_lang: data.sessionLang,
    route,
    group_key: key,
    consent: true,
  });
  if (error) return { ok: false, error: "db" };

  await maybeNotifyThreshold(key, data.category, data.detail);

  return { ok: true };
}

async function maybeNotifyThreshold(key: string, category: string, detail: string) {
  const supabase = supabaseAdmin();
  const { count } = await supabase
    .from("requests")
    .select("id", { count: "exact", head: true })
    .eq("group_key", key);

  if ((count ?? 0) < 3) return;

  // Unique-key insert guards against sending the email more than once,
  // even if two submissions cross the threshold at nearly the same time.
  const { error: guardError } = await supabase
    .from("threshold_notifications")
    .insert({ group_key: key });
  if (guardError) return;

  const label = category === "other" ? detail || key : categoryLabel(category, "fr") || category;
  try {
    await sendThresholdEmail({ label, count: count ?? 0 });
  } catch {
    // best-effort: the request row is already saved regardless of email delivery
  }
}
