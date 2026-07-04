export type Lang = "fr" | "en";
export type TierId = "L1" | "L2" | "L3" | "L4" | "L5" | "L6";
export type Route = "core" | "redirect" | "external" | "jaambar";
export type Source = "online" | "inperson" | "whatsapp" | "phone";

/** Prefix marking a request/program category derived from an accepted proposal. */
export const PROPOSAL_CATEGORY_PREFIX = "proposal:";
export function proposalCategoryId(proposalId: string): string {
  return PROPOSAL_CATEGORY_PREFIX + proposalId;
}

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

export type JaambarCatalogEntry = {
  category: string;
  label_fr: string;
  label_en: string;
  org_name: string;
  org_url: string;
  active: boolean;
};

export type ProposalCategoryTiers = { id: string; tiers: string[] };

export type RouteContext = {
  /** Categories currently running permanently at Jaambar Academy. */
  jaambarCategories?: Set<string>;
  /** Accepted, catalog-active proposals -> their own target tiers. */
  proposalTiers?: ProposalCategoryTiers[];
};

/**
 * Routing verdict for a request:
 * - "external": free-text / not-yet-formalized request
 * - "jaambar": already runs permanently at Jaambar Academy (still logged as demand)
 * - "core": matches a planned/proposed program for the requester's own tier
 * - "redirect": that program exists, but for a different tier
 */
export function routeFor(tier: string | null, category: string | null, ctx: RouteContext = {}): Route | null {
  if (!tier || !category) return null;
  if (category === "other") return "external";
  if (ctx.jaambarCategories?.has(category)) return "jaambar";

  const proposal = ctx.proposalTiers?.find((p) => p.id === category);
  const matchesTier = proposal
    ? proposal.tiers.includes(tier)
    : (TIER_DEFAULTS[tier as TierId] || []).includes(category);
  return matchesTier ? "core" : "redirect";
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

/** Buckets requests by their stored group_key for the admin request-signal board.
 * `extraLabels` supplies display names for dynamic categories (e.g. accepted
 * proposals) that aren't part of the static CATEGORIES list. */
export function groupRequests<T extends { group_key: string; category: string; detail: string }>(
  reqs: T[],
  lang: Lang,
  extraLabels: Record<string, string> = {}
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
        : extraLabels[g.category] || g.category;
    return { ...g, label };
  });
}

export type AcceptedProposal = {
  id: string;
  categoryId: string;
  title: string;
  tiers: string[];
  languages: string[];
};

/** Merges the static category list with accepted-proposal pseudo-categories
 * (kept just before "other"), so the request form and routing logic both
 * treat an accepted proposal like any other selectable category. */
export function buildCategoryOptions(
  acceptedProposals: AcceptedProposal[]
): { id: string; fr: string; en: string }[] {
  const base = CATEGORIES.filter((c) => c.id !== "other");
  const dynamic = acceptedProposals.map((p) => ({ id: p.categoryId, fr: p.title, en: p.title }));
  const other = CATEGORIES.find((c) => c.id === "other")!;
  return [...base, ...dynamic, other];
}
