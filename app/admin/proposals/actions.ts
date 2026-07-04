"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";
import type { ProposalStatus } from "@/lib/types";

async function requireAdmin() {
  const user = await getAdminUser();
  if (!user) throw new Error("unauthorized");
}

export async function updateProposalStatus(id: string, status: ProposalStatus) {
  await requireAdmin();
  const supabase = supabaseAdmin();
  const patch: Record<string, unknown> = { status };
  // Accepting a proposal makes it selectable on the request form by default;
  // moving it away from accepted always takes it off the form.
  patch.catalog_active = status === "accepted";
  const { error } = await supabase.from("proposals").update(patch).eq("id", id);
  revalidatePath("/admin/proposals");
  revalidatePath("/");
  return error ? { ok: false as const } : { ok: true as const };
}

export async function updateProposalNotes(id: string, notes: string) {
  await requireAdmin();
  const supabase = supabaseAdmin();
  const { error } = await supabase.from("proposals").update({ internal_notes: notes }).eq("id", id);
  revalidatePath("/admin/proposals");
  return error ? { ok: false as const } : { ok: true as const };
}

export async function setProposalCatalogActive(id: string, active: boolean) {
  await requireAdmin();
  const supabase = supabaseAdmin();
  const { error } = await supabase.from("proposals").update({ catalog_active: active }).eq("id", id);
  revalidatePath("/admin/proposals");
  revalidatePath("/");
  return error ? { ok: false as const } : { ok: true as const };
}
