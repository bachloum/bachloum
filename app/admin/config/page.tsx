import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { AdminNav } from "@/components/AdminNav";
import { AdminConfig } from "@/components/AdminConfig";
import { getAdminUser } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { JaambarCatalogRow, PerspectiveRow } from "@/lib/types";

export const revalidate = 0;

export default async function AdminConfigPage() {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");

  const supabase = supabaseAdmin();
  const [{ data: catalogData }, { data: perspectivesData }] = await Promise.all([
    supabase.from("jaambar_catalog").select("*").order("category", { ascending: true }),
    supabase.from("perspectives").select("*").order("sort_order", { ascending: true }),
  ]);

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header />
      <main style={{ maxWidth: 880, margin: "0 auto", padding: "28px 20px 60px" }}>
        <AdminNav />
        <AdminConfig
          jaambarCatalog={(catalogData ?? []) as JaambarCatalogRow[]}
          perspectives={(perspectivesData ?? []) as PerspectiveRow[]}
        />
      </main>
    </div>
  );
}
