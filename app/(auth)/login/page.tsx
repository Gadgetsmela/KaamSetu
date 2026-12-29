"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { dashboardFor, safeNextPath } from "@/lib/auth/redirect";
import { useLanguage } from "@/components/LanguageProvider";

export default function LoginPage() {
  const { t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  // Pehle yahan demo account ka phone aur password pehle se bhara rehta tha
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim(), password }),
      });
      const data = await res.json();

      if (!data.success) {
        setMessage(data.message || t("auth.loginFailed"));
        return;
      }

      // Jis page se login par aaye the, wapas wahin; warna role ka dashboard
      const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
      window.location.href = next || dashboardFor(data.data.role);
    } catch {
      setMessage(t("auth.networkError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-2xl font-bold">{t("auth.login")}</h1>

      <form onSubmit={submit} className="space-y-4">
        <input
          className="w-full rounded border p-3"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={t("auth.phoneOrEmail")}
          autoComplete="username"
          required
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border p-3 pr-12"
            placeholder={t("auth.password")}
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-yellow-400"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <div className="-mt-2 text-right">
          <Link href="/forgot-password" className="text-sm text-yellow-600 underline">
            {t("auth.forgot")}
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-yellow-400 p-3 font-bold text-black hover:bg-yellow-300 disabled:opacity-60"
        >
          {loading ? t("auth.loggingIn") : t("auth.login")}
        </button>
      </form>

      {message && <p className="text-sm text-red-500">{message}</p>}

      <a
        href="/api/auth/google"
        className="block w-full rounded border p-3 text-center font-semibold"
      >
        {t("auth.google")}
      </a>

      {/* Naya account banane ka rasta */}
      <div className="border-t pt-4 text-center text-sm">
        <p className="mb-3 text-gray-500">{t("auth.newAccount")}</p>
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/signup?role=WORKER"
            className="rounded-lg border border-yellow-400 p-3 font-semibold"
          >
            👷 {t("auth.workerSignup")}
            <span className="block text-xs font-normal text-gray-500">{t("auth.workerHint")}</span>
          </Link>
          <Link
            href="/signup?role=OWNER"
            className="rounded-lg border border-yellow-400 p-3 font-semibold"
          >
            🏢 {t("auth.ownerSignup")}
            <span className="block text-xs font-normal text-gray-500">{t("auth.ownerHint")}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
