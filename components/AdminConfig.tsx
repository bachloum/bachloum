"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "./LangProvider";
import { C, inputStyle, sectionLabel } from "@/lib/theme";
import { CATEGORIES } from "@/lib/constants";
import { updateJaambarEntry, addJaambarEntry, updatePerspective, addPerspective } from "@/app/admin/config/actions";
import type { JaambarCatalogRow, PerspectiveRow } from "@/lib/types";

export function AdminConfig({
  jaambarCatalog,
  perspectives,
}: {
  jaambarCatalog: JaambarCatalogRow[];
  perspectives: PerspectiveRow[];
}) {
  const { t } = useLang();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const [catalogDrafts, setCatalogDrafts] = useState<Record<string, { label_fr: string; label_en: string; active: boolean }>>(
    Object.fromEntries(jaambarCatalog.map((c) => [c.id, { label_fr: c.label_fr, label_en: c.label_en, active: c.active }]))
  );
  const [newCategory, setNewCategory] = useState("");
  const [newLabelFr, setNewLabelFr] = useState("");
  const [newLabelEn, setNewLabelEn] = useState("");

  const [perspectiveDrafts, setPerspectiveDrafts] = useState<
    Record<string, { label_fr: string; label_en: string; org_url: string; status: "active" | "coming_soon"; sort_order: number }>
  >(
    Object.fromEntries(
      perspectives.map((p) => [
        p.id,
        { label_fr: p.label_fr, label_en: p.label_en, org_url: p.org_url, status: p.status, sort_order: p.sort_order },
      ])
    )
  );
  const [newPersp, setNewPersp] = useState({ id: "", label_fr: "", label_en: "", org_url: "", status: "coming_soon" as const, sort_order: 10 });

  const usedCategories = new Set(jaambarCatalog.map((c) => c.category));
  const availableCategories = CATEGORIES.filter((c) => c.id !== "other" && !usedCategories.has(c.id));

  async function saveCatalog(id: string) {
    const d = catalogDrafts[id];
    setBusy(true);
    try {
      await updateJaambarEntry(id, d);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function submitNewCatalog() {
    setBusy(true);
    try {
      await addJaambarEntry({ category: newCategory, label_fr: newLabelFr, label_en: newLabelEn });
      setNewCategory("");
      setNewLabelFr("");
      setNewLabelEn("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function savePerspective(id: string) {
    const d = perspectiveDrafts[id];
    setBusy(true);
    try {
      await updatePerspective(id, d);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function submitNewPerspective() {
    setBusy(true);
    try {
      await addPerspective(newPersp);
      setNewPersp({ id: "", label_fr: "", label_en: "", org_url: "", status: "coming_soon", sort_order: 10 });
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
          margin: "0 0 20px",
        }}
      >
        {t.configTitle}
      </h1>

      <p style={sectionLabel}>{t.catalogTitle}</p>
      <p style={{ fontSize: 13, color: C.ink2, margin: "0 0 14px", maxWidth: 640 }}>{t.catalogHint}</p>

      <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
        {jaambarCatalog.map((c) => {
          const d = catalogDrafts[c.id];
          return (
            <div key={c.id} style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 12, padding: 14, display: "grid", gap: 8 }}>
              <div style={{ fontSize: 12, color: C.ink2 }}>
                <code>{c.category}</code>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  style={{ ...inputStyle, flex: 1, minWidth: 160 }}
                  value={d.label_fr}
                  onChange={(e) => setCatalogDrafts((s) => ({ ...s, [c.id]: { ...s[c.id], label_fr: e.target.value } }))}
                />
                <input
                  style={{ ...inputStyle, flex: 1, minWidth: 160 }}
                  value={d.label_en}
                  onChange={(e) => setCatalogDrafts((s) => ({ ...s, [c.id]: { ...s[c.id], label_en: e.target.value } }))}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={d.active}
                    onChange={(e) => setCatalogDrafts((s) => ({ ...s, [c.id]: { ...s[c.id], active: e.target.checked } }))}
                  />
                  {t.activeLabel}
                </label>
                <button
                  onClick={() => saveCatalog(c.id)}
                  disabled={busy}
                  style={{ marginLeft: "auto", border: `1px solid ${C.line}`, background: "#fff", color: C.ink2, borderRadius: 8, padding: "6px 14px", fontSize: 12.5, fontWeight: 600 }}
                >
                  {t.saveChanges}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {availableCategories.length > 0 && (
        <div style={{ background: C.card, border: `1.5px dashed ${C.line}`, borderRadius: 12, padding: 14, display: "grid", gap: 8, marginBottom: 30 }}>
          <select style={inputStyle} value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
            <option value="">—</option>
            {availableCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} — {c.fr}
              </option>
            ))}
          </select>
          <input style={inputStyle} placeholder="Label FR" value={newLabelFr} onChange={(e) => setNewLabelFr(e.target.value)} />
          <input style={inputStyle} placeholder="Label EN" value={newLabelEn} onChange={(e) => setNewLabelEn(e.target.value)} />
          <button
            onClick={submitNewCatalog}
            disabled={busy || !newCategory || !newLabelFr}
            style={{ background: C.green, color: "#fff", border: "none", borderRadius: 10, padding: "9px 16px", fontSize: 13.5, fontWeight: 700 }}
          >
            + {t.catalogTitle}
          </button>
        </div>
      )}

      <p style={sectionLabel}>{t.perspectivesLabel}</p>
      <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
        {perspectives.map((p) => {
          const d = perspectiveDrafts[p.id];
          return (
            <div key={p.id} style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 12, padding: 14, display: "grid", gap: 8 }}>
              <div style={{ fontSize: 12, color: C.ink2 }}>
                <code>{p.id}</code>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  style={{ ...inputStyle, flex: 1, minWidth: 160 }}
                  value={d.label_fr}
                  onChange={(e) => setPerspectiveDrafts((s) => ({ ...s, [p.id]: { ...s[p.id], label_fr: e.target.value } }))}
                />
                <input
                  style={{ ...inputStyle, flex: 1, minWidth: 160 }}
                  value={d.label_en}
                  onChange={(e) => setPerspectiveDrafts((s) => ({ ...s, [p.id]: { ...s[p.id], label_en: e.target.value } }))}
                />
              </div>
              <input
                style={inputStyle}
                placeholder="https://…"
                value={d.org_url}
                onChange={(e) => setPerspectiveDrafts((s) => ({ ...s, [p.id]: { ...s[p.id], org_url: e.target.value } }))}
              />
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <select
                  style={{ ...inputStyle, width: "auto" }}
                  value={d.status}
                  onChange={(e) =>
                    setPerspectiveDrafts((s) => ({ ...s, [p.id]: { ...s[p.id], status: e.target.value as "active" | "coming_soon" } }))
                  }
                >
                  <option value="active">Active</option>
                  <option value="coming_soon">{t.comingSoonTag}</option>
                </select>
                <input
                  type="number"
                  style={{ ...inputStyle, width: 90 }}
                  value={d.sort_order}
                  onChange={(e) =>
                    setPerspectiveDrafts((s) => ({ ...s, [p.id]: { ...s[p.id], sort_order: Number(e.target.value) } }))
                  }
                />
                <button
                  onClick={() => savePerspective(p.id)}
                  disabled={busy}
                  style={{ marginLeft: "auto", border: `1px solid ${C.line}`, background: "#fff", color: C.ink2, borderRadius: 8, padding: "6px 14px", fontSize: 12.5, fontWeight: 600 }}
                >
                  {t.saveChanges}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ background: C.card, border: `1.5px dashed ${C.line}`, borderRadius: 12, padding: 14, display: "grid", gap: 8 }}>
        <input style={inputStyle} placeholder="id (slug)" value={newPersp.id} onChange={(e) => setNewPersp((s) => ({ ...s, id: e.target.value }))} />
        <input style={inputStyle} placeholder="Label FR" value={newPersp.label_fr} onChange={(e) => setNewPersp((s) => ({ ...s, label_fr: e.target.value }))} />
        <input style={inputStyle} placeholder="Label EN" value={newPersp.label_en} onChange={(e) => setNewPersp((s) => ({ ...s, label_en: e.target.value }))} />
        <input style={inputStyle} placeholder="https://…" value={newPersp.org_url} onChange={(e) => setNewPersp((s) => ({ ...s, org_url: e.target.value }))} />
        <button
          onClick={submitNewPerspective}
          disabled={busy || !newPersp.id || !newPersp.label_fr}
          style={{ background: C.green, color: "#fff", border: "none", borderRadius: 10, padding: "9px 16px", fontSize: 13.5, fontWeight: 700 }}
        >
          + {t.addPerspective}
        </button>
      </div>
    </section>
  );
}
