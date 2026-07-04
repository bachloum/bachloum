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
  status: "pilot" | "closed";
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
  route: "core" | "redirect" | "external";
  group_key: string;
  consent: boolean;
};
