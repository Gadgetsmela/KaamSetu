"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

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
  const [form, setForm] = useState(initial);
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
          setMessage(`${file.name}: sirf image file chalegi`);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          setMessage(`${file.name}: photo 5MB se chhoti honi chahiye`);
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
          setMessage(data.message || "Photo upload fail ho gaya");
        }
      }
    } catch (error) {
      console.error(error);
      setMessage("Photo upload fail ho gaya");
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
    !form.title.trim() && "Job title (Step 1)",
    !form.category.trim() && "Category (Step 1)",
    !form.description.trim() && "Description (Step 1)",
    !form.location.trim() && "Location (Step 3)",
    !form.requiredDateTime && "Date/Time (Step 5)",
  ].filter(Boolean) as string[];

  const canSubmit = missingFields.length === 0;

  const submit = async () => {
    if (!canSubmit || loading || uploading) return;

    const budgetMin = Number(form.budgetMin || 0);
    const budgetMax = Number(form.budgetMax || 0);

    if (Number.isNaN(budgetMin) || Number.isNaN(budgetMax)) {
      setMessage("Budget mein sirf number likhein");
      return;
    }
    if (budgetMin > 0 && budgetMax > 0 && budgetMin > budgetMax) {
      setMessage("Budget Min, Budget Max se zyada nahi ho sakta");
      return;
    }

    // datetime-local "2026-12-15T10:30" deta hai; server ko full ISO chahiye
    const when = new Date(form.requiredDateTime);
    if (Number.isNaN(when.getTime())) {
      setMessage("Kaam ki date/time sahi chunein");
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
        setMessage("✅ Job posted successfully");
        router.push("/owner/dashboard");
        router.refresh();
      } else if (res.status === 401) {
        setMessage("Session khatam ho gaya. Dobara login karein.");
      } else {
        setMessage(data.message || `Job post nahi hua (error ${res.status})`);
      }
    } catch {
      setMessage("Network error. Dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-black to-zinc-900 p-5 text-white shadow">
        <p className="text-sm text-yellow-300">KaamSetu Owner Panel</p>
        <h1 className="text-2xl font-bold">Create New Job</h1>
        <p className="mt-1 text-sm text-zinc-300">
          Trusted workers. Faster hiring. Secure bookings — sab ek hi platform par.
        </p>

        <div className="mt-4 h-2 rounded-full bg-zinc-700">
          <div
            className="h-2 rounded-full bg-yellow-400"
            style={{ width: `${(step / 6) * 100}%` }}
          />
        </div>

        <p className="mt-2 text-xs text-zinc-300">Step {step} of 6</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl bg-white p-4 shadow lg:col-span-2">
          {step === 1 && (
            <>
              <h2 className="text-xl font-semibold">1. Kaisa kaam hai?</h2>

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
                    key={cat}
                    onClick={() => update("category", cat)}
                    className={`rounded-full border px-4 py-2 text-sm ${
                      form.category === cat
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "bg-white"
                    }`}
                  >
                    {cat}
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
                placeholder="Skills required: Painter, wall repair"
                value={form.skillRequirement}
                onChange={(e) => update("skillRequirement", e.target.value)}
              />
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-xl font-semibold">2. Kaam ki photos</h2>
              <div className="rounded-2xl border border-dashed p-6 text-center">
              <div className="space-y-4">
  <label className="block text-sm font-medium text-zinc-700">
    Upload Job Images (optional, max 5MB each)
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
      Uploading...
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
          Remove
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
              <h2 className="text-xl font-semibold">3. Location</h2>

              <input
                className="w-full rounded-xl border p-3"
                placeholder="Full location / Area"
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
              />

              <input
                className="w-full rounded-xl border p-3"
                placeholder="Landmark"
                value={form.landmark}
                onChange={(e) => update("landmark", e.target.value)}
              />
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="text-xl font-semibold">4. Budget & hiring type</h2>

              <div className="rounded-2xl bg-yellow-50 p-4">
                <p className="font-semibold">💡 Suggested Budget</p>
                <p className="text-2xl font-bold">
                  ₹{suggestedBudget.min} - ₹{suggestedBudget.max}
                </p>
                <button
                  onClick={() => {
                    update("budgetMin", String(suggestedBudget.min));
                    update("budgetMax", String(suggestedBudget.max));
                  }}
                  className="mt-2 rounded-xl bg-yellow-400 px-4 py-2 text-sm font-semibold"
                >
                  Use Suggested Budget
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {["FIXED", "NEGOTIABLE", "QUOTE"].map((type) => (
                  <button
                    key={type}
                    onClick={() => update("budgetType", type)}
                    className={`rounded-xl border p-3 text-sm ${
                      form.budgetType === type
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "bg-white"
                    }`}
                  >
                    {type === "FIXED"
                      ? "Fixed Price"
                      : type === "NEGOTIABLE"
                      ? "Negotiable"
                      : "Ask Workers Quote"}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className="rounded-xl border p-3"
                  placeholder="Budget Min"
                  value={form.budgetMin}
                  onChange={(e) => update("budgetMin", e.target.value)}
                />
                <input
                  className="rounded-xl border p-3"
                  placeholder="Budget Max"
                  value={form.budgetMax}
                  onChange={(e) => update("budgetMax", e.target.value)}
                />
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <h2 className="text-xl font-semibold">5. Worker requirement</h2>

              <input
                type="number"
                className="w-full rounded-xl border p-3"
                placeholder="Workers required"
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
                placeholder="Work duration e.g. 1 day / 4 hours"
                value={form.workDuration}
                onChange={(e) => update("workDuration", e.target.value)}
              />

              <div className="flex flex-wrap gap-2">
                {["LOW", "MEDIUM", "HIGH"].map((u) => (
                  <button
                    key={u}
                    onClick={() => update("urgency", u)}
                    className={`rounded-full border px-4 py-2 text-sm ${
                      form.urgency === u
                        ? "border-red-500 bg-red-500 text-white"
                        : "bg-white"
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 6 && (
            <>
              <h2 className="text-xl font-semibold">6. Contact & Preview</h2>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ["APP_CHAT", "App Chat"],
                  ["PHONE_CALL", "Phone Call"],
                  ["WHATSAPP", "WhatsApp"],
                ].map(([value, label]) => (
                  <button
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
                Phone/WhatsApp direct public nahi hoga. Booking ya accept ke baad
                unlock karna safer रहेगा.
              </div>
            </>
          )}

          <div className="flex gap-3 pt-4">
            {step > 1 && (
              <button onClick={back} className="rounded-xl border px-5 py-3">
                Back
              </button>
            )}

            {step < 6 ? (
              <button
                onClick={next}
                className="ml-auto rounded-xl bg-brand-500 px-5 py-3 text-white"
              >
                Next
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
                {loading ? "Posting..." : uploading ? "Photo upload ho rahi hai..." : "🚀 Post Job"}
              </button>
            )}
          </div>

          {step === 6 && !canSubmit && (
            <p className="text-sm text-red-600">
              Post karne se pehle bharein: {missingFields.join(", ")}
            </p>
          )}

          {message && <p className="text-sm font-medium">{message}</p>}
        </div>

        <div className="h-fit rounded-2xl bg-white p-4 shadow">
          <p className="text-sm text-zinc-500">Live Preview</p>
          {imageUrls[0] && (
            <img
              src={imageUrls[0]}
              alt="Job"
              className="mt-2 h-32 w-full rounded-xl object-cover"
            />
          )}
          <h3 className="mt-2 text-xl font-bold">
            {form.title || "Job title"}
          </h3>
          <p className="mt-1 text-sm text-zinc-500">
            {form.category || "Category"}
          </p>

          <div className="mt-4 space-y-2 text-sm">
            <p>📍 {form.location || "Location"}</p>
            <p>
              💰 ₹{form.budgetMin || "0"} - ₹{form.budgetMax || "0"}
            </p>
            <p>👷 Workers: {form.workersRequired}</p>
            <p>⚡ Urgency: {form.urgency}</p>
            <p>💬 Contact: {form.contactPreference}</p>
            <p>📌 Type: {form.budgetType}</p>
          </div>

          <p className="mt-4 text-sm text-zinc-600">
            {form.description || "Job description preview..."}
          </p>
        </div>
      </div>
    </div>
  );
}