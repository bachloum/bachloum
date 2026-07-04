import { Header } from "@/components/Header";
import { ProgramsList } from "@/components/ProgramsList";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { ProgramRow } from "@/lib/types";

export const revalidate = 0;

export default async function ProgramsPage() {
  const supabase = supabaseAdmin();
  const { data } = await supabase
    .from("programs")
    .select("*")
    .in("status", ["pilot", "graduated"])
    .order("created_at", { ascending: false });

  const all = (data ?? []) as ProgramRow[];
  const pilotPrograms = all.filter((p) => p.status === "pilot");
  const graduatedPrograms = all.filter((p) => p.status === "graduated");

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header />
      <main style={{ maxWidth: 880, margin: "0 auto", padding: "28px 20px 60px" }}>
        <ProgramsList programs={pilotPrograms} graduatedPrograms={graduatedPrograms} />
      </main>
    </div>
  );
}
