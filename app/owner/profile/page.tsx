"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

export default function OwnerProfilePage() {
  const router = useRouter();
  const { t } = useLanguage();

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
    setMessage(t("wp.savingShort"));

    const res = await fetch("/api/owner/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!data.success) {
      setMessage(data.message || t("wp.msg.saveFailed"));
      return;
    }

    setMessage(t("op.saved"));
    router.push("/owner/dashboard");
  };

  return (
    <div className="min-h-screen bg-black px-4 py-6 text-white">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl border border-yellow-500/30 bg-gradient-to-br from-zinc-950 to-black p-6 shadow-2xl">
          <p className="text-sm font-semibold text-yellow-400">
            {t("op.kicker")}
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            {t("op.title")}
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            {t("op.sub")}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3 text-center text-xs">
            <div className="rounded-2xl border border-yellow-500/20 bg-zinc-900 p-3">
              ✅ {t("op.chip.verified")}
            </div>
            <div className="rounded-2xl border border-yellow-500/20 bg-zinc-900 p-3">
              ⭐ {t("stats.trust")}
            </div>
            <div className="rounded-2xl border border-yellow-500/20 bg-zinc-900 p-3">
              🛡️ {t("op.chip.safety")}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-xl font-bold text-yellow-300">
            {t("op.business")}
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder={t("op.businessName")}
              value={form.businessName}
              onChange={(e) => update("businessName", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder={t("op.ownerName")}
              value={form.ownerName}
              onChange={(e) => update("ownerName", e.target.value)}
            />

            <select
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              value={form.businessType}
              onChange={(e) => update("businessType", e.target.value)}
            >
              <option value="">{t("op.type.select")}</option>
              <option value="Individual Owner">{t("op.type.individual")}</option>
              <option value="Shop Owner">{t("op.type.shop")}</option>
              <option value="Contractor">{t("op.type.contractor")}</option>
              <option value="Agency">{t("op.type.agency")}</option>
              <option value="Company">{t("op.type.company")}</option>
              <option value="Other">{t("wp.other")}</option>
            </select>

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder={t("op.gst")}
              value={form.gstNumber}
              onChange={(e) => update("gstNumber", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none md:col-span-2"
              placeholder={t("op.address")}
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder={t("op.city")}
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder={t("op.state")}
              value={form.state}
              onChange={(e) => update("state", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder={t("op.pincode")}
              value={form.pincode}
              onChange={(e) => update("pincode", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder={t("op.website")}
              value={form.website}
              onChange={(e) => update("website", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder={t("op.photo")}
              value={form.profilePhotoUrl}
              onChange={(e) => update("profilePhotoUrl", e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none"
              placeholder={t("op.cover")}
              value={form.coverImageUrl}
              onChange={(e) => update("coverImageUrl", e.target.value)}
            />

            <textarea
              className="min-h-32 rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none md:col-span-2"
              placeholder={t("op.about")}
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
            {t("wp.save")}
          </button>
        </div>
      </div>
    </div>
  );
}