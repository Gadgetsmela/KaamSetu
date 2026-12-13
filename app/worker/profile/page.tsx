"use client";

import SmartTrustCard from "@/components/worker/SmartTrustCard";
import VerifiedBadge from "@/components/VerifiedBadge";
import { useLanguage } from "@/components/LanguageProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const stateOptions = [
  "West Bengal",
  "Bihar",
  "Uttar Pradesh",
  "Delhi",
  "Maharashtra",
  "Rajasthan",
  "Jharkhand",
  "Assam",
  "Odisha",
  "Other",
];

const skillOptions = [
  "Painter",
  "Electrician",
  "Plumber",
  "Carpenter",
  "Mason",
  "Cleaner",
  "Driver",
  "AC Technician",
  "Welder",
  "Cook",
  "Security Guard",
  "Helper",
];

// Value English me save hoti hai (database ke liye); dikhne wala label user ki bhasha me
const workAreaOptions: { value: string; key: MessageKey }[] = [
  { value: "Own Village / Area", key: "wp.area.own" },
  { value: "Within 2 km", key: "wp.area.2km" },
  { value: "Within 5 km", key: "wp.area.5km" },
  { value: "Within 10 km", key: "wp.area.10km" },
  { value: "Full City", key: "wp.area.city" },
  { value: "Nearby District", key: "wp.area.district" },
  { value: "Anywhere", key: "wp.area.anywhere" },
];

const skillKeys: Record<string, MessageKey> = {
  Painter: "skill.painter",
  Electrician: "skill.electrician",
  Plumber: "skill.plumber",
  Carpenter: "skill.carpenter",
  Mason: "skill.mason",
  Cleaner: "skill.cleaner",
  Driver: "skill.driver",
  "AC Technician": "skill.ac",
  Welder: "skill.welder",
  Cook: "skill.cook",
  "Security Guard": "skill.security",
  Helper: "skill.helper",
};

const experienceOptions = ["0", "1", "2", "3", "5"];

const budgetOptions = ["500", "800", "1000", "1500", "2000"];

