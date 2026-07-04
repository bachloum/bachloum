"use client";

import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";
import { C, inputStyle, sectionLabel } from "@/lib/theme";
import { LANGS, TIERS, type TierId } from "@/lib/constants";
import { countryNameFromCode } from "@/lib/countries";
import { PerspectiveField } from "./PerspectiveField";
import { submitProposal } from "@/app/actions/proposals";
import type { PerspectiveRow } from "@/lib/types";

export function ProposeForm({
  geoCountryCode,
  perspectives,
}: {
  geoCountryCode: string | null;
  perspectives: PerspectiveRow[];
}) {
  const { lang, t } = useLang();

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [country, setCountry] = useState("");
  const [countryAuto, setCountryAuto] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tiers, setTiers] = useState<TierId[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [perspective, setPerspective] = useState("");
  const [perspectiveDetail, setPerspectiveDetail] = useState("");
  const [selfFacilitate, setSelfFacilitate] = useState<boolean | null>(null);
  const [credentials, setCredentials] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<null | "missing" | "consent" | "saved" | "error">(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!countryAuto) return;
    const guess = countryNameFromCode(geoCountryCode, lang);
    if (guess) setCountry(guess);
  }, [geoCountryCode, lang, countryAuto]);

  async function submit() {
    if (!name.trim() || !contact.trim() || !title.trim()) {
      setStatus("missing");
      return;
    }
    if (!consent) {
      setStatus("consent");
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitProposal({
        name,
        contact,
        country,
        title,
        description,
        tiers,
        languages,
        perspective,
        perspectiveDetail,
        selfFacilitate: !!selfFacilitate,
        credentials,
        consent: true,
      });
      if (res.ok) {
        setStatus("saved");
        setName("");
        setContact("");
        setTitle("");
        setDescription("");
        setTiers([]);
        setLanguages([]);
        setSelfFacilitate(null);
        setCredentials("");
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
    <section style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 16, padding: 22 }}>
      <p style={sectionLabel}>1 · {t.stepWho}</p>
      <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
        <input style={inputStyle} placeholder={t.name} value={name} onChange={(e) => setName(e.target.value)} />
        <input style={inputStyle} placeholder={t.contact} value={contact} onChange={(e) => setContact(e.target.value)} />
        <input
          style={inputStyle}
          placeholder={t.country}
          value={country}
          onChange={(e) => {
            setCountry(e.target.value);
            setCountryAuto(false);
          }}
        />
      </div>

      <p style={sectionLabel}>2 · {t.proposeTitleField}</p>
      <input
        style={{ ...inputStyle, marginBottom: 14 }}
        placeholder={t.proposeTitlePh}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        style={{ ...inputStyle, minHeight: 90, resize: "vertical", marginBottom: 18 }}
        placeholder={t.proposeDescPh}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <p style={sectionLabel}>3 · {t.proposeTiersLabel}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 18 }}>
        {TIERS.map((tr) => {
          const on = tiers.includes(tr.id);
          return (
            <button
              key={tr.id}
              onClick={() => setTiers(on ? tiers.filter((x) => x !== tr.id) : [...tiers, tr.id])}
              aria-pressed={on}
              style={{
                border: `1.5px solid ${on ? C.indigo : C.line}`,
                background: on ? C.indigoSoft : "#fff",
                color: on ? C.indigo : C.ink2,
                borderRadius: 999,
                padding: "7px 13px",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {tr.id} · {tr[lang]}
            </button>
          );
        })}
      </div>

      <p style={sectionLabel}>4 · {t.proposeLangsLabel}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 18 }}>
        {LANGS.map((l) => {
          const on = languages.includes(l.id);
          return (
            <button
              key={l.id}
              onClick={() => setLanguages(on ? languages.filter((x) => x !== l.id) : [...languages, l.id])}
              aria-pressed={on}
              style={{
                border: `1.5px solid ${on ? C.indigo : C.line}`,
                background: on ? C.indigoSoft : "#fff",
                color: on ? C.indigo : C.ink2,
                borderRadius: 999,
                padding: "7px 13px",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {l.label}
            </button>
          );
        })}
      </div>

      <PerspectiveField
        perspectives={perspectives}
        value={perspective}
        onChange={setPerspective}
        detail={perspectiveDetail}
        onDetailChange={setPerspectiveDetail}
        step={`5 · ${t.perspectiveLabel}`}
      />

      <p style={sectionLabel}>6 · {t.selfFacilitateLabel}</p>
      <div style={{ display: "flex", gap: 7, marginBottom: 14 }}>
        {([true, false] as const).map((v) => (
          <button
            key={String(v)}
            onClick={() => setSelfFacilitate(v)}
            aria-pressed={selfFacilitate === v}
            style={{
              border: `1.5px solid ${selfFacilitate === v ? C.indigo : C.line}`,
              background: selfFacilitate === v ? C.indigoSoft : "#fff",
              color: selfFacilitate === v ? C.indigo : C.ink2,
              borderRadius: 999,
              padding: "7px 16px",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {v ? t.yes : t.no}
          </button>
        ))}
      </div>
      {selfFacilitate && (
        <textarea
          style={{ ...inputStyle, minHeight: 76, resize: "vertical", marginBottom: 18 }}
          placeholder={t.credentialsPh}
          value={credentials}
          onChange={(e) => setCredentials(e.target.value)}
        />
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
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ marginTop: 3 }} />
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
          opacity: submitting ? 0.7 : 1,
        }}
      >
        {t.proposeSubmit}
      </button>

      {status === "missing" && <p style={{ color: C.red, fontSize: 13, margin: "10px 0 0" }}>{t.proposeRequired}</p>}
      {status === "consent" && <p style={{ color: C.red, fontSize: 13, margin: "10px 0 0" }}>{t.consentRequired}</p>}
      {status === "saved" && <p style={{ color: C.green, fontSize: 13, margin: "10px 0 0" }}>{t.proposeSaved}</p>}
      {status === "error" && <p style={{ color: C.red, fontSize: 13, margin: "10px 0 0" }}>{t.proposeError}</p>}
    </section>
  );
}
