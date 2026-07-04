import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { AdminNav } from "@/components/AdminNav";
import { AdminBoard } from "@/components/AdminBoard";
import { getAdminUser } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { JaambarCatalogRow, ProgramRow, ProposalRow, RequestRow } from "@/lib/types";

export const revalidate = 0;

export default async function AdminDashboardPage() {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");

  const supabase = supabaseAdmin();
  const [{ data: requestsData }, { data: programsData }, { data: catalogData }, { data: proposalsData }] =
    await Promise.all([
      supabase.from("requests").select("*").order("created_at", { ascending: false }),
      supabase.from("programs").select("*").order("created_at", { ascending: false }),
      supabase.from("jaambar_catalog").select("*"),
      supabase.from("proposals").select("*").eq("status", "accepted"),
    ]);

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header />
      <main style={{ maxWidth: 880, margin: "0 auto", padding: "28px 20px 60px" }}>
        <AdminNav />
        <AdminBoard
          requests={(requestsData ?? []) as RequestRow[]}
          programs={(programsData ?? []) as ProgramRow[]}
          jaambarCatalog={(catalogData ?? []) as JaambarCatalogRow[]}
          acceptedProposals={(proposalsData ?? []) as ProposalRow[]}
        />
      </main>
    </div>
  );
}
