import { NextRequest, NextResponse } from "next/server";
import { detectLanguage } from "@/lib/i18n/detect";
import { LANG_COOKIE, LANG_COOKIE_MAX_AGE, isSupportedLang } from "@/lib/i18n/languages";

// Pehli visit par user ki language apne-aap chunte hain:
//   browser/phone ki bhasha -> rajya (Bharat) -> desh -> English
// Location Vercel ke headers se aati hai (localhost par ye headers nahi
// hote, wahan browser ki bhasha use hoti hai). Jab user khud language
// badalta hai, cookie update ho jaati hai aur ye detection dobara nahi chalta.
export function middleware(request: NextRequest) {
  const existing = request.cookies.get(LANG_COOKIE)?.value;
  if (isSupportedLang(existing)) return NextResponse.next();

  const lang = detectLanguage({
    country: request.headers.get("x-vercel-ip-country") ?? request.headers.get("cf-ipcountry"),
    region: request.headers.get("x-vercel-ip-country-region"),
    acceptLanguage: request.headers.get("accept-language"),
  });

  // Isi request me page ko bhi nayi language dikhe
  request.cookies.set(LANG_COOKIE, lang);
  const response = NextResponse.next({ request });

  response.cookies.set(LANG_COOKIE, lang, {
    path: "/",
    maxAge: LANG_COOKIE_MAX_AGE,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return response;
}

export const config = {
  // Sirf pages par; API, Next ki files aur images par nahi
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
