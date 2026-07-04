import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { AdminBoard } from "@/components/AdminBoard";
import { getAdminUser } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { ProgramRow, RequestRow } from "@/lib/types";

export const revalidate = 0;

export default async function AdminDashboardPage() {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");

  const supabase = supabaseAdmin();
  const [{ data: requestsData }, { data: programsData }] = await Promise.all([
    supabase.from("requests").select("*").order("created_at", { ascending: false }),
    supabase.from("programs").select("*").order("created_at", { ascending: false }),
  ]);

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header />
      <main style={{ maxWidth: 880, margin: "0 auto", padding: "28px 20px 60px" }}>
        <AdminBoard requests={(requestsData ?? []) as RequestRow[]} programs={(programsData ?? []) as ProgramRow[]} />
      </main>
    </div>
  );
}
