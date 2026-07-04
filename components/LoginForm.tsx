"use client";

import { useState } from "react";
import { signIn } from "@/app/admin/login/actions";
import { useLang } from "./LangProvider";
import { C, inputStyle } from "@/lib/theme";

export function LoginForm() {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(false);
    try {
      const res = await signIn(email, password);
      if (!res.ok) setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      style={{
        background: C.card,
        border: `1px solid ${C.line}`,
        borderRadius: 16,
        padding: 22,
        maxWidth: 380,
        margin: "40px auto",
      }}
    >
      <p style={{ fontSize: 13, color: C.ink2, margin: "0 0 16px" }}>{t.adminOnly}</p>
      <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
        <input
          style={inputStyle}
          type="email"
          placeholder={t.loginEmail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          style={inputStyle}
          type="password"
          placeholder={t.loginPassword}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button
          type="submit"
          disabled={pending}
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
            opacity: pending ? 0.7 : 1,
          }}
        >
          {t.loginBtn}
        </button>
        {error && <p style={{ color: C.red, fontSize: 13, margin: 0 }}>{t.loginError}</p>}
      </form>
    </section>
  );
}
