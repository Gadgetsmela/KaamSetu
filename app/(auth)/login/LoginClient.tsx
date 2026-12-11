"use client";

import Link from "next/link";
import type { Route } from "next";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Briefcase, HardHat, Loader2, LogIn } from "lucide-react";

type Role = "WORKER" | "OWNER";
type CurrentUser = { name: string; role: "WORKER" | "OWNER" | "ADMIN" };

const HOME: Record<string, string> = {
  WORKER: "/worker/dashboard",
  OWNER: "/owner/dashboard",
  ADMIN: "/admin/dashboard",
};

const ROLE_TEXT: Record<Role, { title: string; hint: string }> = {
  WORKER: { title: "Worker Login", hint: "Kaam dhoondhein, apply karein, booking dekhein" },
  OWNER: { title: "Owner Login", hint: "Job post karein, workers chunein" },
};

// Sirf apni site ke andar ka path allow (bahar ki website par redirect na ho)
function safeNext(next: string | null, role: string): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  const area = next.split("/")[1];
  const allowed = { WORKER: "worker", OWNER: "owner", ADMIN: "admin" }[role];
  if (["worker", "owner", "admin"].includes(area) && area !== allowed) return null;
  return next;
}

export default function LoginClient() {
  const params = useSearchParams();
  const [role, setRole] = useState<Role>(params.get("role") === "OWNER" ? "OWNER" : "WORKER");
  const [phone, setPhone] = useState(params.get("phone") ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [current, setCurrent] = useState<CurrentUser | null>(null);

  const isNew = params.get("new") === "1";
  const expired = params.get("expired") === "1";
  const next = params.get("next");

  // Pehle se login hai? to batao, dobara login ki zaroorat nahi
  useEffect(() => {
    fetch("/api/user", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setCurrent(d.success ? d.data : null))
      .catch(() => setCurrent(null));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (phone.replace(/\D/g, "").length < 10) {
      setError("Apna 10 digit mobile number daalein");
      return;
    }
    if (!password) {
      setError("Password daalein");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();

      if (!data.success) {
        setError(data.message || "Login nahi ho paya, dobara try karein");
        setLoading(false);
        return;
      }

      const userRole: string = data.data.role;
      // Poora page reload taaki header me naam/Logout turant dikhe
      window.location.href = safeNext(next, userRole) ?? HOME[userRole] ?? "/";
    } catch {
      setError("Internet/server problem. Thodi der baad try karein.");
      setLoading(false);
    }
  }

  async function logoutCurrent() {
    await fetch("/api/auth/logout", { method: "POST" });
    setCurrent(null);
  }

  const signupHref = `/signup?role=${role}` as Route;

  return (
    <div className="mx-auto mt-6 max-w-md">
      <div className="rounded-3xl border border-yellow-500/20 bg-black/50 p-6 shadow-[0_0_40px_rgba(250,204,21,0.08)] backdrop-blur-xl sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold text-yellow-300">{ROLE_TEXT[role].title}</h1>
          <p className="mt-1 text-sm text-white/60">{ROLE_TEXT[role].hint}</p>
        </div>

        {/* Role chunein */}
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
              {r === "WORKER" ? "Main Worker hoon" : "Main Owner hoon"}
            </button>
          ))}
        </div>

        {current && (
          <div className="mb-4 rounded-2xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-200">
            Aap pehle se <b>{current.name}</b> ke naam se login hain.
            <div className="mt-3 flex gap-2">
              <a href={HOME[current.role]} className="rounded-lg bg-green-500 px-3 py-1.5 font-bold text-black">
                Dashboard kholein
              </a>
              <button type="button" onClick={logoutCurrent} className="rounded-lg border border-white/20 px-3 py-1.5">
                Doosre account se login
              </button>
            </div>
          </div>
        )}

        {isNew && !current && (
          <p className="mb-4 rounded-2xl border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-200">
            Account ban gaya! Ab apna password daal kar login karein.
          </p>
        )}
        {expired && !current && (
          <p className="mb-4 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-3 text-sm text-yellow-200">
            Aapka session khatam ho gaya. Kripya dobara login karein.
          </p>
        )}

        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-white/80">Mobile number</span>
            <div className="flex rounded-xl border border-white/15 bg-white/5 focus-within:border-yellow-400">
              <span className="flex items-center border-r border-white/10 px-3 text-white/60">+91</span>
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98765 43210"
                className="w-full border-0 bg-transparent p-3 text-white shadow-none outline-none ring-0 placeholder:text-white/30"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-white/80">Password</span>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Apna password"
                className="w-full rounded-xl border border-white/15 bg-white/5 p-3 pr-12 text-white outline-none placeholder:text-white/30 focus:border-yellow-400"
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
            {loading ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />}
            {loading ? "Login ho raha hai..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-white/60">
          Naya account chahiye?{" "}
          <Link href={signupHref} className="font-bold text-yellow-300 hover:underline">
            {role === "WORKER" ? "Worker" : "Owner"} signup karein
          </Link>
        </p>
      </div>
    </div>
  );
}
