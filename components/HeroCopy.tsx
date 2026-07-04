"use client";

import { useLang } from "./LangProvider";
import { C } from "@/lib/theme";

export function HeroCopy() {
  const { t } = useLang();
  return (
    <div style={{ margin: "8px 0 30px" }}>
      <h1
        style={{
          fontFamily: "'Bricolage Grotesque', sans-serif",
          fontWeight: 800,
          fontSize: "clamp(26px, 4.6vw, 40px)",
          lineHeight: 1.12,
          margin: "0 0 12px",
          maxWidth: 640,
        }}
      >
        {t.heroTitle}
      </h1>
      <p style={{ fontSize: 15.5, lineHeight: 1.6, color: C.ink2, maxWidth: 620, margin: 0 }}>{t.heroBody}</p>
    </div>
  );
}
