"use client";

import Link from "next/link";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Briefcase, HardHat, Loader2, UserPlus } from "lucide-react";

type Role = "WORKER" | "OWNER";

export default function SignupClient() {
  const router = useRouter();
  const params = useSearchParams();
  // Sirf OWNER ya WORKER signup kar sakte hain (Admin nahi)
  const [role, setRole] = useState<Role>(params.get("role") === "OWNER" ? "OWNER" : "WORKER");
  const [form, setForm] = useState({ name: "", phone: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (form.name.trim().length < 2) return setError("Apna poora naam likhein");
    if (form.phone.replace(/\D/g, "").length < 10) return setError("Sahi 10 digit mobile number daalein");
    if (form.password.length < 8) return setError("Password kam se kam 8 akshar ka hona chahiye");

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, name: form.name.trim(), role }),
      });
      const data = await res.json();

      if (!data.success) {
        setError(
          res.status === 409 ? "Yeh number pehle se registered hai. Login karein." : data.message || "Signup nahi ho paya"
        );
        setLoading(false);
        return;
      }

      // Login page par number pehle se bhara milega
      const q = new URLSearchParams({ role, phone: form.phone, new: "1" });
      router.push(`/login?${q.toString()}` as Route);
    } catch {
      setError("Internet/server problem. Thodi der baad try karein.");
      setLoading(false);
    }
  }

  const inputCls =
    "w-full rounded-xl border border-white/15 bg-white/5 p-3 text-white outline-none placeholder:text-white/30 focus:border-yellow-400";

  return (
    <div className="mx-auto mt-6 max-w-md">
      <div className="rounded-3xl border border-yellow-500/20 bg-black/50 p-6 shadow-[0_0_40px_rgba(250,204,21,0.08)] backdrop-blur-xl sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold text-yellow-300">Naya Account</h1>
          <p className="mt-1 text-sm text-white/60">1 minute me KaamSetu se judein</p>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-white/5 p-1">
          {(["WORKER", "OWNER"] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                role === r ? "bg-yellow-400 text-black" : "text-white/70 hover:text-white"
              }`}
            >
              {r === "WORKER" ? <HardHat size={16} /> : <Briefcase size={16} />}
              {r === "WORKER" ? "Kaam chahiye" : "Worker chahiye"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-white/80">Poora naam</span>
            <input name="name" autoComplete="name" value={form.name} onChange={handleChange} placeholder="Ramesh Kumar" className={inputCls} />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-white/80">Mobile number</span>
            <div className="flex rounded-xl border border-white/15 bg-white/5 focus-within:border-yellow-400">
              <span className="flex items-center border-r border-white/10 px-3 text-white/60">+91</span>
              <input
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="98765 43210"
                className="w-full border-0 bg-transparent p-3 text-white shadow-none outline-none ring-0 placeholder:text-white/30"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-white/80">Password (kam se kam 8 akshar)</span>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                placeholder="Password banayein"
                className={`${inputCls} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Password chhupayein" : "Password dikhayein"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-yellow-400"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {error && (
            <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 p-3 font-bold text-black transition hover:bg-yellow-300 disabled:opacity-60"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
            {loading ? "Account ban raha hai..." : `${role === "WORKER" ? "Worker" : "Owner"} account banayein`}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-white/60">
          Pehle se account hai?{" "}
          <Link href={`/login?role=${role}` as Route} className="font-bold text-yellow-300 hover:underline">
            Login karein
          </Link>
        </p>
      </div>
    </div>
  );
}
