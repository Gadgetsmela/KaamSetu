"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import type { MessageKey } from "@/lib/i18n/messages";

// Password bhool gaye: 1) mobile number -> OTP SMS  2) OTP + naya password
export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const errText = (code?: string) => {
    const key = `fp.err.${code || "server"}`;
    const msg = t(key as MessageKey);
    return msg && msg !== key ? msg : t("fp.failed");
  };

  const sendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/password/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim() }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(errText(data.code));
        return;
      }
      setStep(2);
      setCooldown(45);
    } catch {
      setError(t("auth.networkError"));
    } finally {
      setLoading(false);
    }
  };

  const reset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError(t("auth.passwordShort"));
    if (password !== confirm) return setError(t("fp.mismatch"));
    setLoading(true);
    try {
      const res = await fetch("/api/auth/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim(), otp: otp.trim(), password }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(errText(data.code));
        return;
      }
      setStep(3);
    } catch {
      setError(t("auth.networkError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-2xl font-bold">{t("fp.title")}</h1>

      {step === 1 && (
        <form onSubmit={sendOtp} className="space-y-4">
          <p className="text-sm text-gray-500">{t("fp.sub")}</p>
          <input
            className="w-full rounded border p-3"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t("fp.phone")}
            inputMode="tel"
            autoComplete="tel"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-yellow-400 p-3 font-bold text-black hover:bg-yellow-300 disabled:opacity-60"
          >
            {loading ? t("fp.sending") : t("fp.sendOtp")}
          </button>
          <p className="text-xs text-gray-500">{t("fp.googleHint")}</p>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={reset} className="space-y-4">
          <p className="rounded bg-green-50 p-3 text-sm text-green-700">{t("fp.sent")}</p>
          <input
            className="w-full rounded border p-3 text-center text-xl tracking-[0.5em]"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder={t("fp.otp")}
            inputMode="numeric"
            autoComplete="one-time-code"
            required
          />
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              className="w-full rounded border p-3 pr-12"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("fp.newPassword")}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              aria-label={show ? t("auth.hidePassword") : t("auth.showPassword")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-yellow-400"
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <input
            type={show ? "text" : "password"}
            className="w-full rounded border p-3"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder={t("fp.confirm")}
            autoComplete="new-password"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-yellow-400 p-3 font-bold text-black hover:bg-yellow-300 disabled:opacity-60"
          >
            {loading ? t("fp.saving") : t("fp.save")}
          </button>
          <button
            type="button"
            disabled={cooldown > 0 || loading}
            onClick={() => sendOtp()}
            className="w-full text-sm text-gray-500 underline disabled:no-underline disabled:opacity-60"
          >
            {t("fp.resend")}
            {cooldown > 0 ? ` (${cooldown})` : ""}
          </button>
        </form>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <p className="rounded bg-green-50 p-3 text-sm text-green-700">{t("fp.done")}</p>
          <Link
            href="/login"
            className="block w-full rounded bg-yellow-400 p-3 text-center font-bold text-black hover:bg-yellow-300"
          >
            {t("auth.login")}
          </Link>
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      {step !== 3 && (
        <Link href="/login" className="block text-center text-sm text-gray-500 underline">
          {t("fp.back")}
        </Link>
      )}
    </div>
  );
}
