"use client";

import { useLang } from "./LangProvider";
import { C, inputStyle, sectionLabel } from "@/lib/theme";
import type { PerspectiveRow } from "@/lib/types";

export function PerspectiveField({
  perspectives,
  value,
  onChange,
  detail,
  onDetailChange,
  step,
}: {
  perspectives: PerspectiveRow[];
  value: string;
  onChange: (v: string) => void;
  detail: string;
  onDetailChange: (v: string) => void;
  step?: string;
}) {
  const { lang, t } = useLang();
  const sorted = [...perspectives].sort((a, b) => a.sort_order - b.sort_order);
  const selected = sorted.find((p) => p.id === value);

  return (
    <div style={{ marginBottom: 18 }}>
      {step && <p style={sectionLabel}>{step}</p>}
      <select
        style={{ ...inputStyle, marginBottom: 6 }}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">—</option>
        {sorted.map((p) => (
          <option key={p.id} value={p.id}>
            {p[lang === "fr" ? "label_fr" : "label_en"]}
            {p.status === "coming_soon" ? ` (${t.comingSoonTag})` : ""}
          </option>
        ))}
      </select>
      {selected?.id === "other" && (
        <input
          style={inputStyle}
          placeholder={t.perspectiveOtherPh}
          value={detail}
          onChange={(e) => onDetailChange(e.target.value)}
        />
      )}
      {selected?.org_url && (
        <a
          href={selected.org_url}
          target="_blank"
          rel="noreferrer"
          style={{ fontSize: 12, color: C.indigo, display: "inline-block", marginTop: 6 }}
        >
          {t.jaambarLinkText} →
        </a>
      )}
    </div>
  );
}
