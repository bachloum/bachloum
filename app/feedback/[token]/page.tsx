import { Header } from "@/components/Header";
import { FeedbackForm } from "@/components/FeedbackForm";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { C } from "@/lib/theme";
import type { ProgramRow } from "@/lib/types";

export const revalidate = 0;

export default async function FeedbackPage({ params }: { params: { token: string } }) {
  const supabase = supabaseAdmin();
  const { data } = await supabase
    .from("programs")
    .select("*")
    .eq("feedback_token", params.token)
    .maybeSingle();
  const program = (data ?? null) as ProgramRow | null;

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header />
      <main style={{ maxWidth: 560, margin: "0 auto", padding: "28px 20px 60px" }}>
        {program ? (
          <FeedbackForm token={params.token} programLabelFr={program.label_fr} programLabelEn={program.label_en} />
        ) : (
          <NotFoundNotice />
        )}
      </main>
    </div>
  );
}

function NotFoundNotice() {
  return (
    <div
      style={{
        background: "#fff",
        border: `1.5px dashed ${C.line}`,
        borderRadius: 16,
        padding: 34,
        textAlign: "center",
        color: C.ink2,
        fontSize: 14.5,
      }}
    >
      Lien de feedback invalide ou expiré. / Invalid or expired feedback link.
    </div>
  );
}
