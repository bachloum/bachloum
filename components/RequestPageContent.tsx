"use client";

import { useRef, useState } from "react";
import { HeroCopy } from "./HeroCopy";
import { AcceptedProposalsList } from "./AcceptedProposalsList";
import { RequestForm } from "./RequestForm";
import type { AcceptedProposal } from "@/lib/constants";
import type { JaambarCatalogRow, PerspectiveRow } from "@/lib/types";

export function RequestPageContent({
  geoCountryCode,
  initialCategory,
  jaambarCatalog,
  acceptedProposals,
  perspectives,
}: {
  geoCountryCode: string | null;
  initialCategory: string | null;
  jaambarCatalog: JaambarCatalogRow[];
  acceptedProposals: AcceptedProposal[];
  perspectives: PerspectiveRow[];
}) {
  const [category, setCategory] = useState<string | null>(initialCategory);
  const formRef = useRef<HTMLDivElement>(null);

  function support(categoryId: string) {
    setCategory(categoryId);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <HeroCopy />
      <AcceptedProposalsList proposals={acceptedProposals} onSupport={support} />
      <div ref={formRef}>
        <RequestForm
          geoCountryCode={geoCountryCode}
          category={category}
          setCategory={setCategory}
          jaambarCatalog={jaambarCatalog}
          acceptedProposals={acceptedProposals}
          perspectives={perspectives}
        />
      </div>
    </>
  );
}
