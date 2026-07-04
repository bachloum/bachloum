"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "./LangProvider";
import { C, inputStyle, sectionLabel } from "@/lib/theme";
import { LANGS, SOURCES, TIERS, groupRequests, PROPOSAL_CATEGORY_PREFIX } from "@/lib/constants";
import { launchPilot, closeProgram, addProgramManual, graduateProgram } from "@/app/admin/dashboard/actions";
import { signOut } from "@/app/admin/actions";
import type { JaambarCatalogRow, ProgramOrigin, ProgramRow, ProposalRow, RequestRow } from "@/lib/types";

export function AdminBoard({
  requests,
  programs,
  jaambarCatalog,
  acceptedProposals,
}: {
  requests: RequestRow[];
  programs: ProgramRow[];
  jaambarCatalog: JaambarCatalogRow[];
  acceptedProposals: ProposalRow[];
}) {
  const { lang, t } = useLang();
  const router = useRouter();

  const extraLabels = useMemo(() => {
    const map: Record<string, string> = {};
    acceptedProposals.forEach((p) => (map[PROPOSAL_CATEGORY_PREFIX + p.id] = p.title));
    return map;
  }, [acceptedProposals]);

  const jaambarCategories = useMemo(
    () => new Set(jaambarCatalog.filter((c) => c.active).map((c) => c.category)),
    [jaambarCatalog]
  );

  const groups = useMemo(() => groupRequests(requests, lang, extraLabels), [requests, lang, extraLabels]);

  const [draftKey, setDraftKey] = useState<string | null>(null);
  const [draftIsOverride, setDraftIsOverride] = useState(false);
  const [draftPro, setDraftPro] = useState("");
  const [draftDesc, setDraftDesc] = useState("");
  const [draftSched, setDraftSched] = useState("");
  const [busy, setBusy] = useState(false);

  const [graduateId, setGraduateId] = useState<string | null>(null);
  const [gradOrgName, setGradOrgName] = useState("Jaambar Academy");
  const [gradOrgUrl, setGradOrgUrl] = useState("https://jaambaracademy.org");

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [addName, setAddName] = useState("");
  const [addPro, setAddPro] = useState("");
  const [addDesc, setAddDesc] = useState("");
  const [addSched, setAddSched] = useState("");
  const [addTiers, setAddTiers] = useState<string[]>([]);
  const [addLangs, setAddLangs] = useState<string[]>([]);
  const [addStatus, setAddStatus] = useState<null | "missing" | "error">(null);

  async function doLaunch(groupKey: string) {
    setBusy(true);
    try {
      await launchPilot({
        groupKey,
        pro: draftPro.trim(),
        description: draftDesc.trim(),
        schedule: draftSched.trim(),
        allowOverride: draftIsOverride,
      });
      setDraftKey(null);
      setDraftIsOverride(false);
      setDraftPro("");
      setDraftDesc("");
      setDraftSched("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function doClose(id: string) {
    setBusy(true);
    try {
      await closeProgram(id);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function doGraduate(id: string) {
    setBusy(true);
    try {
      await graduateProgram(id, gradOrgName, gradOrgUrl);
      setGraduateId(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function doAddProgram() {
    if (!addName.trim()) {
      setAddStatus("missing");
      return;
    }
    setBusy(true);
    try {
      const res = await addProgramManual({
        name: addName,
        pro: addPro,
        description: addDesc,
        schedule: addSched,
        tiers: addTiers,
        langs: addLangs,
      });
      if (!res.ok) {
        setAddStatus(res.error === "missing" ? "missing" : "error");
        return;
      }
      setShowAdd(false);
      setAddName("");
      setAddPro("");
      setAddDesc("");
      setAddSched("");
      setAddTiers([]);
      setAddLangs([]);
      setAddStatus(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  function copyFeedbackLink(token: string, id: string) {
    const url = `${window.location.origin}/feedback/${token}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  }

  const originLabel: Record<ProgramOrigin, string> = {
    threshold: t.originThreshold,
    override: t.originOverride,
    manual: t.originManual,
  };

  const originStats = useMemo(() => {
    const origins: ProgramOrigin[] = ["threshold", "override", "manual"];
    return origins.map((o) => {
      const items = programs.filter((p) => p.origin === o);
      const graduated = items.filter((p) => p.status === "graduated").length;
      const closed = items.filter((p) => p.status === "closed").length;
      const pilot = items.filter((p) => p.status === "pilot").length;
      return { origin: o, total: items.length, graduated, closed, pilot };
    });
  }, [programs]);

  return (
    <section>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap", margin: "8px 0 22px" }}>
        <h1
          style={{
            fontFamily: "'Bricolage Grotesque', sans-serif",
            fontWeight: 800,
            fontSize: "clamp(24px, 4vw, 34px)",
            margin: 0,
          }}
        >
          {t.boardTitle}
        </h1>
        <span style={{ fontSize: 14, color: C.ink2 }}>
          {requests.length} {t.total}
        </span>
        <button
          onClick={() => signOut()}
          style={{
            marginLeft: "auto",
            border: `1.5px solid ${C.line}`,
            background: "#fff",
            color: C.ink2,
            borderRadius: 8,
            padding: "7px 12px",
            fontSize: 12.5,
            fontWeight: 600,
          }}
        >
          {t.logout}
        </button>
        <button
          onClick={() => setShowAdd(!showAdd)}
          style={{
            border: "none",
            background: showAdd ? C.ink2 : C.ink,
            color: "#fff",
            borderRadius: 8,
            padding: "7px 14px",
            fontSize: 12.5,
            fontWeight: 700,
          }}
        >
          {showAdd ? t.cancel : "+ " + t.addProgram}
        </button>
      </div>

      {showAdd && (
        <div
          style={{
            background: C.card,
            border: `1.5px solid ${C.ink}`,
            borderRadius: 16,
            padding: 22,
            marginBottom: 20,
            display: "grid",
            gap: 12,
          }}
        >
          <p style={{ ...sectionLabel, margin: 0 }}>{t.addProgram}</p>
          <input style={inputStyle} placeholder={t.addNamePh} value={addName} onChange={(e) => setAddName(e.target.value)} />
          <input style={inputStyle} placeholder={t.proLabel} value={addPro} onChange={(e) => setAddPro(e.target.value)} />
          <textarea
            style={{ ...inputStyle, minHeight: 64, resize: "vertical" }}
            placeholder={t.descLabel + " — " + t.descPh}
            value={addDesc}
            onChange={(e) => setAddDesc(e.target.value)}
          />
          <input
            style={inputStyle}
            placeholder={t.schedLabel + " — " + t.schedPh}
            value={addSched}
            onChange={(e) => setAddSched(e.target.value)}
          />
          <div>
            <p style={{ fontSize: 12, color: C.ink2, margin: "0 0 7px", fontWeight: 600 }}>{t.addTiersLabel}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {TIERS.map((tr) => {
                const on = addTiers.includes(tr.id);
                return (
                  <button
                    key={tr.id}
                    onClick={() => setAddTiers(on ? addTiers.filter((x) => x !== tr.id) : [...addTiers, tr.id])}
                    aria-pressed={on}
                    style={{
                      border: `1.5px solid ${on ? C.indigo : C.line}`,
                      background: on ? C.indigoSoft : "#fff",
                      color: on ? C.indigo : C.ink2,
                      borderRadius: 999,
                      padding: "6px 12px",
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    {tr.id}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p style={{ fontSize: 12, color: C.ink2, margin: "0 0 7px", fontWeight: 600 }}>{t.addLangsLabel}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {LANGS.map((l) => {
                const on = addLangs.includes(l.id);
                return (
                  <button
                    key={l.id}
                    onClick={() => setAddLangs(on ? addLangs.filter((x) => x !== l.id) : [...addLangs, l.id])}
                    aria-pressed={on}
                    style={{
                      border: `1.5px solid ${on ? C.indigo : C.line}`,
                      background: on ? C.indigoSoft : "#fff",
                      color: on ? C.indigo : C.ink2,
                      borderRadius: 999,
                      padding: "6px 12px",
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    {l.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              onClick={doAddProgram}
              disabled={busy}
              style={{
                background: C.green,
                color: "#fff",
                border: "none",
                borderRadius: 10,
                padding: "11px 18px",
                fontSize: 14,
                fontWeight: 700,
                opacity: busy ? 0.7 : 1,
              }}
            >
              {t.publish}
            </button>
            {addStatus === "missing" && <span style={{ color: C.red, fontSize: 13 }}>{t.addMissing}</span>}
            {addStatus === "error" && <span style={{ color: C.red, fontSize: 13 }}>{t.saveError}</span>}
          </div>
        </div>
      )}

      {groups.length === 0 ? (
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
          {t.boardEmpty}
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {groups.map((g) => {
            const n = g.items.length;
            const ready = n >= 3;
            const activeProgram = programs.find((p) => p.group_key === g.key && p.status === "pilot");
            const graduatedProgram = !activeProgram && programs.find((p) => p.group_key === g.key && p.status === "graduated");
            const isJaambar = jaambarCategories.has(g.category);
            const tierCounts: Record<string, number> = {};
            const langCounts: Record<string, number> = {};
            const routeCounts: Record<string, number> = {};
            const countryCounts: Record<string, number> = {};
            const srcCounts: Record<string, number> = {};
            const perspectiveCounts: Record<string, number> = {};
            g.items.forEach((r) => {
              tierCounts[r.tier] = (tierCounts[r.tier] || 0) + 1;
              langCounts[r.session_lang] = (langCounts[r.session_lang] || 0) + 1;
              routeCounts[r.route] = (routeCounts[r.route] || 0) + 1;
              if (r.country) countryCounts[r.country] = (countryCounts[r.country] || 0) + 1;
              if (r.source) srcCounts[r.source] = (srcCounts[r.source] || 0) + 1;
              if (r.perspective) perspectiveCounts[r.perspective] = (perspectiveCounts[r.perspective] || 0) + 1;
            });

            return (
              <div
                key={g.key}
                style={{
                  background: C.card,
                  border: `1.5px solid ${ready ? C.ochre : C.line}`,
                  borderRadius: 16,
                  padding: "18px 20px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 17 }}>
                    {g.label}
                  </span>
                  {isJaambar && (
                    <span
                      style={{
                        background: C.indigoSoft,
                        color: C.indigo,
                        borderRadius: 999,
                        padding: "3px 10px",
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {t.jaambar}
                    </span>
                  )}
                  {graduatedProgram && (
                    <span
                      style={{
                        background: C.greenSoft,
                        color: C.green,
                        borderRadius: 999,
                        padding: "3px 10px",
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      🎓 {t.graduatedBadge} — {graduatedProgram.graduated_org_name}
                    </span>
                  )}
                  {ready && !activeProgram && draftKey !== g.key && (
                    <button
                      onClick={() => {
                        setDraftKey(g.key);
                        setDraftIsOverride(false);
                        setDraftPro("");
                        setDraftDesc("");
                        setDraftSched("");
                      }}
                      style={{
                        background: C.ochre,
                        color: "#fff",
                        border: "none",
                        borderRadius: 999,
                        padding: "6px 14px",
                        fontSize: 12.5,
                        fontWeight: 700,
                        letterSpacing: "0.03em",
                      }}
                    >
                      ⚑ {t.launchBtn}
                    </button>
                  )}
                  {!ready && !activeProgram && draftKey !== g.key && (
                    <button
                      onClick={() => {
                        setDraftKey(g.key);
                        setDraftIsOverride(true);
                        setDraftPro("");
                        setDraftDesc("");
                        setDraftSched("");
                      }}
                      style={{
                        background: "#fff",
                        color: C.ink2,
                        border: `1.5px dashed ${C.line}`,
                        borderRadius: 999,
                        padding: "6px 14px",
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {t.overrideLaunchBtn}
                    </button>
                  )}
                  {activeProgram && (
                    <span
                      style={{
                        background: C.greenSoft,
                        color: C.green,
                        borderRadius: 999,
                        padding: "4px 11px",
                        fontSize: 12,
                        fontWeight: 700,
                        letterSpacing: "0.03em",
                      }}
                    >
                      ✓ {t.alreadyLaunched}
                    </span>
                  )}
                  <span style={{ marginLeft: "auto", fontSize: 13, color: C.ink2 }}>
                    {n} {t.requests}
                  </span>
                </div>

                <div style={{ display: "flex", gap: 5, margin: "12px 0 14px" }}>
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      style={{
                        height: 7,
                        flex: 1,
                        maxWidth: 90,
                        borderRadius: 99,
                        background: i < Math.min(n, 3) ? (ready ? C.ochre : C.indigo) : C.line,
                        transition: "background .2s",
                      }}
                    />
                  ))}
                  <span style={{ fontSize: 11.5, color: C.ink2, alignSelf: "center", marginLeft: 4 }}>
                    {Math.min(n, 3)} {t.ofThree}
                  </span>
                </div>

                <div style={{ display: "flex", gap: 22, flexWrap: "wrap", fontSize: 12.5, color: C.ink2 }}>
                  <span>
                    <strong style={{ color: C.ink }}>{t.tiersLabel}:</strong>{" "}
                    {Object.entries(tierCounts).map(([k, v]) => `${k}×${v}`).join("  ")}
                  </span>
                  <span>
                    <strong style={{ color: C.ink }}>{t.langsLabel}:</strong>{" "}
                    {Object.entries(langCounts)
                      .map(([k, v]) => `${(LANGS.find((l) => l.id === k) || { label: k }).label}×${v}`)
                      .join("  ")}
                  </span>
                  <span>
                    <strong style={{ color: C.ink }}>{t.routesLabel}:</strong>{" "}
                    {Object.entries(routeCounts).map(([k, v]) => `${t[k] ?? k}×${v}`).join("  ")}
                  </span>
                  {Object.keys(countryCounts).length > 0 && (
                    <span>
                      <strong style={{ color: C.ink }}>{t.countriesLabel}:</strong>{" "}
                      {Object.entries(countryCounts).map(([k, v]) => `${k}×${v}`).join("  ")}
                    </span>
                  )}
                  {Object.keys(srcCounts).length > 0 && (
                    <span>
                      <strong style={{ color: C.ink }}>{t.channelsLabel}:</strong>{" "}
                      {Object.entries(srcCounts)
                        .map(([k, v]) => `${(SOURCES.find((s) => s.id === k) || ({ [lang]: k } as any))[lang]}×${v}`)
                        .join("  ")}
                    </span>
                  )}
                  {Object.keys(perspectiveCounts).length > 0 && (
                    <span>
                      <strong style={{ color: C.ink }}>{t.perspectivesLabel}:</strong>{" "}
                      {Object.entries(perspectiveCounts).map(([k, v]) => `${k}×${v}`).join("  ")}
                    </span>
                  )}
                </div>

                {draftKey === g.key && !activeProgram && (
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${C.line}`, display: "grid", gap: 10 }}>
                    {draftIsOverride && (
                      <p style={{ fontSize: 12.5, color: C.ochre, margin: 0, fontWeight: 600 }}>{t.overrideConfirm}</p>
                    )}
                    <input style={inputStyle} placeholder={t.proLabel} value={draftPro} onChange={(e) => setDraftPro(e.target.value)} />
                    <textarea
                      style={{ ...inputStyle, minHeight: 64, resize: "vertical" }}
                      placeholder={t.descLabel + " — " + t.descPh}
                      value={draftDesc}
                      onChange={(e) => setDraftDesc(e.target.value)}
                    />
                    <input
                      style={inputStyle}
                      placeholder={t.schedLabel + " — " + t.schedPh}
                      value={draftSched}
                      onChange={(e) => setDraftSched(e.target.value)}
                    />
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => doLaunch(g.key)}
                        disabled={busy}
                        style={{
                          background: C.ochre,
                          color: "#fff",
                          border: "none",
                          borderRadius: 10,
                          padding: "10px 16px",
                          fontSize: 13.5,
                          fontWeight: 700,
                          opacity: busy ? 0.7 : 1,
                        }}
                      >
                        ⚑ {t.confirmLaunch}
                      </button>
                      <button
                        onClick={() => {
                          setDraftKey(null);
                          setDraftIsOverride(false);
                        }}
                        style={{
                          background: "#fff",
                          color: C.ink2,
                          border: `1.5px solid ${C.line}`,
                          borderRadius: 10,
                          padding: "10px 16px",
                          fontSize: 13.5,
                          fontWeight: 600,
                        }}
                      >
                        {t.cancel}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {programs.length > 0 && (
        <div style={{ marginTop: 30 }}>
          <p style={sectionLabel}>{t.progTitle}</p>
          <div style={{ display: "grid", gap: 10 }}>
            {programs.map((p) => (
              <div
                key={p.id}
                style={{
                  background: C.card,
                  border: `1px solid ${C.line}`,
                  borderRadius: 12,
                  padding: "12px 16px",
                  display: "grid",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <strong style={{ fontSize: 14 }}>{lang === "fr" ? p.label_fr : p.label_en}</strong>
                  <span
                    style={{
                      background:
                        p.status === "pilot" ? C.indigoSoft : p.status === "graduated" ? C.greenSoft : C.line,
                      color: p.status === "pilot" ? C.indigo : p.status === "graduated" ? C.green : C.ink2,
                      borderRadius: 999,
                      padding: "3px 9px",
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {p.status === "pilot" ? t.pilotBadge : p.status === "graduated" ? t.graduatedBadge : t.closeProg}
                  </span>
                  <span
                    style={{
                      background: "#fff",
                      border: `1px solid ${C.line}`,
                      color: C.ink2,
                      borderRadius: 999,
                      padding: "3px 9px",
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  >
                    {t.originLabel}: {originLabel[p.origin]}
                  </span>
                  {p.status === "graduated" && (
                    <span style={{ fontSize: 12, color: C.ink2 }}>
                      {t.graduatedNote} {p.graduated_org_name}
                    </span>
                  )}
                  <button
                    onClick={() => copyFeedbackLink(p.feedback_token, p.id)}
                    style={{
                      marginLeft: "auto",
                      border: `1px solid ${C.line}`,
                      background: "#fff",
                      color: C.ink2,
                      borderRadius: 7,
                      padding: "5px 11px",
                      fontSize: 11.5,
                      fontWeight: 600,
                    }}
                  >
                    {copiedId === p.id ? t.copied : t.copyLink}
                  </button>
                  {p.status === "pilot" && (
                    <>
                      <button
                        onClick={() => setGraduateId(graduateId === p.id ? null : p.id)}
                        disabled={busy}
                        style={{
                          border: `1px solid ${C.green}`,
                          background: "#fff",
                          color: C.green,
                          borderRadius: 7,
                          padding: "5px 11px",
                          fontSize: 11.5,
                          fontWeight: 600,
                        }}
                      >
                        🎓 {t.graduateBtn}
                      </button>
                      <button
                        onClick={() => doClose(p.id)}
                        disabled={busy}
                        style={{
                          border: `1px solid ${C.line}`,
                          background: "#fff",
                          color: C.ink2,
                          borderRadius: 7,
                          padding: "5px 11px",
                          fontSize: 11.5,
                          fontWeight: 600,
                        }}
                      >
                        {t.closeProg}
                      </button>
                    </>
                  )}
                </div>
                {graduateId === p.id && (
                  <div style={{ display: "grid", gap: 8, paddingTop: 8, borderTop: `1px solid ${C.line}` }}>
                    <input
                      style={inputStyle}
                      placeholder={t.graduateOrgName}
                      value={gradOrgName}
                      onChange={(e) => setGradOrgName(e.target.value)}
                    />
                    <input
                      style={inputStyle}
                      placeholder={t.graduateOrgUrl}
                      value={gradOrgUrl}
                      onChange={(e) => setGradOrgUrl(e.target.value)}
                    />
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => doGraduate(p.id)}
                        disabled={busy}
                        style={{
                          background: C.green,
                          color: "#fff",
                          border: "none",
                          borderRadius: 10,
                          padding: "9px 16px",
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        🎓 {t.confirmGraduate}
                      </button>
                      <button
                        onClick={() => setGraduateId(null)}
                        style={{
                          background: "#fff",
                          color: C.ink2,
                          border: `1.5px solid ${C.line}`,
                          borderRadius: 10,
                          padding: "9px 16px",
                          fontSize: 13,
                          fontWeight: 600,
                        }}
                      >
                        {t.cancel}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20 }}>
            <p style={sectionLabel}>{t.outcomesByOrigin}</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {originStats.map((s) => (
                <div
                  key={s.origin}
                  style={{
                    background: C.card,
                    border: `1px solid ${C.line}`,
                    borderRadius: 12,
                    padding: "10px 14px",
                    fontSize: 12.5,
                    color: C.ink2,
                    minWidth: 150,
                  }}
                >
                  <div style={{ fontWeight: 700, color: C.ink, marginBottom: 4 }}>{originLabel[s.origin]}</div>
                  <div>{s.total} total</div>
                  <div>
                    {s.pilot} {t.pilotBadge.toLowerCase()} · {s.graduated} {t.graduatedBadge.toLowerCase()} · {s.closed}{" "}
                    {t.closeProg.toLowerCase()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
