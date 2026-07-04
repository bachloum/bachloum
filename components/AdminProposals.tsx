"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "./LangProvider";
import { C, inputStyle } from "@/lib/theme";
import { TIERS, LANGS } from "@/lib/constants";
import { updateProposalStatus, updateProposalNotes, setProposalCatalogActive } from "@/app/admin/proposals/actions";
import type { ProposalRow, ProposalStatus } from "@/lib/types";

const STATUSES: ProposalStatus[] = ["new", "reviewing", "accepted", "rejected"];

export function AdminProposals({ proposals }: { proposals: ProposalRow[] }) {
  const { t } = useLang();
  const router = useRouter();
  const [filter, setFilter] = useState<ProposalStatus | "all">("all");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const statusLabel: Record<ProposalStatus, string> = {
    new: t.statusNew,
    reviewing: t.statusReviewing,
    accepted: t.statusAccepted,
    rejected: t.statusRejected,
  };

  const visible = filter === "all" ? proposals : proposals.filter((p) => p.status === filter);

  async function changeStatus(id: string, status: ProposalStatus) {
    setBusy(true);
    try {
      await updateProposalStatus(id, status);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function saveNotes(id: string) {
    setBusy(true);
    try {
      await updateProposalNotes(id, notesDraft[id] ?? "");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function toggleCatalog(id: string, active: boolean) {
    setBusy(true);
    try {
      await setProposalCatalogActive(id, active);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1
        style={{
          fontFamily: "'Bricolage Grotesque', sans-serif",
          fontWeight: 800,
          fontSize: "clamp(24px, 4vw, 34px)",
          margin: "0 0 16px",
        }}
      >
        {t.adminProposalsTitle}
      </h1>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 18 }}>
        {(["all", ...STATUSES] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            style={{
              border: `1.5px solid ${filter === f ? C.ink : C.line}`,
              background: filter === f ? C.ink : "#fff",
              color: filter === f ? "#fff" : C.ink2,
              borderRadius: 999,
              padding: "6px 13px",
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            {f === "all" ? "Tous / All" : statusLabel[f]}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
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
          {t.adminProposalsEmpty}
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {visible.map((p) => (
            <div key={p.id} style={{ background: C.card, border: `1.5px solid ${C.line}`, borderRadius: 16, padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
                <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 17 }}>
                  {p.title}
                </span>
                <span
                  style={{
                    background: C.indigoSoft,
                    color: C.indigo,
                    borderRadius: 999,
                    padding: "3px 10px",
                    fontSize: 11.5,
                    fontWeight: 700,
                  }}
                >
                  {statusLabel[p.status]}
                </span>
                {p.status === "accepted" && (
                  <span
                    style={{
                      background: p.catalog_active ? C.greenSoft : C.line,
                      color: p.catalog_active ? C.green : C.ink2,
                      borderRadius: 999,
                      padding: "3px 10px",
                      fontSize: 11.5,
                      fontWeight: 700,
                    }}
                  >
                    {p.catalog_active ? t.activeLabel : t.retireLabel}
                  </span>
                )}
                <span style={{ marginLeft: "auto", fontSize: 12, color: C.ink2 }}>
                  {new Date(p.created_at).toLocaleDateString()}
                </span>
              </div>

              {p.description && <p style={{ fontSize: 13.5, color: C.ink, margin: "0 0 10px" }}>{p.description}</p>}

              <div style={{ fontSize: 12.5, color: C.ink2, lineHeight: 1.8, marginBottom: 10 }}>
                <div>
                  <strong style={{ color: C.ink }}>{t.proposerLabel}:</strong> {p.name} · {p.contact}
                  {p.country ? ` · ${p.country}` : ""}
                </div>
                {p.tiers.length > 0 && (
                  <div>
                    <strong style={{ color: C.ink }}>{t.proposeTiersLabel}:</strong>{" "}
                    {p.tiers.map((tid) => TIERS.find((tr) => tr.id === tid)?.id || tid).join(" · ")}
                  </div>
                )}
                {p.languages.length > 0 && (
                  <div>
                    <strong style={{ color: C.ink }}>{t.proposeLangsLabel}:</strong>{" "}
                    {p.languages.map((lid) => (LANGS.find((l) => l.id === lid) || { label: lid }).label).join(" · ")}
                  </div>
                )}
                {p.perspective && (
                  <div>
                    <strong style={{ color: C.ink }}>{t.perspectiveLabel}:</strong> {p.perspective}
                    {p.perspective_detail ? ` — ${p.perspective_detail}` : ""}
                  </div>
                )}
                <div>
                  <strong style={{ color: C.ink }}>{t.wantsToFacilitate}:</strong> {p.self_facilitate ? t.yes : t.no}
                </div>
                {p.self_facilitate && p.credentials && (
                  <div>
                    <strong style={{ color: C.ink }}>{t.credentialsLabel}:</strong> {p.credentials}
                  </div>
                )}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    onClick={() => changeStatus(p.id, s)}
                    disabled={busy || p.status === s}
                    style={{
                      border: `1.5px solid ${p.status === s ? C.ink : C.line}`,
                      background: p.status === s ? C.ink : "#fff",
                      color: p.status === s ? "#fff" : C.ink2,
                      borderRadius: 999,
                      padding: "5px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      opacity: busy ? 0.7 : 1,
                    }}
                  >
                    {statusLabel[s]}
                  </button>
                ))}
                {p.status === "accepted" && (
                  <button
                    onClick={() => toggleCatalog(p.id, !p.catalog_active)}
                    disabled={busy}
                    style={{
                      border: `1.5px solid ${C.line}`,
                      background: "#fff",
                      color: C.ink2,
                      borderRadius: 999,
                      padding: "5px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {p.catalog_active ? t.retireLabel : t.reactivateLabel}
                  </button>
                )}
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                <textarea
                  style={{ ...inputStyle, minHeight: 50, resize: "vertical", flex: 1 }}
                  placeholder={t.notesPh}
                  defaultValue={p.internal_notes}
                  onChange={(e) => setNotesDraft((d) => ({ ...d, [p.id]: e.target.value }))}
                />
                <button
                  onClick={() => saveNotes(p.id)}
                  disabled={busy}
                  style={{
                    border: `1px solid ${C.line}`,
                    background: "#fff",
                    color: C.ink2,
                    borderRadius: 8,
                    padding: "8px 14px",
                    fontSize: 12.5,
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {t.saveChanges}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
