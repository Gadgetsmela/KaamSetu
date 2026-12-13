"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { dashboardFor, safeNextPath } from "@/lib/auth/redirect";

export default function LoginPage() {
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
        setMessage(data.message || "Login failed");
        return;
      }

      // Jis page se login par aaye the, wapas wahin; warna role ka dashboard
      const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
      window.location.href = next || dashboardFor(data.data.role);
    } catch {
      setMessage("Network error. Dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-2xl font-bold">Login</h1>

      <form onSubmit={submit} className="space-y-4">
        <input
          className="w-full rounded border p-3"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone number ya email"
          autoComplete="username"
          required
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border p-3 pr-12"
            placeholder="Password"
            autoComplete="current-password"
            required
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

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-yellow-400 p-3 font-bold text-black hover:bg-yellow-300 disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {message && <p className="text-sm text-red-500">{message}</p>}

      <a
        href="/api/auth/google"
        className="block w-full rounded border p-3 text-center font-semibold"
      >
        Google se login karein
      </a>

      {/* Naya account banane ka rasta */}
      <div className="border-t pt-4 text-center text-sm">
        <p className="mb-3 text-gray-500">Naya account banana hai?</p>
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/signup?role=WORKER"
            className="rounded-lg border border-yellow-400 p-3 font-semibold"
          >
            👷 Worker signup
            <span className="block text-xs font-normal text-gray-500">Kaam dhundhna hai</span>
          </Link>
          <Link
            href="/signup?role=OWNER"
            className="rounded-lg border border-yellow-400 p-3 font-semibold"
          >
            🏢 Owner signup
            <span className="block text-xs font-normal text-gray-500">Kaam dena hai</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
