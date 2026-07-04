"use server";

import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendProposalEmail } from "@/lib/email";

const schema = z.object({
  name: z.string().trim().min(1).max(200),
  contact: z.string().trim().min(1).max(200),
  country: z.string().trim().max(100).optional().default(""),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(3000).optional().default(""),
  tiers: z.array(z.enum(["L1", "L2", "L3", "L4", "L5", "L6"])).max(6).optional().default([]),
  languages: z.array(z.string().trim().min(1).max(20)).max(10).optional().default([]),
  perspective: z.string().trim().max(40).optional().default(""),
  perspectiveDetail: z.string().trim().max(500).optional().default(""),
  selfFacilitate: z.boolean().optional().default(false),
  credentials: z.string().trim().max(3000).optional().default(""),
  consent: z.literal(true, {
    errorMap: () => ({ message: "consent is required" }),
  }),
});

export type SubmitProposalResult = { ok: true } | { ok: false; error: "missing" | "db" };

/** Public server action backing the "propose a program" form. Insert-only:
 * proposer identity/credentials are never read back to the client. */
export async function submitProposal(raw: unknown): Promise<SubmitProposalResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "missing" };
  const data = parsed.data;

  const supabase = supabaseAdmin();
  const { error } = await supabase.from("proposals").insert({
    name: data.name,
    contact: data.contact,
    country: data.country,
    title: data.title,
    description: data.description,
    tiers: data.tiers,
    languages: data.languages,
    perspective: data.perspective,
    perspective_detail: data.perspectiveDetail,
    self_facilitate: data.selfFacilitate,
    credentials: data.selfFacilitate ? data.credentials : "",
    consent: true,
    status: "new",
  });
  if (error) return { ok: false, error: "db" };

  try {
    await sendProposalEmail({ title: data.title, name: data.name });
  } catch {
    // best-effort: the proposal row is already saved regardless of email delivery
  }

  return { ok: true };
}
