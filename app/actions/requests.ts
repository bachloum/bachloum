"use server";

import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { routeFor, groupKey, categoryLabel, PROPOSAL_CATEGORY_PREFIX } from "@/lib/constants";
import { sendThresholdEmail } from "@/lib/email";
import type { ProposalRow } from "@/lib/types";

const schema = z.object({
  name: z.string().trim().min(1).max(200),
  contact: z.string().trim().min(1).max(200),
  tier: z.enum(["L1", "L2", "L3", "L4", "L5", "L6"]),
  category: z.string().trim().min(1).max(80),
  detail: z.string().trim().max(2000).optional().default(""),
  country: z.string().trim().max(100).optional().default(""),
  source: z.enum(["online", "inperson", "whatsapp", "phone"]),
  sessionLang: z.string().trim().min(1).max(20),
  perspective: z.string().trim().max(40).optional().default(""),
  perspectiveDetail: z.string().trim().max(500).optional().default(""),
  consent: z.literal(true, {
    errorMap: () => ({ message: "consent is required" }),
  }),
});

export type SubmitResult = { ok: true } | { ok: false; error: "missing" | "db" };

/** Public server action backing the request-intake form. Insert-only: the
 * client never reads back other people's requests through this path.
 * Routing is recomputed here from fresh DB state -- never trusts the
 * client's own verdict -- against the Jaambar catalog and accepted,
 * catalog-active proposals. */
export async function submitRequest(raw: unknown): Promise<SubmitResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "missing" };
  const data = parsed.data;

  const supabase = supabaseAdmin();

  const [{ data: catalogRows }, { data: proposalRows }] = await Promise.all([
    supabase.from("jaambar_catalog").select("category").eq("active", true),
    supabase
      .from("proposals")
      .select("*")
      .eq("status", "accepted")
      .eq("catalog_active", true),
  ]);

  const jaambarCategories = new Set((catalogRows ?? []).map((r) => r.category as string));
  const proposals = (proposalRows ?? []) as ProposalRow[];
  const proposalTiers = proposals.map((p) => ({ id: PROPOSAL_CATEGORY_PREFIX + p.id, tiers: p.tiers }));

  const route = routeFor(data.tier, data.category, { jaambarCategories, proposalTiers });
  if (!route) return { ok: false, error: "missing" };
  const key = groupKey(data.category, data.detail);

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
    perspective: data.perspective,
    perspective_detail: data.perspectiveDetail,
  });
  if (error) return { ok: false, error: "db" };

  const proposalMatch = proposals.find((p) => PROPOSAL_CATEGORY_PREFIX + p.id === data.category);
  const label =
    data.category === "other"
      ? data.detail || key
      : proposalMatch?.title || categoryLabel(data.category, "fr") || data.category;
  await maybeNotifyThreshold(key, label);

  return { ok: true };
}

async function maybeNotifyThreshold(key: string, label: string) {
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

  try {
    await sendThresholdEmail({ label, count: count ?? 0 });
  } catch {
    // best-effort: the request row is already saved regardless of email delivery
  }
}
