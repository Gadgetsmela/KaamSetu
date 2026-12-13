"use client";

import { useEffect, useState } from "react";

type VerificationProfile = {
  id: string;
  profileId?: string;
  location?: string | null;
  skills?: string[];
  aadhaarFrontUrl?: string | null;
  aadhaarBackUrl?: string | null;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED";
  user?: {
    name?: string | null;
    phone?: string | null;
    email?: string | null;
  } | null;
};

export default function AdminVerificationsPage() {
  const [profiles, setProfiles] = useState<VerificationProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const fetchProfiles = async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/admin/verifications", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setMessage(data.message || "Verification profiles load failed");
        return;
      }

      setProfiles(data.data || []);
    } catch (error) {
      console.error("FETCH VERIFICATIONS ERROR:", error);
      setMessage("Something went wrong while loading profiles");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (
    profileId: string | undefined,
    status: "APPROVED" | "REJECTED"
  ) => {
    if (!profileId) {
      setMessage("Profile ID missing. Please refresh the page.");
      return;
    }

    try {
      setUpdatingId(profileId);
      setMessage("Updating verification status...");

      const res = await fetch(`/api/admin/verifications/${profileId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setMessage(data.message || "Verification update failed");
        return;
      }

      setProfiles((prev) =>
        prev.filter((profile) => (profile.profileId || profile.id) !== profileId)
      );

      setMessage(
        status === "APPROVED"
          ? "Worker verification approved successfully ✅"
          : "Worker verification rejected successfully ❌"
      );
    } catch (error) {
      console.error("UPDATE VERIFICATION ERROR:", error);
      setMessage("Something went wrong while updating verification");
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  return (
    <main className="min-h-screen bg-black px-4 py-6 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-3xl border border-yellow-500/20 bg-zinc-950 p-5 shadow-2xl shadow-yellow-500/5">
          <p className="text-sm font-medium text-yellow-400">
            KaamSetu Admin Panel
          </p>

          <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                Aadhaar Verification Requests
              </h1>

              <p className="mt-2 text-sm text-zinc-400">
                Pending worker profiles को approve या reject करें।
              </p>
            </div>

            <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-300">
              Pending Requests: {profiles.length}
            </div>
          </div>

          {message && (
            <div className="mt-5 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-3 text-sm text-yellow-300">
              {message}
            </div>
          )}
        </div>

        {loading ? (
          <div className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-400">
            Loading verification requests...
          </div>
        ) : profiles.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-green-500/20 bg-green-500/10 p-6 text-green-300">
            No pending verification requests ✅
          </div>
        ) : (
          <div className="mt-6 grid gap-5">
            {profiles.map((profile) => {
              const realProfileId = profile.id

              return (
                <div
                  key={realProfileId}
                  className="rounded-3xl border border-yellow-500/20 bg-zinc-950 p-5 shadow-xl shadow-yellow-500/5"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <h2 className="text-xl font-bold">
                        {profile.user?.name || "Worker"}
                      </h2>

                      <p className="mt-1 text-xs text-zinc-500">
                        Profile ID: {realProfileId || "Missing"}
                      </p>

                      <div className="mt-2 space-y-1 text-sm text-zinc-400">
                        <p>Phone: {profile.user?.phone || "Not available"}</p>
                        <p>Email: {profile.user?.email || "Not available"}</p>
                        <p>Location: {profile.location || "Not added"}</p>
                        <p>
                          Skills:{" "}
                          {profile.skills && profile.skills.length > 0
                            ? profile.skills.join(", ")
                            : "Not added"}
                        </p>
                      </div>

                      <p className="mt-3 inline-block rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-semibold text-yellow-300">
                        Status: {profile.verificationStatus}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          updateStatus(realProfileId, "APPROVED")
                        }
                        disabled={updatingId === realProfileId}
                        className="rounded-xl bg-green-500 px-4 py-2 text-sm font-bold text-black transition hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {updatingId === realProfileId
                          ? "Updating..."
                          : "Approve"}
                      </button>

                      <button
                        onClick={() =>
                          updateStatus(realProfileId, "REJECTED")
                        }
                        disabled={updatingId === realProfileId}
                        className="rounded-xl bg-red-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {updatingId === realProfileId
                          ? "Updating..."
                          : "Reject"}
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-zinc-800 bg-black p-3">
                      <p className="mb-2 text-sm text-zinc-400">
                        Aadhaar Front
                      </p>

                      {profile.aadhaarFrontUrl ? (
                        <a
                          href={profile.aadhaarFrontUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {/* Simple img: signed private link seedha Cloudinary se.
                              next/image ka optimizer ise server par cache kar leta. */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={profile.aadhaarFrontUrl}
                            alt="Aadhaar Front"
                            referrerPolicy="no-referrer"
                            className="h-56 w-full rounded-xl object-cover"
                          />
                        </a>
                      ) : (
                        <div className="flex h-56 items-center justify-center rounded-xl bg-zinc-900 text-zinc-500">
                          No front image
                        </div>
                      )}
                    </div>

                    <div className="rounded-2xl border border-zinc-800 bg-black p-3">
                      <p className="mb-2 text-sm text-zinc-400">
                        Aadhaar Back
                      </p>

                      {profile.aadhaarBackUrl ? (
                        <a
                          href={profile.aadhaarBackUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {/* Simple img: signed private link seedha Cloudinary se.
                              next/image ka optimizer ise server par cache kar leta. */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={profile.aadhaarBackUrl}
                            alt="Aadhaar Back"
                            referrerPolicy="no-referrer"
                            className="h-56 w-full rounded-xl object-cover"
                          />
                        </a>
                      ) : (
                        <div className="flex h-56 items-center justify-center rounded-xl bg-zinc-900 text-zinc-500">
                          No back image
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}