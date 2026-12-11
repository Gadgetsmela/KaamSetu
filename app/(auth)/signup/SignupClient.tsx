"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function SignupClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  // Sirf OWNER ya WORKER signup kar sakte hain
  const role = searchParams.get("role") === "OWNER" ? "OWNER" : "WORKER";

  const [form, setForm] = useState({
    name: "",
    phone: "",
    password: "",
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSignup(
    e: React.FormEvent
  ) {
    e.preventDefault();

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          ...form,
          role,
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert("Signup successful. Ab login karein.");
        router.push(role === "OWNER" ? "/login?role=OWNER" : "/login?role=WORKER");
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);

      alert("Signup failed");
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-6">

        <h1 className="text-3xl font-bold text-center mb-2">
          KaamSetu
        </h1>

        <p className="text-center text-gray-500 mb-6">
          Signup as{" "}
          <span className="font-bold">
            {role}
          </span>
        </p>

        <form
          onSubmit={handleSignup}
          className="space-y-4"
        >

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            required
          />

          <input
            type="text"
            name="phone"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            required
          />

          <div className="relative">
  <input
    type={showPassword ? "text" : "password"}
    value={form.password}
    onChange={(e) =>
      setForm({ ...form, password: e.target.value })
    }
    className="w-full rounded border p-2 pr-16"
    placeholder="Password"
  />

  <button
  type="button"
  onClick={() => setShowPassword(!showPassword)}
  className="absolute right-3 top-1/2 -translate-y-1/2 text-yellow-400"
> {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
</button>
</div>

  <button
    type="submit"
    className="w-full bg-black text-white rounded-lg p-3 font-semibold"
  >
    Create Account
  </button>
        </form>
      </div>
    </div>
  );
}