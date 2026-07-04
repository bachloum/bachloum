"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";
import { categoryLabel } from "@/lib/constants";
import type { RequestRow } from "@/lib/types";

async function requireAdmin() {
  const user = await getAdminUser();
  if (!user) throw new Error("unauthorized");
}

export async function launchPilot(input: {
  groupKey: string;
  pro: string;
  description: string;
  schedule: string;
}) {
  await requireAdmin();
  const supabase = supabaseAdmin();

  const { data: existing } = await supabase
    .from("programs")
    .select("id")
    .eq("group_key", input.groupKey)
    .eq("status", "pilot")
    .maybeSingle();
  if (existing) return { ok: false as const, error: "already" };

  const { data: reqData } = await supabase.from("requests").select("*").eq("group_key", input.groupKey);
  const requests = (reqData ?? []) as RequestRow[];
  if (requests.length === 0) return { ok: false as const, error: "empty" };

  const category = requests[0].category;
  const detail = requests[0].detail;
  const tiers: Record<string, number> = {};
  const langs: Record<string, number> = {};
  requests.forEach((r) => {
    tiers[r.tier] = (tiers[r.tier] || 0) + 1;
    langs[r.session_lang] = (langs[r.session_lang] || 0) + 1;
  });

  const labelFr = category === "other" ? detail || input.groupKey : categoryLabel(category, "fr") ?? category;
  const labelEn = category === "other" ? detail || input.groupKey : categoryLabel(category, "en") ?? category;

  const { error } = await supabase.from("programs").insert({
    group_key: input.groupKey,
    category,
    label_fr: labelFr,
    label_en: labelEn,
    tiers,
    langs,
    pro: input.pro.trim(),
    description: input.description.trim(),
    schedule: input.schedule.trim(),
    status: "pilot",
  });
  if (error) return { ok: false as const, error: "db" };

  revalidatePath("/admin/dashboard");
  revalidatePath("/programs");
  return { ok: true as const };
}

export async function closeProgram(id: string) {
  await requireAdmin();
  const supabase = supabaseAdmin();
  const { error } = await supabase.from("programs").update({ status: "closed" }).eq("id", id);
  revalidatePath("/admin/dashboard");
  revalidatePath("/programs");
  return error ? { ok: false as const } : { ok: true as const };
}

export async function addProgramManual(input: {
  name: string;
  pro: string;
  description: string;
  schedule: string;
  tiers: string[];
  langs: string[];
}) {
  await requireAdmin();
  if (!input.name.trim()) return { ok: false as const, error: "missing" };

  const supabase = supabaseAdmin();
  const tiers: Record<string, number> = {};
  input.tiers.forEach((tid) => (tiers[tid] = 1));
  const langs: Record<string, number> = {};
  input.langs.forEach((lid) => (langs[lid] = 1));

  const { error } = await supabase.from("programs").insert({
    group_key: "manual:" + input.name.trim().toLowerCase(),
    category: "manual",
    label_fr: input.name.trim(),
    label_en: input.name.trim(),
    tiers,
    langs,
    pro: input.pro.trim(),
    description: input.description.trim(),
    schedule: input.schedule.trim(),
    status: "pilot",
  });
  if (error) return { ok: false as const, error: "db" };

  revalidatePath("/admin/dashboard");
  revalidatePath("/programs");
  return { ok: true as const };
}
