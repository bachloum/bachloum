import type { Lang } from "./constants";

/** ISO region code (e.g. "SN") -> localized country name, via Intl. */
export function countryNameFromCode(code: string | null | undefined, lang: Lang): string {
  if (!code) return "";
  try {
    return new Intl.DisplayNames([lang], { type: "region" }).of(code.toUpperCase()) || "";
  } catch {
    return "";
  }
}
