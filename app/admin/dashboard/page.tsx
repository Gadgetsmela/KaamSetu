"use client";

import { useEffect, useState } from "react";

type VerificationProfile = {
  id: string;
  aadhaarFrontUrl?: string;
  aadhaarBackUrl?: string;
  verificationStatus: string;
  user: {
    id: string;
    name: string;
    phone: string;
    role: string;
  };
};

export default function AdminVerificationsPage() {
  const [profiles, setProfiles] = useState<VerificationProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadProfiles() {
    try {
      const res = await fetch("/api/admin/verifications");
      const data = await res.json();

      if (data.success) {
        setProfiles(data.data);
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.log(error);
      setMessage("Failed to load verifications");
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(
    profileId: string,
    status: "APPROVED" | "REJECTED"
  ) {
    try {
      const res = await fetch(
        `/api/admin/verifications/${profileId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await res.json();

      if (data.success) {
        setProfiles((prev) =>
          prev.filter((item) => item.id !== profileId)
        );

        setMessage(`Worker ${status.toLowerCase()} successfully`);
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.log(error);
      setMessage("Action failed");
    }
  }

  useEffect(() => {
    loadProfiles();
  }, []);

  return (
    <div className="min-h-screen bg-black p-6 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-yellow-400">
              Aadhaar Verification Panel
            </h1>

            <p className="mt-2 text-sm text-zinc-400">
              Review and approve real workers
            </p>
          </div>

          <div className="rounded-full border border-yellow-500/40 bg-yellow-500/10 px-4 py-2 text-sm text-yellow-300">
            Pending: {profiles.length}
          </div>
        </div>

        {message && (
          <div className="mb-5 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-3 text-yellow-300">
            {message}
          </div>
        )}

        {loading ? (
          <div className="text-zinc-400">
            Loading verification requests...
          </div>
        ) : profiles.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-10 text-center">
            <p className="text-lg text-zinc-400">
              No pending verification requests
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {profiles.map((profile) => (
              <div
                key={profile.id}
                className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl"
              >
                <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold text-white">
                      {profile.user.name}
                    </h2>

                    <p className="text-zinc-400">
                      {profile.user.phone}
                    </p>
                  </div>

                  <div className="rounded-full bg-yellow-500/10 px-4 py-2 text-sm text-yellow-300">
                    {profile.verificationStatus}
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <p className="mb-2 text-sm text-zinc-400">
                      Aadhaar Front
                    </p>

                    {profile.aadhaarFrontUrl ? (
                      <img
                        src={profile.aadhaarFrontUrl}
                        alt="Aadhaar Front"
                        className="h-64 w-full rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="rounded-2xl border border-dashed border-zinc-700 p-10 text-center text-zinc-500">
                        No image
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="mb-2 text-sm text-zinc-400">
                      Aadhaar Back
                    </p>

                    {profile.aadhaarBackUrl ? (
                      <img
                        src={profile.aadhaarBackUrl}
                        alt="Aadhaar Back"
                        className="h-64 w-full rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="rounded-2xl border border-dashed border-zinc-700 p-10 text-center text-zinc-500">
                        No image
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-4">
                  <button
                    onClick={() =>
                      updateStatus(profile.id, "APPROVED")
                    }
                    className="rounded-xl bg-green-600 px-6 py-3 font-medium text-white transition hover:bg-green-500"
                  >
                    Approve Worker
                  </button>

                  <button
                    onClick={() =>
                      updateStatus(profile.id, "REJECTED")
                    }
                    className="rounded-xl bg-red-600 px-6 py-3 font-medium text-white transition hover:bg-red-500"
                  >
                    Reject Worker
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}