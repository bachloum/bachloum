"use client";

import { useEffect, useMemo, useState } from "react";
import { useLang } from "./LangProvider";
import { PerspectiveField } from "./PerspectiveField";
import { C, inputStyle, sectionLabel } from "@/lib/theme";
import {
  LANGS,
  SOURCES,
  TIERS,
  TIER_DEFAULTS,
  buildCategoryOptions,
  routeFor,
  type AcceptedProposal,
  type Source,
  type TierId,
} from "@/lib/constants";
import { countryNameFromCode } from "@/lib/countries";
import { submitRequest } from "@/app/actions/requests";
import type { JaambarCatalogRow, PerspectiveRow } from "@/lib/types";

export function RequestForm({
  geoCountryCode,
  category,
  setCategory,
  jaambarCatalog,
  acceptedProposals,
  perspectives,
}: {
  geoCountryCode: string | null;
  category: string | null;
  setCategory: (c: string | null) => void;
  jaambarCatalog: JaambarCatalogRow[];
  acceptedProposals: AcceptedProposal[];
  perspectives: PerspectiveRow[];
}) {
  const { lang, t } = useLang();

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [tier, setTier] = useState<TierId | null>(null);
  const [detail, setDetail] = useState("");
  const [country, setCountry] = useState("");
  const [countryAuto, setCountryAuto] = useState(true);
  const [source, setSource] = useState<Source>("online");
  const [sessionLang, setSessionLang] = useState("fr");
  const [perspective, setPerspective] = useState(
    perspectives.find((p) => p.is_default)?.id ?? ""
  );
  const [perspectiveDetail, setPerspectiveDetail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<null | "missing" | "saved" | "error" | "consent">(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!countryAuto) return;
    const guess = countryNameFromCode(geoCountryCode, lang);
    if (guess) setCountry(guess);
  }, [geoCountryCode, lang, countryAuto]);

  const categoryOptions = useMemo(() => buildCategoryOptions(acceptedProposals), [acceptedProposals]);
  const jaambarCategories = useMemo(
    () => new Set(jaambarCatalog.filter((c) => c.active).map((c) => c.category)),
    [jaambarCatalog]
  );
  const proposalTiers = useMemo(
    () => acceptedProposals.map((p) => ({ id: p.categoryId, tiers: p.tiers })),
    [acceptedProposals]
  );

  const route = useMemo(
    () => routeFor(tier, category, { jaambarCategories, proposalTiers }),
    [tier, category, jaambarCategories, proposalTiers]
  );
  const jaambarEntry = category ? jaambarCatalog.find((c) => c.category === category) : undefined;

  const routeMeta = route
    ? {
        core: { color: C.green, bg: C.greenSoft, msg: t.routeCore },
        redirect: { color: C.indigo, bg: C.indigoSoft, msg: t.routeRedirect },
        external: { color: C.ochre, bg: C.ochreSoft, msg: t.routeExternal },
        jaambar: { color: C.indigo, bg: C.indigoSoft, msg: t.routeJaambar },
      }[route]
    : null;

  async function submit() {
    if (!name.trim() || !contact.trim() || !tier || !category) {
      setStatus("missing");
      return;
    }
    if (!consent) {
      setStatus("consent");
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitRequest({
        name,
        contact,
        tier,
        category,
        detail,
        country,
        source,
        sessionLang,
        perspective,
        perspectiveDetail,
        consent: true,
      });
      if (res.ok) {
        setStatus("saved");
        setName("");
        setContact("");
        setDetail("");
        setCategory(null);
        setConsent(false);
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 18,
          alignItems: "start",
        }}
      >
        {/* ---- left card: identity + tier ladder ---- */}
        <section style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 16, padding: 22 }}>
          <p style={sectionLabel}>1 · {t.stepWho}</p>
          <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
            <input style={inputStyle} placeholder={t.name} value={name} onChange={(e) => setName(e.target.value)} />
            <input
              style={inputStyle}
              placeholder={t.contact}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
            <div>
              <input
                style={inputStyle}
                placeholder={t.country}
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setCountryAuto(false);
                }}
              />
              {countryAuto && country && (
                <p style={{ fontSize: 11.5, color: C.ink2, margin: "5px 2px 0" }}>
                  {t.country} : {t.countryAuto}
                </p>
              )}
            </div>
          </div>

          <div style={{ display: "grid", gap: 6 }}>
            {TIERS.map((tr, i) => {
              const active = tier === tr.id;
              return (
                <button
                  key={tr.id}
                  onClick={() => setTier(tr.id)}
                  aria-pressed={active}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    textAlign: "left",
                    border: `1.5px solid ${active ? C.indigo : C.line}`,
                    background: active ? C.indigoSoft : "#fff",
                    borderRadius: 10,
                    padding: "10px 12px",
                    transition: "all .12s",
                    marginLeft: i * 6,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Bricolage Grotesque', sans-serif",
                      fontWeight: 800,
                      fontSize: 15,
                      color: active ? C.indigo : C.ink2,
                      width: 26,
                    }}
                  >
                    {tr.id}
                  </span>
                  <span style={{ fontSize: 14, fontWeight: active ? 600 : 400 }}>{tr[lang]}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ---- right card: request ---- */}
        <section style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 16, padding: 22 }}>
          <p style={sectionLabel}>2 · {t.stepWhat}</p>

          {tier && (
            <p style={{ fontSize: 12.5, color: C.ink2, margin: "0 0 10px" }}>
              {t.defaultsHint} :{" "}
              <strong style={{ color: C.green }}>
                {TIER_DEFAULTS[tier]
                  .map((cid) => categoryOptions.find((c) => c.id === cid)?.[lang])
                  .filter(Boolean)
                  .join(" · ")}
              </strong>
            </p>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
            {categoryOptions.map((c) => {
              const active = category === c.id;
              const isDefault = !!tier && TIER_DEFAULTS[tier].includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  aria-pressed={active}
                  style={{
                    border: `1.5px solid ${active ? C.ink : isDefault ? C.green : C.line}`,
                    background: active ? C.ink : "#fff",
                    color: active ? "#fff" : isDefault ? C.green : C.ink2,
                    borderRadius: 999,
                    padding: "7px 13px",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {c[lang]}
                </button>
              );
            })}
          </div>

          <textarea
            style={{ ...inputStyle, minHeight: 76, resize: "vertical", marginBottom: 14 }}
            placeholder={t.detailPh}
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
          />

          <p style={sectionLabel}>3 · {t.stepLang}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 18 }}>
            {LANGS.map((l) => (
              <button
                key={l.id}
                onClick={() => setSessionLang(l.id)}
                aria-pressed={sessionLang === l.id}
                style={{
                  border: `1.5px solid ${sessionLang === l.id ? C.indigo : C.line}`,
                  background: sessionLang === l.id ? C.indigoSoft : "#fff",
                  color: sessionLang === l.id ? C.indigo : C.ink2,
                  borderRadius: 999,
                  padding: "7px 13px",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {l.label}
              </button>
            ))}
          </div>

          <PerspectiveField
            perspectives={perspectives}
            value={perspective}
            onChange={setPerspective}
            detail={perspectiveDetail}
            onDetailChange={setPerspectiveDetail}
            step={`4 · ${t.perspectiveLabel}`}
          />

          <p style={sectionLabel}>5 · {t.sourceLabel}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 6 }}>
            {SOURCES.map((s) => (
              <button
                key={s.id}
                onClick={() => setSource(s.id)}
                aria-pressed={source === s.id}
                style={{
                  border: `1.5px solid ${source === s.id ? C.indigo : C.line}`,
                  background: source === s.id ? C.indigoSoft : "#fff",
                  color: source === s.id ? C.indigo : C.ink2,
                  borderRadius: 999,
                  padding: "7px 13px",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {s[lang]}
              </button>
            ))}
          </div>
          <p style={{ fontSize: 11.5, color: C.ink2, margin: "0 0 18px" }}>{t.sourceHint}</p>

          {route && routeMeta && (
            <div
              style={{
                background: routeMeta.bg,
                border: `1px solid ${routeMeta.color}33`,
                color: routeMeta.color,
                borderRadius: 10,
                padding: "11px 13px",
                fontSize: 13.5,
                lineHeight: 1.5,
                marginBottom: 16,
              }}
            >
              {routeMeta.msg}
              {route === "jaambar" && (
                <div style={{ marginTop: 6 }}>
                  <a href={jaambarEntry?.org_url || "https://jaambaracademy.org"} target="_blank" rel="noreferrer" style={{ color: routeMeta.color, fontWeight: 700 }}>
                    {t.jaambarLinkText} →
                  </a>
                </div>
              )}
            </div>
          )}

          <div
            style={{
              background: C.paper,
              border: `1px solid ${C.line}`,
              borderRadius: 10,
              padding: "12px 13px",
              marginBottom: 14,
            }}
          >
            <p style={{ fontSize: 11.5, fontWeight: 700, color: C.ink, margin: "0 0 6px" }}>{t.privacyTitle}</p>
            <p style={{ fontSize: 12, lineHeight: 1.55, color: C.ink2, margin: "0 0 10px" }}>{t.privacy}</p>
            <label style={{ display: "flex", gap: 9, alignItems: "flex-start", fontSize: 12.5, color: C.ink }}>
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                style={{ marginTop: 3 }}
              />
              <span>{t.consentLabel}</span>
            </label>
          </div>

          <button
            onClick={submit}
            disabled={submitting}
            style={{
              width: "100%",
              border: "none",
              background: C.ink,
              color: "#fff",
              borderRadius: 12,
              padding: "14px 16px",
              fontSize: 15,
              fontWeight: 600,
              fontFamily: "'Bricolage Grotesque', sans-serif",
              letterSpacing: "0.01em",
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {t.submit}
          </button>

          {status === "missing" && <p style={{ color: C.red, fontSize: 13, margin: "10px 0 0" }}>{t.required}</p>}
          {status === "consent" && (
            <p style={{ color: C.red, fontSize: 13, margin: "10px 0 0" }}>{t.consentRequired}</p>
          )}
          {status === "saved" && <p style={{ color: C.green, fontSize: 13, margin: "10px 0 0" }}>{t.saved}</p>}
          {status === "error" && <p style={{ color: C.red, fontSize: 13, margin: "10px 0 0" }}>{t.saveError}</p>}
        </section>
      </div>
    </>
  );
}
