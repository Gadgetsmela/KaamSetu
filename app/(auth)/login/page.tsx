"use client";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("+919900000002");
  const [password, setPassword] = useState("password123");
  const [message, setMessage] = useState("");

  const submit = async () => {
    setMessage("Logging in...");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password }),
    });

    const data = await res.json();
    console.log("LOGIN RESPONSE:", data);

    if (!data.success) {
      setMessage(data.message || "Login failed");
      return;
    }

    if (data.data.role === "WORKER") {
      window.location.href = "/worker/dashboard";
      return;
    }

    if (data.data.role === "OWNER") {
      window.location.href = "/owner/dashboard";
      return;
    }

    window.location.href = "/admin/dashboard";
  };

  return (
    <div className="mx-auto max-w-md space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-2xl font-bold">Login</h1>

      <input
        className="w-full rounded border p-3"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="Phone"
      />

      <div className="relative">
  <input
    type={showPassword ? "text" : "password"}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    className="w-full rounded border p-2 pr-12"
    placeholder="Password"
  />

  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-yellow-400"
  >
    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
  </button>
</div>

<button
  type="button"
  onClick={submit}
  className="w-full rounded bg-yellow-400 p-3 font-bold text-black hover:bg-yellow-300"
>
  Login
</button>

{message && <p className="text-sm text-red-500">{message}</p>}
    </div>
  );
}