export default function WorkerProfilePage() {
  const router = useRouter();

  // Navbar wali language hi yahan bhi (pehle ye alag se localStorage padhta tha)
  const { t } = useLanguage();
  const skillLabel = (skill: string) => (skillKeys[skill] ? t(skillKeys[skill]) : skill);
  const experienceLabel = (value: string) =>
    value === "0"
      ? t("trust.fresher")
      : value === "5"
      ? t("trust.years", { count: 5 })
      : t(value === "1" ? "wp.oneYear" : "wp.nYears", { count: value });
  const budgetLabel = (value: string) =>
    t("wp.perDay", { amount: value === "2000" ? "₹2000+" : `₹${value}` });
  const [customSkill, setCustomSkill] = useState("");
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    state: "",
    district: "",
    village: "",
    location: "",
    skills: [] as string[],
    experienceYears: "",
    expectedWage: "",
    availability: "",
    bio: "",
    profilePhotoUrl: "",
    aadhaarNumber: "",
    aadhaarFrontUrl: "",
    aadhaarBackUrl: "",

    trustScore: 0,
    profileStrength: 0,
    idVerificationStatus: "PENDING",
    isVerified: false,
    verifiedBadge: false,
  });

  const calculateProfileCompletion = () => {
    let progress = 0;

    if (form.name.trim()) progress += 10;
    if (form.phone.trim()) progress += 10;
    if (form.state.trim()) progress += 10;
    if (form.district.trim()) progress += 10;
    if (form.village.trim()) progress += 10;
    if (form.location.trim()) progress += 10;
    if (form.skills.length > 0) progress += 20;
    if (form.experienceYears.trim()) progress += 10;
    if (form.expectedWage.trim()) progress += 10;
    if (form.profilePhotoUrl.trim()) progress += 10;

    return Math.min(progress, 100);
  };

  const completion = form.profileStrength || calculateProfileCompletion();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/worker/profile", {
          cache: "no-store",
        });

        const data = await res.json();

        if (data.success && data.data) {
          const profile = data.data;

          setForm((prev) => ({
            ...prev,
            name: profile.name || "",
            phone: profile.phone || "",
            state: profile.state || "",
            district: profile.district || "",
            village: profile.village || "",
            location: profile.location || "",
            skills: profile.skills || [],
            experienceYears: String(profile.experienceYears ?? ""),
            expectedWage: String(profile.expectedWage ?? ""),
            availability: profile.availability || "",
            bio: profile.bio || "",
            profilePhotoUrl: profile.profilePhotoUrl || "",
            aadhaarNumber: profile.aadhaarNumber || "",
            aadhaarFrontUrl: profile.aadhaarFrontUrl || "",
            aadhaarBackUrl: profile.aadhaarBackUrl || "",

            trustScore: profile.trustScore || 0,
            profileStrength: profile.profileStrength || 0,
            idVerificationStatus: profile.verificationStatus || "PENDING",
            isVerified: Boolean(profile.isVerified),
            verifiedBadge: Boolean(profile.verifiedBadge),
          }));
        }
      } catch (error) {
        console.log(error);
      }
    };

    fetchProfile();
  }, []);


  const updateForm = (
    key: keyof typeof form,
    value: string | string[] | boolean | number
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSkill = (skill: string) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((item) => item !== skill)
        : [...prev.skills, skill],
    }));
  };

  const addCustomSkill = () => {
    const skill = customSkill.trim();
    if (!skill) return;

    if (form.skills.includes(skill)) {
      setMessage(t("wp.msg.skillExists"));
      return;
    }

    setForm((prev) => ({
      ...prev,
      skills: [...prev.skills, skill],
    }));

    setCustomSkill("");
    setMessage("");
  };

  const removeSkill = (skill: string) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item !== skill),
    }));
  };

  const uploadImage = async (
    file: File,
    type: "profile" | "aadhaarFront" | "aadhaarBack"
  ) => {
    if (!file.type.startsWith("image/")) {
      setMessage(t("wp.msg.onlyImages"));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage(t("wp.msg.tooBig"));
      return;
    }

    try {
      setUploading(true);
      setMessage(t("wp.msg.uploading"));

      // Aadhaar photo: server se private storage me (koi public link nahi banta)
      if (type !== "profile") {
        const body = new FormData();
        body.append("file", file);
        body.append("kind", "aadhaar");
        const res = await fetch("/api/upload", { method: "POST", body });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success || !data.ref) {
          setMessage(data.message || t("wp.msg.uploadFailed"));
          return;
        }
        updateForm(type === "aadhaarFront" ? "aadhaarFrontUrl" : "aadhaarBackUrl", data.ref);
        setMessage(t("wp.msg.uploaded"));
        return;
      }

      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

      if (!cloudName || !uploadPreset) {
        setMessage(t("wp.msg.uploadFailed"));
        return;
      }

      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", uploadPreset);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: data }
      );

      const uploaded = await res.json();

      if (!res.ok || !uploaded.secure_url) {
        setMessage(uploaded.error?.message || t("wp.msg.uploadFailed"));
        return;
      }

      const field =
        type === "profile"
          ? "profilePhotoUrl"
          : type === "aadhaarFront"
          ? "aadhaarFrontUrl"
          : "aadhaarBackUrl";

      updateForm(field, uploaded.secure_url);
      setMessage(t("wp.msg.uploaded"));
    } catch (error) {
      console.log(error);
      setMessage(t("wp.msg.uploadFailed"));
    } finally {
      setUploading(false);
    }
  };

  // Form 3 chhote steps me: 1) naam, photo, jagah  2) kaam aur mazdoori  3) Aadhaar
  const [step, setStep] = useState(1);
  const TOTAL_STEPS = 3;

  const stepError = (s: number): string | null => {
    if (s === 1) {
      if (!form.profilePhotoUrl) return t("wp.req.photo");
      if (!form.name.trim()) return t("wp.req.name");
      if (!form.phone.trim()) return t("wp.req.phone");
      if (!form.state) return t("wp.req.state");
      if (!form.district.trim()) return t("wp.req.district");
      if (!form.village.trim()) return t("wp.req.village");
      if (!form.location) return t("wp.req.range");
    }
    if (s === 2) {
      if (form.skills.length === 0) return t("wp.req.skill");
      if (!form.experienceYears) return t("wp.req.experience");
      if (!form.expectedWage) return t("wp.req.budget");
      if (!form.availability) return t("wp.req.availability");
    }
    return null;
  };

  const goToStep = (next: number) => {
    setStep(next);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goNext = () => {
    const error = stepError(step);
    if (error) return setMessage(error);
    setMessage("");
    goToStep(Math.min(step + 1, TOTAL_STEPS));
  };

  const submit = async () => {
    if (saving || uploading) return;

    // Pichhle steps me kuch chhoot gaya ho to wahin le jaayein
    for (const s of [1, 2]) {
      const error = stepError(s);
      if (error) {
        goToStep(s);
        return setMessage(error);
      }
    }

    const payload = {
      ...form,
      experienceYears: Number(form.experienceYears),
      expectedWage: Number(form.expectedWage),
      location: `${form.village}, ${form.district}, ${form.state} - ${form.location}`,
      profileStrength: calculateProfileCompletion(),
    };

    try {
      setSaving(true);
      setMessage(t("wp.msg.saving"));

      const res = await fetch("/api/worker/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setMessage(data.message || t("wp.msg.saveFailed"));
        return;
      }

      router.push("/worker/dashboard");
      router.refresh();
    } catch (error) {
      console.log(error);
      setMessage(t("common.somethingWrong"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 rounded-3xl border border-white/10 bg-black/80 p-5 text-white">
      <h2 className="text-3xl font-black text-yellow-300">{t("wp.title")}</h2>

      <div className="mb-6 flex justify-center">
        <div className="relative">
          <img
            src={form.profilePhotoUrl || "/default-user.png"}
            alt="Profile"
            className="h-36 w-36 rounded-full border-4 border-yellow-400 object-cover"
          />

          <SmartTrustCard
            trustScore={form.trustScore || 0}
            aadhaarVerified={form.isVerified || form.verifiedBadge}
            isOnline={true}
            experienceYears={Number(form.experienceYears || 0)}
            profileStrength={completion}
          />

          <label className="absolute bottom-1 right-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-yellow-400 text-black shadow-lg">
            ✎
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={(e) =>
                e.target.files?.[0] && uploadImage(e.target.files[0], "profile")
              }
            />
          </label>
        </div>
      </div>

      <div className="mb-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm text-yellow-300">{t("trust.strength")}</p>
          <p className="text-sm font-bold text-yellow-400">{completion}%</p>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
          <div
            style={{ width: `${completion}%` }}
            className="h-full rounded-full bg-gradient-to-r from-yellow-300 to-yellow-500 transition-all duration-500"
          />
        </div>
      </div>

      <VerifiedBadge status={form.idVerificationStatus || "PENDING"} />

      {/* Step bataane wali patti */}
      <div>
        <p className="mb-2 text-sm font-semibold text-zinc-400">
          {t("wp.stepOf", { step, total: TOTAL_STEPS })} · {t(step === 1 ? "wp.s1" : step === 2 ? "wp.s2" : "wp.s3")}
        </p>
        <div className="flex gap-2">
          {[1, 2, 3].map((n) => (
            <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-yellow-400" : "bg-white/15"}`} />
          ))}
        </div>
      </div>

      {step === 1 && (
        <>

      <input
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder={t("auth.fullName")}
        value={form.name}
        onChange={(e) => updateForm("name", e.target.value)}
      />

      <input
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder={t("wp.phone")}
        value={form.phone}
        onChange={(e) => updateForm("phone", e.target.value)}
      />

      <select
        value={form.state}
        onChange={(e) => updateForm("state", e.target.value)}
        className="w-full rounded-xl bg-zinc-900 p-4"
      >
        <option value="">{t("wp.selectState")}</option>
        {stateOptions.map((state) => (
          <option key={state} value={state}>
            {state === "Other" ? t("wp.other") : state}
          </option>
        ))}
      </select>

      <input
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder={t("wp.district")}
        value={form.district}
        onChange={(e) => updateForm("district", e.target.value)}
      />

      <input
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder={t("wp.village")}
        value={form.village}
        onChange={(e) => updateForm("village", e.target.value)}
      />

      <select
        value={form.location}
        onChange={(e) => updateForm("location", e.target.value)}
        className="w-full rounded-xl bg-zinc-900 p-4"
      >
        <option value="">{t("wp.selectRange")}</option>
        {workAreaOptions.map((area) => (
          <option key={area.value} value={area.value}>
            {t(area.key)}
          </option>
        ))}
      </select>

        </>
      )}

      {step === 2 && (
        <>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="mb-3 font-bold text-yellow-300">{t("wp.selectSkills")}</p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {skillOptions.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => toggleSkill(skill)}
              className={`rounded-xl p-3 font-bold ${
                form.skills.includes(skill)
                  ? "bg-yellow-400 text-black"
                  : "bg-white/10 text-white"
              }`}
            >
              {skillLabel(skill)}
            </button>
          ))}
        </div>

        <div className="mt-4 flex gap-2">
          <input
            className="flex-1 rounded-xl bg-white/10 p-3"
            placeholder={t("wp.customSkill")}
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
          />

          <button
            type="button"
            onClick={addCustomSkill}
            className="rounded-xl bg-yellow-400 px-4 font-bold text-black"
          >
            {t("wp.add")}
          </button>
        </div>

        {form.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {form.skills.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => removeSkill(skill)}
                className="rounded-full bg-yellow-400 px-3 py-1 text-sm font-bold text-black"
              >
                {skillLabel(skill)} ×
              </button>
            ))}
          </div>
        )}
      </div>

      <select
        value={form.experienceYears}
        onChange={(e) => updateForm("experienceYears", e.target.value)}
        className="w-full rounded-xl bg-zinc-900 p-4"
      >
        <option value="">{t("wp.selectExperience")}</option>
        {experienceOptions.map((value) => (
          <option key={value} value={value}>
            {experienceLabel(value)}
          </option>
        ))}
      </select>

      <select
        value={form.expectedWage}
        onChange={(e) => updateForm("expectedWage", e.target.value)}
        className="w-full rounded-xl bg-zinc-900 p-4"
      >
        <option value="">{t("wp.selectBudget")}</option>
        {budgetOptions.map((value) => (
          <option key={value} value={value}>
            {budgetLabel(value)}
          </option>
        ))}
      </select>

      <select
        value={form.availability}
        onChange={(e) => updateForm("availability", e.target.value)}
        className="w-full rounded-xl bg-zinc-900 p-4"
      >
        <option value="">{t("wp.selectAvailability")}</option>
        <option value="FULL_TIME">{t("wp.fullTime")}</option>
        <option value="PART_TIME">{t("wp.partTime")}</option>
        <option value="EMERGENCY">{t("wp.emergency")}</option>
      </select>

      <textarea
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder={t("wp.bio")}
        rows={4}
        value={form.bio}
        onChange={(e) => updateForm("bio", e.target.value)}
      />

        </>
      )}

      {step === 3 && (
        <>
      <input
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder={t("wp.aadhaar")}
        inputMode="numeric"
        maxLength={14}
        autoComplete="off"
        value={form.aadhaarNumber}
        onChange={(e) => updateForm("aadhaarNumber", e.target.value)}
      />

      <p className="text-sm text-white/70">🔒 {t("wp.aadhaarPrivacy")}</p>

      <label className="block font-bold text-yellow-300">{t("wp.aadhaarFront")}</label>

      {/* Private photo dikhayi nahi jaati; sirf ye ki upload ho gayi */}
      {form.aadhaarFrontUrl && (
        <p className="rounded-xl border border-green-400/40 bg-green-500/10 p-3 text-sm font-bold text-green-300">
          ✅ {t("wp.aadhaarUploaded")}
        </p>
      )}

      <input
        type="file"
        accept="image/*"
        onChange={(e) =>
          e.target.files?.[0] && uploadImage(e.target.files[0], "aadhaarFront")
        }
      />

      <label className="block font-bold text-yellow-300">{t("wp.aadhaarBack")}</label>

      {/* Private photo dikhayi nahi jaati; sirf ye ki upload ho gayi */}
      {form.aadhaarBackUrl && (
        <p className="rounded-xl border border-green-400/40 bg-green-500/10 p-3 text-sm font-bold text-green-300">
          ✅ {t("wp.aadhaarUploaded")}
        </p>
      )}

      <input
        type="file"
        accept="image/*"
        onChange={(e) =>
          e.target.files?.[0] && uploadImage(e.target.files[0], "aadhaarBack")
        }
      />

        </>
      )}

      {/* Aage / Peeche / Save */}
      <div className="flex gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={() => goToStep(step - 1)}
            className="rounded-2xl border border-white/20 px-6 py-4 font-bold text-white"
          >
            {t("pj.back")}
          </button>
        )}

        {step < TOTAL_STEPS ? (
          <button
            type="button"
            onClick={goNext}
            disabled={uploading}
            className="flex-1 rounded-2xl bg-yellow-400 py-4 font-black text-black disabled:opacity-50"
          >
            {uploading ? t("wp.uploadingShort") : t("pj.next")}
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={saving || uploading}
            className="flex-1 rounded-2xl bg-yellow-400 py-4 font-black text-black disabled:opacity-50"
          >
            {uploading ? t("wp.uploadingShort") : saving ? t("wp.savingShort") : t("wp.save")}
          </button>
        )}
      </div>

      {message && (
        <p className="rounded-xl bg-white/10 p-3 text-yellow-200">{message}</p>
      )}
    </div>
  );
}