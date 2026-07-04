"use client";

import { useState } from "react";
import { useLang } from "./LangProvider";
import { C, inputStyle } from "@/lib/theme";
import { submitFeedback } from "@/app/actions/feedback";

export function FeedbackForm({
  token,
  programLabelFr,
  programLabelEn,
}: {
  token: string;
  programLabelFr: string;
  programLabelEn: string;
}) {
  const { lang, t } = useLang();
  const programLabel = lang === "fr" ? programLabelFr : programLabelEn;
  const [rating, setRating] = useState<number | null>(null);
  const [wouldRecommend, setWouldRecommend] = useState<boolean | null>(null);
  const [worked, setWorked] = useState("");
  const [missing, setMissing] = useState("");
  const [nextSuggestion, setNextSuggestion] = useState("");
  const [status, setStatus] = useState<null | "missing" | "saved" | "error">(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (!rating || wouldRecommend === null) {
      setStatus("missing");
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitFeedback({
        token,
        rating,
        wouldRecommend,
        worked,
        missing,
        nextSuggestion,
      });
      setStatus(res.ok ? "saved" : "error");
    } catch {
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "saved") {
    return (
      <section style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 16, padding: 22, textAlign: "center" }}>
        <p style={{ color: C.green, fontSize: 15, fontWeight: 600, margin: 0 }}>{t.feedbackSaved}</p>
      </section>
    );
  }

  return (
    <section style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 16, padding: 22 }}>
      <p style={{ fontSize: 13, color: C.ink2, margin: "0 0 4px" }}>{programLabel}</p>
      <p style={{ fontSize: 14.5, color: C.ink, margin: "0 0 18px" }}>{t.feedbackIntro}</p>

      <p style={{ fontSize: 13, fontWeight: 600, color: C.ink, margin: "0 0 8px" }}>{t.ratingLabel}</p>
      <div style={{ display: "flex", gap: 7, marginBottom: 18 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => setRating(n)}
            aria-pressed={rating === n}
            style={{
              border: `1.5px solid ${rating === n ? C.indigo : C.line}`,
              background: rating === n ? C.indigoSoft : "#fff",
              color: rating === n ? C.indigo : C.ink2,
              borderRadius: 10,
              width: 42,
              height: 42,
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            {n}
          </button>
        ))}
      </div>

      <p style={{ fontSize: 13, fontWeight: 600, color: C.ink, margin: "0 0 8px" }}>{t.recommendLabel}</p>
      <div style={{ display: "flex", gap: 7, marginBottom: 18 }}>
        {([true, false] as const).map((v) => (
          <button
            key={String(v)}
            onClick={() => setWouldRecommend(v)}
            aria-pressed={wouldRecommend === v}
            style={{
              border: `1.5px solid ${wouldRecommend === v ? C.indigo : C.line}`,
              background: wouldRecommend === v ? C.indigoSoft : "#fff",
              color: wouldRecommend === v ? C.indigo : C.ink2,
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

      <p style={{ fontSize: 13, fontWeight: 600, color: C.ink, margin: "0 0 8px" }}>{t.workedLabel}</p>
      <textarea
        style={{ ...inputStyle, minHeight: 64, resize: "vertical", marginBottom: 14 }}
        value={worked}
        onChange={(e) => setWorked(e.target.value)}
      />

      <p style={{ fontSize: 13, fontWeight: 600, color: C.ink, margin: "0 0 8px" }}>{t.missingLabel}</p>
      <textarea
        style={{ ...inputStyle, minHeight: 64, resize: "vertical", marginBottom: 14 }}
        value={missing}
        onChange={(e) => setMissing(e.target.value)}
      />

      <p style={{ fontSize: 13, fontWeight: 600, color: C.ink, margin: "0 0 8px" }}>{t.nextLabel}</p>
      <textarea
        style={{ ...inputStyle, minHeight: 56, resize: "vertical", marginBottom: 18 }}
        value={nextSuggestion}
        onChange={(e) => setNextSuggestion(e.target.value)}
      />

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
        {t.feedbackSubmit}
      </button>

      {status === "missing" && <p style={{ color: C.red, fontSize: 13, margin: "10px 0 0" }}>{t.required}</p>}
      {status === "error" && <p style={{ color: C.red, fontSize: 13, margin: "10px 0 0" }}>{t.feedbackError}</p>}
    </section>
  );
}
