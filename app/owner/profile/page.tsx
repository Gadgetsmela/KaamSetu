"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function OwnerProfilePage() {
  const router = useRouter();

  const [form, setForm] = useState({
    businessName: "",
    ownerName: "",
    businessType: "",
    gstNumber: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    website: "",
    about: "",
    profilePhotoUrl: "",
    coverImageUrl: "",
  });

  const [message, setMessage] = useState("");

  const update = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const submit = async () => {
    setMessage("Saving...");

    const res = await fetch("/api/owner/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!data.success) {
      setMessage(data.message || "Profile save failed");
      return;
    }

    setMessage("Profile saved successfully ✅");
    router.push("/owner/dashboard");
  };

  return (
    <div className="min-h-screen bg-black px-4 py-6 text-white">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl border border-yellow-500/30 bg-gradient-to-br from-zinc-950 to-black p-6 shadow-2xl">
          <p className="text-sm font-semibold text-yellow-400">
            KaamSetu Premium Owner Setup
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Trusted Business Profile
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Apni owner profile complete karo. Isse workers ko trust milega aur
            jobs premium dikhengi.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3 text-center text-xs">
            <div className="rounded-2xl border border-yellow-500/20 bg-zinc-900 p-3">
              ✅ Verified Badge
            </div>
            <div className="rounded-2xl border border-yellow-500/20 bg-zinc-900 p-3">
              ⭐ Trust Score
            </div>
            <div className="rounded-2xl border border-yellow-500/20 bg-zinc-900 p-3">
              🛡️ Safety Check
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-xl font-bold text-yellow-300">
            Business Information
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder="Business Name"
              value={form.businessName}
              onChange={(e) => update("businessName", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder="Owner Name"
              value={form.ownerName}
              onChange={(e) => update("ownerName", e.target.value)}
            />

            <select
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              value={form.businessType}
              onChange={(e) => update("businessType", e.target.value)}
            >
              <option value="">Select Business Type</option>
              <option value="Individual Owner">Individual Owner</option>
              <option value="Shop Owner">Shop Owner</option>
              <option value="Contractor">Contractor</option>
              <option value="Agency">Agency</option>
              <option value="Company">Company</option>
              <option value="Other">Other</option>
            </select>

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder="GST Number optional"
              value={form.gstNumber}
              onChange={(e) => update("gstNumber", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none md:col-span-2"
              placeholder="Full Address"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder="City"
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder="State"
              value={form.state}
              onChange={(e) => update("state", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder="Pincode"
              value={form.pincode}
              onChange={(e) => update("pincode", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder="Website optional"
              value={form.website}
              onChange={(e) => update("website", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder="Profile Photo URL optional"
              value={form.profilePhotoUrl}
              onChange={(e) => update("profilePhotoUrl", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder="Cover Image URL optional"
              value={form.coverImageUrl}
              onChange={(e) => update("coverImageUrl", e.target.value)}
            />

            <textarea
              className="min-h-32 rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none md:col-span-2"
              placeholder="About business / work details"
              value={form.about}
              onChange={(e) => update("about", e.target.value)}
            />
          </div>

          {message && (
            <p className="mt-5 rounded-xl bg-zinc-900 p-3 text-sm text-yellow-300">
              {message}
            </p>
          )}

          <button
            onClick={submit}
            className="mt-6 w-full rounded-xl bg-yellow-500 p-3 font-bold text-black hover:bg-yellow-400"
          >
            Save Premium Owner Profile
          </button>
        </div>
      </div>
    </div>
  );
}