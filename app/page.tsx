import { headers } from "next/headers";
import { Header } from "@/components/Header";
import { RequestForm } from "@/components/RequestForm";
import { HeroCopy } from "@/components/HeroCopy";

export default function RequestPage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const geoCountryCode = headers().get("x-vercel-ip-country");

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header />
      <main style={{ maxWidth: 880, margin: "0 auto", padding: "28px 20px 60px" }}>
        <HeroCopy />
        <RequestForm geoCountryCode={geoCountryCode} initialCategory={searchParams.category ?? null} />
      </main>
    </div>
  );
}
