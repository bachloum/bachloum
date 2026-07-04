"use client";

import { useLang } from "./LangProvider";
import { C } from "@/lib/theme";
import { LANGS } from "@/lib/constants";
import type { AcceptedProposal } from "@/lib/constants";

export function AcceptedProposalsList({
  proposals,
  onSupport,
}: {
  proposals: AcceptedProposal[];
  onSupport: (categoryId: string) => void;
}) {
  const { t } = useLang();
  if (proposals.length === 0) return null;

  return (
    <section style={{ margin: "0 0 26px" }}>
      <p
        style={{
          fontSize: 11.5,
          fontWeight: 600,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: C.ink2,
          margin: "0 0 6px",
        }}
      >
        {t.acceptedProposalsTitle}
      </p>
      <p style={{ fontSize: 13, color: C.ink2, margin: "0 0 12px", maxWidth: 620 }}>{t.acceptedProposalsIntro}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 10 }}>
        {proposals.map((p) => (
          <div
            key={p.id}
            style={{
              background: C.card,
              border: `1px solid ${C.line}`,
              borderRadius: 12,
              padding: "12px 14px",
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            <strong style={{ fontSize: 13.5 }}>{p.title}</strong>
            {p.languages.length > 0 && (
              <span style={{ fontSize: 11.5, color: C.ink2 }}>
                {p.languages.map((lid) => (LANGS.find((l) => l.id === lid) || { label: lid }).label).join(" · ")}
              </span>
            )}
            <button
              onClick={() => onSupport(p.categoryId)}
              style={{
                alignSelf: "flex-start",
                border: "none",
                background: C.indigo,
                color: "#fff",
                borderRadius: 7,
                padding: "5px 12px",
                fontSize: 11.5,
                fontWeight: 700,
                marginTop: 4,
              }}
            >
              {t.supportBtn}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
