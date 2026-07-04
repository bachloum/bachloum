"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Lang } from "@/lib/constants";
import { T } from "@/lib/translations";

const LANG_KEY = "livelab-lang";

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Record<string, string> };

const LangContext = createContext<Ctx>({ lang: "fr", setLang: () => {}, t: T.fr });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fr");

  useEffect(() => {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === "fr" || saved === "en") setLangState(saved);
  }, []);

  function setLang(l: Lang) {
    setLangState(l);
    window.localStorage.setItem(LANG_KEY, l);
  }

  return (
    <LangContext.Provider value={{ lang, setLang, t: T[lang] }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
