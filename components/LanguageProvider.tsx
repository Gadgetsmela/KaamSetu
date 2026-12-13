"use client";

import { createContext, useContext, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { langDir, type Lang } from "@/lib/i18n/languages";
import { getMessages, translate, type MessageKey, type TranslateVars } from "@/lib/i18n/messages";

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => Promise<void>;
  t: (key: MessageKey, vars?: TranslateVars) => string;
  changing: boolean;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [changing, startTransition] = useTransition();
  const router = useRouter();
  const messages = getMessages(lang);

  async function setLang(next: Lang) {
    setLangState(next);
    document.documentElement.lang = next;
    document.documentElement.dir = langDir(next);

    // Server cookie set karta hai (aur login ho to profile me bhi save karta hai)
    await fetch("/api/user/language", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ languagePreference: next }),
    }).catch(() => {});

    // Server par bane hisse (navbar, pages) nayi language me dobara bane
    startTransition(() => router.refresh());
  }

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, t: (key, vars) => translate(messages, key, vars), changing }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage ko LanguageProvider ke andar use karein");
  return ctx;
}
