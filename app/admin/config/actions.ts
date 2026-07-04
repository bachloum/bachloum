"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";

async function requireAdmin() {
  const user = await getAdminUser();
  if (!user) throw new Error("unauthorized");
}

export async function updateJaambarEntry(
  id: string,
  patch: { label_fr: string; label_en: string; active: boolean }
) {
  await requireAdmin();
  const supabase = supabaseAdmin();
  const { error } = await supabase
    .from("jaambar_catalog")
    .update({ label_fr: patch.label_fr.trim(), label_en: patch.label_en.trim(), active: patch.active })
    .eq("id", id);
  revalidatePath("/admin/config");
  revalidatePath("/");
  return error ? { ok: false as const } : { ok: true as const };
}

export async function addJaambarEntry(input: { category: string; label_fr: string; label_en: string }) {
  await requireAdmin();
  if (!input.category.trim() || !input.label_fr.trim()) return { ok: false as const, error: "missing" };
  const supabase = supabaseAdmin();
  const { error } = await supabase.from("jaambar_catalog").insert({
    category: input.category.trim(),
    label_fr: input.label_fr.trim(),
    label_en: input.label_en.trim() || input.label_fr.trim(),
  });
  revalidatePath("/admin/config");
  revalidatePath("/");
  return error ? { ok: false as const, error: "db" } : { ok: true as const };
}

export async function updatePerspective(
  id: string,
  patch: { label_fr: string; label_en: string; org_url: string; status: "active" | "coming_soon"; sort_order: number }
) {
  await requireAdmin();
  const supabase = supabaseAdmin();
  const { error } = await supabase
    .from("perspectives")
    .update({
      label_fr: patch.label_fr.trim(),
      label_en: patch.label_en.trim(),
      org_url: patch.org_url.trim(),
      status: patch.status,
      sort_order: patch.sort_order,
    })
    .eq("id", id);
  revalidatePath("/admin/config");
  revalidatePath("/");
  revalidatePath("/propose");
  return error ? { ok: false as const } : { ok: true as const };
}

export async function addPerspective(input: {
  id: string;
  label_fr: string;
  label_en: string;
  org_url: string;
  status: "active" | "coming_soon";
  sort_order: number;
}) {
  await requireAdmin();
  const slug = input.id.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (!slug || !input.label_fr.trim()) return { ok: false as const, error: "missing" };
  const supabase = supabaseAdmin();
  const { error } = await supabase.from("perspectives").insert({
    id: slug,
    label_fr: input.label_fr.trim(),
    label_en: input.label_en.trim() || input.label_fr.trim(),
    org_url: input.org_url.trim(),
    status: input.status,
    sort_order: input.sort_order,
  });
  revalidatePath("/admin/config");
  revalidatePath("/");
  revalidatePath("/propose");
  return error ? { ok: false as const, error: "db" } : { ok: true as const };
}
