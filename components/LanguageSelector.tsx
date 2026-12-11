"use client";

import { useEffect, useState } from "react";

const languages = [
  { label: "English", value: "en" },
  { label: "हिंदी", value: "hi" },
  { label: "বাংলা", value: "bn" },
  { label: "मराठी", value: "mr" },
  { label: "தமிழ்", value: "ta" },
  { label: "తెలుగు", value: "te" },
  { label: "ಕನ್ನಡ", value: "kn" },
  { label: "മലയാളം", value: "ml" },
  { label: "ગુજરાતી", value: "gu" },
  { label: "ਪੰਜਾਬੀ", value: "pa" },
  { label: "ଓଡ଼ିଆ", value: "or" },
  { label: "অসমীয়া", value: "as" },
  { label: "اردو", value: "ur" },
  { label: "नेपाली", value: "ne" },
];

export default function LanguageSelector() {
  const [lang, setLang] = useState("en");

  useEffect(() => {
    const saved = localStorage.getItem("kaamsetu_lang") || "en";
    setLang(saved);
    document.documentElement.lang = saved;
  }, []);

  const changeLanguage = async (value: string) => {
    setLang(value);
    localStorage.setItem("kaamsetu_lang", value);
    document.documentElement.lang = value;

    await fetch("/api/user/language", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ languagePreference: value }),
    });
  };

  return (
    <select
      value={lang}
      onChange={(e) => changeLanguage(e.target.value)}
      className="rounded-full border border-yellow-400 bg-black px-3 py-2 text-sm font-semibold text-yellow-300"
    >
      {languages.map((item) => (
        <option key={item.value} value={item.value}>
          {item.label}
        </option>
      ))}
    </select>
  );
}