"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";
import { ProgramCard } from "./ProgramCard";
import { C } from "@/lib/theme";
import type { ProgramRow } from "@/lib/types";

export function ProgramsList({
  programs,
  graduatedPrograms,
}: {
  programs: ProgramRow[];
  graduatedPrograms: ProgramRow[];
}) {
  const { lang, t } = useLang();

  return (
    <section>
      <div style={{ margin: "8px 0 22px" }}>
        <h1
          style={{
            fontFamily: "'Bricolage Grotesque', sans-serif",
            fontWeight: 800,
            fontSize: "clamp(24px, 4vw, 34px)",
            margin: "0 0 10px",
          }}
        >
          {t.progTitle}
        </h1>
        <p style={{ fontSize: 14.5, lineHeight: 1.6, color: C.ink2, maxWidth: 600, margin: 0 }}>{t.progIntro}</p>
      </div>

      {programs.length === 0 ? (
        <div
          style={{
            background: C.card,
            border: `1.5px dashed ${C.line}`,
            borderRadius: 16,
            padding: 34,
            textAlign: "center",
            color: C.ink2,
            fontSize: 14.5,
          }}
        >
          {t.progEmpty}
          <div style={{ marginTop: 16 }}>
            <Link
              href="/"
              style={{
                textDecoration: "none",
                display: "inline-block",
                border: "none",
                background: C.ink,
                color: "#fff",
                borderRadius: 10,
                padding: "11px 18px",
                fontSize: 14,
                fontWeight: 600,
                fontFamily: "'Bricolage Grotesque', sans-serif",
              }}
            >
              {t.tabRequest}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
            {programs.map((p) => (
              <ProgramCard key={p.id} program={p} />
            ))}
          </div>
          <p style={{ fontSize: 12.5, color: C.ink2, marginTop: 18 }}>{t.joinHint}</p>
        </>
      )}

      <div style={{ margin: "40px 0 18px" }}>
        <h2
          style={{
            fontFamily: "'Bricolage Grotesque', sans-serif",
            fontWeight: 800,
            fontSize: "clamp(20px, 3.2vw, 26px)",
            margin: "0 0 8px",
          }}
        >
          🎓 {t.graduatedTitle}
        </h2>
        <p style={{ fontSize: 13.5, lineHeight: 1.6, color: C.ink2, maxWidth: 600, margin: 0 }}>{t.graduatedIntro}</p>
      </div>

      {graduatedPrograms.length === 0 ? (
        <p style={{ fontSize: 13.5, color: C.ink2 }}>{t.graduatedEmpty}</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
          {graduatedPrograms.map((p) => (
            <div
              key={p.id}
              style={{
                background: C.card,
                border: `1.5px solid ${C.line}`,
                borderTop: `4px solid ${C.ochre}`,
                borderRadius: 16,
                padding: "18px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <span
                style={{
                  alignSelf: "flex-start",
                  background: C.ochreSoft,
                  color: C.ochre,
                  borderRadius: 999,
                  padding: "3px 10px",
                  fontSize: 11.5,
                  fontWeight: 700,
                }}
              >
                🎓 {t.graduatedBadge}
              </span>
              <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 17 }}>
                {lang === "fr" ? p.label_fr : p.label_en}
              </div>
              {p.description && <p style={{ fontSize: 13, color: C.ink, margin: 0 }}>{p.description}</p>}
              <div style={{ fontSize: 12.5, color: C.ink2 }}>
                {t.graduatedNote}{" "}
                {p.graduated_org_url ? (
                  <a href={p.graduated_org_url} target="_blank" rel="noreferrer" style={{ color: C.indigo, fontWeight: 700 }}>
                    {p.graduated_org_name}
                  </a>
                ) : (
                  <strong>{p.graduated_org_name}</strong>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
