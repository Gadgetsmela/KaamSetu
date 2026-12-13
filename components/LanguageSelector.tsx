"use client";

import { LANGUAGES, isSupportedLang } from "@/lib/i18n/languages";
import { useLanguage } from "./LanguageProvider";

// Navbar me language badalne ka dropdown. Pehli visit par language
// location se apne-aap chuni jaati hai (middleware.ts); user yahan se
// kabhi bhi badal sakta hai, aur uski pasand yaad rakhi jaati hai.
export default function LanguageSelector({ className = "" }: { className?: string }) {
  const { lang, setLang, t, changing } = useLanguage();

  return (
    <label className={`flex items-center gap-1 ${className}`}>
      <span aria-hidden="true">🌐</span>
      <span className="sr-only">{t("language")}</span>
      <select
        value={lang}
        disabled={changing}
        aria-label={t("language")}
        onChange={(e) => {
          if (isSupportedLang(e.target.value)) setLang(e.target.value);
        }}
        className="rounded-full border border-yellow-400/60 bg-black px-3 py-2 text-sm font-semibold text-yellow-300 disabled:opacity-60"
      >
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
