import ar from "../../messages/ar.json";
import en from "../../messages/en.json";

export const LANGS = ["ar", "en"] as const;
export type Lang = (typeof LANGS)[number];
export type Dir = "rtl" | "ltr";
export type NumeralStyle = "LATIN" | "ARABIC_INDIC";

export type Messages = typeof en;

const catalogs: Record<Lang, Messages> = { ar, en };

export function isLang(v: unknown): v is Lang {
  return v === "ar" || v === "en";
}

export function dirOf(lang: Lang): Dir {
  return lang === "ar" ? "rtl" : "ltr";
}

export function messages(lang: Lang): Messages {
  return catalogs[lang];
}

/** Fill {placeholders}. */
export function fmt(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/** BCP-47 locale with numbering system and Gregorian calendar fixed. */
export function intlLocale(lang: Lang, numerals: NumeralStyle = "LATIN"): string {
  if (lang === "en") return "en-GB-u-nu-latn-ca-gregory";
  return `ar-OM-u-nu-${numerals === "ARABIC_INDIC" ? "arab" : "latn"}-ca-gregory`;
}

export function formatNumber(n: number, lang: Lang, numerals: NumeralStyle = "LATIN"): string {
  return new Intl.NumberFormat(intlLocale(lang, numerals), { useGrouping: false }).format(n);
}

export function formatEventDate(d: Date, timeZone: string, lang: Lang, numerals: NumeralStyle) {
  const locale = intlLocale(lang, numerals);
  return {
    date: new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone,
    }).format(d),
    time: new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone }).format(d),
  };
}
