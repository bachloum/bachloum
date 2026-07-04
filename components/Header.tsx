"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "./LangProvider";
import { C } from "@/lib/theme";

export function Header() {
  const { lang, setLang, t } = useLang();
  const pathname = usePathname();

  const tabs = [
    { href: "/", label: t.tabRequest },
    { href: "/propose", label: t.tabPropose },
    { href: "/programs", label: t.tabPrograms },
  ];

  return (
    <header
      style={{
        maxWidth: 880,
        margin: "0 auto",
        padding: "26px 20px 0",
        display: "flex",
        alignItems: "center",
        gap: 14,
        flexWrap: "wrap",
      }}
    >
      <div style={{ marginRight: "auto" }}>
        <Link href="/" style={{ textDecoration: "none", color: "inherit" }}>
          <div
            style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 800,
              fontSize: 26,
              lineHeight: 1,
            }}
          >
            {t.brand}
            <span style={{ color: C.ochre }}>.</span>
          </div>
        </Link>
        <div style={{ fontSize: 12, color: C.ink2, marginTop: 3 }}>{t.sub}</div>
      </div>

      <nav
        style={{
          display: "flex",
          gap: 6,
          background: "#fff",
          padding: 4,
          borderRadius: 12,
          border: `1px solid ${C.line}`,
        }}
      >
        {tabs.map((v) => {
          const active = pathname === v.href;
          return (
            <Link
              key={v.href}
              href={v.href}
              style={{
                textDecoration: "none",
                border: "none",
                borderRadius: 9,
                padding: "8px 14px",
                fontSize: 13.5,
                fontWeight: 600,
                background: active ? C.ink : "transparent",
                color: active ? "#fff" : C.ink2,
                transition: "background .15s",
              }}
            >
              {v.label}
            </Link>
          );
        })}
        <Link
          href="/admin"
          style={{
            textDecoration: "none",
            border: "none",
            borderRadius: 9,
            padding: "8px 14px",
            fontSize: 13.5,
            fontWeight: 600,
            background: pathname?.startsWith("/admin") ? C.ink : "transparent",
            color: pathname?.startsWith("/admin") ? "#fff" : C.ink2,
          }}
        >
          Admin
        </Link>
      </nav>

      <div style={{ display: "flex", gap: 4 }}>
        {(["fr", "en"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            aria-pressed={lang === l}
            style={{
              border: `1.5px solid ${lang === l ? C.ink : C.line}`,
              background: lang === l ? C.ink : "#fff",
              color: lang === l ? "#fff" : C.ink2,
              borderRadius: 8,
              padding: "6px 10px",
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>
    </header>
  );
}
