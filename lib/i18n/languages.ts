// App ki saari supported languages ek jagah.
// Nayi language jodni ho to yahan jodein, phir lib/i18n/messages.ts me
// uske shabd. Jo shabd nahi likhe, wahan English apne-aap dikhegi.

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "bn", label: "বাংলা" },
  { code: "mr", label: "मराठी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "ml", label: "മലയാളം" },
  { code: "gu", label: "ગુજરાતી" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
  { code: "or", label: "ଓଡ଼ିଆ" },
  { code: "as", label: "অসমীয়া" },
  { code: "ur", label: "اردو" },
  { code: "ne", label: "नेपाली" },
] as const;

export type Lang = (typeof LANGUAGES)[number]["code"];

export const DEFAULT_LANG: Lang = "en";

// User ki chuni hui (ya location se tay hui) language is cookie me rehti hai
export const LANG_COOKIE = "kaamsetu_lang";

export const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 saal

const CODES = new Set<string>(LANGUAGES.map((l) => l.code));

export function isSupportedLang(value: unknown): value is Lang {
  return typeof value === "string" && CODES.has(value);
}

// Urdu right-to-left likhi jaati hai
export function langDir(lang: Lang): "ltr" | "rtl" {
  return lang === "ur" ? "rtl" : "ltr";
}
