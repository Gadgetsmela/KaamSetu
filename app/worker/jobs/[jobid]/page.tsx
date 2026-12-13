"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

export default function WorkerJobDetailPage() {
  const params = useParams();
  const { t } = useLanguage();

  // ✅ folder [jobid] या [jobId] दोनों case handle करेगा
  const jobId = (params?.jobid || params?.jobId) as string;

  const [job, setJob] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  // Kaun dekh raha hai: undefined = pata kar rahe, null = login nahi
  const [viewerRole, setViewerRole] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    fetch("/api/user", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setViewerRole(d.success ? d.data.role : null))
      .catch(() => setViewerRole(null));
  }, []);

  // Worker ne is job par pehle apply kiya hai ya nahi
  const [applied, setApplied] = useState(false);
  useEffect(() => {
    if (viewerRole !== "WORKER" || !jobId) return;
    fetch("/api/worker/applications", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.data)) {
          setApplied(d.data.some((a: { jobId: string }) => a.jobId === jobId));
        }
      })
      .catch(() => {});
  }, [viewerRole, jobId]);

  useEffect(() => {
    async function fetchJob() {
      try {
        if (!jobId) {
          setMessage(t("jobDetail.notFound"));
          setPageLoading(false);
          return;
        }

        const res = await fetch(`/api/jobs/${jobId}`, {
          cache: "no-store",
        });

        const data = await res.json();

        console.log("JOB API DATA:", data);

        if (data.success) {
          setJob(data.data);
        } else {
          setMessage(data.message || t("jobDetail.notFound"));
        }
      } catch (error) {
        console.error("JOB LOAD ERROR:", error);
        setMessage(t("jobDetail.loadFailed"));
      } finally {
        setPageLoading(false);
      }
    }

    fetchJob();
  }, [jobId]);

  async function applyJob() {
    try {
      setApplying(true);
      setMessage("");

      const res = await fetch(`/api/jobs/${jobId}/apply`, {
        method: "POST",
        credentials: "include",
      });

      const data = await res.json();

      if (data.success) {
        setMessage(t("jobDetail.applied"));
        setApplied(true);
      } else {
        setMessage(data.message || t("jobDetail.applyFailed"));
      }
    } catch (error) {
      console.error("APPLY ERROR:", error);
      setMessage(t("jobDetail.applyFailed"));
    } finally {
      setApplying(false);
    }
  }

  if (pageLoading) {
    return <div className="p-6 text-white font-bold">{t("common.loading")}</div>;
  }

  if (!job) {
    return (
      <div className="card">
        <p className="font-bold text-red-300">{message}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl p-6 pb-28">
      <div className="card space-y-5">
        <h1 className="text-3xl font-extrabold text-white">
          {job.title}
        </h1>

        <p className="text-lg font-bold text-white">
          {job.category} • {job.location}
        </p>

        <p className="text-4xl font-extrabold text-yellow-300">
          ₹{job.budgetMin} - ₹{job.budgetMax}
        </p>

        <div>
          <h2 className="text-2xl font-bold text-white">{t("jobDetail.description")}</h2>
          <p className="mt-2 text-white/90">{job.description}</p>
        </div>

        <p className="font-bold text-white">
          {t("jobDetail.urgency")}: {job.urgency}
        </p>

        {/* WhatsApp par bhejein: Aurangabad me kaam ki khabar WhatsApp groups se hi failti hai */}
        <a
          href={`https://wa.me/?text=${encodeURIComponent(
            t("jobDetail.shareText", {
              title: job.title,
              place: job.location,
              min: job.budgetMin,
              max: job.budgetMax,
              link: typeof window !== "undefined" ? `${window.location.origin}/jobs/${jobId}` : "",
            })
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-2xl border border-green-500/40 px-4 py-3 font-bold text-green-300 transition hover:bg-green-500/10"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3a.4.4 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z" />
          </svg>
          {t("jobDetail.share")}
        </a>

        {/* Sirf Worker ko Apply button; baaki ko saaf batayein kya karna hai */}
        {viewerRole === "WORKER" && applied && (
          <div className="rounded-xl border border-green-400/40 bg-green-500/10 p-4 font-bold text-green-300">
            {t("jobDetail.alreadyApplied")}
          </div>
        )}

        {viewerRole === "WORKER" && !applied && (
          <button
            type="button"
            onClick={applyJob}
            disabled={applying}
            className="btn-primary disabled:opacity-60"
          >
            {applying ? t("jobDetail.applying") : t("jobDetail.applyNow")}
          </button>
        )}

        {viewerRole === null && (
          <Link
            href={`/login?next=${encodeURIComponent(`/worker/jobs/${jobId}`)}`}
            className="btn-primary block text-center"
          >
            {t("jobDetail.loginToApply")}
          </Link>
        )}

        {(viewerRole === "OWNER" || viewerRole === "ADMIN") && (
          <div className="rounded-xl border border-white/20 bg-white/5 p-4 text-white">
            <p className="font-bold">
              {viewerRole === "OWNER" ? t("jobDetail.loggedInOwner") : t("jobDetail.loggedInAdmin")}
            </p>
            <p className="mt-1 text-sm text-white/80">
              {t("jobDetail.onlyWorkers")}
            </p>
            <a
              href="/api/auth/logout"
              className="mt-3 inline-block rounded-full bg-yellow-400 px-4 py-2 text-sm font-bold text-black"
            >
              {t("jobDetail.switchToWorker")}
            </a>
          </div>
        )}

        {message && !applied && (
          <div className="rounded-xl border border-white/10 bg-yellow-500/10 p-4 font-bold text-yellow-300">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}