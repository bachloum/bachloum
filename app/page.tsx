import { headers } from "next/headers";
import { Header } from "@/components/Header";
import { RequestPageContent } from "@/components/RequestPageContent";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { PROPOSAL_CATEGORY_PREFIX, type AcceptedProposal } from "@/lib/constants";
import type { JaambarCatalogRow, PerspectiveRow, ProposalRow } from "@/lib/types";

export const revalidate = 0;

export default async function RequestPage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const geoCountryCode = headers().get("x-vercel-ip-country");

  const supabase = supabaseAdmin();
  const [{ data: catalogData }, { data: proposalsData }, { data: perspectivesData }] = await Promise.all([
    supabase.from("jaambar_catalog").select("*"),
    supabase.from("proposals").select("*").eq("status", "accepted").eq("catalog_active", true),
    supabase.from("perspectives").select("*").order("sort_order", { ascending: true }),
  ]);

  const jaambarCatalog = (catalogData ?? []) as JaambarCatalogRow[];
  const acceptedProposals: AcceptedProposal[] = ((proposalsData ?? []) as ProposalRow[]).map((p) => ({
    id: p.id,
    categoryId: PROPOSAL_CATEGORY_PREFIX + p.id,
    title: p.title,
    tiers: p.tiers,
    languages: p.languages,
  }));
  const perspectives = (perspectivesData ?? []) as PerspectiveRow[];

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header />
      <main style={{ maxWidth: 880, margin: "0 auto", padding: "28px 20px 60px" }}>
        <RequestPageContent
          geoCountryCode={geoCountryCode}
          initialCategory={searchParams.category ?? null}
          jaambarCatalog={jaambarCatalog}
          acceptedProposals={acceptedProposals}
          perspectives={perspectives}
        />
      </main>
    </div>
  );
}
