export type Lang = "fr" | "en";
export type TierId = "L1" | "L2" | "L3" | "L4" | "L5" | "L6";
export type Route = "core" | "redirect" | "external";
export type Source = "online" | "inperson" | "whatsapp" | "phone";

export const TIERS: { id: TierId; fr: string; en: string }[] = [
  { id: "L1", fr: "Étudiants", en: "Students" },
  { id: "L2", fr: "Fonctionnaires", en: "Civil servants" },
  { id: "L3", fr: "Cadres", en: "Managers" },
  { id: "L4", fr: "Dirigeants", en: "Executives" },
  { id: "L5", fr: "Entrepreneurs — Starter", en: "Entrepreneurs — Starter" },
  { id: "L6", fr: "Entrepreneurs — Expert", en: "Entrepreneurs — Expert" },
];

export const CATEGORIES: { id: string; fr: string; en: string }[] = [
  { id: "english", fr: "Anglais", en: "English" },
  { id: "prodev", fr: "Développement professionnel", en: "Professional development" },
  { id: "persodev", fr: "Développement personnel", en: "Personal development" },
  { id: "wellbeing", fr: "Bien-être mental (coaching)", en: "Mental wellbeing (coaching)" },
  { id: "worklife", fr: "Équilibre vie pro / vie perso", en: "Work-life balance" },
  { id: "entrepreneurship", fr: "Entrepreneuriat", en: "Entrepreneurship" },
  { id: "halalfinance", fr: "Finance halal", en: "Halal finance" },
  { id: "halalmanagement", fr: "Management halal", en: "Halal management" },
  { id: "other", fr: "Autre demande…", en: "Something else…" },
];

export const TIER_DEFAULTS: Record<TierId, string[]> = {
  L1: ["english", "prodev"],
  L2: ["prodev", "persodev"],
  L3: ["prodev", "wellbeing"],
  L4: ["prodev", "worklife"],
  L5: ["entrepreneurship", "halalfinance"],
  L6: ["entrepreneurship", "halalmanagement"],
};

export const LANGS: { id: string; label: string }[] = [
  { id: "fr", label: "Français" },
  { id: "en", label: "English" },
  { id: "wo", label: "Wolof" },
  { id: "ar", label: "العربية" },
  { id: "other", label: "Autre / Other" },
];

export const SOURCES: { id: Source; fr: string; en: string }[] = [
  { id: "online", fr: "En ligne", en: "Online" },
  { id: "inperson", fr: "En personne", en: "In person" },
  { id: "whatsapp", fr: "WhatsApp", en: "WhatsApp" },
  { id: "phone", fr: "Téléphone", en: "Phone" },
];

/** Core / redirect / external routing verdict, identical to the prototype. */
export function routeFor(tier: string | null, category: string | null): Route | null {
  if (!tier || !category) return null;
  if (category === "other") return "external";
  if ((TIER_DEFAULTS[tier as TierId] || []).includes(category)) return "core";
  return "redirect";
}

/** Grouping key used to bucket requests for the launch-threshold board. */
export function groupKey(category: string, detail: string): string {
  return category === "other"
    ? "other:" + (detail || "").trim().toLowerCase().slice(0, 60)
    : category;
}

export function categoryLabel(categoryId: string, lang: Lang): string | null {
  const c = CATEGORIES.find((c) => c.id === categoryId);
  return c ? c[lang] : null;
}

export type RequestGroup<T> = {
  key: string;
  category: string;
  detail: string;
  items: T[];
  label: string;
};

/** Buckets requests by their stored group_key for the admin request-signal board. */
export function groupRequests<T extends { group_key: string; category: string; detail: string }>(
  reqs: T[],
  lang: Lang
): RequestGroup<T>[] {
  const map: Record<string, RequestGroup<T>> = {};
  for (const r of reqs) {
    const key = r.group_key;
    if (!map[key]) map[key] = { key, category: r.category, detail: r.detail, items: [], label: "" };
    map[key].items.push(r);
  }
  const list = Object.values(map);
  list.sort((a, b) => b.items.length - a.items.length);
  return list.map((g) => {
    const cat = CATEGORIES.find((c) => c.id === g.category);
    const label =
      g.category === "other"
        ? (g.detail || "").trim() || (lang === "fr" ? "Autre" : "Other")
        : cat
        ? cat[lang]
        : g.category;
    return { ...g, label };
  });
}
