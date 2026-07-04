"use client";

import { useLang } from "./LangProvider";
import { C } from "@/lib/theme";

export function ProposeHero() {
  const { t } = useLang();
  return (
    <div style={{ margin: "8px 0 26px" }}>
      <h1
        style={{
          fontFamily: "'Bricolage Grotesque', sans-serif",
          fontWeight: 800,
          fontSize: "clamp(24px, 4vw, 34px)",
          margin: "0 0 10px",
        }}
      >
        {t.proposeTitle}
      </h1>
      <p style={{ fontSize: 14.5, lineHeight: 1.6, color: C.ink2, maxWidth: 600, margin: 0 }}>{t.proposeIntro}</p>
    </div>
  );
}
