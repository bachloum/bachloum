"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "./LangProvider";
import { C } from "@/lib/theme";

export function AdminNav() {
  const { t } = useLang();
  const pathname = usePathname();

  const tabs = [
    { href: "/admin/dashboard", label: t.tabDashboard },
    { href: "/admin/proposals", label: t.tabProposals },
    { href: "/admin/config", label: t.tabConfig },
  ];

  return (
    <nav style={{ display: "flex", gap: 6, marginBottom: 20 }}>
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            style={{
              textDecoration: "none",
              border: `1.5px solid ${active ? C.ink : C.line}`,
              background: active ? C.ink : "#fff",
              color: active ? "#fff" : C.ink2,
              borderRadius: 999,
              padding: "6px 14px",
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
