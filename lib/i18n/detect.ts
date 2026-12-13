import { DEFAULT_LANG, isSupportedLang, type Lang } from "./languages";

// Bharat ke rajya (ISO 3166-2 code) -> wahan ki mukhya bhasha.
// Purane aur naye dono codes rakhe hain (jaise Telangana: TG / TS).
// Jis rajya ki bhasha app me abhi nahi hai, wahan Hindi ya English.
const INDIA_STATE_LANG: Record<string, Lang> = {
  // Dakshin
  AP: "te", TG: "te", TS: "te",
  TN: "ta", PY: "ta",
  KA: "kn",
  KL: "ml", LD: "ml",
  // Pashchim
  MH: "mr", GA: "mr",
  GJ: "gu", DH: "gu", DN: "gu", DD: "gu",
  // Purv
  WB: "bn", TR: "bn",
  OD: "or", OR: "or",
  AS: "as",
  SK: "ne",
  // North-east (kai bhashayein, isliye English)
  AR: "en", MN: "en", ML: "en", MZ: "en", NL: "en",
  // Uttar
  PB: "pa",
  JK: "ur",
  // Hindi bhashi rajya
  UP: "hi", UK: "hi", UT: "hi", BR: "hi", JH: "hi", MP: "hi",
  CT: "hi", CG: "hi", RJ: "hi", HR: "hi", HP: "hi", DL: "hi",
  CH: "hi", LA: "hi", AN: "hi",
};

// Bharat ke alawa padosi desh
const COUNTRY_LANG: Record<string, Lang> = {
  IN: "hi", // rajya pata na chale to Hindi
  NP: "ne",
  BD: "bn",
  PK: "ur",
};

// Browser ki "Accept-Language" header se pehli supported language
// jaise "ta-IN,ta;q=0.9,en;q=0.8" -> ["ta", "ta", "en"]
function browserLanguages(acceptLanguage: string | null): Lang[] {
  if (!acceptLanguage) return [];
  return acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { code: tag.split("-")[0].toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q)
    .map((x) => x.code)
    .filter(isSupportedLang);
}

export function detectLanguage(input: {
  country?: string | null;
  region?: string | null;
  acceptLanguage?: string | null;
}): Lang {
  const country = input.country?.toUpperCase();
  const region = input.region?.toUpperCase();
  const fromBrowser = browserLanguages(input.acceptLanguage ?? null);

  // 1. Agar user ne phone/browser hi kisi Indian bhasha me set kiya hai
  //    (jaise Tamil), to wahi sabse pakka sanket hai.
  const nonEnglish = fromBrowser.find((l) => l !== "en");
  if (nonEnglish) return nonEnglish;

  // 2. Location: Bharat me rajya ke hisab se, warna desh ke hisab se
  if (country === "IN" && region && INDIA_STATE_LANG[region]) {
    return INDIA_STATE_LANG[region];
  }
  if (country && COUNTRY_LANG[country]) return COUNTRY_LANG[country];

  // 3. Baaki duniya: browser ki language (English) ya default
  return fromBrowser[0] ?? DEFAULT_LANG;
}
