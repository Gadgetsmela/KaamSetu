"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import type { MessageKey } from "@/lib/i18n/messages";

const categories = [
  "Painter",
  "Plumber",
  "Electrician",
  "Carpenter",
  "Cleaner",
  "Labour",
  "AC Repair",
  "Other",
];

// Category English me save hoti hai; button par user ki bhasha me dikhti hai
const categoryKeys: Record<string, MessageKey> = {
  Painter: "skill.painter",
  Plumber: "skill.plumber",
  Electrician: "skill.electrician",
  Carpenter: "skill.carpenter",
  Cleaner: "skill.cleaner",
  Labour: "pj.cat.labour",
  "AC Repair": "pj.cat.ac",
  Other: "wp.other",
};

const initial = {
  language: "hi",
  title: "",
  category: "",
  description: "",
  budgetMin: "",
  budgetMax: "",
  budgetType: "NEGOTIABLE",
  location: "",
  landmark: "",
  requiredDateTime: "",
  workersRequired: 1,
  skillRequirement: "",
  contactPreference: "APP_CHAT",
  urgency: "MEDIUM",
  workDuration: "",
  imageUrls: [] as string[],
};

export default function CreateJobPage() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  // Job likhne ki bhasha: app Hindi me hai to shuru me Hindi
  const [form, setForm] = useState({ ...initial, language: lang === "hi" ? "hi" : "en" });
  const catLabel = (cat: string) => (categoryKeys[cat] ? t(categoryKeys[cat]) : cat);
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const files = input.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setMessage("");

    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          setMessage(`${file.name}: ${t("wp.msg.onlyImages")}`);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          setMessage(`${file.name}: ${t("wp.msg.tooBig")}`);
          continue;
        }

        // Server formData() padhta hai, isliye FormData bhejna zaroori hai
        const body = new FormData();
        body.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body,
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok && data.success && data.url) {
          setImageUrls((prev) => [...prev, data.url]);
        } else {
          setMessage(data.message || t("wp.msg.uploadFailed"));
        }
      }
    } catch (error) {
      console.error(error);
      setMessage(t("wp.msg.uploadFailed"));
    } finally {
      setUploading(false);
      input.value = "";
    }
  };

  const removeImage = (url: string) => {
    setImageUrls((prev) => prev.filter((img) => img !== url));
  };

  const suggestedBudget = useMemo(() => {
    const base: Record<string, number> = {
      Painter: 1200,
      Plumber: 1000,
      Electrician: 1200,
      Carpenter: 1500,
      Cleaner: 600,
      Labour: 700,
      "AC Repair": 1200,
      Other: 800,
    };

    const rate = base[form.category] || 800;
    const workers = Number(form.workersRequired || 1);
    const min = rate * workers;
    const max = Math.round(min * 1.5);

    return { min, max };
  }, [form.category, form.workersRequired]);

  const update = (key: string, value: string | number | string[]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const next = () => setStep((s) => Math.min(s + 1, 6));
  const back = () => setStep((s) => Math.max(s - 1, 1));

  const missingFields = [
    !form.title.trim() && t("pj.missing.title"),
    !form.category.trim() && t("pj.missing.category"),
    !form.description.trim() && t("pj.missing.description"),
    !form.location.trim() && t("pj.missing.location"),
    !form.requiredDateTime && t("pj.missing.date"),
  ].filter(Boolean) as string[];

  const canSubmit = missingFields.length === 0;

  const submit = async () => {
    if (!canSubmit || loading || uploading) return;

    const budgetMin = Number(form.budgetMin || 0);
    const budgetMax = Number(form.budgetMax || 0);

    if (Number.isNaN(budgetMin) || Number.isNaN(budgetMax)) {
      setMessage(t("pj.err.budgetNumber"));
      return;
    }
    if (budgetMin > 0 && budgetMax > 0 && budgetMin > budgetMax) {
      setMessage(t("pj.err.budgetOrder"));
      return;
    }

    // datetime-local "2026-12-15T10:30" deta hai; server ko full ISO chahiye
    const when = new Date(form.requiredDateTime);
    if (Number.isNaN(when.getTime())) {
      setMessage(t("pj.err.date"));
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        location: form.landmark.trim()
          ? `${form.location.trim()} (Landmark: ${form.landmark.trim()})`
          : form.location.trim(),
        requiredDateTime: when.toISOString(),
        contactPreference: form.contactPreference,
        urgency: form.urgency,
        imageUrls,
        budgetMin,
        budgetMax,
        workersRequired: Math.max(1, Number(form.workersRequired || 1)),
        skillRequirement: form.skillRequirement
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setMessage(t("pj.posted"));
        router.push("/owner/dashboard");
        router.refresh();
      } else if (res.status === 401) {
        setMessage(t("pj.err.session"));
      } else {
        setMessage(data.message || t("pj.err.failed", { status: res.status }));
      }
    } catch {
      setMessage(t("auth.networkError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-black to-zinc-900 p-5 text-white shadow">
        <p className="text-sm text-yellow-300">{t("pj.kicker")}</p>
        <h1 className="text-2xl font-bold">{t("pj.title")}</h1>
        <p className="mt-1 text-sm text-zinc-300">
          {t("pj.sub")}
        </p>

        <div className="mt-4 h-2 rounded-full bg-zinc-700">
          <div
            className="h-2 rounded-full bg-yellow-400"
            style={{ width: `${(step / 6) * 100}%` }}
          />
        </div>

        <p className="mt-2 text-xs text-zinc-300">{t("pj.step", { step })}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl bg-white p-4 shadow lg:col-span-2">
          {step === 1 && (
            <>
              <h2 className="text-xl font-semibold">{t("pj.s1")}</h2>

              <p className="text-sm opacity-80">{t("pj.writeIn")}</p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => update("language", "hi")}
                  className={`rounded-full px-4 py-2 text-sm ${
                    form.language === "hi"
                      ? "bg-brand-500 text-white"
                      : "bg-zinc-100 text-zinc-900"
                  }`}
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  onClick={() => update("language", "en")}
                  className={`rounded-full px-4 py-2 text-sm ${
                    form.language === "en"
                      ? "bg-brand-500 text-white"
                      : "bg-zinc-100 text-zinc-900"
                  }`}
                >
                  English
                </button>
              </div>

              <input
                className="w-full rounded-xl border p-3"
                placeholder={
                  form.language === "hi" ? "काम का नाम" : "Job title"
                }
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
              />

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => update("category", cat)}
                    className={`rounded-full border px-4 py-2 text-sm ${
                      form.category === cat
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "bg-white"
                    }`}
                  >
                    {catLabel(cat)}
                  </button>
                ))}
              </div>

              <textarea
                className="min-h-28 w-full rounded-xl border p-3"
                placeholder={
                  form.language === "hi"
                    ? "उदाहरण: 2 कमरे पेंट करवाने हैं, पेंट owner देगा."
                    : "Example: Need 2 rooms painted, paint will be provided."
                }
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />

              <input
                className="w-full rounded-xl border p-3 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/30"
                placeholder={form.language === "hi" ? "ज़रूरी स्किल: पेंटर, दीवार मरम्मत" : "Skills required: Painter, wall repair"}
                value={form.skillRequirement}
                onChange={(e) => update("skillRequirement", e.target.value)}
              />
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-xl font-semibold">{t("pj.s2")}</h2>
              <div className="rounded-2xl border border-dashed p-6 text-center">
              <div className="space-y-4">
  <label className="block text-sm font-medium text-zinc-700">
    {t("pj.uploadLabel")}
  </label>

  <input
    type="file"
    accept="image/*"
    multiple
    disabled={uploading}
    onChange={handleImageUpload}
    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 p-3 text-zinc-800"
  />

  {uploading && (
    <p className="text-sm text-yellow-400">
      {t("wp.uploadingShort")}
    </p>
  )}

  <div className="grid grid-cols-2 gap-4">
    {imageUrls.map((url) => (
      <div
        key={url}
        className="rounded-2xl border border-zinc-700 bg-zinc-900 p-2"
      >
        <img
          src={url}
          alt="Job"
          className="h-32 w-full rounded-xl object-cover"
        />

        <button
          type="button"
          onClick={() => removeImage(url)}
          className="mt-2 w-full rounded-xl bg-red-500 py-2 text-sm font-semibold text-white"
        >
          {t("pj.remove")}
        </button>
      </div>
    ))}
  </div>
</div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-xl font-semibold">{t("pj.s3")}</h2>

              <input
                className="w-full rounded-xl border p-3"
                placeholder={t("pj.location")}
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
              />

              <input
                className="w-full rounded-xl border p-3"
                placeholder={t("pj.landmark")}
                value={form.landmark}
                onChange={(e) => update("landmark", e.target.value)}
              />
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="text-xl font-semibold">{t("pj.s4")}</h2>

              <div className="rounded-2xl bg-yellow-50 p-4">
                <p className="font-semibold">💡 {t("pj.suggested")}</p>
                <p className="text-2xl font-bold">
                  ₹{suggestedBudget.min} - ₹{suggestedBudget.max}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    update("budgetMin", String(suggestedBudget.min));
                    update("budgetMax", String(suggestedBudget.max));
                  }}
                  className="mt-2 rounded-xl bg-yellow-400 px-4 py-2 text-sm font-semibold"
                >
                  {t("pj.useSuggested")}
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {["FIXED", "NEGOTIABLE", "QUOTE"].map((type) => (
                  <button
                    type="button"
                    key={type}
                    onClick={() => update("budgetType", type)}
                    className={`rounded-xl border p-3 text-sm ${
                      form.budgetType === type
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "bg-white"
                    }`}
                  >
                    {type === "FIXED"
                      ? t("pj.fixed")
                      : type === "NEGOTIABLE"
                      ? t("pj.negotiable")
                      : t("pj.quote")}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className="rounded-xl border p-3"
                  placeholder={t("pj.budgetMin")}
                  value={form.budgetMin}
                  onChange={(e) => update("budgetMin", e.target.value)}
                />
                <input
                  className="rounded-xl border p-3"
                  placeholder={t("pj.budgetMax")}
                  value={form.budgetMax}
                  onChange={(e) => update("budgetMax", e.target.value)}
                />
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <h2 className="text-xl font-semibold">{t("pj.s5")}</h2>

              <input
                type="number"
                className="w-full rounded-xl border p-3"
                placeholder={t("pj.workers")}
                value={form.workersRequired}
                onChange={(e) =>
                  update("workersRequired", Number(e.target.value))
                }
              />

              <input
                type="datetime-local"
                className="w-full rounded-xl border p-3"
                value={form.requiredDateTime}
                onChange={(e) => update("requiredDateTime", e.target.value)}
              />

              <input
                className="w-full rounded-xl border p-3"
                placeholder={t("pj.duration")}
                value={form.workDuration}
                onChange={(e) => update("workDuration", e.target.value)}
              />

              <div className="flex flex-wrap gap-2">
                {["LOW", "MEDIUM", "HIGH"].map((u) => (
                  <button
                    type="button"
                    key={u}
                    onClick={() => update("urgency", u)}
                    className={`rounded-full border px-4 py-2 text-sm ${
                      form.urgency === u
                        ? "border-red-500 bg-red-500 text-white"
                        : "bg-white"
                    }`}
                  >
                    {t(u === "LOW" ? "pj.urgency.low" : u === "MEDIUM" ? "pj.urgency.medium" : "pj.urgency.high")}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 6 && (
            <>
              <h2 className="text-xl font-semibold">{t("pj.s6")}</h2>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ["APP_CHAT", t("pj.contact.chat")],
                  ["PHONE_CALL", t("pj.contact.phone")],
                  ["WHATSAPP", "WhatsApp"],
                ].map(([value, label]) => (
                  <button
                    type="button"
                    key={value}
                    onClick={() => update("contactPreference", value)}
                    className={`rounded-xl border p-3 text-sm ${
                      form.contactPreference === value
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "bg-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-zinc-50 p-4 text-sm text-zinc-600">
                {t("pj.privacyNote")}
              </div>
            </>
          )}

          <div className="flex gap-3 pt-4">
            {step > 1 && (
              <button type="button" onClick={back} className="rounded-xl border px-5 py-3">
                {t("pj.back")}
              </button>
            )}

            {step < 6 ? (
              <button
                type="button"
                onClick={next}
                className="ml-auto rounded-xl bg-brand-500 px-5 py-3 text-white"
              >
                {t("pj.next")}
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={!canSubmit || loading || uploading}
                className={`ml-auto rounded-xl px-4 py-3 font-semibold ${
                  !canSubmit || loading || uploading
                    ? "cursor-not-allowed bg-zinc-700 text-zinc-400"
                    : "bg-yellow-400 text-black"
                }`}
              >
                {loading ? t("pj.posting") : uploading ? t("wp.msg.uploading") : t("pj.post")}
              </button>
            )}
          </div>

          {step === 6 && !canSubmit && (
            <p className="text-sm text-red-600">
              {t("pj.fillFirst")}: {missingFields.join(", ")}
            </p>
          )}

          {message && <p className="text-sm font-medium">{message}</p>}
        </div>

        <div className="h-fit rounded-2xl bg-white p-4 shadow">
          <p className="text-sm text-zinc-500">{t("pj.preview")}</p>
          {imageUrls[0] && (
            <img
              src={imageUrls[0]}
              alt="Job"
              className="mt-2 h-32 w-full rounded-xl object-cover"
            />
          )}
          <h3 className="mt-2 text-xl font-bold">
            {form.title || t("pj.previewTitle")}
          </h3>
          <p className="mt-1 text-sm text-zinc-500">
            {form.category ? catLabel(form.category) : t("pj.previewCategory")}
          </p>

          <div className="mt-4 space-y-2 text-sm">
            <p>📍 {form.location || t("pj.s3")}</p>
            <p>
              💰 ₹{form.budgetMin || "0"} - ₹{form.budgetMax || "0"}
            </p>
            <p>👷 {t("pj.workers")}: {form.workersRequired}</p>
            <p>⚡ {t("jobDetail.urgency")}: {t(form.urgency === "LOW" ? "pj.urgency.low" : form.urgency === "HIGH" ? "pj.urgency.high" : "pj.urgency.medium")}</p>
            <p>💬 {t("pj.contact")}: {form.contactPreference === "APP_CHAT" ? t("pj.contact.chat") : form.contactPreference === "PHONE_CALL" ? t("pj.contact.phone") : "WhatsApp"}</p>
            <p>📌 {t("pj.budgetType")}: {form.budgetType === "FIXED" ? t("pj.fixed") : form.budgetType === "QUOTE" ? t("pj.quote") : t("pj.negotiable")}</p>
          </div>

          <p className="mt-4 text-sm text-zinc-600">
            {form.description || t("pj.previewDescription")}
          </p>
        </div>
      </div>
    </div>
  );
}