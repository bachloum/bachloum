"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";
import { C } from "@/lib/theme";
import { LANGS } from "@/lib/constants";
import type { ProgramRow } from "@/lib/types";

export function ProgramCard({ program }: { program: ProgramRow }) {
  const { lang, t } = useLang();
  const label = lang === "fr" ? program.label_fr : program.label_en;

  return (
    <div
      style={{
        background: C.card,
        border: `1.5px solid ${C.line}`,
        borderTop: `4px solid ${C.green}`,
        borderRadius: 16,
        padding: "18px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span
          style={{
            background: C.greenSoft,
            color: C.green,
            borderRadius: 999,
            padding: "3px 10px",
            fontSize: 11.5,
            fontWeight: 700,
            letterSpacing: "0.04em",
          }}
        >
          ● {t.pilotBadge}
        </span>
        {program.category !== "manual" && (
          <Link
            href={`/?category=${encodeURIComponent(program.category)}`}
            style={{
              marginLeft: "auto",
              textDecoration: "none",
              border: "none",
              background: C.indigo,
              color: "#fff",
              borderRadius: 7,
              padding: "5px 12px",
              fontSize: 11.5,
              fontWeight: 700,
            }}
          >
            {t.joinBtn}
          </Link>
        )}
      </div>
      <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 18, lineHeight: 1.25 }}>
        {label}
      </div>
      {program.description && (
        <p style={{ fontSize: 13.5, lineHeight: 1.55, color: C.ink, margin: 0 }}>{program.description}</p>
      )}
      {program.pro && (
        <div style={{ fontSize: 12.5, color: C.ink2 }}>
          <strong style={{ color: C.ink }}>{t.byPro}:</strong> {program.pro}
        </div>
      )}
      {program.schedule && (
        <div style={{ fontSize: 12.5, color: C.ink2 }}>
          <strong style={{ color: C.ink }}>{t.schedLabel}:</strong> {program.schedule}
        </div>
      )}
      <div style={{ fontSize: 12.5, color: C.ink2, lineHeight: 1.7 }}>
        <div>
          <strong style={{ color: C.ink }}>{t.progTiers}:</strong> {Object.keys(program.tiers).join(" · ")}
        </div>
        <div>
          <strong style={{ color: C.ink }}>{t.progLangs}:</strong>{" "}
          {Object.keys(program.langs)
            .map((k) => (LANGS.find((l) => l.id === k) || { label: k }).label)
            .join(" · ")}
        </div>
        <div>
          <strong style={{ color: C.ink }}>{t.since}:</strong>{" "}
          {new Date(program.created_at).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB")}
        </div>
      </div>
    </div>
  );
}
