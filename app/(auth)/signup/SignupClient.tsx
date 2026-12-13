"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { dashboardFor } from "@/lib/auth/redirect";

type Role = "WORKER" | "OWNER";

export default function SignupClient() {
  const searchParams = useSearchParams();
  // URL se role (?role=OWNER), par sirf Worker ya Owner; kuch aur ho to Worker
  const [role, setRole] = useState<Role>(
    searchParams.get("role") === "OWNER" ? "OWNER" : "WORKER"
  );
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (form.password.length < 8) {
      setMessage("Password kam se kam 8 akshar ka ho");
      return;
    }

    setLoading(true);
    try {
      const payload = { ...form, phone: form.phone.trim(), role };

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!data.success) {
        setMessage(data.message || "Signup failed");
        return;
      }

      // Account banne ke baad seedha login karke dashboard par
      const login = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: payload.phone, password: form.password }),
      });
      const loginData = await login.json();

      window.location.href = loginData.success ? dashboardFor(role) : "/login";
    } catch {
      setMessage("Network error. Dobara try karein.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg">
        <h1 className="mb-4 text-center text-3xl font-bold">Naya account</h1>

        {/* Worker ya Owner chunein */}
        <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
          {(
            [
              { value: "WORKER", label: "👷 Worker", hint: "Kaam dhundhna hai" },
              { value: "OWNER", label: "🏢 Owner", hint: "Kaam dena hai" },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setRole(item.value)}
              aria-pressed={role === item.value}
              className={`rounded-lg p-3 text-sm font-semibold ${
                role === item.value ? "bg-yellow-400 text-black shadow" : "text-gray-600"
              }`}
            >
              {item.label}
              <span className="block text-xs font-normal">{item.hint}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Poora naam"
            value={form.name}
            onChange={handleChange}
            className="w-full rounded-lg border p-3"
            autoComplete="name"
            required
          />

          <input
            type="tel"
            name="phone"
            placeholder="Mobile number (jaise +919876543210)"
            value={form.phone}
            onChange={handleChange}
            className="w-full rounded-lg border p-3"
            autoComplete="tel"
            required
          />

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-lg border p-3 pr-12"
              placeholder="Password (kam se kam 8 akshar)"
              autoComplete="new-password"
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

          {message && <p className="text-sm text-red-500">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-black p-3 font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Account ban raha hai..." : `${role === "OWNER" ? "Owner" : "Worker"} account banayein`}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          Pehle se account hai?{" "}
          <Link href="/login" className="font-semibold text-black underline">
            Login karein
          </Link>
        </p>
      </div>
    </div>
  );
}
