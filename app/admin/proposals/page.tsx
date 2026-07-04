import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { AdminNav } from "@/components/AdminNav";
import { AdminProposals } from "@/components/AdminProposals";
import { getAdminUser } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { ProposalRow } from "@/lib/types";

export const revalidate = 0;

export default async function AdminProposalsPage() {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");

  const supabase = supabaseAdmin();
  const { data } = await supabase.from("proposals").select("*").order("created_at", { ascending: false });

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header />
      <main style={{ maxWidth: 880, margin: "0 auto", padding: "28px 20px 60px" }}>
        <AdminNav />
        <AdminProposals proposals={(data ?? []) as ProposalRow[]} />
      </main>
    </div>
  );
}
