"use server";

import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";

const schema = z.object({
  token: z.string().trim().min(1).max(100),
  rating: z.number().int().min(1).max(5),
  wouldRecommend: z.boolean(),
  worked: z.string().trim().max(3000).optional().default(""),
  missing: z.string().trim().max(3000).optional().default(""),
  nextSuggestion: z.string().trim().max(1000).optional().default(""),
});

export type SubmitFeedbackResult = { ok: true } | { ok: false; error: "missing" | "notfound" | "db" };

/** Public, tokenized, no-login feedback submission for a pilot program.
 * The token identifies the program but is never returned to the client. */
export async function submitFeedback(raw: unknown): Promise<SubmitFeedbackResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "missing" };
  const data = parsed.data;

  const supabase = supabaseAdmin();
  const { data: program } = await supabase
    .from("programs")
    .select("id")
    .eq("feedback_token", data.token)
    .maybeSingle();
  if (!program) return { ok: false, error: "notfound" };

  const { error } = await supabase.from("feedback_responses").insert({
    program_id: program.id,
    rating: data.rating,
    would_recommend: data.wouldRecommend,
    worked: data.worked,
    missing: data.missing,
    next_suggestion: data.nextSuggestion,
  });
  if (error) return { ok: false, error: "db" };

  return { ok: true };
}
