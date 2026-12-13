"use client";

import SmartTrustCard from "@/components/worker/SmartTrustCard";
import VerifiedBadge from "@/components/VerifiedBadge";
import { t } from "@/lib/i18n/profile";
import { useLanguage } from "@/components/LanguageProvider";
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

const workAreaOptions = [
  "Own Village / Area",
  "Within 2 km",
  "Within 5 km",
  "Within 10 km",
  "Full City",
  "Nearby District",
  "Anywhere",
];

const experienceOptions = [
  { label: "Fresher", value: "0" },
  { label: "1 Year", value: "1" },
  { label: "2 Years", value: "2" },
  { label: "3 Years", value: "3" },
  { label: "5+ Years", value: "5" },
];

const budgetOptions = [
  { label: "₹500/day", value: "500" },
  { label: "₹800/day", value: "800" },
  { label: "₹1000/day", value: "1000" },
  { label: "₹1500/day", value: "1500" },
  { label: "₹2000+/day", value: "2000" },
];

export default function WorkerProfilePage() {
  const router = useRouter();

  // Navbar wali language hi yahan bhi (pehle ye alag se localStorage padhta tha)
  const { lang } = useLanguage();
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
            idVerificationStatus: profile.idVerificationStatus || "PENDING",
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

  // Jis bhasha ke shabd abhi nahi likhe, wahan English
  const tr: Record<string, string> = {
    ...t.en,
    ...(t[lang as keyof typeof t] || {}),
  };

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
      setMessage("Skill already added");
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
      setMessage("Only image files allowed");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be below 5MB");
      return;
    }

    try {
      setUploading(true);
      setMessage("Image uploading...");

      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

      if (!cloudName || !uploadPreset) {
        setMessage("Cloudinary env missing");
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
        setMessage(uploaded.error?.message || "Image upload failed");
        return;
      }

      const field =
        type === "profile"
          ? "profilePhotoUrl"
          : type === "aadhaarFront"
          ? "aadhaarFrontUrl"
          : "aadhaarBackUrl";

      updateForm(field, uploaded.secure_url);
      setMessage("Image uploaded successfully");
    } catch (error) {
      console.log(error);
      setMessage("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (saving || uploading) return;

    if (!form.name.trim()) return setMessage("Name required");
    if (!form.phone.trim()) return setMessage("Phone required");
    if (!form.state) return setMessage("State required");
    if (!form.district.trim()) return setMessage("District / City required");
    if (!form.village.trim()) return setMessage("Village / Area required");
    if (!form.location) return setMessage("Work range required");
    if (form.skills.length === 0) return setMessage("At least one skill required");
    if (!form.experienceYears) return setMessage("Experience required");
    if (!form.expectedWage) return setMessage("Budget required");
    if (!form.availability) return setMessage("Availability required");
    if (!form.profilePhotoUrl) return setMessage("Profile photo required");

    const payload = {
      ...form,
      experienceYears: Number(form.experienceYears),
      expectedWage: Number(form.expectedWage),
      location: `${form.village}, ${form.district}, ${form.state} - ${form.location}`,
      profileStrength: calculateProfileCompletion(),
    };

    try {
      setSaving(true);
      setMessage("Saving profile...");

      const res = await fetch("/api/worker/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setMessage(data.message || "Profile save failed");
        return;
      }

      router.push("/worker/dashboard");
      router.refresh();
    } catch (error) {
      console.log(error);
      setMessage("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 rounded-3xl border border-yellow-500/30 bg-black/80 p-5 text-white">
      <h2 className="text-3xl font-black text-yellow-300">Worker Profile</h2>

      <div className="mb-6 flex justify-center">
        <div className="relative">
          <img
            src={form.profilePhotoUrl || "/default-user.png"}
            alt="Profile"
            className="h-36 w-36 rounded-full border-4 border-yellow-400 object-cover shadow-[0_0_40px_rgba(250,204,21,0.7)]"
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
          <p className="text-sm text-yellow-300">Profile Completion</p>
          <p className="text-sm font-bold text-yellow-400">{completion}%</p>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
          <div
            style={{ width: `${completion}%` }}
            className="h-full rounded-full bg-gradient-to-r from-yellow-300 to-yellow-500 shadow-[0_0_20px_rgba(250,204,21,0.8)] transition-all duration-500"
          />
        </div>
      </div>

      <VerifiedBadge status={form.idVerificationStatus || "PENDING"} />

      <input
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder={tr.fullName || "Full Name"}
        value={form.name}
        onChange={(e) => updateForm("name", e.target.value)}
      />

      <input
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder={tr.phone || "Phone"}
        value={form.phone}
        onChange={(e) => updateForm("phone", e.target.value)}
      />

      <select
        value={form.state}
        onChange={(e) => updateForm("state", e.target.value)}
        className="w-full rounded-xl bg-zinc-900 p-4"
      >
        <option value="">Select State</option>
        {stateOptions.map((state) => (
          <option key={state} value={state}>
            {state}
          </option>
        ))}
      </select>

      <input
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder={tr.district || "District / City"}
        value={form.district}
        onChange={(e) => updateForm("district", e.target.value)}
      />

      <input
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder={tr.village || "Village / Area"}
        value={form.village}
        onChange={(e) => updateForm("village", e.target.value)}
      />

      <select
        value={form.location}
        onChange={(e) => updateForm("location", e.target.value)}
        className="w-full rounded-xl bg-zinc-900 p-4"
      >
        <option value="">Select Work Range</option>
        {workAreaOptions.map((area) => (
          <option key={area} value={area}>
            {area}
          </option>
        ))}
      </select>

      <div className="rounded-2xl border border-yellow-500/30 bg-white/5 p-4">
        <p className="mb-3 font-bold text-yellow-300">Select Skills</p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {skillOptions.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => toggleSkill(skill)}
              className={`rounded-xl p-3 font-bold ${
                form.skills.includes(skill)
                  ? "bg-yellow-400 text-black shadow-[0_0_20px_rgba(250,204,21,0.8)]"
                  : "bg-white/10 text-white"
              }`}
            >
              {skill}
            </button>
          ))}
        </div>

        <div className="mt-4 flex gap-2">
          <input
            className="flex-1 rounded-xl bg-white/10 p-3"
            placeholder="Add custom skill"
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
          />

          <button
            type="button"
            onClick={addCustomSkill}
            className="rounded-xl bg-yellow-400 px-4 font-bold text-black"
          >
            Add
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
                {skill} ×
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
        <option value="">Select Experience</option>
        {experienceOptions.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>

      <select
        value={form.expectedWage}
        onChange={(e) => updateForm("expectedWage", e.target.value)}
        className="w-full rounded-xl bg-zinc-900 p-4"
      >
        <option value="">Select Expected Budget</option>
        {budgetOptions.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>

      <select
        value={form.availability}
        onChange={(e) => updateForm("availability", e.target.value)}
        className="w-full rounded-xl bg-zinc-900 p-4"
      >
        <option value="">Select Availability</option>
        <option value="FULL_TIME">Full Time</option>
        <option value="PART_TIME">Part Time</option>
        <option value="EMERGENCY">Emergency Only</option>
      </select>

      <textarea
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder={tr.workerBio || "Tell owners about your work experience"}
        rows={4}
        value={form.bio}
        onChange={(e) => updateForm("bio", e.target.value)}
      />

      <input
        className="w-full rounded-xl bg-white/10 p-4"
        placeholder="Aadhaar Number"
        value={form.aadhaarNumber}
        onChange={(e) => updateForm("aadhaarNumber", e.target.value)}
      />

      <label className="block font-bold text-yellow-300">Aadhaar Front</label>

      {form.aadhaarFrontUrl && (
        <img
          src={form.aadhaarFrontUrl}
          alt="Aadhaar Front"
          loading="lazy"
          className="h-44 w-full rounded-2xl object-cover"
        />
      )}

      <input
        type="file"
        accept="image/*"
        onChange={(e) =>
          e.target.files?.[0] && uploadImage(e.target.files[0], "aadhaarFront")
        }
      />

      <label className="block font-bold text-yellow-300">Aadhaar Back</label>

      {form.aadhaarBackUrl && (
        <img
          src={form.aadhaarBackUrl}
          alt="Aadhaar Back"
          loading="lazy"
          className="h-44 w-full rounded-2xl object-cover"
        />
      )}

      <input
        type="file"
        accept="image/*"
        onChange={(e) =>
          e.target.files?.[0] && uploadImage(e.target.files[0], "aadhaarBack")
        }
      />

      <button
        type="button"
        onClick={submit}
        disabled={saving || uploading}
        className="w-full rounded-2xl bg-yellow-400 py-4 font-black text-black disabled:opacity-50"
      >
        {uploading ? "Uploading..." : saving ? "Saving..." : tr.save || "Save"}
      </button>

      {message && (
        <p className="rounded-xl bg-white/10 p-3 text-yellow-200">{message}</p>
      )}
    </div>
  );
}