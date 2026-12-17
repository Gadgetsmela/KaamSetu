"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import type { MessageKey } from "@/lib/i18n/messages";

type Application = {
  id: string;
  status: string;
  workerId: string;
  job: { title: string };
  worker: { name: string; phone: string };
};

const statusKeys: Record<string, MessageKey> = {
  APPLIED: "status.applied",
  SHORTLISTED: "status.shortlisted",
  ACCEPTED: "status.accepted",
  REJECTED: "status.rejected",
  WITHDRAWN: "status.withdrawn",
  CANCELLED: "status.cancelled",
};

export default function OwnerApplicationsPage() {
  const { t } = useLanguage();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function fetchApplications() {
    try {
      const res = await fetch("/api/owner/applications", { cache: "no-store" });
      const data = await res.json();
      if (data.success) setApplications(data.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchApplications();
  }, []);

  async function updateStatus(id: string, status: string) {
    setMessage("");
    const res = await fetch(`/api/owner/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (data.success) {
      fetchApplications();
    } else {
      setMessage(data.message || t("common.somethingWrong"));
    }
  }

  return (
    <div className="space-y-4 pb-28">
      <h1 className="text-3xl font-bold text-white">{t("oa.title")}</h1>

      {message && <p className="card font-bold text-red-300">{message}</p>}

      {loading ? (
        <p className="card text-white">{t("common.loading")}</p>
      ) : applications.length === 0 ? (
        <p className="card text-white">{t("od.noApps")}</p>
      ) : (
        applications.map((app) => (
          <div key={app.id} className="card space-y-3">
            <h2 className="text-xl font-bold text-white">{app.job.title}</h2>

            <Link href={`/owner/workers/${app.workerId}`} className="block text-gray-300 underline">
              {t("worker")}: {app.worker.name}
            </Link>

            <p className="text-sm font-bold text-yellow-300">
              {statusKeys[app.status] ? t(statusKeys[app.status]) : app.status}
            </p>

            {app.status !== "ACCEPTED" && app.status !== "REJECTED" && (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => updateStatus(app.id, "ACCEPTED")}
                  className="rounded-xl bg-green-500 px-4 py-2 font-bold text-white"
                >
                  {t("oa.accept")}
                </button>

                <button
                  type="button"
                  onClick={() => updateStatus(app.id, "REJECTED")}
                  className="rounded-xl bg-red-500 px-4 py-2 font-bold text-white"
                >
                  {t("oa.reject")}
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
