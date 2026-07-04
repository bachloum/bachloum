import { headers } from "next/headers";
import { Header } from "@/components/Header";
import { ProposeForm } from "@/components/ProposeForm";
import { ProposeHero } from "@/components/ProposeHero";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { PerspectiveRow } from "@/lib/types";

export const revalidate = 0;

export default async function ProposePage() {
  const geoCountryCode = headers().get("x-vercel-ip-country");
  const supabase = supabaseAdmin();
  const { data } = await supabase.from("perspectives").select("*").order("sort_order", { ascending: true });
  const perspectives = (data ?? []) as PerspectiveRow[];

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header />
      <main style={{ maxWidth: 720, margin: "0 auto", padding: "28px 20px 60px" }}>
        <ProposeHero />
        <ProposeForm geoCountryCode={geoCountryCode} perspectives={perspectives} />
      </main>
    </div>
  );
}
