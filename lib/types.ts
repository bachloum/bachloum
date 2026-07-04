export type ProgramOrigin = "threshold" | "override" | "manual";
export type ProgramStatus = "pilot" | "graduated" | "closed";

export type ProgramRow = {
  id: string;
  created_at: string;
  group_key: string;
  category: string;
  label_fr: string;
  label_en: string;
  tiers: Record<string, number>;
  langs: Record<string, number>;
  pro: string;
  description: string;
  schedule: string;
  status: ProgramStatus;
  origin: ProgramOrigin;
  graduated_org_name: string;
  graduated_org_url: string;
  graduated_at: string | null;
  feedback_token: string;
};

export type RequestRow = {
  id: string;
  created_at: string;
  name: string;
  contact: string;
  tier: string;
  category: string;
  detail: string;
  country: string;
  source: string;
  session_lang: string;
  route: "core" | "redirect" | "external" | "jaambar";
  group_key: string;
  consent: boolean;
  perspective: string;
  perspective_detail: string;
};

export type JaambarCatalogRow = {
  id: string;
  created_at: string;
  category: string;
  label_fr: string;
  label_en: string;
  org_name: string;
  org_url: string;
  active: boolean;
};

export type PerspectiveRow = {
  id: string;
  label_fr: string;
  label_en: string;
  org_url: string;
  status: "active" | "coming_soon";
  sort_order: number;
  is_default: boolean;
};

export type ProposalStatus = "new" | "reviewing" | "accepted" | "rejected";

export type ProposalRow = {
  id: string;
  created_at: string;
  name: string;
  contact: string;
  country: string;
  title: string;
  description: string;
  tiers: string[];
  languages: string[];
  perspective: string;
  perspective_detail: string;
  self_facilitate: boolean;
  credentials: string;
  consent: boolean;
  status: ProposalStatus;
  internal_notes: string;
  catalog_active: boolean;
};

export type FeedbackResponseRow = {
  id: string;
  created_at: string;
  program_id: string;
  rating: number;
  would_recommend: boolean;
  worked: string;
  missing: string;
  next_suggestion: string;
};
